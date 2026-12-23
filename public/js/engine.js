/* ---------- renderer ---------- */
const gc=mk(),gl=gc.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
const VS=`layout(location=0) in vec4 home;layout(location=1) in vec4 col;layout(location=2) in vec4 rnd;layout(location=3) in vec4 aim;layout(location=4) in vec3 nrm;
uniform vec2 res,mid,tgt;uniform vec3 base,L;uniform float dpr,em,typed,dev,lift,yaw,pitch,dist,burst,gather,T,gain,ap,focus,relit,rad,wall,form,go,amp;uniform int mode,leave;uniform vec2 cell,ext;
float h1(float x){return fract(sin(x*12.9898+4.1)*43758.5453);}
out vec3 vc;flat out vec3 vg;
void main(){
  const float TAU=6.28318;
  vec2 V2=res/3.22;float vw=min(V2.x,V2.y*.62),vh=V2.y,on=1.,land=1.,d=1.,front=0.,tb=1.,alpha=1.,small=1.;
  vec3 P=vec3(home.xy,aim.z*lift),p=P;
  if(mode==0){
    on=step(home.z,typed);land=clamp((typed-home.z)*20.,0.,1.);land=1.-pow(1.-land,3.);
    d=smoothstep(0.,1.,dev*3.9-length(home.xy-vec2(0.,-rad*.12))/rad*1.35);front=d*(1.-d)*4.;
    p+=(1.-land)*vec3((rnd.x-.5)*120.,(rnd.y-.2)*150.,40.+190.*rnd.z);p.z+=front*46.;
  }else if(mode==13){on=step(home.z,typed);front=0.;
  }else if(mode==12){float ln=mix(-ext.y*.5,ext.y*.5,form),q=home.y-ln;on=step(q,0.);front=exp(-abs(q)/16.)*3.*step(form,.995);d=1.;p.z+=front*20.;
  }else{
    vec3 A=P;float q=rnd.x,s=1.2,c=h1(home.x*.37),c2=h1(home.x*.71+3.),rw=h1(floor(home.y/cell.y)*1.7);
    if(mode==1){float Y=vh*1.3,y=mod(home.y+T*(240.+430.*c)+c*3000.,2.*Y)-Y;A=vec3(home.x,y,(c2-.5)*520.);tb=.10+2.6*pow(fract(home.y/760.+c*5.),7.);q=c*.7+.3*rnd.x;}
    else if(mode==2){float r=vw*(.10+1.45*sqrt(rnd.x)),a=floor(rnd.y*3.)/3.*TAU+r/vw*3.1+(rnd.z-.5)*(.5+rnd.w)+T*.55/(.35+r/vw);A=vec3(cos(a)*r,sin(a)*r*.66+(rnd.w-.5)*26.,-sin(a)*r*.7);A.xy=mat2(.94,.34,-.34,.94)*A.xy;tb=.35+2.2*exp(-r/vw*2.4);q=r/vw*.62;}
    else if(mode==3){vec3 u=normalize(rnd.xyz-.5+1e-4);float b=1.-exp(-amp*3.6);A=u*(6.+vw*2.4*pow(rnd.w,.45)*b);tb=mix(.10,.75,b);small=mix(.45,1.,b);}
    else if(mode==4){float z=mod(rnd.z*2400.+T*150.,2400.)-1750.;A=vec3((rnd.x-.5)*vw*7.,(rnd.y-.5)*vh*4.,z);tb=.10+1.5*step(.72,rnd.w)*(.6+.4*sin(T*3.+rnd.x*60.));q=rnd.w;}
    else if(mode==5){float x=home.x*1.9,z=home.y*1.35-120.,wv=46.*sin(x*.008+T*1.3)+30.*sin(z*.011-T*1.1)+17.*sin((x+z)*.02+T*2.1);A=vec3(x,vh*.46+wv,z);tb=.12+1.0*smoothstep(12.,-74.,wv);q=clamp(home.y/ext.y+.5,0.,1.);}
    else if(mode==6){float t=rnd.x*TAU,r=pow(rnd.y,.36),sn=sin(t),bt=1.+.10*exp(-7.*fract(T*1.15))+.06*exp(-9.*fract(T*1.15-.22));A=vec3(16.*sn*sn*sn,-(13.*cos(t)-5.*cos(2.*t)-2.*cos(3.*t)-cos(4.*t))-1.,(rnd.z-.5)*13.*sqrt(max(1.-r*r,0.)))*vec3(r,r,1.)*vw*.050*bt;tb=.34+.5*r*r*bt*bt;q=rnd.w;}
    else if(mode==7){float lo=home.x/ext.x*TAU+T*.55,la=home.y/ext.y*3.0,R=vw*.88;A=R*vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la));tb=.10+.95*smoothstep(-.3,1.,A.z/R);q=abs(home.y/ext.y)*1.8;}
    else if(mode==8){float z=mod(home.y*2.3+T*560.+1e4,3400.)-2700.,a=home.x/ext.x*TAU+z*.0005+T*.12;A=vec3(cos(a)*vw*1.05,sin(a)*vw*1.05,z);tb=.10+.85*smoothstep(-2700.,200.,z);q=rnd.x;}
    else if(mode==9){float y=vh*1.5-mod(rnd.y*vh*3.+T*(80.+170.*rnd.z),vh*3.);A=vec3(home.x*1.2+sin(T*1.1+rnd.x*30.)*38.,y,(rnd.w-.5)*760.);tb=(.12+1.3*step(.6,rnd.w))*(.55+.45*sin(T*7.+rnd.x*90.));q=.85*(.5-home.y/ext.y)+.15*rnd.x;}
    else if(mode==10){float L=ext.x*1.5,x=mod(home.x+T*(260.+420.*rw)+rw*3000.,L)-L*.5,on2=step(.42,h1(floor(home.y/cell.y)*3.1));A=vec3(x,home.y*1.1+sin(x*.0075+rw*2.+T*1.5)*70.+sin(x*.017-T*2.)*18.,(rw-.5)*720.);tb=(.10+.75*rw)*on2*smoothstep(0.,.25,abs(sin(x*.0045+rw*9.)));q=.8*(home.x/ext.x+.5)+.2*rnd.x;}
    else if(mode==11){float k=floor(T*9.),o=(h1(rw*91.+k)-.5)*vw*2.6*step(.42,h1(rw*17.+k*1.3));A=vec3(home.x+o,home.y,0.);tb=.22+1.6*step(.90,h1(rw*7.+k));q=h1(floor(home.y/cell.y/3.));P.x+=o*amp;P.z+=o*amp*.4;}
    else if(mode==14){float i=floor(rnd.z*3.),R=vw*(1.02+.17*i),a=(home.z*11.+i/3.)*TAU+T*(.62-.15*i),tl=.30-.24*i;A=vec3(cos(a)*R,sin(a)*R*.16+(rnd.y-.5)*16.,sin(a)*R);A.xy=mat2(cos(tl),sin(tl),-sin(tl),cos(tl))*A.xy;A.y+=vh*.05;tb=(.30+.9*smoothstep(-R,R,A.z))*mix(1.,A.z<0.?smoothstep(.50,.72,abs(A.x)/vw):1.,smoothstep(.2,.9,form));if(rnd.w<.14)q=99.;}
    else if(mode==15){float b=floor((home.y+4000.)/(cell.y*7.)),g=mod(b,2.)*2.-1.;A=vec3(home.x+g*vw*4.2,home.y,P.z);tb=1.;q=h1(b*3.3);}
    else if(mode==16){float y=home.y*1.3,st=floor(rnd.x*2.)*3.14159,R=vw*.52;if(rnd.w<.26){y=floor(y/62.)*62.;float a=y/vh*3.4+T*.9,f2=rnd.y*2.-1.;A=vec3(cos(a)*R*f2,y+(rnd.z-.5)*7.,sin(a)*R*f2);tb=.20+.35*smoothstep(-R,R,A.z);}else{float a=y/vh*3.4+T*.9+st;A=vec3(cos(a)*R,y,sin(a)*R)+(rnd.yzw-.5)*30.;tb=.14+1.25*smoothstep(-R*.8,R,A.z);}q=.5-home.y/ext.y;}
    else if(mode==17){float i=floor(rnd.x*9.),tt=T*.42+h1(i*5.3)*3.,k=floor(tt),f2=fract(tt);vec3 C=vec3((h1(i*3.1+k*1.7)-.5)*vw*1.7,-(h1(i*7.7+k*2.3)-.22)*vh*.95,(h1(i+k)-.5)*300.);
      if(f2<.26){float r=f2/.26,tr=rnd.w*.16*r;A=vec3(C.x+(rnd.y-.5)*9.,mix(vh*1.15,C.y,1.-pow(1.-max(r-tr,0.),2.)),C.z);tb=.9*(1.-rnd.w);small=.5;}
      else{float r=(f2-.26)/.74;vec3 u=normalize(rnd.yzw-.5+1e-4);A=C+u*vw*(.36+.40*h1(i*2.9+k))*(1.-exp(-r*5.5))*mix(.82,1.,h1(rnd.y*91.));A.y+=r*r*150.;tb=2.3*pow(1.-r,1.7)*(.65+.35*sin(T*22.+rnd.w*90.));small=.75;}q=rnd.z;}
    else if(mode==18){float w=cell.x*7.,b=floor(home.x*1.22/w),r=h1(b*1.31+2.),H2=vh*(.30+.95*r*r+.12*sin(b*1.9))*smoothstep(0.,1.,T*.42-r*.35),v=home.y/ext.y+.5;A=vec3(home.x*1.22,vh*1.02-v*H2,(h1(b*2.7)-.5)*620.);
      float lit2=step(.60,h1(floor(v*26.)*1.7+floor(home.x*1.22/w*3.)*.9+b*9.1+floor(T*.22+r*3.)));tb=.13+1.10*lit2;if(rnd.w<.05){A=vec3((rnd.x-.5)*vw*4.,-vh*(.1+rnd.y),-300.);tb=.5+.5*sin(T*2.+rnd.z*50.);small=.6;}q=.75*r+.25*rnd.x;}
    else if(mode==19){float a=rnd.x*TAU,s2=sin((2.*a-3.14159)/24.),f2=pow(rnd.y,.36),r=(exp(sin(a))-2.*cos(4.*a)+s2*s2*s2*s2*s2)*f2,X=cos(a)*r*1.35,fl=.08+.80*(.5+.5*sin(T*4.6-abs(X)*.16));A=vec3(X*cos(fl),-sin(a)*r+.55,abs(X)*sin(fl))*vw*.30;A.xy=mat2(.97,.24,-.24,.97)*A.xy;A.xy+=vec3(sin(T*.8)*30.,sin(T*1.7)*34.,0.).xy;tb=(.16+1.15*pow(f2,7.)+.55*step(.86,sin(f2*21.)))*(.55+.45*cos(fl));q=rnd.w;}
    float e=clamp(form*(1.+s)-q*s,0.,1.),k=mode==15?1.-pow(1.-e,4.):e*e*e*(e*(e*6.-15.)+10.);
    p=mix(A,P,k);d=mode==15?1.:k;front=mode==15?0.:k*(1.-k)*1.3;
    if(mode!=15&&mode!=11)p+=sin(k*3.14159)*vec3(rnd.y-.5,rnd.z-.5,.35)*150.;
    small=mix(small,1.,k);
  }
  vec3 nn=nrm;
  if(leave==1){float w=clamp(go*2.-(home.x/ext.x+.5)*.8-rnd.x*.2,0.,1.);p+=vec3(w*w*vw*5.,sin(rnd.y*30.+w*7.)*130.*w-60.*w,(rnd.z-.4)*560.*w);alpha=1.-smoothstep(.55,1.,w);}
  else if(leave==2){float w=clamp(go*1.9-rnd.x*.9,0.,1.);p+=vec3((rnd.y-.5)*130.*w,w*w*vh*3.4,(rnd.z-.5)*200.*w);alpha=1.-smoothstep(.8,1.,w);}
  else if(leave==4){float w=clamp(go*1.5-rnd.w*.5,0.,1.);p.z+=w*w*1700.;p.xy*=1.+w*w*1.4;alpha=1.-smoothstep(.75,1.,w);}
  else if(leave==5){float w=clamp(go*1.6-rnd.w*.6,0.,1.),a=w*w*4.,r=1.+w*w*2.6;p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy*r;p.z+=(rnd.z-.5)*900.*w;alpha=1.-smoothstep(.6,1.,w);}
  else if(leave==6){alpha=step(go*1.02,h1(floor(home.y/cell.y)*2.9)+.001);p.x+=(h1(home.y+floor(T*20.))-.5)*vw*1.2*step(.7,h1(home.y*3.+floor(T*14.)))*step(.02,go);}
  p+=normalize(vec3(home.xy/rad,.8)+(rnd.xyz-.5)*1.6)*burst*rad*(.15+.75*rnd.w*rnd.w);
  float cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch);
  mat3 R=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy);mat3 Q=mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);mat3 V=Q*R;
  p=V*(p-vec3(tgt,0.));vec3 n=V*nrm;
  float m=smoothstep(0.,1.,gather*1.75-rnd.w*.75),a=sin(m*3.14159);m=m*m*(3.-2.*m);
  p=mix(p,vec3(aim.xy,0.),m);
  float w=a*(.9+1.1*rnd.x);p.xy=mat2(cos(w),sin(w),-sin(w),cos(w))*p.xy;p.z+=a*(rnd.y-.35)*620.;
  float F=max(res.y,1350.)*.9,z=F*mix(dist,1.,m)-p.z,k=mix(1.61,1.,m)*F/max(z,F*.04);
  vec2 s=(mid+p.xy*k)/res*2.-1.;gl_Position=on<.5||alpha<.002?vec4(3.,3.,0.,1.):vec4(s.x,-s.y,0.,1.);
  float coc=min(ap*abs(p.z-focus)*k/max(z/F,.08),54.);coc*=1.-m*.85;
  float e=small*em*k*mix(1.,.74+.34*col.a,d)*mix(1.,.62,m),cover=clamp(.52+coc/e*.55,.52,1.);
  float keep=on*step(F*.05,z)*(1.-smoothstep(1.,1.25,max(abs(s.x),abs(s.y))));
  gl_PointSize=keep*e*2.37*cover*dpr;
  float key=max(dot(n,L),0.),rim=pow(clamp(1.-abs(n.z),0.,1.),2.2)*max(dot(n,normalize(vec3(-L.x,.25,-.3))),0.);
  float lit=mix(1.,.07+1.55*key*key,relit),dens=clamp(abs(n.z)*1.5,.22,1.);
  vec3 face=(pow(col.rgb,vec3(1.45))*(pow(col.a,1.45)*lit*1.55)+vec3(.62,.76,1.)*rim*relit*.55*smoothstep(.1,.6,aim.w))*dens;
  vec3 text=base*wall*tb*(mode==0?.24+.22*rnd.x:.42+.25*rnd.x)+base*(1.-land)*1.1*on;
  vc=mix(text,face,d)+base*front*.38;
  vc=mix(vc,mix(base,col.rgb/max(max(col.r,max(col.g,col.b)),.2),.35)*(.42+.5*rnd.z),m);
  vc*=gain*alpha*smoothstep(.05,.22,z/F);
  vg=vec3(home.w,cover,max(log2(118./max(e*dpr*2.37*.92,1.)),0.)+log2(1.+coc*dpr*.42));
}`;
const FS=`uniform sampler2D tx;uniform float jit;uniform int taps;in vec3 vc;flat in vec3 vg;out vec4 o;
void main(){vec2 c=vec2(mod(vg.x,16.),floor(vg.x/16.)),u=.5+(gl_PointCoord-.5)*vg.y;float lod=clamp(vg.z,0.,4.5),a=0.;
 if(lod<1.05)a=textureLod(tx,(c+u)/16.,lod).r;else{float q=exp2(lod)*.62/128.;for(int i=0;i<taps;i++){float t=float(i)*2.39996+jit*1.7,k=sqrt((float(i)+.5)/float(taps))*q;vec2 w=clamp(u+vec2(cos(t),sin(t))*k*1.5,.02,.98);a+=textureLod(tx,(c+w)/16.,max(lod-1.2,0.)).r;}a/=float(taps);vec2 e=smoothstep(0.,.12,gl_PointCoord)*smoothstep(0.,.12,1.-gl_PointCoord);a*=e.x*e.y;}o=vec4(vc*a,1.);}`;
