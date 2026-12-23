/* ---------- settings kept in this browser ---------- */
const IDS=['l1','l2','l3','l4','name','role','words','zoom','cut','cols','exp','con','light','len','fps','snd','credit'],KEY='asciistory-2',S={px:0,py:0,grade:'natural',film:'novel',tpl:'journey',picked:false,full:false};
const TINTS=[['natural','Natural','#e9b594'],['silver','Silver','#dfe3ea'],['warm','Golden','#ffbf73'],['cold','Moonlight','#8fbcff'],['rose','Rose','#ff92ab'],['violet','Violet','#c5a1ff'],['teal','Teal','#67eadf'],['code','Terminal','#58f48c']];
const card=(f,tag='button')=>`<${tag} class="card" data-film="${f.id}" ${tag==='button'?'aria-pressed="false"':''}><video muted loop playsinline preload="none" poster="clips/${f.id}.jpg" data-src="clips/${f.id}.mp4" aria-hidden="true"></video><b>${f.name}</b><span>${f.line}</span></${tag}>`;
$('films').innerHTML=FILMS.map(f=>card(f)).join('');$('gallery').innerHTML=FILMS.map(f=>card(f)).join('');
$('tints').innerHTML=TINTS.map(([k,n,c])=>`<label title="${n}"><input type="radio" name="grade" value="${k}" aria-label="${n}"><i style="background:${c}"></i></label>`).join('');
$('tpl').innerHTML=Object.entries(TPL).map(([k,v])=>`<button data-t="${k}" aria-pressed="false">${v[0]}</button>`).join('');
$('quotes').innerHTML=Object.keys(QUOTES).map(k=>`<button data-q="${k}" aria-pressed="false">${k}</button>`).join('');
const press=(sel,test)=>document.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed',!!test(b)));
const read=()=>{for(const i of IDS){const e=$(i);S[i]=e.type==='checkbox'?e.checked:e.type==='range'?+e.value:e.value}S.shape=document.querySelector('[name=shape]:checked').value;S.grade=document.querySelector('[name=grade]:checked')?.value||'natural'};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const tint=k=>{const r=document.querySelector(`[name=grade][value=${k}]`);if(r)r.checked=true};
const mark=()=>{press('#tpl button',b=>b.dataset.t===S.tpl);press('#films .card',b=>b.dataset.film===S.film);$('fname').textContent=film.name};
function useFilm(id,byHand){const f=filmById(id);if(!f)return;film=f;S.film=id;if(byHand)S.picked=true;tint(f.grade);read();stale=3;mark();keep()}
function useStory(k){const v=TPL[k];S.tpl=k;['l1','l2','l3','l4','role','words'].forEach((i,j)=>$(i).value=v[j+1]);read();if(!S.picked&&SUITS[k])useFilm(SUITS[k]);stale=3;mark();keep()}
useStory('journey');$('name').value='Your name';S.picked=false;
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o){for(const i of IDS)if(i in o&&i!=='zoom')$(i).type==='checkbox'?$(i).checked=o[i]:$(i).value=o[i];if(filmById(o.film)){film=filmById(o.film);S.film=o.film}S.tpl=o.tpl;S.picked=o.picked;const r=document.querySelector(`[name=shape][value="${o.shape}"]`);if(r)r.checked=true;tint(o.grade)}}catch{}

