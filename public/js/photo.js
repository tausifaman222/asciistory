/* ---------- photo: colour, depth and cut-out ---------- */
let P=null;           // {src,w,h,dw,dh,D,M,face:{x,y,w,h}}  D is depth in photo widths
const img=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u});
const px=(i,w,h)=>{const c=mk(w,h),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);return x.getImageData(0,0,w,h).data};
function box(a,w,h,r){const go=(s,n,m,st,sl)=>{const d=new Float32Array(s.length);for(let j=0;j<m;j++){const o=j*sl,at=k=>s[o+(k<0?0:k>=n?n-1:k)*st];let q=0;for(let k=-r;k<=r;k++)q+=at(k);for(let k=0;k<n;k++){d[o+k*st]=q/(2*r+1);q+=at(k+r+1)-at(k-r)}}return d};return go(go(a,w,h,1,w),h,w,w,1)}
async function loadSample(){const c=await img(SAMPLE),d=await img(SDEPTH),dw=200,dh=Math.round(200*c.height/c.width),q=px(d,dw,dh),src=mk(c.width,c.height);src.getContext('2d').drawImage(c,0,0);
  let D=new Float32Array(dw*dh),M=new Float32Array(dw*dh);for(let i=0;i<D.length;i++){const v=q[i*4]/255;M[i]=clamp((v-.03)/.06)*clamp((.90-(i/dw|0)/dh)/.14);D[i]=Math.max(0,(v-.1)/.9)*.745}
  const cutRow=Math.floor(dh*.86);for(let i=cutRow*dw;i<D.length;i++)D[i]=D[i-dw];
  P={src,w:c.width,h:c.height,dw,dh,D:box(D,dw,dh,1),M:box(M,dw,dh,1),face:{x:.485*c.width,y:.405*c.height,w:.43*c.width,h:.40*c.height}}}
/* ---------- finding people: runs on the visitor's device, nothing is uploaded ---------- */
let human=null;
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;if(SRI[u.split('/').pop()]&&/^https:/.test(u)){s.integrity=SRI[u.split('/').pop()];s.crossOrigin='anonymous'}s.onload=ok;s.onerror=()=>{s.remove();no(Error('Could not load '+u))};document.head.append(s)});
async function firstOf(list){let err;for(const u of list.filter(Boolean))try{await script(u);return}catch(e){err=e}throw err}
async function getHuman(){if(human)return human;if(!self.Human)await firstOf(HEAVY.human);
  const off={enabled:false},at=(pkg,f)=>LOCAL?f:`${CDN}@vladmandic/${pkg}/models/${f}`;
  human=new Human.Human({modelBasePath:new URL('models/',document.baseURI).href,backend:'webgl',warmup:'none',cacheModels:false,cacheSensitivity:0,debug:false,filter:off,
    face:{enabled:true,detector:{modelPath:at('human@3.3.6','blazeface.json'),rotation:true,maxDetected:8,minConfidence:.25,iouThreshold:.2,skipFrames:0,skipTime:0},mesh:{enabled:true,modelPath:at('human@3.3.6','facemesh.json')},iris:off,emotion:off,description:off,antispoof:off,liveness:off},
    body:off,hand:off,object:off,gesture:off,segmentation:{enabled:true,modelPath:at('human-models@3.0.4','selfie.json'),ratio:.5,mode:'default'}});return human}
const cutOut=(src,r,max)=>{const k=Math.min(2.5,max/Math.max(r.w,r.h)),c=mk(Math.max(8,Math.round(r.w*k)),Math.max(8,Math.round(r.h*k))),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,r.x,r.y,r.w,r.h,0,0,c.width,c.height);return{c,k}};
const boxOf=m=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<468;i++){const p=m[i];a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}return{x:(a+b)/2,y:(c+d)/2,w:b-a,h:d-c}};
async function facesIn(src,r){const H=await getHuman(),{c,k}=cutOut(src,r,960),res=await H.detect(c);
  return(res.face||[]).filter(f=>f.mesh?.length>=468&&(f.faceScore??1)>.45).map(f=>{const b=boxOf(f.mesh);return{x:b.x/k+r.x,y:b.y/k+r.y,w:b.w/k,h:b.h/k,score:f.faceScore??f.score??.5}}).filter(f=>f.h>f.w*.6&&f.h<f.w*2.6)}
