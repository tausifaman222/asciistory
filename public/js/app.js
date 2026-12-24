/* ---------- settings kept in this browser ---------- */
const GLOB=['name','role','words','cut','cols','exp','con','light','fps','snd','credit'],LN=['l1','l2','l3','l4'],KEY='asciistory-3',S={px:0,py:0,len:20,grade:'natural',film:'novel',tpl:'journey'};
const TINTS=[['natural','Natural','#e9b594'],['silver','Silver','#dfe3ea'],['warm','Golden','#ffbf73'],['cold','Moonlight','#8fbcff'],['rose','Rose','#ff92ab'],['violet','Violet','#c5a1ff'],['teal','Teal','#67eadf'],['code','Terminal','#58f48c']];
const card=(f,tag='button')=>`<${tag} class="card" data-film="${f.id}" ${tag==='button'?'aria-pressed="false"':''}><video muted loop playsinline preload="none" data-poster="clips/${f.id}.jpg" data-src="clips/${f.id}.mp4" aria-hidden="true"></video><b>${f.name}</b><span>${f.line}</span></${tag}>`;
$('films').innerHTML=FILMS.map(f=>card(f)).join('');$('gallery').innerHTML=FILMS.map(f=>card(f)).join('');
$('tints').innerHTML=TINTS.map(([k,n,c])=>`<label title="${n}"><input type="radio" name="grade" value="${k}" aria-label="${n}"><i style="background:${c}"></i></label>`).join('');
$('tpl').innerHTML=Object.entries(TPL).map(([k,v])=>`<button data-t="${k}" aria-pressed="false">${v[0]}</button>`).join('');
$('quotes').innerHTML=Object.keys(QUOTES).map(k=>`<button data-q="${k}" aria-pressed="false">${k}</button>`).join('');
const press=(sel,test)=>document.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed',!!test(b)));
const val=e=>e.type==='checkbox'?e.checked:e.type==='range'?+e.value:e.value,put=(e,v)=>e.type==='checkbox'?e.checked=!!v:e.value=v;
const tint=k=>{const r=[...document.querySelectorAll('[name=grade]')].find(r=>r.value===k);if(r)r.checked=true};
/* The form always shows scene `cur`. read() takes the form into that scene, show() does the opposite. */
const read=()=>{for(const i of GLOB)S[i]=val($(i));S.shape=document.querySelector('[name=shape]:checked').value;const c=SC[cur];for(const i of LN)c[i]=$(i).value;c.zoom=+$('zoom').value;c.grade=document.querySelector('[name=grade]:checked')?.value||'natural';if(on===cur)apply(cur)};
const show_=()=>{const c=SC[cur];for(const i of LN)$(i).value=c[i];$('zoom').value=c.zoom;tint(c.grade);mark();showWho()};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({...Object.fromEntries([...GLOB,'len','shape'].map(k=>[k,S[k]])),scenes:SC.map(c=>Object.fromEntries([...LN,'film','grade','tpl','picked','own'].map(k=>[k,c[k]])))}))}catch{}};
function mark(){const c=SC[cur],n=count(),f=filmById(c.film);press('#tpl button',b=>b.dataset.t===c.tpl);press('#films .card',b=>b.dataset.film===c.film);$('fname').textContent=f.name;press('#lens button',b=>+b.dataset.len===+S.len);
  $('scenes').hidden=n<2;$('scenepic').hidden=n<2||cur===0;$('samepic').hidden=!SC[cur].photo||SC[cur].from0;$('scenepict').textContent=SC[cur].photo&&!SC[cur].from0?'This scene has its own photo.':'Uses the photo from scene 1.';
  $('scenes').replaceChildren(...SC.slice(0,n).map((q,i)=>{const b=document.createElement('button'),im=new Image,t=document.createElement('span'),h=document.createElement('b');b.dataset.scene=i;b.setAttribute('aria-pressed',!whole&&i===cur);im.src=`clips/${filmById(q.film).id}.jpg`;im.alt='';h.textContent='Scene '+(i+1);t.append(h,filmById(q.film).name);b.append(im,t);return b}),(()=>{const b=document.createElement('button');b.dataset.scene='all';b.className='all';b.setAttribute('aria-pressed',whole);b.textContent='Whole film';return b})());
  $('go2').textContent=cur<n-1?`Next: scene ${cur+2}`:'Choose a film style';$('wordsh').textContent=n<2?'What do you want to say?':['How does it open?',n===3?'What happens next?':'How does it end?','How does it end?'][cur];
  $('ticks').replaceChildren(...(whole?SC.slice(1,n).map((_,i)=>{const t=document.createElement('i');t.style.left=start(i+1)/S.len*100+'%';return t}):[]));$('long').hidden=+S.len<40}