/* ---------- moving between the landing page and the three steps ---------- */
let step=0;                                            // 0 is the landing page
function go(n,quiet){const was=step;step=n;$('home').hidden=n>0;$('make').hidden=n===0;document.body.classList.toggle('making',n>0);
  if(n===0){resume=false;setPlay(false);setHear(false);const v=$('done');v.pause();v.currentTime=0;note();$('oops').hidden=!document.body.hasAttribute('data-backup');$('back').hidden=!(was>1&&(photo||result));watch();if(was&&!quiet)scrollTo(0,0);return}
  for(let i=1;i<5;i++)$('s'+i).hidden=i!==n;$('steps').hidden=n===4;document.querySelectorAll('#steps button').forEach(b=>+b.dataset.go===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  const fin=n===4;$('done').hidden=!fin;cv.style.display=fin?'none':'';$('ctl').hidden=fin;$('creditline').hidden=P?.id!==0;note();
  if(fin){setPlay(false);$('size').textContent=`${S.len} seconds, ${(result.blob.size/1e6).toFixed(0)} MB.${result.mute?' This browser could not add sound, so add a track when you post.':''}`;const f=new File([result.blob],result.name,{type:'video/mp4'});$('share').hidden=!navigator.canShare?.({files:[f]});$('save').classList.toggle('big',$('share').hidden);$('save').classList.toggle('alt',!$('share').hidden);$('post').value=shareText();$('done').muted=false;$('done').play().catch(()=>{$('done').muted=true;$('done').play().catch(()=>{});note('Playing without sound. Use the speaker on the video to hear it.')})}
  else{$('done').pause();if(P){if(n===3&&was!==3)sec=S.len*.12;if(!calm)setPlay(true)}}
  watch();scrollTo(0,0);const h=document.querySelector(`#s${n} h2`);if(h&&was&&was!==n){h.tabIndex=-1;h.focus({preventScroll:true})}}
addEventListener('popstate',()=>{if(step===0)return;if(exporting||busy){try{history.pushState({},'')}catch{}return note('Your film is still being made. Press Cancel first if you want to leave.')}go(0)});
addEventListener('beforeunload',e=>{if(exporting)e.preventDefault()});
/* Starting from the homepage is always a clean start. "Continue my last film" is the way back to the old one. */
let busy=false,resume=false;
async function enter(n,keepIt){if(step===0){try{history.pushState({},'')}catch{}if(!keepIt&&photo)await clearFilm()}go(n)}
async function clearFilm(){if(result){URL.revokeObjectURL(result.url);$('done').removeAttribute('src');$('done').load();result=null}photo=null;S.px=S.py=0;S.full=false;$('zoom').value=1;$('who').hidden=true;await loadSample();P.id=0;read();stale=3;sec=0}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* clips load and play only while they are on screen, to stay light on data */
const SMALL=document.createElement('video').canPlayType('video/mp4; codecs="av01.0.04M.08"')==='probably',THRIFTY=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'');
const seen=new IntersectionObserver(l=>l.forEach(({target:v,isIntersecting:on})=>{if(on&&!calm&&!THRIFTY){if(!v.src){v.src=SMALL?v.dataset.src.replace('.mp4','.av1.mp4'):v.dataset.src;v.onerror=()=>{if(/av1/.test(v.src)){v.src=v.dataset.src;v.play().catch(()=>{})}}}v.play().catch(()=>{})}else v.pause()}),{rootMargin:'60px'});
function watch(){document.querySelectorAll('video[data-src]').forEach(v=>seen.observe(v))}

/* ---------- photo ---------- */
let pid=0;
async function frame_(){const r=await framePhoto(S.full);P.id=++pid;S.px=S.py=0;$('zoom').value=1;read();stale=3;return r}
async function openPhoto(f){if(!f||exporting||busy)return;if(f.type&&!f.type.startsWith('image/')){await enter(1);return note('That is not a picture. Please choose a JPG or PNG photo.')}busy=true;try{await usePhoto(f)}finally{busy=false}}
async function usePhoto(f){await enter(1);if(result){URL.revokeObjectURL(result.url);result=null}note();setPlay(false);say('Finding your face');track('photo');await new Promise(r=>setTimeout(r,80));
  try{const b=await createImageBitmap(f,{imageOrientation:'from-image'}),ph=await readPhoto(b,say);S.full=false;const r=await frame_();
    $('who').hidden=!ph.faces.length;$('faces').hidden=ph.faces.length<2;$('faces').innerHTML='';
    if(ph.faces.length>1)ph.faces.forEach((q,i)=>{const c=mk(112,112),s=Math.max(q.w,q.h)*1.5;c.getContext('2d').drawImage(ph.src,q.x-s/2,q.y-s*.55,s,s,0,0,112,112);const bt=document.createElement('button');bt.setAttribute('aria-label','Person '+(i+1));bt.setAttribute('aria-pressed',i===0);bt.append(c);bt.onclick=()=>again(()=>{photo.pick=i;press('#faces button',x=>x===bt)});$('faces').append(bt)});
    press('#framing button',b=>b.dataset.f==='0');say('');sec=S.len*.5;go(2);
    note(ph.failed?'The face finder did not load, so the whole picture will be used. Check your connection and add the photo again for a better portrait.':!ph.faces.length?'We could not see a face, so the whole picture will be used. A front-facing photo gives the best portrait.':r.small?'The face in this photo is quite small. It works, but a closer photo will look sharper.':'')}
  catch(e){console.warn(e);say('');note('That photo could not be opened. Please try a JPG or PNG.')}}
