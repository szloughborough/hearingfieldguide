import {initialComparison} from './decision-state.mjs';
(()=>{
 const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#site-nav');
 function closeMenu(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');}
 menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));document.body.classList.toggle('menu-open',open);});
 nav?.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){closeMenu();menu.focus();}if(e.key==='Tab'&&nav?.classList.contains('open')){const links=[...nav.querySelectorAll('a')];if(e.shiftKey&&document.activeElement===menu){e.preventDefault();links.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===links.at(-1)){e.preventDefault();menu.focus();}}});
 window.matchMedia('(min-width: 1000px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
 const filters=document.querySelector('#filters');
 if(filters){const search=document.querySelector('#search'),brand=document.querySelector('#brand'),control=document.querySelector('#control'),budget=document.querySelector('#budget');const params=new URLSearchParams(location.search);if(['device','case','app','unknown'].includes(params.get('control')))control.value=params.get('control');
 function apply(){let count=0;document.querySelectorAll('[data-product-card]').forEach(card=>{const matches=card.dataset.name.includes(search.value.trim().toLowerCase())&&(brand.value==='all'||card.dataset.brand===brand.value)&&(control.value==='all'||card.dataset.control===control.value)&&(!budget||budget.value==='all'||(card.dataset.price!==''&&Number.isFinite(Number(card.dataset.price))&&Number(card.dataset.price)<Number(budget.value)));card.hidden=!matches;if(matches)count++;});document.querySelector('#results-count').textContent=`${count} ${count===1?'model':'models'} shown`;document.querySelector('#empty-state').hidden=count!==0;}
 filters.addEventListener('submit',e=>e.preventDefault());filters.addEventListener('input',apply);filters.addEventListener('change',apply);filters.addEventListener('reset',()=>{history.replaceState(null,'',location.pathname);requestAnimationFrame(apply);});document.querySelector('#empty-reset').addEventListener('click',()=>filters.reset());apply();}
 const checks=[...document.querySelectorAll('input[name="compare"]')];
 if(checks.length){const params=new URLSearchParams(location.search);let stored=null;try{stored=JSON.parse(sessionStorage.getItem('hfg-shortlist-v1')||'null');}catch{}const selected=initialComparison(params,stored,checks.map(x=>({slug:x.value})),checks.filter(x=>x.checked).map(x=>x.value));checks.forEach(x=>x.checked=selected.includes(x.value));
 function apply(){const selected=checks.filter(x=>x.checked).map(x=>x.value);checks.forEach(x=>{x.disabled=!x.checked&&selected.length>=3;});document.querySelectorAll('[data-model]').forEach(cell=>{cell.hidden=!selected.includes(cell.dataset.model);});document.querySelector('#compare-status').textContent=selected.length?`${selected.length} ${selected.length===1?'model':'models'} selected. ${selected.length===3?'Uncheck a model to choose another. ':''}On a phone, swipe the table to see each column.`:'Choose at least one model to see its details.';const u=new URL(location.href);if(selected.length)u.searchParams.set('models',selected.join(','));else u.searchParams.delete('models');history.replaceState(null,'',u);}
 checks.forEach(c=>c.addEventListener('change',apply));apply();}
 const dialog=document.querySelector('#image-dialog');
 const original=document.querySelector('.product-gallery .photo-original');
 if(original&&dialog?.showModal){dialog.append(original);}
 document.querySelectorAll('[data-enlarge]').forEach(button=>button.addEventListener('click',()=>{const img=dialog.querySelector('img');img.src=button.dataset.enlarge;img.alt=button.dataset.alt;dialog.showModal();}));
 dialog?.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog?.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 const journal=document.querySelector('#trial-journal');
 if(journal){
  journal.addEventListener('submit',e=>e.preventDefault());
  const status=document.querySelector('#journal-status');
  document.querySelector('#journal-download').addEventListener('click',()=>{
   const values=new FormData(journal),labels={model:'Model and version',seller:'Seller and order reference',deadline:'Return deadline from your terms',date:'Observation date',task:'Everyday task and setting',observations:'What you noticed',question:'Question for support'};
   const text=['Hearing Fieldguide — personal trial record','Personal observations, not a clinical assessment.','',...Object.entries(labels).flatMap(([key,label])=>[label+':',String(values.get(key)||'Not entered'),''])].join('\n');
   const objectUrl=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=objectUrl;link.download='hearing-aid-trial-record.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);status.textContent='Your text-file download was requested. Keep it somewhere private if it contains personal notes.';
  });
  document.querySelector('#journal-print').addEventListener('click',()=>window.print());
  journal.addEventListener('reset',()=>{status.textContent='Entries cleared. This page does not save a copy.';requestAnimationFrame(()=>journal.querySelectorAll('textarea').forEach(t=>t.style.height=''));});
  journal.querySelectorAll('textarea').forEach(t=>t.addEventListener('input',()=>{t.style.height='auto';t.style.height=t.scrollHeight+'px';}));
 }
})();