function useFilm(id,byHand){const f=filmById(id);if(!f)return;const c=SC[cur];c.film=id;c.grade=f.grade;if(byHand)c.picked=true;tint(f.grade);if(on===cur)apply(cur);stale=3;mark();keep()}
/* Puts a story into one scene. In a 40 second film the second scene is the closing one. */
function tell(i,k){const c=SC[i],v=TPL[k],part=i===0?0:count()===2&&i===1?2:i,l=k==='own'?['','','','']:part?ARC[k][part]:v.slice(1,5);LN.forEach((n,j)=>c[n]=l[j]);c.tpl=k;c.own=false;if(!c.picked&&ARC[k]){c.film=ARC[k][0][part];c.grade=filmById(c.film).grade}}
function useStory(k){for(let i=0;i<3;i++)tell(i,k);$('role').value=TPL[k][5];$('words').value=TPL[k][6];show_();read();apply(on);stale=3;mark();keep()}
/* Lets the visitor take back a story or quote that replaced their own lines. */
const before=()=>{if(!SC.some(c=>c.own))return null;const a=SC.map(c=>({...c})),b=$('role').value,w=$('words').value;return()=>{a.forEach((c,i)=>SC[i]=c);$('role').value=b;$('words').value=w;show_();read();apply(on);stale=3;keep()}};
function setScene(i){whole=i==='all';if(!whole)cur=clamp(+i||0,0,count()-1);show_();sec=whole?0:start(cur);if(playing)sound();else stale=1;if(!calm&&step>1&&step<4)setPlay(true)}
/* Changing a setting of one scene always shows that scene. */
const focusScene=()=>{if(whole){whole=false;sec=start(cur);mark()}};
function setLen(n){const was=count();S.len=n;if(count()!==was){for(let i=1;i<3;i++)if(!SC[i].own)tell(i,Object.hasOwn(ARC,SC[0].tpl)||SC[0].tpl==='own'?SC[0].tpl:'journey')}cur=Math.min(cur,count()-1);whole=false;on=Math.min(on,count()-1);show_();apply(on);stale=3;sec=start(cur);if(playing)sound();keep()}
for(let i=0;i<3;i++)SC.push({px:0,py:0,zoom:1,full:false,film:'novel',grade:'natural',picked:false,own:false,P:null,photo:null,from0:false});
/* The words a new visitor finds. Saves nothing, so it can run before the saved ones are looked up. */
function fresh(){for(let i=0;i<3;i++){SC[i].picked=false;tell(i,'journey')}$('role').value=TPL.journey[5];$('words').value=TPL.journey[6];$('name').value='Your name'}
/* Saved words come back from this browser. Everything is checked first, because anyone can edit what a browser has stored. */
function recall(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('asciistory-2')||'null')}catch{}if(!o||typeof o!=='object')return;
  for(const i of GLOB)if(i in o&&['string','number','boolean'].includes(typeof o[i])){const e=$(i),v=e.maxLength>0?String(o[i]).slice(0,e.maxLength):o[i];if(e.tagName!=='SELECT'||[...e.options].some(q=>q.value===String(v)))put(e,v)}
  if([15,20,40,60].includes(+o.len))S.len=+o.len;const r=[...document.querySelectorAll('[name=shape]')].find(r=>r.value===o.shape);if(r)r.checked=true;
  (Array.isArray(o.scenes)?o.scenes.slice(0,3):[o]).forEach((q,i)=>{if(!q||typeof q!=='object')return;const c=SC[i];for(const n of LN)if(typeof q[n]==='string')c[n]=q[n].slice(0,80);if(filmById(q.film))c.film=q.film;if(TINTS.some(t=>t[0]===q.grade))c.grade=q.grade;c.tpl=Object.hasOwn(TPL,q.tpl)?q.tpl:'';c.picked=!!q.picked;c.own=!!q.own})}

