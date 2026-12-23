/* ---------- the words on screen: four lines, then the name ---------- */
const wrap=(s,max)=>{const o=[];let l='';for(const w of s.trim().split(/\s+/)){const n=l?l+' '+w:w;if(l&&g.measureText(n).width>max){o.push(l);l=w}else l=n}if(l)o.push(l);
  if(o.length>1)for(let i=0;i<8;i++){const a=o[o.length-2].split(' '),b=o[o.length-1];if(a.length<2)break;const n=a.at(-1)+' '+b;if(g.measureText(n).width>g.measureText(a.slice(0,-1).join(' ')).width*1.05)break;o[o.length-2]=a.slice(0,-1).join(' ');o[o.length-1]=n}return o};
const inkCol=()=>film.paper?'#1d1916':'#f6f5f3';
function band(yc,h,k){const {W}=B,c=film.paper?'239,231,218':'6,7,8',gd=g.createLinearGradient(0,yc-h,0,yc+h);gd.addColorStop(0,`rgba(${c},0)`);gd.addColorStop(.5,`rgba(${c},${.80*k})`);gd.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gd;g.fillRect(0,yc-h,W,h*2)}
function caption(txt,t,a,b,first){txt=txt.trim();if(!txt||t<a||t>b)return;const {W,H}=B,wide=W>H,ty=film.type,base=wide?50:H>1500?66:56;if(ty==='caps')txt=txt.toUpperCase();
  let fs=base*{sans:1,mono:.80,serif:1.30,caps:1.62}[ty]*(first?1.22:1);g.textAlign='left';g.textBaseline='alphabetic';const font=()=>g.font=`${FACE[ty][2]} ${fs}px ${FACE[ty][1]}`;font();g.letterSpacing=ty==='caps'?'0px':'-0.8px';
  const max=W*(wide?.62:ty==='caps'?.84:.80);let lines=wrap(txt,max);for(let i=0;i<8&&(lines.length>(wide?2:4)||lines.some(l=>g.measureText(l).width>W*.9));i++){fs*=.9;font();lines=wrap(txt,max)}
  const lh=fs*({serif:1.02,caps:1.12}[ty]||1.16),mid=first?(wide?H*.5:H*.46):wide?H*.86:H>1500?H*.765:H*.865,y0=mid-(lines.length-1)*lh/2+fs*.32,gone=ease(seg(t,b-.5,b)),on=ease(seg(t,a,a+.6));
  band(mid,Math.max(fs*3,lines.length*lh*.9),on*(1-gone)*(first?.85:1));g.fillStyle=inkCol();let n=0,tot=lines.join('').length,typed=ty==='mono'?Math.floor(seg(t,a,a+Math.min(1.6,(b-a)*.5))*tot+.001):0;
  lines.forEach((l,i)=>{let x=(W-g.measureText(l).width)/2;const y=y0+i*lh;
    if(ty==='mono'){const p=l.slice(0,Math.max(0,typed-n));g.globalAlpha=1-gone;g.fillText(p,x,y);if(typed-n>=0&&typed-n<=l.length&&(typed<tot||t%.8<.45))g.fillRect(x+g.measureText(p).width+fs*.1,y-fs*.78,fs*.1,fs);n+=l.length}
    else for(const w of l.split(' ')){const step=ty==='caps'?.13:ty==='serif'?.15:.11,dur=ty==='caps'?.22:ty==='serif'?1.1:.6,p=out(seg(t,a+n*step,a+n*step+dur));g.globalAlpha=p*(1-gone);
      if(ty==='caps'&&p<1){const c=x+g.measureText(w).width/2,z=1+(1-p)*.55;g.save();g.translate(c,y-fs*.36);g.scale(z,z);g.fillText(w,x-c,fs*.36);g.restore()}else g.fillText(w,x,y+(ty==='caps'?0:(1-p)*fs*.3));
      x+=g.measureText(w+' ').width;n++}});g.globalAlpha=1;g.letterSpacing='0px'}
function hookTyped(t){const {W,H}=B,fs=W>H?58:62;g.font=`500 ${fs}px ${MONO}`;g.letterSpacing='-1.5px';const lines=wrap(S.l1,W*.78),tot=lines.join(' ').length,n=Math.floor(clamp((t-.35)/1.35)*tot+.001),lh=fs*1.32,wd=Math.max(...lines.map(l=>g.measureText(l).width)),x=(W-wd)/2,z=1+ease(seg(t,2.45,3.1))*.5;let c=n,cx=x,cy=0;
  g.save();g.globalAlpha=1-ease(seg(t,2.5,3.05));g.translate(W/2,H*.45);g.scale(z,z);g.translate(-W/2,-H*.45);g.fillStyle=inkCol();g.textAlign='left';g.textBaseline='middle';
  lines.forEach((l,i)=>{const y=H*.45+(i-(lines.length-1)/2)*lh,p=l.slice(0,Math.max(0,c));if(c>=0){g.fillText(p,x,y);cx=x+g.measureText(p).width;cy=y}c-=l.length+1});
  if(n<tot||t%.9<.5)g.fillRect(cx+fs*.12,(cy||H*.45)-fs*.52,fs*.09,fs*1.04);g.restore();g.letterSpacing='0px'}
let clean=false;                                       // true while drawing thumbnails without text
function captions(t,s){if(clean)return;const {W,H}=B,C=film.caps;
  if(film.hook==='type'){if(t<3.1&&S.l1.trim())hookTyped(t)}else caption(S.l1,t,...C[0],true);
  caption(S.l2,t,...C[1]);caption(S.l3,t,...C[2]);caption(S.l4,t,...C[3]);
  if(B.title&&s.solid>0){const T=B.title,z=1+.03*seg(t,film.title,20);if(film.leave===3)band(B.titleY,T.size*1.9*T.lines.length,s.solid);g.save();g.translate(W/2,B.titleY);g.scale(z,z);g.textAlign='center';g.textBaseline='middle';g.font=`${FACE[film.type][0]} ${T.size}px ${FACE[film.type][1]}`;g.fillStyle=inkCol();g.globalAlpha=s.solid;T.lines.forEach((l,i)=>g.fillText(l,0,(i-(T.lines.length-1)/2)*T.lh));
    const r=ease(seg(t,film.title+.65,film.title+1.45));if(S.role.trim()&&r>0){let fs=W>H?34:42;const f=()=>g.font=`400 ${fs}px ${film.type==='mono'?MONO:SANS}`;f();fs*=Math.min(1,W*.84/g.measureText(S.role).width);f();g.fillStyle=film.paper?'#5b5249':'#c9c9c7';g.globalAlpha=r;g.fillText(S.role,0,T.lines.length*T.lh/2+fs*1.25+(1-r)*14)}g.restore();g.globalAlpha=1}
  if(S.credit&&t>17.6){const r=ease(seg(t,18.4,19.2)),fs=W>H?24:30;g.font=`500 ${fs}px ${SANS}`;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=film.paper?'#5b5249':'#a9a9a6';g.globalAlpha=r;g.fillText(SITE.credit(),W/2,H*(W>H?.95:H>1500?.915:.95));g.globalAlpha=1}}
