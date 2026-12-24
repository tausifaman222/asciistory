/* ---------- export ---------- */
const say=(m,p)=>{$('busy').hidden=!m;$('busyt').textContent=m||'';$('busyp').hidden=p==null;if(p!=null)$('busyp').value=p;$('cancel').hidden=!exporting};
const note=(m,undo)=>{$('msg').textContent=m||'';$('undo').hidden=!undo;$('undo').onclick=undo?()=>{undo();note('Your words are back.')}:null};
const saver=self.claude?.use?claude.use('downloads').catch(()=>null):Promise.resolve(null);
async function save(blob,name){note();track('save',film.id);const d=await saver;
  if(d)try{await d.save({filename:name,data:blob});return note('Saved')}catch(e){return note(e?.code==='declined'?'Not saved. Press save to try again.':'That did not save. Please try again.')}
  if(self.claude)return note('Saving is not available in this view.');
  if(INAPP){const f=new File([blob],name,{type:'video/mp4'});if(navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return note('If it did not save, open this page in your own browser.')}catch(e){if(e.name==='AbortError')return}inApp(true)}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
  note(INAPP?'Nothing saved? Open this page in your own browser and make it again there.':'Check your downloads.')}
let result=null;
/* Browsers slow timers in background tabs. Messages are not slowed, so films keep rendering while you look elsewhere. */
const breathe=(()=>{const c=new MessageChannel(),q=[];c.port1.onmessage=()=>q.shift()?.();return()=>new Promise(r=>{q.push(r);c.port2.postMessage(0)})})();
async function exportFilm(){
  if(result&&result.key===filmKey())return go(4);
  if($('name').value.trim()==='Your name'){go(2);$('name').focus();$('name').select();return note('Add the name to end on, or clear it to end on the portrait.')}
  if(!self.VideoEncoder||!self.VideoFrame)return note('This browser cannot create videos. Please open the page in an up-to-date Chrome, Edge or Safari.');
  setPlay(false);track('create',SC[0].film);const job=exporting={stop:false},back=sec,key=filmKey();$('panel').inert=true;$('ctl').hidden=true;note();let lockd=null;navigator.wakeLock?.request('screen').then(l=>lockd=l).catch(()=>{});let blob=null;
  try{say('Getting ready',0);if(!self.Mp4Muxer)await firstOf(HEAVY.muxer);
    const [W,H]=S.shape.split('x').map(Number),L=+S.len,fps=L>=40?30:+S.fps,total=L*fps;let cfg=null;
    for(const codec of['avc1.64002A','avc1.640028','avc1.4D402A','avc1.42E02A']){const c={codec,width:W,height:H,bitrate:L>=40?10e6:fps>30?22e6:14e6,framerate:fps,latencyMode:'quality',avc:{format:'avc'}};if((await VideoEncoder.isConfigSupported(c).catch(()=>({}))).supported){cfg=c;break}}
    if(!cfg)throw Error('This browser cannot encode MP4 video.');
    const ac_={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192e3};let aud=S.snd&&self.AudioEncoder&&(await AudioEncoder.isConfigSupported(ac_).catch(()=>({}))).supported;job.mute=S.snd&&!aud;
    const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:W,height:H,frameRate:fps},...(aud?{audio:{codec:'aac',sampleRate:48000,numberOfChannels:2}}:{}),fastStart:'in-memory',firstTimestampBehavior:'offset'});let bad=null;
    if(aud){const b=await score(),e=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:x=>bad=x});e.configure(ac_);const l=b.getChannelData(0),r=b.getChannelData(1),n=4800;for(let i=0;i<b.length;i+=n){const m=Math.min(n,b.length-i),d=new Float32Array(m*2);d.set(l.subarray(i,i+m));d.set(r.subarray(i,i+m),m);const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:m,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:d});e.encode(a);a.close()}await e.flush();e.close()}
    const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:x=>bad=x});enc.configure(cfg);resize(1);apply(0);build();snapFor=-1;drawn=-9;const t0=performance.now();let sub=4;
    for(let i=0;i<total;i++){if(job.stop||bad)break;draw(i/fps,sub,.16/fps);const f=new VideoFrame(cv,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});enc.encode(f,{keyFrame:i%(fps*2)===0});f.close();
      while(enc.encodeQueueSize>6&&!bad&&!job.stop)await breathe();if(i%4===0){const el=(performance.now()-t0)/1000,lf=i>12?Math.ceil(el/i*(total-i)):0;say(`Creating your film, ${Math.round(i/total*100)}%${lf?`. About ${lf>90?Math.ceil(lf/60)+' min':lf+' s'} left`:''}`,i/total);if(i===24&&lf>150)sub=2;await breathe()}}
    if(bad)throw bad;if(job.stop)enc.close();else{await enc.flush();enc.close();mux.finalize();blob=new Blob([mux.target.buffer],{type:'video/mp4'})}
  }catch(e){console.warn(e);note('Your film could not be created: '+(e.message||'unknown error')+' Try a shorter film or another browser.')}
  exporting=null;if(/still being made/.test($('oopst').textContent))$('oops').hidden=true;$('panel').inert=false;$('ctl').hidden=false;lockd?.release?.();say('');resize(pq);sec=back;stale=1;
  if(blob){const name=(S.name.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'my')+'-film.mp4';if(result)URL.revokeObjectURL(result.url);result={blob,name,key,url:URL.createObjectURL(blob),mute:job.mute};$('done').src=result.url;track('done',SC[0].film);go(4)}else if(job.stop)note('Stopped. Nothing was saved.');else setPlay(true)}

