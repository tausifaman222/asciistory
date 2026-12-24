/* The 20 films. To add one: copy an entry, give it a new id, and tune its numbers.
   Times run 0-20 and stretch with the chosen length.
   mode  how letters arrive (see the shader in engine.js)      leave  how they go: 0 swarm into the name, 1 wind, 2 fall, 3 stay, 4 rush past, 5 spiral out, 6 switch off
   form  when the face builds      go  when it leaves          caps   when each of the four lines shows
   type  sans | mono | serif | caps                            cam    sway | push | orbit | crane | hand | still */
const FILMS=[
{id:'novel',name:'The Novel',line:'Your words fill the page, then find your face',cat:'Story',grade:'natural',mode:0,leave:0,type:'sans',hook:'type',caps:[[.35,3],[3.9,7.5],[9,12],[12.7,15.6]],title:17.75,snd:'warm',hits:[8.15,15.9,18]},
{id:'galaxy',name:'Galaxy',line:'You, written in a spiral of stars',cat:'Epic',grade:'violet',mode:2,leave:5,type:'sans',form:[5.2,10.4],go:[15.7,18],caps:[[.5,3.6],[4.3,7.4],[9.2,12.2],[12.8,15.5]],cam:'orbit',bg:[.030,.012,.070],title:17.3,snd:'space',hits:[9.4,17.4]},
{id:'ocean',name:'Ocean',line:'A face rises out of a sea of words',cat:'Calm',grade:'teal',mode:5,leave:2,type:'serif',form:[4.6,10.2],go:[15.8,18.2],caps:[[.6,3.8],[4.6,7.8],[9.4,12.4],[13,15.7]],cam:'crane',bg:[.004,.030,.040],title:17.4,snd:'sea',hits:[9.6]},
{id:'heart',name:'Heartbeat',line:'A beating heart opens into a portrait',cat:'Love',grade:'rose',mode:6,leave:0,type:'serif',form:[5.6,9.4],caps:[[.5,3.4],[4,7],[9,12],[12.7,15.6]],cam:'push',bg:[.060,.008,.020],title:17.75,snd:'heart',hits:[8.4,18]},
{id:'rain',name:'Digital Rain',line:'Code falls until it knows you',cat:'Tech',grade:'code',mode:1,leave:2,type:'mono',form:[4.4,9.4],go:[15.8,18],caps:[[.4,3.6],[4.2,7.4],[9,12],[12.8,15.6]],cam:'sway',bg:[0,.020,.008],title:17.2,snd:'pulse',hits:[8.8,17.2]},
{id:'bang',name:'Big Bang',line:'One spark, then everything',cat:'Epic',grade:'warm',mode:3,leave:4,type:'caps',form:[5.4,9],go:[15.8,17.4],caps:[[.3,2.5],[3.5,6.6],[8.8,11.8],[12.4,15.4]],cam:'push',bg:[.050,.018,.004],title:16.9,snd:'drums',hits:[2.6,8.4,16.9]},
{id:'typewriter',name:'Typewriter',line:'Ink on paper, one key at a time',cat:'Story',grade:'natural',mode:13,leave:3,type:'mono',paper:1,form:[2.6,10.2],caps:[[.35,2.6],[4.2,7.6],[10,12.8],[13.4,16.2]],cam:'still',title:17,snd:'keys',hits:[10.4]},
{id:'halo',name:'Orbit',line:'Your words circle you like a planet',cat:'Epic',grade:'silver',mode:14,leave:0,type:'sans',form:[3.8,8.4],caps:[[.5,3.4],[4.2,7.2],[9,12],[12.8,15.6]],cam:'orbit',bg:[.012,.018,.036],title:17.75,snd:'space',hits:[8,18]},
{id:'ember',name:'Embers',line:'Sparks rise and become someone',cat:'Calm',grade:'warm',mode:9,leave:1,type:'serif',form:[4.4,10],go:[15.6,18.6],caps:[[.6,3.8],[4.6,7.6],[9.4,12.4],[12.9,15.5]],cam:'sway',bg:[.050,.016,.003],title:17,snd:'warm',hits:[9.6]},
{id:'glitch',name:'Glitch',line:'A broken signal locks onto you',cat:'Tech',grade:'cold',mode:11,leave:6,type:'mono',form:[4,8.4],go:[15.9,17.2],caps:[[.3,3],[3.8,6.8],[8.8,11.8],[12.4,15.6]],cam:'hand',bg:[.006,.010,.030],title:16.9,snd:'pulse',hits:[3.8,8.3,16.8]},
{id:'wind',name:'Windswept',line:'Letters blow in, and blow away',cat:'Calm',grade:'natural',mode:10,leave:1,type:'serif',form:[3.8,9.2],go:[15.2,18.4],caps:[[.5,3.6],[4.3,7.4],[9.2,12.2],[12.7,15.4]],cam:'sway',bg:[.022,.018,.014],title:16.9,snd:'sea',hits:[9]},
{id:'globe',name:'My World',line:'A world of words turns into you',cat:'Epic',grade:'cold',mode:7,leave:3,type:'sans',form:[5.2,9.6],caps:[[.5,3.6],[4.2,7.2],[9.2,12],[12.6,15.6]],cam:'orbit',bg:[.004,.016,.045],title:16.9,snd:'space',hits:[9,17]},
{id:'split',name:'Split Screen',line:'Fast strips slam into place',cat:'Bold',grade:'silver',mode:15,leave:4,type:'caps',form:[2.4,4.6],go:[16,17.4],caps:[[.2,2.3],[4.9,7.7],[8.6,11.4],[12.2,15.4]],cam:'hand',bg:[.018,.018,.020],title:16.9,snd:'drums',hits:[2.5,4.7,8.6,12.2,16.9]},
{id:'tunnel',name:'Time Tunnel',line:'Fly through your story to meet yourself',cat:'Tech',grade:'violet',mode:8,leave:4,type:'sans',form:[5.6,9.6],go:[15.8,17.6],caps:[[.5,3.6],[4.2,7.4],[9.4,12.2],[12.8,15.5]],cam:'push',bg:[.020,.006,.045],title:17,snd:'pulse',hits:[9,17]},
{id:'stars',name:'Night Sky',line:'Scattered stars gather into one face',cat:'Love',grade:'cold',mode:4,leave:0,type:'serif',form:[5,10.4],caps:[[.6,3.8],[4.6,7.8],[9.6,12.4],[13,15.6]],cam:'crane',bg:[.006,.010,.034],title:17.75,snd:'space',hits:[9.8,18]},
{id:'scan',name:'Face Scan',line:'A line of light prints you into being',cat:'Bold',grade:'teal',mode:12,leave:6,type:'mono',form:[2.8,8.6],go:[16,17.4],caps:[[.3,2.9],[4,7.4],[9,12],[12.6,15.6]],cam:'orbit',bg:[0,.018,.022],title:17,snd:'pulse',hits:[2.8,8.7,17]},
{id:'fireworks',name:'Fireworks',line:'The whole sky celebrates you',cat:'Epic',grade:'warm',mode:17,leave:2,type:'caps',form:[5.4,9.2],go:[15.8,18],caps:[[.3,2.9],[3.7,6.8],[8.9,11.9],[12.5,15.5]],cam:'push',bg:[.030,.010,.030],title:17.1,snd:'drums',hits:[1.6,5.4,8.6,17.1]},
{id:'city',name:'City Lights',line:'A skyline of words wakes up as you',cat:'Bold',grade:'cold',mode:18,leave:1,type:'sans',form:[5.4,10],go:[15.6,18.4],caps:[[.5,3.6],[4.3,7.4],[9.4,12.2],[12.8,15.4]],cam:'crane',bg:[.030,.014,.040],title:17,snd:'pulse',hits:[9.3,17]},
{id:'butterfly',name:'Butterfly',line:'Wings open, and there you are',cat:'Love',grade:'violet',mode:19,leave:5,type:'serif',form:[5.2,10],go:[15.7,18],caps:[[.6,3.8],[4.5,7.6],[9.4,12.4],[12.9,15.5]],cam:'sway',bg:[.032,.010,.046],title:17.3,snd:'warm',hits:[9.2,17.4]},
{id:'helix',name:'Helix',line:'The code you are made of',cat:'Tech',grade:'teal',mode:16,leave:4,type:'mono',form:[4.8,9.6],go:[15.8,17.6],caps:[[.4,3.3],[4.1,7.3],[9.2,12.1],[12.7,15.5]],cam:'orbit',bg:[.002,.020,.030],title:17,snd:'space',hits:[9,17]}
];
let film=FILMS[0];
const filmById=id=>FILMS.find(f=>f.id===id);

