// Public measurement IDs are not API credentials. Preview builds never load vendor scripts.
const settings=document.querySelector('#site-measurement-config');
if(settings){
 const config=JSON.parse(settings.textContent);
 const local=location.hostname==='localhost'||location.hostname==='127.0.0.1'||location.hostname==='[::1]';
 if(config.enabled===true&&!local&&location.protocol==='https:'&&(config.hostnames||[config.hostname]).includes(location.hostname)&&!window.__hfgMeasurementLoaded){
  window.__hfgMeasurementLoaded=true;
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  window.gtag('js',new Date());
  window.gtag('config',config.ga4,{allow_google_signals:false,allow_ad_personalization_signals:false});
  const google=document.createElement('script');google.async=true;google.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(config.ga4);document.head.appendChild(google);
  window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments);};
  const clarity=document.createElement('script');clarity.async=true;clarity.src='https://www.clarity.ms/tag/'+encodeURIComponent(config.clarity);document.head.appendChild(clarity);
 }
}