/* ---------- moving between the landing page and the three steps ---------- */
let step=0;                                            // 0 is the landing page
function go(n,quiet){const was=step;step=n;$('home').hidden=n>0;$('make').hidden=n===0;document.body.classList.toggle('making',n>0);
  if(n===0){resume=false;setPlay(false);setHear(false);const v=$('done');v.pause();v.currentTime=0;note();$('oops').hidden=!document.body.hasAttribute('data-backup');$('back').hidden=!(was>1&&(photo||result));watch();if(was&&!quiet)scrollTo(0,0);return}
  for(let i=1;i<5;i++)$('s'+i).hidden=i!==n;$('steps').hidden=n===4;document.querySelectorAll('#steps button').forEach(b=>+b.dataset.go===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  const fin=n===4;$('done').hidden=!fin;cv.style.display=fin?'none':'';$('ctl').hidden=fin;$('creditline').hidden=!SC.slice(0,count()).some(c=>(c.P||SC[0].P)?.id===0);$('scenes').hidden=count()<2||n<2||n>3;$('where').textContent=n<4?`Step ${n} of 3`:'Finished';note();
  if(fin){setPlay(false);$('size').textContent=`${S.len} seconds, ${(result.blob.size/1e6).toFixed(0)} MB.${result.mute?' This browser could not add sound, so add a track when you post.':''}`;const f=new File([result.blob],result.name,{type:'video/mp4'});$('share').hidden=!navigator.canShare?.({files:[f]});$('save').classList.toggle('big',$('share').hidden);$('save').classList.toggle('alt',!$('share').hidden);$('post').value=shareText();$('done').muted=false;$('done').play().catch(()=>{$('done').muted=true;$('done').play().catch(()=>{});note('Playing without sound. Use the speaker on the video to hear it.')})}
  else{$('done').pause();if(P){if(n===3&&was!==3)sec=whole?0:at(2.4);if(!calm)setPlay(true)}}
  watch();scrollTo(0,0);const h=document.querySelector(`#s${n} h2`);if(h&&was&&was!==n){h.tabIndex=-1;h.focus({preventScroll:true})}}
addEventListener('popstate',()=>{if(step===0)return;if(exporting||busy){try{history.pushState({},'')}catch{}return wait_()}go(0)});
const wait_=()=>oops('Your film is still being made.','Press Cancel on the film first if you want to leave.','Got it');
addEventListener('beforeunload',e=>{if(exporting)e.preventDefault()});
/* Starting from the homepage is always a clean start. "Continue my last film" is the way back to the old one. */
let busy=false,resume=false;
async function enter(n,keepIt){if(step===0){try{history.pushState({},'')}catch{}if(!keepIt){if(SC.some(c=>c.photo))await clearFilm();cur=0;whole=false;show_()}}go(n)}
async function clearFilm(){if(result){URL.revokeObjectURL(result.url);$('done').removeAttribute('src');$('done').load();result=null}for(const c of SC)Object.assign(c,{px:0,py:0,zoom:1,full:false,photo:null,P:null,from0:false});await loadSample();P.id=0;SC[0].P=P;cur=0;apply(on);show_();stale=3;sec=0}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* clips load and play only while they are on screen, to stay light on data */
const SMALL=document.createElement('video').canPlayType('video/mp4; codecs="av01.0.04M.08"')==='probably',THRIFTY=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'');
const seen=new IntersectionObserver(l=>l.forEach(({target:v,isIntersecting:on})=>{if(on&&v.dataset.poster){v.poster=v.dataset.poster;delete v.dataset.poster}if(on&&!calm&&!THRIFTY&&!crowded&&!('still' in v.dataset)){if(!v.src){v.src=SMALL?v.dataset.src.replace('.mp4','.av1.mp4'):v.dataset.src;v.onerror=()=>{if(/av1/.test(v.src)){v.src=v.dataset.src;v.play().catch(()=>{})}}}v.play().catch(()=>{})}else v.pause()}),{rootMargin:'60px'});
/* On a phone only the first few clips of the wall and the gallery move. The rest are pictures, which saves about a third of the data. */
function watch(){if(innerWidth<760)[['.wall video',3],['#gallery video',6]].forEach(([q,n])=>[...document.querySelectorAll(q)].slice(n).forEach(v=>v.dataset.still=''));document.querySelectorAll('video[data-src]').forEach(v=>seen.observe(v))}

