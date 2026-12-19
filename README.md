# Hearing Fieldguide

US OTC hearing aid guide, prepared for Cloudflare Pages. This repository contains public static assets and a standalone production builder. Editorial research, account credentials and local review materials stay outside the repository.

## Build and release

Run `npm run build` with Node.js 22 or later. No dependency installation is needed. Publish only `dist/` on the production branch `main`. The canonical origin is https://hearingfieldguide.com.

The builder reads `public/` and applies `tools/release.config.json`. This release has 112 HTML pages, including 49 model references, 11 brand resources and 30 guides. Its sitemap contains 109 eligible URLs. Pages preview hosts carry noindex response headers. Analytics is limited to the configured public hosts.

Update the editorial site separately, then sync its reviewed export and release policy here. Avoid editing generated HTML in dist.

## Check a live release

After building and deploying, run `python tools/verify-live.py` from this repository with Python 3.10+ and lxml. This optional check is independent of the Node build. It tests the production domain, reads the sitemap, and compares public pages and selected assets with dist. Use `--errors-only` to check the two redirects, the extensionless error document and two missing paths. A missing path must return HTTP 404 with the custom noindex page. A redirect or a 200 response on a missing path fails the check.