const QV=`out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0.,1.);}`;
const BF=`uniform sampler2D tx;uniform vec2 d;in vec2 u;out vec4 o;void main(){vec3 s=texture(tx,u).rgb*.1964;s+=(texture(tx,u+d*1.41).rgb+texture(tx,u-d*1.41).rgb)*.2969;s+=(texture(tx,u+d*3.29).rgb+texture(tx,u-d*3.29).rgb)*.0945;s+=(texture(tx,u+d*5.18).rgb+texture(tx,u-d*5.18).rgb)*.0104;o=vec4(s,1.);}`;
const CF=`uniform sampler2D a,b1,b2;uniform vec2 res;uniform float seed,fade,ca,paper;uniform vec3 tone,bg;in vec2 u;out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 c=u-.5;float r=dot(c,c);vec2 s=c*r*.0045+vec2(ca,0.);
 vec3 x=vec3(texture(a,u+s).r,texture(a,u).g,texture(a,u-s).b);
 x+=texture(b1,u).rgb*.12+texture(b2,u).rgb*.20;
 x=x*(2.51*x*.6+.03)/(x*(2.43*x*.6+.59)+.14)*1.12;
 if(paper>.5){vec3 pc=vec3(.945,.918,.868)*(1.-r*.16);pc*=1.-.05*h(floor(gl_FragCoord.xy*.7));x=pc*exp(-x*2.1);x+=(h(gl_FragCoord.xy+seed)-.5)*.018;o=vec4(x*fade,1.);return;}
 x+=bg*(1.-smoothstep(0.,.42,r));
 x+=tone*(.014+.012*(1.-u.y));x*=1.-r*.62;x*=fade;
 x=pow(max(x,0.),vec3(1./1.12));
 float n=h(gl_FragCoord.xy+seed*61.7)+h(gl_FragCoord.xy*1.3+seed*17.1)-1.;x+=n*(.016+.02*sqrt(max(x.g,0.)));
 o=vec4(x,1.);}`;