/* ---------- photo ---------- */
let pid=0,aimed=0;                                     // aimed: the scene the next chosen photo is for
async function frame_(){const c=SC[cur];photo=c.photo;const r=await framePhoto(c.full);P.id=++pid;c.P=P;c.px=c.py=0;c.zoom=1;$('zoom').value=1;apply(on);stale=3;return r}
async function openPhoto(f,i=0){if(!f||exporting||busy)return;if(f.type&&!f.type.startsWith('image/')){if(!i)await enter(1);return note('That is not a picture. Please choose a JPG or PNG photo.')}
  if(f.size>4e7){if(!i)await enter(1);return note('That picture is very large. Please choose one under 40 MB.')}busy=true;try{await usePhoto(f,i)}finally{busy=false}}
async function usePhoto(f,i){if(!i)await enter(1);if(result){URL.revokeObjectURL(result.url);result=null}if(cur!==i||whole){cur=i;whole=false;show_()}sec=at(10);note();setPlay(false);say('Finding your face');track('photo');await new Promise(r=>setTimeout(r,80));
  try{const b=await createImageBitmap(f,{imageOrientation:'from-image'}),ph=await readPhoto(b,say);b.close?.();const c=SC[i];c.photo=ph;c.full=false;c.from0=false;if(!i)for(const q of SC)if(q.from0)Object.assign(q,{photo:null,P:null,from0:false,full:false});const r=await frame_();
    say('');sec=at(10);go(2);show_();
    note(ph.failed?'The face finder did not load, so the whole picture will be used. Check your connection and add the photo again for a better portrait.':!ph.faces.length?'We could not see a face, so the whole picture will be used. A front-facing photo gives the best portrait.':r.small?'The face in this photo is quite small. It works, but a closer photo will look sharper.':'')}
  catch(e){console.warn(e);say('');apply(on);note('That photo could not be opened. Please try a JPG or PNG.')}}
/* Faces to choose from, and how much of the picture to show, for the scene being edited. */
function showWho(){const c=SC[cur],ph=c.photo||SC[0].photo;$('who').hidden=!ph?.faces.length;$('faces').replaceChildren();if(!ph?.faces.length)return;$('faces').hidden=ph.faces.length<2;
  if(ph.faces.length>1)ph.faces.forEach((q,i)=>{const t=mk(112,112),s=Math.max(q.w,q.h)*1.5;t.getContext('2d').drawImage(ph.src,q.x-s/2,q.y-s*.55,s,s,0,0,112,112);const b=document.createElement('button');b.setAttribute('aria-label','Person '+(i+1));b.setAttribute('aria-pressed',i===ph.pick);b.append(t);b.onclick=()=>again(c=>{c.photo.pick=i});$('faces').append(b)});
  press('#framing button',b=>b.dataset.f===(c.full?'1':'0'))}
async function again(change){if(exporting||busy)return;busy=true;try{focusScene();const c=SC[cur];if(!c.photo){c.photo={...SC[0].photo};c.from0=true}setPlay(false);change(c);say('One moment');await new Promise(r=>setTimeout(r,40));try{await frame_()}catch(e){console.warn(e)}say('');show_();sec=at(10.4);setPlay(true)}finally{busy=false}}
$('framing').onclick=e=>{const f=e.target.dataset.f;if(f!=null)again(c=>{c.full=f==='1'})};
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{aimed=b.dataset.pick==='scene'?cur:0;$('file').click()});
$('samepic').onclick=()=>{Object.assign(SC[cur],{photo:null,P:null,from0:false,full:false,px:0,py:0,zoom:1});apply(on);show_();stale=3};
$('file').onchange=e=>{openPhoto(e.target.files[0],aimed);e.target.value=''};
document.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>enter(b.dataset.try==='3'?3:2));
$('back').onclick=()=>enter(result?4:3,true);
$('gallery').onclick=e=>{const c=e.target.closest('.card');if(!c)return;cur=0;whole=false;useFilm(c.dataset.film,true);track('style',c.dataset.film);enter(1);sec=0};
document.querySelectorAll('[data-long]').forEach(b=>b.onclick=()=>{setLen(60);enter(1)});
$('uses').onclick=e=>{const c=e.target.closest('[data-use]');if(!c)return;cur=0;whole=false;for(const q of SC)q.picked=false;useStory(c.dataset.use);enter(1);sec=0};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>exporting||busy?wait_():step?go(0):scrollTo({top:0,behavior:calm?'auto':'smooth'}));

