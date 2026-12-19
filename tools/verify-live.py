"""Read-only production checks for the built Pages site. Requires Python 3.10+ and lxml."""
import argparse
import concurrent.futures
import http.client
import json
import sys
import threading
import time
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from lxml import etree, html

HERE = Path(__file__).resolve().parent
DIST = HERE.parent / 'dist'
POLICY = json.loads((HERE / 'release.config.json').read_text(encoding='utf-8-sig'))
ORIGIN = POLICY['production_origin']
HOST = urlsplit(ORIGIN).hostname
ALIASES = {'/404.html', '/404/'}
MISSING = {'/missing-hfg-page-test-7cb43/', '/guides/missing-hfg-page-test-7cb43'}
SPECIAL = sorted(ALIASES) + ['/404'] + sorted(MISSING)
ASSETS = ['/robots.txt', '/sitemap.xml', '/favicon.ico'] + [
    '/assets/' + name for name in ('fieldguide.svg', 'identity.css', 'source-serif-4.woff2',
    'source-sans-3.woff2', 'conversation.webp', 'hfg-share.png', 'audien-atom-x.webp',
    'reading-options.mjs', 'app.js')
]
LOCAL = threading.local()


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def verify(path, status, headers, body):
    # Pages returns an empty redirect for HTML aliases. Never parse it as a document.
    if path in ALIASES:
        require(status in (301, 308), 'expected permanent redirect')
        require(urljoin(ORIGIN + path, headers.get('location', '')) == ORIGIN + '/404',
                'unexpected redirect target')
        return
    require(status == (404 if path in MISSING else 200), 'unexpected HTTP status')
    require(body.strip(), 'empty response')
    if path == '/sitemap.xml':
        locations = etree.fromstring(body, etree.XMLParser(resolve_entities=False, no_network=True)).xpath(
            '//*[local-name()="loc"]/text()')
        require(sorted(locations) == sorted(ORIGIN + p for p in POLICY['indexable_urls']),
                'sitemap set differs')
    elif path == '/robots.txt':
        require(ORIGIN + '/sitemap.xml' in body.decode(), 'missing sitemap reference')
    elif path in ASSETS:
        require(body == (DIST / path[1:]).read_bytes(), 'asset bytes differ')
    else:
        error_page = path in MISSING or path == '/404'
        file = DIST / ('404.html' if error_page else path.lstrip('/') + 'index.html')
        def parse(data):
            return html.fromstring(data, parser=html.HTMLParser(encoding='utf-8'))
        actual, expected = parse(body), parse(file.read_bytes())
        for selector in ('//title/text()', '//h1', '//link[@rel="canonical"]/@href',
                         '//meta[@name="robots"]/@content', '//meta[@property="og:image"]/@content',
                         '//a[contains(@rel,"sponsored")]/@href', '//main//img/@src',
                         '//header//img/@src', '//link[contains(@href,"identity.css")]/@href'):
            def values(tree):
                return [v.text_content() if hasattr(v, 'text_content') else v for v in tree.xpath(selector)]
            require(values(actual) == values(expected), 'mismatch: ' + selector)
        if error_page:
            require(actual.xpath('//meta[@name="robots" and contains(@content,"noindex")]'),
                    'error page missing noindex')
        if path in POLICY['indexable_urls']:
            require('noindex' not in headers.get('x-robots-tag', '').lower(), 'indexing blocked')


def check(path, deadline):
    status = None
    for attempt in range(2):
        if time.monotonic() >= deadline:
            return [path, status, False, 'batch timeout']
        try:
            if getattr(LOCAL, 'connection', None) is None:
                LOCAL.connection = http.client.HTTPSConnection(HOST, timeout=7)
            LOCAL.connection.request('GET', path, headers={
                'User-Agent': 'HearingFieldguide-ReleaseCheck/1.1', 'Accept-Encoding': 'identity'})
            response = LOCAL.connection.getresponse()
            status = response.status
            body = response.read()
            if status in (502, 503, 504):
                raise OSError('upstream temporarily unavailable')
            verify(path, status, response.headers, body)
            return [path, status, True]
        except (OSError, http.client.HTTPException) as exc:
            if getattr(LOCAL, 'connection', None):
                LOCAL.connection.close()
            LOCAL.connection = None
            if attempt:
                return [path, status, False, str(exc)[:140]]
        except (ValueError, etree.LxmlError) as exc:
            return [path, status, False, str(exc)[:140]]


def main():
    options = argparse.ArgumentParser()
    options.add_argument('--errors-only', action='store_true', help='Only verify error-page behavior')
    options.add_argument('--report', type=Path)
    args = options.parse_args()
    paths = SPECIAL.copy()
    if not args.errors_only:
        paths += [u for u in POLICY['expected_urls'] if u != '/404/'] + ASSETS
    deadline = time.monotonic() + 90
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        pending = [pool.submit(check, p, deadline) for p in paths]
        for future in concurrent.futures.as_completed(pending):
            row = future.result()
            results.append(row)
            if row[0] in SPECIAL or not row[2]:
                print(row, flush=True)
            if len(results) % 25 == 0:
                print(f'Checked {len(results)}/{len(paths)}', flush=True)
    if args.report:
        args.report.write_text(json.dumps(sorted(results), indent=2), encoding='utf-8')
    failures = sum(not result[2] for result in results)
    print(f'Verified {len(results)-failures}/{len(results)}. Failures: {failures}')
    return int(failures > 0)


if __name__ == '__main__':
    sys.exit(main())