/* ---------- camera, light and shape at time t (0..20) ---------- */
function state(t){
  const {W,gh,rad}=B,F=film,named=!!B.title;
  if(F.mode===0){const wd=seg(t,2.2,8),typed=t<2.2?-1:t>7.95?3:.10*seg(t,2.2,3)+.92*Math.pow(wd,1.5),rv=ease(seg(t,7,9.6)),chase=clamp(typed)-.5,a=ease(seg(t,11.4,13.2)),b=ease(seg(t,13,15.4)),calm=1-ease(seg(t,15.7,16.8));
    return{typed,dev:ease(seg(t,8.1,10.6)),form:0,go:0,amp:0,ca:0,lift:ease(seg(t,8.6,11.2)),wall:1,
      yaw:mix(mix(-.46,-.22,wd),Math.sin(t*.55)*.05,rv)*calm+(a*.62-b*1.16)*calm,pitch:mix(.20,0,rv)+(a*-.10+b*.16)*calm,
      dist:mix(mix(.27,.42,ease(wd)),1.08,rv)-.20*ease(seg(t,10.4,14.6))*calm-.035*seg(t,17,20),tx:mix(Math.sin(t*1.1)*W*.20,0,rv),ty:mix(chase*gh-gh*.035,0,rv)-gh*.03*a*calm,
      burst:.55*Math.pow(seg(t,15.6,16.5),2)*(1-ease(seg(t,16.4,17.6))),gather:named?seg(t,16.05,18.35):0,ap:mix(.020,.010,rv)*(1+.6*a*calm),focus:mix(0,rad*.18,ease(seg(t,8.6,11))),
      L:[mix(-.85,.9,ease(seg(t,10.6,15.2)))+.25*Math.sin(t*.7),-.42,.55],fade:clamp(t<3.4?seg(t,2.7,3.4):1)*(named?1:1-ease(seg(t,19,19.9))),solid:named?ease(seg(t,17.75,18.7)):0}}
  const [f0,f1]=F.form,form=seg(t,f0,f1),on=ease(seg(t,f0,f1)),end=1-ease(seg(t,15.6,17)),u=seg(t,f1-1,15.8),u0=seg(t,0,f0);
  let yaw=0,pitch=0,dist=1.1,tx=0,ty=0;
  if(F.cam==='orbit'){yaw=Math.sin(u*Math.PI*2)*.66;pitch=Math.sin(u*Math.PI*3)*.10;dist=mix(1.14,.98,Math.sin(u*Math.PI))}
  else if(F.cam==='push'){yaw=mix(-.34,.40,ease(u));dist=mix(1.22,.74,ease(u))}
  else if(F.cam==='crane'){pitch=mix(.40,-.20,ease(u));yaw=Math.sin(u*Math.PI)*-.46;dist=mix(1.18,.94,u)}
  else if(F.cam==='sway'){yaw=Math.sin(u*Math.PI*1.5-.5)*.50;pitch=.07*Math.sin(u*5);dist=mix(1.16,.88,ease(u))}
  else if(F.cam==='hand'){const s=x=>Math.sin(t*x)+.6*Math.sin(t*x*2.3+1);const cut=t>12.3?1:0;yaw=(cut?-.42:.34)+.05*s(1.3)+.10*seg(t,cut?12.3:f1,cut?16:12.3);pitch=.03*s(1.7);dist=(cut?.72:1.06)-.05*seg(t,cut?12.3:f1,16);tx=5*s(2.1);ty=4*s(1.9)}
  else{dist=mix(.92,1.10,ease(seg(t,f0,f1)));ty=mix(-gh*.16,0,ease(seg(t,f0,f1)))}
  yaw*=on*end;pitch=pitch*on*end;if(F.cam!=='still')dist=mix(1.12,mix(1.1,dist,on),end);
  if(F.mode===5)pitch+=(1-on)*(.16+.03*Math.sin(t*.8));
  if(F.mode===2)dist-=(1-on)*mix(.34,0,u0);
  if(F.mode===8){yaw+=(1-on)*.14*Math.sin(t*.9);pitch+=(1-on)*.12*Math.cos(t*.7)}
  if(F.mode===14)pitch+=.05;
  if(F.leave===3){const s=ease(seg(t,16,18));dist+=s*.42;ty+=s*gh*.115}
  const go=F.go?seg(t,...F.go):0,gl_=F.mode===11?Math.max(1-seg(t,f0,f1+.8),(Math.sin(t*2.1)>.93?1:0)*.5,go>0?.6:0)*.8:0;
  return{typed:F.mode===13?(t<f0?-1:form>=1?3:Math.pow(form,1.15)*1.01):3,dev:3,form:F.mode===13?1:form,go,amp:F.mode===3?Math.max(0,t-2.6):gl_,ca:F.mode===11?.0065*gl_*Math.sin(t*37):F.mode===15?.004*Math.max(0,1-Math.abs(t-4.6)*2):0,
    lift:F.mode===12?ease(seg(t,f1-.8,f1+1.4)):F.mode===13?ease(seg(t,f1-1,f1+1))*.85:1,wall:1,yaw,pitch,dist,tx,ty,burst:F.leave===0?.5*Math.pow(seg(t,15.6,16.5),2)*(1-ease(seg(t,16.4,17.6))):0,gather:F.leave===0&&named?seg(t,16.05,18.35):0,
    ap:F.paper?.002:mix(.013,.009,on),focus:rad*.18*on,L:[mix(-.9,.9,ease(u))+.25*Math.sin(t*.7),F.cam==='crane'?mix(-.9,-.2,u):-.42,.55],
    fade:seg(t,0,.5)*(named||F.leave===1||F.leave===2?1:1-ease(seg(t,19,19.9))),solid:named?ease(seg(t,F.title,F.title+.95)):0}}