/* ---------- words ---------- */
const nextQ={};
$('tpl').onclick=e=>{const k=e.target.dataset.t;if(!k)return;const u=before();whole=false;useStory(k);press('#quotes button',()=>0);sec=start(cur);setPlay(true);note(u?'Your own lines were replaced.':'',u);if(k==='own')$('l1').focus()};
$('quotes').onclick=e=>{const k=e.target.dataset.q;if(!k)return;const u=before(),c=SC[cur],L=QUOTES[k],n=nextQ[k]=k in nextQ?(nextQ[k]+1)%L.length:Math.random()*L.length|0,v=L[n];['l1','l2','l3','l4'].forEach((i,j)=>$(i).value=v[j]);
  $('role').value='Words by '+v[4].split(',')[0].replace('Alfred','Alfred, Lord Tennyson');$('words').value=v.slice(0,4).filter(Boolean).join(' ')+' ';c.tpl='';c.own=true;focusScene();read();if(!c.picked)useFilm(SUITS[k]);mark();press('#quotes button',b=>b.dataset.q===k);keep();stale=3;sec=start(cur);setPlay(true);note(`Tap ${k} again for another line.`,u)};
$('go2').onclick=()=>{if(cur<count()-1){setScene(cur+1);scrollTo(0,0);$('wordsh').focus({preventScroll:true})}else{if(count()>1)cur=0;go(3);if(count()>1)setScene('all')}};
$('make').addEventListener('click',e=>{const n=+e.target.closest('[data-go]')?.dataset.go;if(n&&!exporting&&!busy)go(n)});
$('scenes').onclick=e=>{const b=e.target.closest('[data-scene]');if(b&&!exporting&&!busy)setScene(b.dataset.scene)};
$('lens').onclick=e=>{const n=+e.target.closest('[data-len]')?.dataset.len;if(n&&!exporting&&!busy)setLen(n)};

/* ---------- film ---------- */
$('films').onclick=e=>{const c=e.target.closest('.card');if(!c)return;focusScene();useFilm(c.dataset.film,true);track('style',c.dataset.film);const f=filmById(c.dataset.film);sec=at(f.form?f.form[0]*.55:2.4);setPlay(true)};
$('dice').onclick=()=>{const l=FILMS.filter(f=>f.id!==SC[cur].film),f=l[Math.random()*l.length|0];focusScene();useFilm(f.id,true);sec=at(2.4);setPlay(true);document.querySelector(`#films [data-film=${f.id}]`).scrollIntoView({block:'nearest',inline:'center',behavior:calm?'auto':'smooth'})};
document.addEventListener('input',e=>{const i=e.target.id;if(i==='pos'){const[a,b]=range();return seek(a+ +e.target.value*(b-a-.001))}if(i==='file'||i==='post'||!P)return;
  if(LN.includes(i)||i==='zoom'||e.target.name==='grade')focusScene();if(LN.includes(i))SC[cur].own=true;read();
  if(e.target.name==='shape'){resize(pq);stale=3}else stale=Math.max(stale,['words','name','cols'].includes(i)?3:e.target.name==='grade'||['zoom','cut','exp','con'].includes(i)?2:1);if(i==='l1'&&playing)sound();keep();note()});
