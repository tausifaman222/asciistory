// Small helpers and shared state. Files load in order as plain scripts and share one scope: no build step.
const $=i=>document.getElementById(i),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w||1;c.height=h||1;return c};
const cv=$('cv'),g=cv.getContext('2d',{alpha:false});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)},seg=(t,a,b)=>clamp((t-a)/(b-a)),out=x=>1-Math.pow(1-clamp(x),3);
