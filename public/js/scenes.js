/* ---------- scenes ----------
   A long film is up to three scenes played one after the other. Only one scene is ever in memory on the graphics card,
   so a one minute film needs no more power than a short one, only more time to save.
   Each scene has its own lines, style, colour and, if wanted, its own photo. Name, sound, shape and credit are shared.
   Time inside a scene runs 0-20, as in films.js. Every scene but the last is cut at SCENE_END, while its letters are leaving. */
const SCENE_END=17,PER=['l1','l2','l3','l4','film','grade','tpl','picked','px','py','zoom','full'];
const SC=[];                                           // the scenes
let cur=0,on=0,whole=false;                            // cur is being edited, on is being drawn, whole plays them all
const count=()=>+S.len>=60?3:+S.len>=40?2:1,units=()=>SCENE_END*(count()-1)+20,rate=()=>units()/+S.len;
const start=i=>SCENE_END*i/rate(),span=i=>[start(i),i===count()-1?+S.len:start(i+1)],range=()=>whole?[0,+S.len]:span(cur);
const at=(t,i=cur)=>start(i)+t/rate();                 // film time in a scene, as seconds of the whole film
const where=s=>{const u=s*rate(),i=clamp(Math.floor(u/SCENE_END+1e-6),0,count()-1);return[i,u-SCENE_END*i]};
/* Makes a scene the one being drawn. */
function apply(i){const c=SC[i];on=i;for(const k of PER)S[k]=c[k];film=filmById(c.film);P=c.P||SC[0].P;photo=c.photo||SC[0].photo||null}
/* The cut: the last frame of one scene drifts closer and dissolves over the first second of the next. */
let snap=null,snapFor=-1,drawn=-9;
function turn(s){const[i]=where(s);if(i===on)return false;
  if(i===on+1&&Math.abs(s-drawn)<.5){snap??=mk();snap.width=cv.width;snap.height=cv.height;snap.getContext('2d').drawImage(cv,0,0);snapFor=i}else snapFor=-1;
  apply(i);build();return true}
function dissolve(t,s){drawn=s;if(snapFor!==on)return;if(t>1.3||t<0){snapFor=-1;return}
  const {W,H}=B,z=1+.10*t;g.save();g.globalAlpha=1-ease(t/1.3);g.drawImage(snap,W/2*(1-z),H/2*(1-z),W*z,H*z);g.restore();g.globalAlpha=1}
/* Everything that makes this film this film. If it has not changed, the finished video is still good. */
const filmKey=()=>JSON.stringify([S.len,S.shape,S.name,S.role,S.words,S.cut,S.cols,S.exp,S.con,S.light,S.fps,S.snd,S.credit,SC.slice(0,count()).map(c=>[...PER.filter(k=>k!=='tpl'&&k!=='picked').map(k=>c[k]),(c.P||SC[0].P)?.id])]);