let scene,blurP,comp,atlas,buf={},vao,N=0,B={},FB=null,HDR=false;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
function initGL(){HDR=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('OES_texture_float_linear');
  scene=prog(VS,FS);blurP=prog(QV,BF);comp=prog(QV,CF);vao=gl.createVertexArray();gl.bindVertexArray(vao);
  [['home',4],['col',4],['rnd',4],['aim',4],['nrm',3]].forEach(([n,k],i)=>{buf[n]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf[n]);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,0,0)});gl.bindVertexArray(null);
  atlas=gl.createTexture()}
const fill=(n,a)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buf[n]);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW)};
function target(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);HDR?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
function resize(q){const [W,H]=S.shape.split('x').map(Number),w=Math.round(W*q/2)*2,h=Math.round(H*q/2)*2;B.q=q;$('frame').style.setProperty('--r',W/H);if(gc.width===w&&gc.height===h&&FB)return;
  cv.width=gc.width=w;cv.height=gc.height=h;if(FB)for(const f of Object.values(FB)){gl.deleteTexture(f.t);gl.deleteFramebuffer(f.f)}
  const d=k=>[Math.ceil(w/k),Math.ceil(h/k)];FB={s:target(w,h),a:target(...d(4)),b:target(...d(4)),c:target(...d(16)),e:target(...d(16))}}

