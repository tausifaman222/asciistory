/* ---------- transport ---------- */
let lost=false,hear=false,sec=0,playing=false,last=0,stale=2,exporting=null,ac=null,node=null;        // stale: 0 clean, 1 redraw, 2 repaint, 3 rebuild
const ICON={play:'<svg viewBox="0 0 16 16"><path d="M3 1.5v13l11-6.500z"/></svg>',pause:'<svg viewBox="0 0 16 16"><path d="M3 2h3.500v12H3zM9.500 2H13v12H9.500z"/></svg>'};
const hush=()=>{try{node?.stop()}catch{}node=null};
async function sound(){hush();if(!playing||!hear)return;try{ac??=new AudioContext();await ac.resume();const b=await score();if(!playing||exporting)return;hush();node=ac.createBufferSource();node.buffer=b;node.connect(ac.destination);node.start(0,Math.min(sec,b.duration-.01))}catch{}}
function setPlay(p){playing=p;$('play').innerHTML=p?ICON.pause:ICON.play;$('play').setAttribute('aria-label',p?'Pause':'Play');p?sound():hush()}
function seek(s){sec=clamp(s,0,+S.len-.001);stale=Math.max(stale,1);if(playing)sound()}
function ui(){const[a,b]=range(),p=clamp((sec-a)/(b-a));$('head').style.width=p*100+'%';$('pos').value=p}
let slow=0,pq=innerWidth<860?.5:.62;
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.1,(now-last)/1000);last=now;if(exporting||!P||!gl||lost)return;
  if(turn(sec))stale=1;else if(stale===3)build();else if(stale===2)paint();const dirty=stale;stale=0;if(playing){sec+=dt;const[a,b]=range();if(sec>=b||sec<a-.01){sec=a;snapFor=-1;sound()}
    slow=slow*.95+dt*.05;if(slow>.045&&pq>.36&&sec>2){pq-=.08;slow=.03;resize(pq)}}
  if(playing||dirty){draw(sec);ui()}}

