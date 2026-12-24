/* Anonymous counting for the owner's own stats page. No cookies, no names, no photos, no text the visitor wrote.
   Sends only: what happened, which film, and which site the visitor came from. Off inside Claude, on localhost, and for Do Not Track. */
const TRACK=!LOCAL&&!navigator.webdriver&&navigator.doNotTrack!=='1'&&!navigator.globalPrivacyControl;
function track(e,film=''){if(!TRACK)return;let ref='';try{ref=document.referrer?new URL(document.referrer).hostname:''}catch{}
  const src=new URLSearchParams(location.search).get('from')||(ref===location.hostname?'':ref);
  try{navigator.sendBeacon('/api/hit',JSON.stringify({e,film,src:src.slice(0,60)}))}catch{}}
/* The first visit is answered with this visitor's own number, shown in the live pill. */
let myNumber=Promise.resolve(0);
if(TRACK){const r=(()=>{try{return document.referrer?new URL(document.referrer).hostname:''}catch{return''}})(),src=(new URLSearchParams(location.search).get('from')||(r===location.hostname?'':r)).slice(0,60);
  /* Wait until the page has really been on screen for a moment. Drive-by bots never get this far. */
  const looked=new Promise(ok=>{const go=()=>{if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',go);setTimeout(ok,1000)}};document.addEventListener('visibilitychange',go);go()});
  myNumber=looked.then(()=>fetch('/api/hit',{method:'POST',body:JSON.stringify({e:'visit',film:'',src})})).then(r=>r.status===200?r.json():{n:0}).then(j=>+j.n||0).catch(()=>0);let beats=0;setInterval(()=>{if(document.visibilityState==='visible'&&beats++<15)track('live')},150000)}