/* A real face is found again when we zoom in on it. Lookalikes (a cat's eye, a knot in wood) are not. */
async function confirm_(src,l){const o=[];for(const f of uniq(l).slice(0,10)){const s=Math.max(f.h,f.w)*3.2,H=await getHuman(),{c,k}=cutOut(src,{x:f.x-s/2,y:f.y-s/2,w:s,h:s},512),q=((await H.detect(c)).face||[]).find(q=>q.mesh?.length>=468&&q.boxScore>.5&&(q.faceScore??1)>.6);if(q){const b=boxOf(q.mesh);o.push({x:b.x/k+f.x-s/2,y:b.y/k+f.y-s/2,w:b.w/k,h:b.h/k,roll:q.rotation?.angle?.roll||0})}}return uniq(o)}
async function personMask(src,r){const H=await getHuman(),{c}=cutOut(src,r,512),t=await H.segmentation(c,H.config);if(!t)return null;const [h,w,ch]=t.shape,d=await t.data(),m=new Float32Array(w*h);for(let i=0;i<m.length;i++)m[i]=d[i*ch+ch-1]/255;t.dispose?.();
  let x0=w,x1=0,y0=h,y1=0,n=0;for(let i=0;i<m.length;i++)if(m[i]>.5){const x=i%w,y=i/w|0;n++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  let hx=0,hn=0;const lim=y0+(y1-y0)*.14;for(let y=y0;y<=lim;y++)for(let x=x0;x<=x1;x++)if(m[y*w+x]>.5){hx+=x;hn++}
  return{share:n/m.length,box:{x:r.x+x0/w*r.w,y:r.y+y0/h*r.h,w:(x1-x0+1)/w*r.w,h:(y1-y0+1)/h*r.h},headX:r.x+(hn?hx/hn:w/2)/w*r.w}}
const uniq=l=>{const o=[];for(const f of l.sort((a,b)=>b.h*b.w-a.h*a.w))if(!o.some(q=>Math.hypot(q.x-f.x,q.y-f.y)<Math.max(q.w,f.w)*.6))o.push(f);return o};
/* Looks at the whole photo first, then closer and closer: the head area of the person, then overlapping tiles, then sideways. */
async function findFaces(src,progress=()=>{}){
  const w=src.width,h=src.height,all={x:0,y:0,w,h},look=async r=>confirm_(src,await facesIn(src,r));let found=await look(all),mask=null;
  const tall=h/w>1.25||w/h>1.4;
  if(!found.length||tall&&Math.max(...found.map(f=>f.h))<h*.09){progress('Looking closer');
    try{mask=await personMask(src,all)}catch{}
    if(mask&&mask.share>.01&&mask.share<.97){const b=mask.box;for(const z of[.34,.22,.5]){const s=Math.max(b.h*z,b.w*.35);const r={x:clamp(mask.headX-s/2,0,Math.max(0,w-s)),y:clamp(b.y-s*.18,0,Math.max(0,h-s)),w:Math.min(s,w),h:Math.min(s,h)};const f=await look(r);if(f.length){found.push(...f);break}}}
    if(!found.length){progress('Searching the whole photo');outer:for(const z of[.5,.3]){const s=Math.min(w,h)*Math.max(z,.12)*(z===.5?1.2:1),st=s*.55;let n=0;for(let y=0;y<h-s*.3;y+=st)for(let x=0;x<w-s*.3;x+=st){if(++n>28)break;const f=await look({x:Math.min(x,w-s),y:Math.min(y,h-s),w:s,h:s});found.push(...f);if(found.length)break outer}if(found.length)break}}}
  return{faces:uniq(found).slice(0,6),mask}}
const turned=(src,a)=>{const c=mk(src.height,src.width),x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(a);x.drawImage(src,-src.width/2,-src.height/2);return c};

let photo=null;       // {src, faces, mask, pick}
async function readPhoto(bitmap,progress){
  const k=Math.min(1,2600/Math.max(bitmap.width,bitmap.height));let src=mk(Math.round(bitmap.width*k),Math.round(bitmap.height*k)),x=src.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#000';x.fillRect(0,0,src.width,src.height);x.drawImage(bitmap,0,0,src.width,src.height);
  let r={faces:[],mask:null};
  try{r=await findFaces(src,progress);const f=r.faces[0];
    if(f&&Math.abs(f.roll)>.8&&Math.abs(f.roll)<2.4){const t=turned(src,f.roll>0?-Math.PI/2:Math.PI/2),q=await findFaces(t,progress);if(q.faces.length){src=t;r=q}}
    else if(!f)for(const a of[Math.PI/2,-Math.PI/2]){const c=turned(src,a),l=await confirm_(c,await facesIn(c,{x:0,y:0,w:c.width,h:c.height}));if(l.length&&Math.abs(l[0].roll)<.8){src=c;r={faces:l,mask:null};break}}
  }catch(e){console.warn('Face search unavailable',e);r.failed=true}
  photo={src,...r,pick:0};return photo}
/* Cut the part of the photo the film needs, at good resolution, and work out its depth. */
async function framePhoto(full){
  const {src}=photo,f=photo.faces[photo.pick],w=src.width,h=src.height;let r={x:0,y:0,w,h};photo.full=false;
  if(full){if(!photo.mask)try{photo.mask=await personMask(src,r)}catch{}const m=photo.mask;let b=m&&m.share>.01&&m.share<.97?m.box:r;if(f&&(photo.faces.length>1||f.x<b.x||f.x>b.x+b.w||f.y<b.y||f.y>b.y+b.h))b={x:f.x-f.h*2.4,y:f.y-f.h*1.1,w:f.h*4.8,h:Math.min(h,f.h*8.4)};
    const p=.06*b.h,x=Math.max(0,b.x-p),y=Math.max(0,b.y-p);r={x,y,w:Math.min(w,b.x+b.w+p)-x,h:Math.min(h,b.y+b.h+p)-y};photo.full=true}
  else if(f){const x=clamp(f.x-f.h*2.7,0,w),y=clamp(f.y-f.h*1.75,0,h);r={x,y,w:Math.min(w,f.x+f.h*2.7)-x,h:Math.min(h,f.y+f.h*3.6)-y}}
  const {c}=cutOut(src,r,1500),want=f&&{x:(f.x-r.x)/r.w*c.width,y:(f.y-r.y)/r.h*c.height},res=await analyse(c,c.width,c.height,want);
  if(full)P.view={x:c.width/2,y:c.height/2,w:c.width*1.25,h:c.height*1.30};
  if(!f){P.view={x:c.width/2,y:c.height/2,w:c.width*1.15,h:c.height*1.35};P.M.fill(1)};
  return{...res,small:!!f&&f.h<70}}
async function analyse(src,w,h,want){
  const dw=180,dh=Math.round(180*h/w),n=dw*dh;let M=new Float32Array(n).fill(1),face=null,mesh=null,tri=null,cutOK=false;
  try{const H=await getHuman(),k=Math.min(1,720/Math.max(w,h)),s=mk(Math.round(w*k),Math.round(h*k));s.getContext('2d').drawImage(src,0,0,s.width,s.height);
    const r=await H.detect(s),f=(r.face||[]).filter(q=>q.mesh?.length>=468).sort((a,b)=>{const d=q=>{const o=boxOf(q.mesh);return want?Math.hypot(o.x/k-want.x,o.y/k-want.y):-o.h};return d(a)-d(b)})[0];if(f?.mesh?.length>=468){mesh=f.mesh.map(p=>[p[0]/k/w*dw,p[1]/k/h*dh,-p[2]/k/w]);tri=H.faceTriangulation;const X=mesh.slice(0,468).map(p=>p[0]*w/dw),Y=mesh.slice(0,468).map(p=>p[1]*h/dh),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),d=Math.max(...Y);face={x:(a+b)/2,y:(c+d)/2,w:b-a,h:d-c}}
    const t=await H.segmentation(s,H.config);if(t){const [sh,sw,ch]=t.shape,d=await t.data(),m=new Float32Array(n);let sum=0;for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){const v=d[(Math.min(sh-1,(y+.5)/dh*sh|0)*sw+Math.min(sw-1,(x+.5)/dw*sw|0))*ch+ch-1]/255;m[y*dw+x]=v;sum+=v}t.dispose?.();if(sum>n*.04&&sum<n*.97){M=box(m,dw,dh,1);cutOK=true}}
  }catch(e){console.warn('Face analysis unavailable',e)}
  /* a real face mesh in the middle, inflated softly out to the silhouette */
  const D=new Float32Array(n),fix=new Uint8Array(n);let back=0,fw=face?face.w/w:.4;
  if(mesh){let lo=1e9;D.fill(-1e9);for(let i=0;i<tri.length;i+=3){const [a,b,c]=[mesh[tri[i]],mesh[tri[i+1]],mesh[tri[i+2]]],den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-6)continue;
      for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<=Math.min(dh-1,Math.ceil(Math.max(a[1],b[1],c[1])));y++)for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));x<=Math.min(dw-1,Math.ceil(Math.max(a[0],b[0],c[0])));x++){
        const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den,q=1-u-v;if(u<-.02||v<-.02||q<-.02)continue;const z=u*a[2]+v*b[2]+q*c[2],i=y*dw+x;if(z>D[i])D[i]=z;fix[i]=1;lo=Math.min(lo,z)}}
    back=lo-.22*fw;for(let i=0;i<n;i++)if(!fix[i])D[i]=back;for(let i=0;i<n;i++)if(fix[i])M[i]=Math.max(M[i],1)}
  const inside=i=>cutOK?M[i]>.5:true,puff=(mesh?.35:1.2)*fw/(dw*dw*fw*fw)*4;
  for(let it=0;it<500;it++)for(let y=0;y<dh;y++)for(let x=it+y&1;x<dw;x+=2){const i=y*dw+x;if(fix[i])continue;if(!inside(i)||(!cutOK&&(x<1||x>dw-2||y<1))){D[i]=back;continue}
    const L=x?D[i-1]:D[i],R=x<dw-1?D[i+1]:D[i],U=y?D[i-dw]:D[i],B=y<dh-1?D[i+dw]:D[i];D[i]+=((L+R+U+B)/4+puff-D[i])*1.7}
  if(!face){let sx=0,sy=0,s=0,t=dh;for(let i=0;i<n;i++)if(M[i]>.5){sx+=i%dw;sy+=i/dw|0;s++;t=Math.min(t,i/dw|0)}face={x:cutOK?sx/s/dw*w:w/2,y:cutOK?Math.min(sy/s,t+dh*.3)/dh*h:h*.45,w:w*.45,h:h*.42}}
  P={src,w,h,dw,dh,D:box(D,dw,dh,1),M,face};return{mesh:!!mesh,cut:cutOK}}