async function again(change){if(exporting||busy)return;busy=true;try{await reframe(change)}finally{busy=false}}
async function reframe(change){const was=sec;setPlay(false);change();say('One moment');await new Promise(r=>setTimeout(r,40));try{await frame_()}catch(e){console.warn(e)}say('');sec=S.len*.52||was;setPlay(true)}
$('framing').onclick=e=>{const f=e.target.dataset.f;if(f==null)return;again(()=>{S.full=f==='1';press('#framing button',b=>b===e.target)})};
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>$('file').click());
$('file').onchange=e=>{openPhoto(e.target.files[0]);e.target.value=''};
document.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>enter(b.dataset.try==='3'?3:2));
$('back').onclick=()=>enter(result?4:3,true);
$('gallery').onclick=e=>{const c=e.target.closest('.card');if(!c)return;useFilm(c.dataset.film,true);track('style',c.dataset.film);enter(1);sec=0};
$('uses').onclick=e=>{const c=e.target.closest('[data-use]');if(!c)return;S.picked=false;useStory(c.dataset.use);enter(1);sec=0};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>{if(!exporting)go(0)});

/* ---------- words ---------- */
const nextQ={};
$('tpl').onclick=e=>{const k=e.target.dataset.t;if(!k)return;useStory(k);press('#quotes button',()=>0);sec=0;setPlay(true);if(k==='own')$('l1').focus()};
$('quotes').onclick=e=>{const k=e.target.dataset.q;if(!k)return;const L=QUOTES[k],n=nextQ[k]=k in nextQ?(nextQ[k]+1)%L.length:Math.random()*L.length|0,v=L[n];['l1','l2','l3','l4'].forEach((i,j)=>$(i).value=v[j]);
  $('role').value='Words by '+v[4].split(',')[0].replace('Alfred','Alfred, Lord Tennyson');$('words').value=v.slice(0,4).filter(Boolean).join(' ')+' ';S.tpl='';read();if(!S.picked)useFilm(SUITS[k]);mark();press('#quotes button',b=>b.dataset.q===k);keep();stale=3;sec=0;setPlay(true);note(`Tap ${k} again for another line.`)};
$('go2').onclick=()=>go(3);$('steps').onclick=e=>{const n=+e.target.dataset.go;if(n)go(n)};

/* ---------- film ---------- */
$('films').onclick=e=>{const c=e.target.closest('.card');if(!c)return;useFilm(c.dataset.film,true);track('style',film.id);sec=S.len*(film.form?film.form[0]/20*.55:.12);setPlay(true)};
$('dice').onclick=()=>{const l=FILMS.filter(f=>f.id!==S.film),f=l[Math.random()*l.length|0];useFilm(f.id,true);sec=S.len*.12;setPlay(true);document.querySelector(`#films [data-film=${f.id}]`).scrollIntoView({block:'nearest',inline:'center',behavior:calm?'auto':'smooth'})};
document.addEventListener('input',e=>{const i=e.target.id;if(i==='pos')return seek(+e.target.value*S.len);if(i==='file'||i==='post'||!P)return;
  const p=sec/S.len;read();if(i==='len')sec=p*S.len;if(e.target.name==='shape'){resize(pq);stale=3}else stale=Math.max(stale,['words','name','cols'].includes(i)?3:e.target.name==='grade'||['zoom','cut','exp','con'].includes(i)?2:1);if(['len','l1'].includes(i)&&playing)sound();keep();note()});
document.addEventListener('focusin',e=>{const a=e.target.dataset?.line;if(a!=null&&!exporting&&P){if(playing)resume=true;setPlay(false);const C=film.caps[a];seek((a==='4'?19.6:a==='5'?(film.form?film.form[1]:10):mix(C[0],C[1],.72))/20*S.len)}});
document.addEventListener('focusout',e=>{if(e.target.dataset?.line!=null)setTimeout(()=>{if(resume&&document.activeElement?.dataset?.line==null){resume=false;if(!exporting&&step>0&&step<4)setPlay(true)}},150)});
$('play').onclick=()=>{resume=false;setPlay(!playing)};$('export').onclick=exportFilm;$('cancel').onclick=()=>{if(exporting)exporting.stop=true};
const HI={on:'<svg viewBox="0 0 20 20"><path d="M3 7.500v5h3.500L11 17V3L6.500 7.500zM13.500 6.200a5 5 0 0 1 0 7.600l1 1.300a6.700 6.700 0 0 0 0-10.200z"/></svg>',off:'<svg viewBox="0 0 20 20"><path d="M3 7.500v5h3.500L11 17V3L6.500 7.500zM13 8l1-1 2 2 2-2 1 1-2 2 2 2-1 1-2-2-2 2-1-1 2-2z"/></svg>'};
const setHear=h=>{hear=h;$('hear').innerHTML=h?HI.on:HI.off;$('hear').setAttribute('aria-pressed',h);$('hear').setAttribute('aria-label',h?'Turn preview sound off':'Turn preview sound on');h?sound():hush()};setHear(false);$('hear').onclick=()=>setHear(!hear);
$('cover').onclick=()=>{setPlay(false);resize(1);draw(11.4/20*S.len,5,.016);cv.toBlob(b=>{resize(pq);stale=1;setPlay(true);save(b,'cover.png')},'image/png')};
addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body&&step>0&&step<4){e.preventDefault();setPlay(!playing)}});
addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('over')});addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('over')});addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('over');openPhoto(e.dataTransfer.files[0])});