/* While someone types, the film waits at the moment where that line is on screen. */
document.addEventListener('focusin',e=>{const a=e.target.dataset?.line;if(a!=null&&!exporting&&P){if(playing)resume=true;setPlay(false);if(a<4)focusScene();const f=filmById(SC[cur].film),C=f.caps[a];seek(a==='4'?at(19.6,count()-1):a==='5'?at(f.form?f.form[1]:10):at(mix(C[0],C[1],.72)))}});
document.addEventListener('focusout',e=>{if(e.target.dataset?.line!=null)setTimeout(()=>{if(resume&&document.activeElement?.dataset?.line==null){resume=false;if(!exporting&&step>0&&step<4)setPlay(true)}},150)});
$('play').onclick=()=>{resume=false;setPlay(!playing)};$('export').onclick=exportFilm;$('cancel').onclick=()=>{if(exporting)exporting.stop=true};
const HI={on:'<svg viewBox="0 0 20 20"><path d="M3 7.500v5h3.500L11 17V3L6.500 7.500zM13.500 6.200a5 5 0 0 1 0 7.600l1 1.300a6.700 6.700 0 0 0 0-10.200z"/></svg>',off:'<svg viewBox="0 0 20 20"><path d="M3 7.500v5h3.500L11 17V3L6.500 7.500zM13 8l1-1 2 2 2-2 1 1-2 2 2 2-1 1-2-2-2 2-1-1 2-2z"/></svg>'};
const setHear=h=>{hear=h;$('hear').innerHTML=h?HI.on:HI.off;$('hear').setAttribute('aria-pressed',h);$('hear').setAttribute('aria-label',h?'Turn preview sound off':'Turn preview sound on');h?sound():hush()};setHear(false);$('hear').onclick=()=>setHear(!hear);
$('cover').onclick=()=>{setPlay(false);focusScene();resize(1);if(stale===3)build();draw(at(11.4),5,.016);cv.toBlob(b=>{resize(pq);stale=1;setPlay(true);save(b,'cover.png')},'image/png')};
addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body&&step>0&&step<4){e.preventDefault();setPlay(!playing)}});
addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('over')});addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('over')});addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('over');openPhoto(e.dataTransfer.files[0],step===2||step===3?cur:0)});

/* ---------- sharing ---------- */
const shareText=()=>`I gave a website one photo and a few honest lines. It built my face out of my own words.\n\nFree, in your browser, no sign-up: ${SITE.url()||SITE.name}\n${SITE.hashtag}`;
const pageText=()=>`This turns your photo and your own words into a short film. ${SITE.hashtag}`;
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{return false}};
$('save').onclick=()=>save(result.blob,result.name);$('edit').onclick=()=>go(3);$('fresh').onclick=()=>{go(1);aimed=0;$('file').click()};
$('share').onclick=()=>{track('share',SC[0].film);navigator.share({files:[new File([result.blob],result.name,{type:'video/mp4'})],text:$('post').value}).catch(e=>{if(e.name!=='AbortError')note('Sharing did not work here. Save the video instead.')})};
$('copy').onclick=async()=>{if(await copy($('post').value))note('Caption copied');else{$('post').select();note('Press Ctrl + C to copy')}};
const LINKS={linkedin:t=>'https://www.linkedin.com/feed/?shareActive=true&text='+encodeURIComponent(t),whatsapp:t=>'https://wa.me/?text='+encodeURIComponent(t),x:t=>'https://twitter.com/intent/tweet?text='+encodeURIComponent(t),facebook:()=>'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(SITE.url())};
document.querySelectorAll('[data-net]').forEach(a=>a.addEventListener('click',()=>{const t=a.closest('#s4')?$('post').value:pageText()+(SITE.url()?' '+SITE.url()+'?from='+a.dataset.net:'');a.href=LINKS[a.dataset.net](t);track('share',a.closest('#s4')?film.id:'page');if(a.closest('#s4')){copy(t);note('Save your video first, then attach it to the post. The caption is copied.')}}));
document.querySelectorAll('[data-copylink]').forEach(b=>b.onclick=async()=>{const ok=await copy(SITE.url()||location.href);b.textContent=ok?'Link copied':'Copy failed';setTimeout(()=>b.textContent='Copy link',1800)});

let drag=null;cv.addEventListener('pointerdown',e=>{if(exporting)return;drag=[e.clientX,e.clientY,S.px,S.py];cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const k=B.W/cv.getBoundingClientRect().width*B.k;const c=SC[on];S.px=c.px=drag[2]+(e.clientX-drag[0])*k;S.py=c.py=drag[3]+(e.clientY-drag[1])*k;stale=2});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);