function scenePass(t,gain,j=0,taps=8){const s=state(t),u=scene.u,q=B.q,l=Math.hypot(...s.L),G=film.paper?(GR[S.grade]?GR[S.grade].map(x=>1-x*.8):[.9,.93,.97]):GR[S.grade]||[1,.94,.87],f=(n,v)=>u[n]&&gl.uniform1f(u[n],v);
  gl.uniform2f(u.res,B.W,B.H);gl.uniform2f(u.mid,...B.mid);gl.uniform2f(u.tgt,s.tx,s.ty);gl.uniform2f(u.cell,B.cw,B.ch);gl.uniform2f(u.ext,B.gw,B.gh);gl.uniform3f(u.base,...G);gl.uniform3f(u.L,s.L[0]/l,s.L[1]/l,s.L[2]/l);
  gl.uniform1i(u.mode,film.mode);gl.uniform1i(u.leave,film.leave);gl.uniform1i(u.taps,taps);
  for(const k of['typed','dev','lift','yaw','pitch','dist','burst','gather','ap','focus','wall','form','go','amp'])f(k,s[k]);
  f('dpr',q);f('em',B.cw/.6*1.10);f('jit',j);f('T',t);f('gain',gain*(film.leave===3||film.leave===1||film.leave===2||film.leave===5?1:1-s.solid*.9));f('relit',film.paper?0:S.light);f('rad',B.rad);gl.drawArrays(gl.POINTS,0,N)}