/* ---------- sharing ---------- */
const shareText=()=>`I gave a website one photo and a few honest lines. It built my face out of my own words.\n\nFree, in your browser, no sign-up: ${SITE.url()||SITE.name}\n${SITE.hashtag}`;
const pageText=()=>`This turns your photo and your own words into a short film. ${SITE.hashtag}`;
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{return false}};
$('save').onclick=()=>save(result.blob,result.name);$('edit').onclick=()=>go(3);$('fresh').onclick=()=>{go(1);$('file').click()};
$('share').onclick=()=>{track('share',film.id);navigator.share({files:[new File([result.blob],result.name,{type:'video/mp4'})],text:$('post').value}).catch(e=>{if(e.name!=='AbortError')note('Sharing did not work here. Save the video instead.')})};
$('copy').onclick=async()=>{if(await copy($('post').value))note('Caption copied');else{$('post').select();note('Press Ctrl + C to copy')}};
const LINKS={linkedin:t=>'https://www.linkedin.com/feed/?shareActive=true&text='+encodeURIComponent(t),whatsapp:t=>'https://wa.me/?text='+encodeURIComponent(t),x:t=>'https://twitter.com/intent/tweet?text='+encodeURIComponent(t),facebook:()=>'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(SITE.url())};
document.querySelectorAll('[data-net]').forEach(a=>a.addEventListener('click',()=>{const t=a.closest('#s4')?$('post').value:pageText()+(SITE.url()?' '+SITE.url()+'?from='+a.dataset.net:'');a.href=LINKS[a.dataset.net](t);track('share',a.closest('#s4')?film.id:'page');if(a.closest('#s4')){copy(t);note('Save your video first, then attach it to the post. The caption is copied.')}}));
document.querySelectorAll('[data-copylink]').forEach(b=>b.onclick=async()=>{const ok=await copy(SITE.url()||location.href);b.textContent=ok?'Link copied':'Copy failed';setTimeout(()=>b.textContent='Copy link',1800)});

let drag=null;cv.addEventListener('pointerdown',e=>{if(exporting)return;drag=[e.clientX,e.clientY,S.px,S.py];cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const k=B.W/cv.getBoundingClientRect().width*B.k;S.px=drag[2]+(e.clientX-drag[0])*k;S.py=drag[3]+(e.clientY-drag[1])*k;stale=2});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);


/* ---------- start ---------- */
(async()=>{read();setPlay(false);mark();watch();document.body.classList.add('ready');
  const h=location.hash.slice(1);if(filmById(h.replace('film-','')))useFilm(h.replace('film-',''),true);
  const broken=m=>{setTimeout(()=>oops('Films cannot play here.',m,'Got it'),0);document.querySelectorAll('[data-pick],[data-try]').forEach(b=>b.disabled=true)};
  if(!gl)return broken('This browser has its graphics turned off or is too old. Please open the page in a recent Chrome, Edge, Safari or Firefox.');
  try{initGL()}catch(e){console.error(e);return broken('The film engine could not start on this device. Please try another browser or phone.')}
  resize(pq);await loadSample();P.id=0;
  await Promise.race([Promise.all(['700 40px "Hanken Grotesk"','600 40px "Hanken Grotesk"','400 40px "Hanken Grotesk"','700 40px "JetBrains Mono"','500 40px "JetBrains Mono"','400 40px "Instrument Serif"','italic 400 40px "Instrument Serif"','400 40px Anton'].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
  build();sec=S.len*.12;stale=1;document.fonts.ready.then(()=>stale=3);requestAnimationFrame(tick);if(step>0&&step<4&&!calm)setPlay(true);
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;if(exporting)exporting.stop=true;oops('Your device paused the graphics.','This can happen when it is busy. Your words are safe and the film will come back.','Got it')});
  gc.addEventListener('webglcontextrestored',()=>{try{FB=null;gc.width=gc.height=1;initGL();lost=false;resize(pq);build();stale=1;$('oops').hidden=true}catch{oops('The film engine stopped.','Reload the page to carry on. Your words are saved.')}});
  $('oops').hidden=!document.body.hasAttribute('data-backup');self.MOW={ready:true,FILMS,frame(id,t){film=filmById(id);build();setPlay(false);draw(t/20*S.len);return cv}}})();
$('howpic').src=SAMPLE;