/* ---------- start ---------- */
(async()=>{fresh();recall();show_();read();apply(0);setPlay(false);mark();watch();document.body.classList.add('ready');
  const h=location.hash.slice(1);if(filmById(h.replace('film-','')))useFilm(h.replace('film-',''),true);
  const broken=m=>{setTimeout(()=>oops('Films cannot play here.',m,'Got it'),0);document.querySelectorAll('[data-pick],[data-try],[data-long],[data-use],#gallery .card').forEach(b=>b.disabled=true)};
  if(!gl)return broken('This browser has its graphics turned off or is too old. Please open the page in a recent Chrome, Edge, Safari or Firefox.');
  try{initGL()}catch(e){console.error(e);return broken('The film engine could not start on this device. Please try another browser or phone.')}
  resize(pq);await loadSample();P.id=0;SC[0].P=P;
  await Promise.race([Promise.all(['700 40px "Hanken Grotesk"','600 40px "Hanken Grotesk"','400 40px "Hanken Grotesk"','700 40px "JetBrains Mono"','500 40px "JetBrains Mono"','400 40px "Instrument Serif"','italic 400 40px "Instrument Serif"','400 40px Anton'].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
  build();sec=at(2.4);stale=1;document.fonts.ready.then(()=>stale=3);requestAnimationFrame(tick);if(step>0&&step<4&&!calm)setPlay(true);
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;if(exporting)exporting.stop=true;oops('Your device paused the graphics.','This can happen when it is busy. Your words are safe and the film will come back.','Got it')});
  gc.addEventListener('webglcontextrestored',()=>{try{FB=null;gc.width=gc.height=1;initGL();lost=false;resize(pq);build();stale=1;$('oops').hidden=true}catch{oops('The film engine stopped.','Reload the page to carry on. Your words are saved.')}});
  $('oops').hidden=!document.body.hasAttribute('data-backup');self.MOW={ready:true,FILMS,frame(id,t){setPlay(false);SC[cur].film=id;whole=false;apply(cur);build();draw(at(t));return cv}}})();

/* ---------- inside Instagram, LinkedIn and other apps ----------
   Their built-in browsers often cannot save a video, so say it before someone puts work into a film. */
function inApp(late){if(!INAPP)return;const droid=/Android/i.test(navigator.userAgent),from=(new URLSearchParams(location.search).get('from')||INAPP).toLowerCase().replace(/[^a-z0-9.-]/g,'').slice(0,40),url=SITE.url()+'?from='+from;$('inappt').textContent=late?'Your film is ready, but it may not save here.':`You are inside ${INAPP}.`;
  $('inappm').textContent=droid?'Films often cannot be saved in this window. Your own browser works.':'Films often cannot be saved in this window. Tap the three dots at the top and choose to open it in your browser.';
  $('inappgo').hidden=!droid;$('inappgo').href=`intent://${url.replace(/^https?:\/\//,'')}#Intent;scheme=https;action=android.intent.action.VIEW;end`;$('inapp').hidden=false}
$('inappstay').onclick=()=>$('inapp').hidden=true;$('inappcopy').onclick=async()=>{$('inappcopy').textContent=await copy(SITE.url()||location.href)?'Link copied. Paste it in your browser.':'Copy failed'};inApp();

/* ---------- clearing everything ---------- */
document.querySelectorAll('[data-forget]').forEach(b=>b.onclick=async()=>{try{for(const k of Object.keys(localStorage))if(/^(asciistory|mow)/.test(k))localStorage.removeItem(k);for(const k of await caches.keys())await caches.delete(k);for(const r of await navigator.serviceWorker?.getRegistrations?.()||[])await r.unregister()}catch{}b.textContent='Done. This browser has forgotten everything.';b.disabled=true;if(SC.some(c=>c.photo))await clearFilm();fresh();show_();read();apply(on);stale=3});
/* the bar at the top gets a background once the page moves under it */
addEventListener('scroll',()=>document.body.classList.toggle('moved',scrollY>30),{passive:true});
