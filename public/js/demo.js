/* The moving picture in "How it works": a photo, then words, then the words become the photo. Drawn live, only while it is on screen. */
{const c=$('demo'),x=c.getContext('2d'),W=c.width,H=c.height,STEPS=[0,4,8.2,14],LINES=['They only see','where I am now.','Nobody saw','the nights it took.'];
let t=0,going=false,held=false,prev=0,pic=null,cells=null,sheet=null;const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tabs=[...document.querySelectorAll('[data-demo]')],FX=.485,FY=.405,FW=.43,FH=.40;
/* where the photo sits on the little screen */
const lay=()=>{const h=H*1.02,w=h*pic.width/pic.height;return{x:W/2-w*FX,y:H*.40-h*FY,w,h}};
async function ready(){[pic]=await Promise.all([img(SAMPLE),document.fonts.load('italic 400 40px "Instrument Serif"'),document.fonts.load('700 20px "JetBrains Mono"')]);
  const cw=9,ch=13,cols=Math.ceil(W/cw),rows=Math.ceil(H/ch),s=mk(cols,rows),y=s.getContext('2d',{willReadFrequently:true}),p=lay();y.fillRect(0,0,cols,rows);y.imageSmoothingQuality='high';y.drawImage(pic,p.x/cw,p.y/ch,p.w/cw,p.h/ch);
  const d=y.getImageData(0,0,cols,rows).data,words=LINES.join(' ').replace(/\s/g,'')+'Butoneofthemmademe.',set=[...new Set(words)],R=rng(3);
  sheet=mk(set.length*24,32);const q=sheet.getContext('2d');q.fillStyle='#fff';q.font='700 21px "JetBrains Mono",monospace';q.textAlign='center';q.textBaseline='middle';set.forEach((l,i)=>q.fillText(l,i*24+12,17));
  /* where every letter of the four lines stands, so that the portrait really starts from them */
  const from=[];x.font=FONT;LINES.forEach((l,i)=>{let a=W/2-x.measureText(l).width/2;for(const k of l){const w=x.measureText(k).width;if(k!==' ')from.push([a+w/2,lineY(i)]);a+=w}});
  cells=[];for(let r=0,n=0;r<rows;r++)for(let k=0;k<cols;k++){const o=(r*cols+k)*4,v=Math.pow((d[o]*.3+d[o+1]*.59+d[o+2]*.11)/255,1.75)*1.5;if(v<.05)continue;const f=from[n%from.length];cells.push([f[0],f[1],k*cw+cw/2,r*ch+ch/2,Math.min(1,v),set.indexOf(words[n%words.length])*24,R(),R()]);n++}}
const FONT='italic 400 62px "Instrument Serif",serif',lineY=i=>H*.36+i*74+(i>1?26:0);
const round=(a,b,w,h,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
const label=(s,a,b,f,k,size=24)=>{x.font=`600 ${size}px "Hanken Grotesk",sans-serif`;x.textAlign='center';x.textBaseline='middle';const w=x.measureText(s).width+44;round(a-w/2,b-26,w,52,26,f);x.fillStyle=k;x.fillText(s,a,b+1)};
function show(){const p=lay(),fade=1-ease(seg(t,3.7,4.6));x.globalAlpha=1;x.fillStyle='#08090a';x.fillRect(0,0,W,H);
  if(t<4.7){const z=1.10-.10*ease(seg(t,0,3.4));x.save();x.globalAlpha=fade*seg(t,0,.5);x.translate(W/2,H*.40);x.scale(z,z);x.drawImage(pic,p.x-W/2,p.y-H*.40,p.w,p.h);x.restore();
    const k=ease(seg(t,.6,1.9)),w=mix(W*.94,p.w*FW*1.28,k),h=mix(H*.86,p.h*FH*1.22,k),a=W/2-w/2,b=H*.40-h/2,l=46;x.globalAlpha=fade*seg(t,.4,.9);x.strokeStyle='#fff';x.lineWidth=5;x.lineCap='round';
    for(const[u,v,i,j]of[[a,b,1,1],[a+w,b,-1,1],[a,b+h,1,-1],[a+w,b+h,-1,-1]]){x.beginPath();x.moveTo(u+l*i,v);x.lineTo(u,v);x.lineTo(u,v+l*j);x.stroke()}
    x.globalAlpha=fade*ease(seg(t,2,2.4));label('Face found',W/2,b+h+58,'#f6f3ee','#121110')}
  if(t>4){x.font=FONT;x.textAlign='left';x.textBaseline='middle';x.fillStyle='#f6f3ee';const gone=1-ease(seg(t,8.1,8.7));LINES.forEach((l,i)=>{const n=Math.floor(seg(t,4.5+i*.82,5.3+i*.82)*l.length+.001),a=W/2-x.measureText(l).width/2;x.globalAlpha=gone;x.fillText(l.slice(0,n),a,lineY(i));if(n<l.length&&n>0||(i===3&&n===l.length&&t%.8<.45))x.fillRect(a+x.measureText(l.slice(0,n)).width+5,lineY(i)-26,4,50)})}
  if(t>8){const end=1-ease(seg(t,13.4,14));for(const[a,b,u,v,l,s,r1,r2]of cells){const k=ease(seg(t,8.1+r1*1.1,10.1+r1*1.5));if(k<=0&&t<8.3)continue;const w=Math.sin(k*Math.PI);x.globalAlpha=end*l*seg(t,8.05,8.6)*mix(.75,1,k);const z=mix(1.3,.70,k);x.drawImage(sheet,s,0,24,32,mix(a,u,k)+w*(r2-.5)*190-12*z,mix(b,v,k)-w*(r1*150-30)-16*z,24*z,32*z)}
    x.globalAlpha=end*ease(seg(t,11.6,12.2));const y=H*.90+(1-ease(seg(t,11.6,12.2)))*30;label('Save video',W/2-94,y,'#ff6a4d','#1c0602');label('Share',W/2+106,y,'#f6f3ee','#121110')}
  x.globalAlpha=1;const i=t<4?0:t<8.2?1:2;tabs.forEach((b,j)=>{const me=j===i;if(b.getAttribute('aria-pressed')!==String(me))b.setAttribute('aria-pressed',me);b.style.setProperty('--p',me?seg(t,STEPS[i],STEPS[i+1]):0)})}
function run(now){if(!going)return;const d=Math.min(.1,(now-prev)/1000);prev=now;if(!held){t=(t+d)%14;show()}requestAnimationFrame(run)}
const hold=h=>{held=h;$('demohold').textContent=h?'Play':'Pause'};$('demohold').onclick=()=>hold(!held);
tabs.forEach((b,i)=>b.onclick=()=>{t=quiet?[2.8,7.8,12.8][i]:STEPS[i]+.05;if(cells)show();if(!quiet)hold(false)});
new IntersectionObserver(async([e])=>{const vis=e.isIntersecting;if(vis&&!cells){try{await ready()}catch{return}if(quiet){t=12.8;$('demohold').hidden=true;show()}}if(quiet)return;if(vis&&!going&&cells){going=true;prev=performance.now();requestAnimationFrame(run)}else if(!vis)going=false},{threshold:.15}).observe(c)}
