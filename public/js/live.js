/* The live visitor pill, on every screen. If counting is down it hides, and nothing else depends on it. */
const LIVE=!LOCAL||/[?&]live/.test(location.search),num=x=>Number(x).toLocaleString();
async function showLive(){try{const r=await fetch('/api/live');if(!r.ok)throw 0;const d=await r.json();if(![d.online,d.today,d.unique,d.films].every(Number.isFinite))throw 0;crowded=d.online>=150;const mine=await myNumber,online=Math.max(1,d.online),unique=Math.max(d.unique,mine,1);
  {const a=document.createElement('span'),w=document.createElement('span');w.className='w';a.textContent=num(online);w.textContent=' here now';$('pnow').replaceChildren(a,w)}$('pnum').textContent=mine?`You are visitor ${num(mine)}`:`${num(unique)} visitors`;$('phello').textContent=mine?`Hello, visitor ${num(mine)}. Thanks for coming.`:'Hello. Thanks for coming.';
  [online,Math.max(1,d.today),unique,d.films].forEach((v,i)=>$('d'+i).textContent=num(v));$('pill').hidden=false}catch{$('pill').hidden=$('pillbox').hidden=true}}
/* Every visitor asks at a slightly different moment, and less often when it is busy, so a crowd never asks all at once. */
if(LIVE){const again=()=>setTimeout(()=>{if(document.visibilityState==='visible'&&!exporting)showLive();again()},(crowded?300:120)*1000*(.8+Math.random()*.4));setTimeout(showLive,1200+Math.random()*1500);again()}
const pillbox=o=>{$('pillbox').hidden=!o;$('pill').setAttribute('aria-expanded',o)};$('pill').onclick=()=>pillbox($('pillbox').hidden);
addEventListener('keydown',e=>{if(e.key==='Escape')pillbox(false)});addEventListener('pointerdown',e=>{if(!e.target.closest('#pill,#pillbox'))pillbox(false)});

/* A copy of the site is kept in the visitor's browser. Films are made on their device anyway, so the copy works even while the website is down. */
if('serviceWorker'in navigator&&LIVE)addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('sw.js').catch(()=>{}),3000));
if(document.body.hasAttribute('data-backup'))oops('The website is resting.','You are using the copy saved in your browser. You can still make and save films.','Got it');
addEventListener('offline',()=>oops('You are offline.','Keep going. Your film is made on your device.','Got it'));addEventListener('online',()=>{if($('oopst').textContent==='You are offline.')$('oops').hidden=true});
