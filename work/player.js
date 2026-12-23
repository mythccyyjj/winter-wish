const root=document.getElementById('winter-wish');
const one=s=>root.querySelector(s);
let canvas=one('.sky canvas');
const stage=one('.sky'), sound=one('[data-sound]'), run=one('[data-run]'), cast=one('[data-cast]'), full=one('[data-full]');
const inline=!full, deer=one('[data-deer]');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let visit=reducedMotion?12:-2.55, repeatVisit=false;
function encore(){
  if(paused)play(false);
  repeatVisit=repeatVisit||visit>=6.85;
  visit=0;hideHint();schedule();
}
deer.addEventListener('click',encore);

let paused=reducedMotion, ctx=null, music=null, musicOn=false, mediaToken=0;
let timer, inView=true, ready=false, low=false, quality=0, slow=0;
let position=0, velocity=0, tilt=0, target=0, pointer=null, hold=null, wishAge=-1;
let phase=.01,time=0,previous=0, animation=0, hasFrame=false, renderer=null;
const mod=(v,m)=>((v%m)+m)%m, clamp=(v,x,y)=>Math.max(x,Math.min(y,v));
let scene=null,playing=false;
function startRenderer(){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
  if(gl){
    try{
      renderer=lightShow(gl,scene.data);
      canvas.addEventListener('webglcontextlost',lost,{once:true});
      if(Math.min(stage.clientWidth||innerWidth,stage.clientHeight||innerHeight)<560&&quality===0){
        quality=1;renderer.budget(2);
      }
      resize();
      return;
    }catch(e){
      console.warn(e.message);
      canvas.removeEventListener('webglcontextlost',lost);
      renderer?.dispose?.();
      useCanvas();
    }
  }else useCanvas();
  resize();
}
function lost(event){
  event.preventDefault();
  useCanvas();resize();
}
function useCanvas(){
  const next=canvas.cloneNode();
  canvas.replaceWith(next);
  canvas=next;
  low=true; quality=0;
  renderer=canvasShow(canvas,scene.data);
}
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h||!renderer)return;
  const ratio=Math.min(Math.max(devicePixelRatio||1,1),2.4,Math.sqrt((low?940000:[2700000,1750000,1040000][quality])/(w*h)));
  canvas.width=Math.max(96,Math.round(ratio*w));
  canvas.height=Math.max(96,Math.round(ratio*h));
  try{
    renderer.resize(canvas.width,canvas.height);
  }catch(e){
    console.warn(e.message);
    if(!low&&quality<2){
      quality=2;renderer.budget(4);
      resize();return;
    }
    if(!low){
      canvas.removeEventListener('webglcontextlost',lost);
      renderer?.dispose?.();
      useCanvas();
      resize();return;
    }
    throw e;
  }
  hasFrame=false; previous=0; schedule();
}
function schedule(){
  if(playing&&!animation&&inView&&!document.hidden)animation=requestAnimationFrame(tick);
}
function tick(now){
  animation=0;
  if(!playing||!inView||document.hidden||!root.isConnected||!renderer)return;
  const ms=previous?Math.max(1,now-previous):0;
  if(low&&ms>0&&ms<28){schedule();return;}
  const dt=ms?Math.min(ms/1000,.25):0;
  previous=now;
  if(!low&&ms&&hasFrame&&!paused){
    slow=Math.max(0,slow+(ms>52?1:ms>41?0:-.8));
    if(slow>15&&quality<2){
      quality++;renderer.budget(quality===1?2:4);
      slow=0;resize();
    }else if(quality===2&&slow>28&&ms>95){
      useCanvas();resize();slow=0;
    }
  }
  if(!paused){
    time+=dt;visit=Math.min(12,visit+dt);
    if(!hold){
      position+=velocity*dt;
      velocity*=Math.exp(-3.8*dt);
      phase=mod(phase+dt*Math.PI/12,Math.PI*2);
    }
    if(wishAge>=0){
      wishAge+=dt;
      if(wishAge>=5.6)wishAge=-1;
    }
  }
  tilt+=(target-tilt)*(1-Math.exp(-dt*7));
  const wish=wishAge<0?0:wishAge/5.6;
  renderer.frame(phase,phase+.1+position,.089+.015*Math.sin(phase)+tilt,wish,1-.059*Math.sin(wish*Math.PI),visit,repeatVisit);
  if(!ready){ready=true;root.classList.add('awake');}
  hasFrame=true;
  if(!paused||Math.abs(target-tilt)>.0002)schedule();
}
function label(btn,on,text){
  btn.setAttribute('aria-pressed',String(on));
  btn.setAttribute('aria-label',text);
  const name=btn.querySelector('span');
  if(name)name.textContent=text;
  if(!inline)btn.title=text;
}
function play(pause){
  paused=pause;previous=0;velocity=0;
  label(run,paused,paused?'继续动画':'暂停动画');
  if(!paused)schedule();
}
function wish(){
  if(paused)play(false);
  if(wishAge<0)wishAge=0;
  hideHint();
  schedule();
}
function hideHint(){root.classList.add('touched');}
function reveal(){
  if(inline)return;
  root.classList.remove('still');
  clearTimeout(timer);
  timer=setTimeout(()=>{if(!hold)root.classList.add('still');},3600);
}
function up(evt){
  if(!hold||evt.pointerId!==hold.id)return;
  const tap=evt.type==='pointerup'&&!hold.moved;
  if(performance.now()-hold.last>100||tap)velocity=0;
  hold=null;target=0;stage.classList.remove('turning');
  if(tap)wish();
  reveal();schedule();
}
stage.addEventListener('pointerdown',evt=>{
  if(hold||!evt.isPrimary||evt.button!==0)return;
  hold={id:evt.pointerId,x:evt.clientX,y:evt.clientY,last:performance.now(),start:position,moved:false};
  velocity=0;stage.setPointerCapture(evt.pointerId);stage.classList.add('turning');
});
stage.addEventListener('pointermove',evt=>{
  if(!hold||evt.pointerId!==hold.id)return;
  const x=evt.clientX-hold.x, y=evt.clientY-hold.y;
  if(Math.hypot(x,y)<6&&!hold.moved)return;
  hold.moved=true;
  hideHint();
  const now=performance.now(),next=hold.start+x*6.2/Math.min(stage.clientWidth,stage.clientHeight);
  velocity=.46*velocity+.54*clamp(1000*(next-position)/Math.max(6,now-hold.last),-5,5);
  hold.last=now;position=next;
  target=clamp(-y/stage.clientHeight*.35,-.115,.094);
  schedule();
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,up);
root.addEventListener('pointermove',reveal);
root.addEventListener('pointerdown',reveal);
root.addEventListener('focusin',reveal);
async function soundToggle(){
  const token=++mediaToken;
  musicOn=!musicOn;
  label(sound,musicOn,musicOn?'关闭音乐':'开启音乐');
  if(!musicOn){music?.stop();return;}
  try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    ctx??=new Audio();
    await ctx.resume();
    if(token!==mediaToken||!musicOn)return;
    music??=createWinterMusic(ctx);
    music.start();
  }catch(e){
    musicOn=false;
    label(sound,false,'音乐不可用');
    console.warn(e.message);
  }
}
sound.addEventListener('click',soundToggle);
cast.addEventListener('click',wish);
run.addEventListener('click',()=>play(!paused));
if(full){
  if(!document.fullscreenEnabled)full.hidden=true;
  full.addEventListener('click',async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await root.requestFullscreen();
    }catch(e){console.warn(e.message);}
  });
  document.addEventListener('fullscreenchange',()=>{
    const on=!!document.fullscreenElement;
    label(full,on,on?'退出全屏':'进入全屏');resize();
  });
  document.addEventListener('keydown',e=>{
    if(!playing||e.altKey||e.metaKey||e.ctrlKey||e.repeat||e.target.closest('button,input'))return;
    if(e.key.toLowerCase()==='e'){editName();return;}
    if(e.key===' '||e.key==='Enter'){e.preventDefault();wish();}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      position+=e.key==='ArrowLeft'?-.32:.32; schedule();
    }
    if(e.key.toLowerCase()==='d')encore();
    if(e.key.toLowerCase()==='m')soundToggle();
    if(e.key.toLowerCase()==='p')play(!paused);
    if(e.key.toLowerCase()==='f'&&!full.hidden)full.click();
    reveal();
  });
}
document.addEventListener('visibilitychange',()=>{
  previous=0;
  if(!document.hidden)schedule();
});
new ResizeObserver(resize).observe(stage);
if(!inline)new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;previous=0;if(inView)schedule();
}).observe(stage);