/* ---------- letters ---------- */
const MONO='"JetBrains Mono",Consolas,Menlo,monospace',SANS='"Hanken Grotesk",system-ui,sans-serif',SERIF='"Instrument Serif",Georgia,serif',CAPS='Anton,Impact,sans-serif';
const FACE={sans:[700,SANS,600],mono:[700,MONO,500],serif:[400,SERIF,'italic 400'],caps:[400,CAPS,400]},titleText=()=>on<count()-1?'':film.type==='caps'?S.name.trim().toUpperCase():S.name.trim();
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let aim,colr,nr;const split=x=>self.Intl?.Segmenter?[...new Intl.Segmenter().segment(x)].map(y=>y.segment):[...x];
function titleLayout(x,W,H){const [tw,tf]=FACE[film.type],words=titleText().split(/\s+/).filter(Boolean);if(!words.length)return null;const wide=W>H,maxw=W*(wide?.62:.84);x.font=`${tw} 100px ${tf}`;
  const one=titleText(),w1=x.measureText(one).width,lines=(maxw/w1*100>=W*.105||words.length===1)?[one]:words.length===2?words:[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')];
  const size=Math.min(maxw/Math.max(...lines.map(l=>x.measureText(l).width))*100,W*(wide?.11:.2));return{lines,size,lh:size*1.0}}
function build(){
  const [W,H]=S.shape.split('x').map(Number),wide=W>H,gw=W*(wide?1:1.12),gh=wide?H*1.1:Math.min(H*.8,W*1.36),cw=1080*(wide?.92:1.12)/(S.cols*(P.view?1.3:1)),ch=cw*1.44,cols=Math.floor(gw/cw),rows=Math.floor(gh/ch);
  Object.assign(B,{W,H,gw:cols*cw,gh:rows*ch,cw,ch,cols,rows,rad:Math.min(W,gh)*.5,mid:[W/2,wide?H*.47:H>1500?H*.425:H*.44]});N=cols*rows;
  const text=split((S.words.replace(/\s+/g,' ').trim()||[S.l1,S.l2,S.l3,S.l4].join(' ').trim()||'write your story here')+' '),set=[...new Set(text)].slice(0,256),at=new Map(set.map((c,i)=>[c,i])),a=mk(2048,2048),x=a.getContext('2d');
  x.fillStyle='#000';x.fillRect(0,0,2048,2048);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`700 54px ${MONO}`;set.forEach((c,i)=>x.fillText(c,i%16*128+64,(i>>4)*128+66,70));
  gl.bindTexture(gl.TEXTURE_2D,atlas);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  const R=rng(7),h=new Float32Array(N*4),rn=new Float32Array(N*4);aim=new Float32Array(N*4);colr=new Float32Array(N*4);nr=new Float32Array(N*3);
  const nm=mk(W/2,H/2),q=nm.getContext('2d',{willReadFrequently:true}),tl=titleLayout(q,W,H),spots=[];B.title=tl;
  if(tl){q.font=`${FACE[film.type][0]} ${tl.size/2}px ${FACE[film.type][1]}`;q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';tl.lines.forEach((l,i)=>q.fillText(l,W/4,H/4+(i-(tl.lines.length-1)/2)*tl.lh/2));const d=q.getImageData(0,0,W/2,H/2).data;for(let i=0;i<d.length/4;i++)if(d[i*4+3]>128)spots.push(i);for(let i=spots.length-1;i>0;i--){const j=R()*(i+1)|0;[spots[i],spots[j]]=[spots[j],spots[i]]}}
  B.titleY=H*(film.leave===3?(wide?.80:.77):wide?.48:.45);
  for(let y=0,i=0;y<rows;y++)for(let c=0;c<cols;c++,i++){h.set([(c+.5-cols/2)*cw,(y+.5-rows/2)*ch,i/N,at.get(text[i%text.length])??0],i*4);rn.set([R(),R(),R(),R()],i*4);
    if(spots.length){const p=spots[Math.floor(i/N*spots.length*7)%spots.length];aim[i*4]=p%(W/2)*2-W/2+R()*2;aim[i*4+1]=(p/(W/2)|0)*2-H/2+R()*2+B.titleY-B.mid[1]}}
  fill('home',h);fill('rnd',rn);paint()}
const GR={natural:null,silver:[.93,.95,1],warm:[1,.80,.58],cold:[.62,.80,1],rose:[1,.60,.70],code:[.36,1,.56],violet:[.80,.66,1],teal:[.45,.95,.92]};
function paint(){
  const {cols,rows,cw,ch,gw,gh,W,H}=B,F=P.face,K=2,ww=cols*K,wh=rows*K,V=P.view,k=(V?Math.max(V.h/gh,V.w/W):Math.max(F.h/(gh*(W>H?.35:.36)),F.w/(W*(W>H?.4:.46))))/S.zoom;      // photo pixels per film pixel
  const x0=(V||F).x-gw/2*k-S.px,y0=(V||F).y-gh*(V?.5:.46)*k-S.py;B.k=k;
  const wk=mk(ww,wh),x=wk.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,ww,wh);x.imageSmoothingQuality='high';
  const s=1/k/cw*K;x.setTransform(s,0,0,1/k/ch*K,-x0*s,-y0/k/ch*K);x.drawImage(P.src,0,0);const d=x.getImageData(0,0,ww,wh).data;
  const n=ww*wh,l=new Float32Array(n),mask=new Float32Array(N),z=new Float32Array(N);for(let i=0;i<n;i++)l[i]=(.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2])/255;
  const bil=(A,u,v)=>{u=clamp(u*P.dw-.5,0,P.dw-1.001);v=clamp(v*P.dh-.5,0,P.dh-1.001);const a=u|0,b=v|0,f=u-a,e=v-b,o=b*P.dw+a;return mix(mix(A[o],A[o+1],f),mix(A[o+P.dw],A[o+P.dw+1],f),e)};
  const fz=bil(P.D,F.x/P.w,F.y/P.h),piv=fz-F.w/P.w*.42,hist=[];
  for(let y=0,i=0;y<rows;y++)for(let c=0;c<cols;c++,i++){const u=(x0+(c+.5)*cw*k)/P.w,v=(y0+(y+.5)*ch*k)/P.h,ins=u>0&&u<1&&v>0&&v<1;let m=ins?1:0;if(ins){if(S.cut)m=clamp(bil(P.M,u,v)*1.4-.2);m*=clamp(u*14)*clamp((1-u)*14)*clamp((1-v)*7)}
      m*=1-ease(((y+.5)/rows-(V?.93:.80))/(V?.07:.2));mask[i]=m;z[i]=ins||v>=1?(bil(P.D,clamp(u),clamp(v))-piv)*P.w/k:-F.w*.4/k;if(m>.5){const q=l[(y*K)*ww+c*K];hist.push(q);if(Math.hypot((x0+(c+.5)*cw*k-F.x)/F.w,(y0+(y+.5)*ch*k-F.y)/F.h)<.6)hist.push(q,q,q)}}
  const zs=box(z,cols,rows,1);hist.sort((a,b)=>a-b);const lo=hist[hist.length*.01|0]??0,hi=Math.max(lo+.15,hist[hist.length*.985|0]??1);
  const big=box(l,ww,wh,Math.round(cols*.05)),fine=box(l,ww,wh,2),G=GR[S.grade];
  for(let y=0,i=0;y<rows;y++)for(let c=0;c<cols;c++,i++){let a=0,r=0,gg=0,b=0,w=0,f=0;for(let j=0;j<K;j++)for(let e=0;e<K;e++){const o=(y*K+j)*ww+c*K+e;a+=l[o];w+=big[o];f+=fine[o];r+=d[o*4];gg+=d[o*4+1];b+=d[o*4+2]}
    const q=K*K;a/=q;w/=q;f/=q;let v=clamp((a+(a-w)*.28+(a-f)*1.1-lo)/(hi-lo),0,1.1);v=film.paper?Math.min(1.15,(.10+Math.pow(1-clamp(v),.95*S.con)*1.5)*S.exp*mask[i]):Math.pow(v,1.25*S.con)*S.exp*mask[i];const mx=Math.max(r,gg,b,1),o=i*4;
    if(film.paper){const k=G?G.map(x=>1-x*.8):[.90,.93,.97];colr[o]=k[0];colr[o+1]=k[1];colr[o+2]=k[2]}else if(G){colr[o]=G[0];colr[o+1]=G[1];colr[o+2]=G[2]}else{colr[o]=mix(1,r/mx,.92);colr[o+1]=mix(1,gg/mx,.92);colr[o+2]=mix(1,b/mx,.92)}colr[o+3]=v;
    aim[o+2]=zs[i];aim[o+3]=mask[i];
    const X=(zs[i-(c?1:0)]-zs[i+(c<cols-1?1:0)])/(2*cw),Y=(zs[i-(y?cols:0)]-zs[i+(y<rows-1?cols:0)])/(2*ch),len=Math.hypot(X,Y,1);nr[i*3]=X/len;nr[i*3+1]=Y/len;nr[i*3+2]=1/len}
  fill('col',colr);fill('aim',aim);fill('nrm',nr)}