/* Draw one finished frame at `sec` seconds. sub > 1 adds motion blur for export. */
function draw(sec,sub=1,shutter=0){
  turn(sec);const k=rate(),[,t]=where(sec),q=B.q,s=state(t);gl.bindVertexArray(vao);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.s.f);gl.viewport(0,0,FB.s.w,FB.s.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
  if(film.mode||t>2.2){gl.useProgram(scene.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.uniform1i(scene.u.tx,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=0;i<sub;i++)scenePass(t+(sub>1?((i+.5)/sub-.5)*shutter*k:0),1/sub,i,sub>1?4:8);gl.disable(gl.BLEND)}
  const pass=(from,to,dx,dy)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,to.f);gl.viewport(0,0,to.w,to.h);gl.bindTexture(gl.TEXTURE_2D,from.t);gl.uniform2f(blurP.u.d,dx,dy);gl.drawArrays(gl.TRIANGLES,0,3)};
  gl.useProgram(blurP.p);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(blurP.u.tx,0);const {s:A,a,b,c,e}=FB;pass(A,a,1/a.w/2,0);pass(a,b,0,1/a.h);pass(b,a,1/a.w,0);pass(a,c,1/c.w,0);pass(c,e,0,1/c.h);pass(e,c,1/c.w,0);pass(c,e,0,1/c.h);
  const u=comp.u;gl.useProgram(comp.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gc.width,gc.height);[[A,'a'],[a,'b1'],[e,'b2']].forEach(([x,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform1i(u[n],i)});gl.activeTexture(gl.TEXTURE0);
  gl.uniform2f(u.res,gc.width,gc.height);gl.uniform1f(u.seed,Math.floor(sec*24)%97);gl.uniform1f(u.fade,1);gl.uniform1f(u.ca,s.ca);gl.uniform1f(u.paper,film.paper||0);gl.uniform3f(u.bg,...(film.bg||[0,0,0]));gl.uniform3f(u.tone,...(GR[S.grade]||[.9,.95,1.1]));gl.drawArrays(gl.TRIANGLES,0,3);
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(gc,0,0);g.setTransform(q,0,0,q,0,0);if(s.fade<1){g.globalAlpha=1-s.fade;g.fillStyle=film.paper?'#efe7da':'#08090a';g.fillRect(0,0,B.W,B.H);g.globalAlpha=1}
  captions(t,s);dissolve(t,sec)}
