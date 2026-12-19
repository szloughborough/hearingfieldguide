const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const status=document.querySelector('#campaign-status');
const active=today>='2026-10-27'&&today<='2026-11-02';
if(status)status.textContent=active?'Within the scheduled campaign dates. Confirm the code and final price with ELEHEAR.':today<'2026-10-27'?'Upcoming campaign: October 27–November 2, 2026.':'This scheduled Halloween campaign has ended. Prices below are an archived campaign reference, not current offers.';
const button=document.querySelector('#copy-deal-code');
if(button&&active){button.hidden=false;button.addEventListener('click',async()=>{const out=document.querySelector('#copy-deal-status');try{await navigator.clipboard.writeText('TREAT15');out.textContent='Copied TREAT15. Paste it at ELEHEAR checkout.';}catch{out.textContent='Select and copy the code shown above: TREAT15.';}});}
if(!active)document.querySelectorAll('[data-campaign-shop]').forEach(a=>{a.textContent='Visit ELEHEAR for current offers ↗';});
