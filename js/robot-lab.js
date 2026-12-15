// One simulation. Only lab.js advances this controller, even while sitting at a PC.
function createRobotics(robots,canvas,computers,clearInput,engine,Panel,pixels){
 const sim=engine.drive(robots,pixels),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const events=new AbortController(),touches=new Map();
 const listen=(el,key,fn,options)=>el.addEventListener(key,fn,{...options,signal:events.signal});
 const entry=document.createElement('button'),quick=document.createElement('button'),world=document.createElement('section');
 entry.id='rbEntry';entry.textContent='ROBOTICS LAB';quick.id='rbQuick';quick.textContent='Stop semua';
 world.id='rbWorld';world.hidden=entry.hidden=quick.hidden=true;
 world.innerHTML='<nav class="rb-nav"><select aria-label="Kamera robot"><option value="observer">Observer</option><option value="top">Top Down</option><option value="follow">Follow</option><option value="inspect">Inspection</option></select><button data-view="home" aria-label="Pusatkan kamera">⟲</button><button data-view="leave">Keluar</button></nav><div id="rbPanel"></div>';
 const selector=world.querySelector('select');
 const panel=Panel(world.lastChild,(action,value)=>{
   if(!send(action,value,selected))panel.notice('Kontrol belum tersedia');
   if(action==='duo'){selector.value='top';center();}
   panel.show(robots[selected],robots[1-selected]);
 });
 const camera={eye:[0,0,0],yaw:0,pitch:0,lens:1};
 let active=false,selected=0,inspection=null,last=0,refresh=0,changed=true;
 let orbit=0,tilt=0,zoom=1,snap=true,voice=null;
 function quiet(){
   if(!voice)return;
   const {motor,gain,ctx}=voice;voice=null;
   try{
     gain.gain.setTargetAtTime(0,ctx.currentTime,.017);
     motor.onended=()=>{motor.disconnect();gain.disconnect();};motor.stop(ctx.currentTime+.07);
   }catch{}
 }
 function mix(eye){
   try{
     const bus=window.TAVAudio,ctx=bus?.context;
     if(!ctx||bus.muted||!bus.effectsBus||document.hidden)return quiet();
     let v=0;
     for(const r of robots)if(r.running){
       const dist=computers.active?1:Math.hypot(eye[0]-r.x,eye[2]-r.z);
       v=Math.max(v,(Math.abs(r.left)+Math.abs(r.right))*.55*clamp(1-dist/5,0,1));
     }
     let p;
     try{p=JSON.parse(localStorage.getItem('tav.os.settings.v1')||'{}');}catch{p={};}
     const volume=p.mute?0:clamp((p.master??70)*(p.effects??80)/10000,0,1);
     if(!v||!volume)return quiet();
     if(!voice){
       const motor=ctx.createOscillator(),gain=ctx.createGain();
       gain.gain.value=0;motor.type='triangle';motor.connect(gain).connect(bus.effectsBus);
       motor.start();voice={motor,gain,ctx};
     }
     voice.motor.frequency.setTargetAtTime(75+170*v,ctx.currentTime,.055);
     voice.gain.gain.setTargetAtTime(v*volume*.083,ctx.currentTime,.04);
   }catch{quiet();}
 }
 const actions=new Set(['start','pause','reset','stop','defaults','duo','stopAll','resetAll','release']);
 function send(action,value,id){
   if(id!==0&&id!==1)return false;
   if(action==='select'){
     if(value!==0&&value!==1)return false;
     sim.release();selected=value;center();
   }else{
     if(id!==selected||!(actions.has(action)?value===undefined:['config','mode','drive'].includes(action)))return false;
     if(!sim.command(selected,action,value))return false;
   }
   changed=true;
   if(!robots.some(r=>r.running))quiet();
   return true;
 }
 const publish=computers.attachRobots({
   data:()=>({selected,robots:robots.map(sim.snapshot)}),
   send,release(){sim.release();quiet();}
 });
 function center(){orbit=tilt=0;zoom=1;snap=true;changed=true;}
 function open(id=selected,view='top'){
   if(active||computers.active)return;
   selected=id;active=true;selector.value=view;clearInput();center();
   try{window.TAVAudio?.unlock();}catch{}
   entry.hidden=quick.hidden=true;world.hidden=false;document.body.classList.add('rb-open');
   panel.show(robots[selected],robots[1-selected]);canvas.focus();
 }
 function suspend(){
   if(active)panel.release();
   sim.release();touches.clear();last=0;quiet();
 }
 function leave(){
   if(!active)return;
   panel.close();suspend();active=false;world.hidden=true;
   clearInput();document.body.classList.remove('rb-open');changed=true;
 }
 entry.onclick=()=>open(inspection?.id??selected,inspection?'inspect':'top');
 quick.onclick=()=>{send('stopAll',undefined,selected);quick.hidden=true;};
 world.querySelector('[data-view=leave]').onclick=leave;
 world.querySelector('[data-view=home]').onclick=selector.onchange=center;
 const key=e=>{
   if(!active)return;
   if(e.key==='Escape'){e.preventDefault();leave();return;}
   if(e.target===selector&&e.key.startsWith('Arrow'))return;
   panel.key(e,e.type==='keydown');
 };
 listen(window,'keydown',key,{capture:true});listen(window,'keyup',key,{capture:true});
 listen(window,'blur',suspend);listen(document,'visibilitychange',suspend);
 function gap(){
   const iter=touches.values(),p=iter.next().value,q=iter.next().value;
   return Math.max(6,Math.hypot(p.x-q.x,p.y-q.y));
 }
 listen(canvas,'pointerdown',e=>{
   if(!active||touches.size>=2)return;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
 });
 listen(canvas,'pointermove',e=>{
   const p=touches.get(e.pointerId);if(!p||!active)return;
   const two=touches.size===2,prev=two?gap():1;
   if(!two){orbit+=(e.clientX-p.x)*.006;tilt=clamp(tilt+(e.clientY-p.y)*.005,-1.2,1.2);}
   p.x=e.clientX;p.y=e.clientY;if(two)zoom=clamp(zoom*gap()/prev,.75,2.4);
   changed=true;
 });
 for(const t of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,t,e=>touches.delete(e.pointerId));
 listen(canvas,'wheel',e=>{
   if(active){e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.75,2.4);changed=true;}
 },{passive:false});
 function aim(dt,aspect){
   const r=robots[selected],mode=selector.value,top=mode==='top',observer=mode==='observer',follow=mode==='follow';
   const cx=top?-.45:r.x,cz=top?.45:r.z;
   const az=(top?Math.PI/2:follow?Math.PI-r.heading:observer?-1.48:-.63)+orbit;
   const elevation=clamp((top?Math.PI/2:observer?.95:follow?.51:.54)+tilt,.21,Math.PI/2);
   const radius=top?2.94:observer?2.33:follow?1.12:.54;
   const dx=-radius*Math.cos(elevation)*Math.sin(az),dz=radius*Math.cos(elevation)*Math.cos(az);
   const scale=Math.min(1,dx>0?(2.32-cx)/dx:dx<0?(-2.43-cx)/dx:1,dz>0?(4.35-cz)/dz:dz<0?(-2.55-cz)/dz:1);
   const x=cx+dx*scale,z=cz+dz*scale,y=.07+radius*Math.sin(elevation);
   const pitch=-Math.atan2(y-.07,Math.hypot(dx,dz)*scale);
   const lens=zoom*(top?Math.min(.99,aspect*.77):observer?1.65:follow?1.55:1.35);
   const f=snap?1:1-Math.exp(-dt*15),e=camera.eye;
   const delta=Math.atan2(Math.sin(az-camera.yaw),Math.cos(az-camera.yaw));
   if(Math.abs(delta)+Math.abs(pitch-camera.pitch)+Math.abs(lens-camera.lens)+
      Math.abs(x-e[0])+Math.abs(y-e[1])+Math.abs(z-e[2])>.00005)changed=true;
   e[0]+=(x-e[0])*f;e[1]+=(y-e[1])*f;e[2]+=(z-e[2])*f;
   camera.yaw+=delta*f;camera.pitch+=(pitch-camera.pitch)*f;camera.lens+=(lens-camera.lens)*f;snap=false;
 }
 function tick(t,x,z,available,inspected,eye,aspect){
   const dt=last?clamp((t-last)*.001,0,.15):0;last=t;
   if(active)panel.tick(t);
   sim.advance(dt);
   for(const r of robots)if(r.changed){r.changed=false;r.poseDirty=changed=true;}
   inspection=inspected;
   const near=available&&(inspected||x>=-2.62&&x<=1.95&&z>=-2.55&&z<=4.5);
   const hide=active||!near;
   if(entry.hidden!==hide)entry.hidden=hide;
   const hideQuick=active||!(robots[0].running||robots[1].running);
   if(quick.hidden!==hideQuick)quick.hidden=hideQuick;
   if(active)aim(dt,aspect);
   if(t>=refresh){
     refresh=t+125;
     if(active)panel.show(robots[selected],robots[1-selected]);
     if(voice||robots[0].running||robots[1].running)mix(eye);
   }
   if(computers.active)publish(t);
   const redraw=changed;changed=false;return redraw;
 }
 document.body.append(entry,quick,world);
 return {tick,open,suspend,camera,get active(){return active;},
   dispose(){leave();quiet();events.abort();computers.attachRobots(null);world.remove();entry.remove();quick.remove();}};
}
createRobotics.release='25p1';
export default createRobotics;
