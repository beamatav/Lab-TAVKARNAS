window.TAVRobotics=function(robots,canvas,computers,resetInput){
 'use strict';
 const sim=TAVRobotDrive.drive(robots);
 const world=document.createElement('div'),entry=document.createElement('button'),quick=document.createElement('button');
 entry.id='rbEntry';entry.textContent='ROBOTICS LAB';quick.id='rbQuick';quick.textContent='■ Stop semua';
 world.id='rbWorld';world.hidden=entry.hidden=quick.hidden=true;
 world.innerHTML=`<div class="rb-nav">
 <button data-view="demo" title="Jalankan kedua robot dari START">Duo</button>
 <select aria-label="Kamera robot"><option value="top">Atas</option><option value="side">Samping</option><option value="follow">Ikuti</option></select>
 <button data-view="reset" title="Reset kamera" aria-label="Reset kamera">⟲</button>
 <button data-view="leave">Keluar</button></div><div id="rbPanel"></div>`;
 document.body.append(entry,quick,world);
 const selector=world.querySelector('select'),panel=TAVRobotPanel(world.lastChild,send);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const camera={eye:[0,0,0],yaw:0,pitch:0,lens:1.35};
 let active=false,selected=0,near=false,inspection=null,orbit=0,tilt=0,zoom=1;
 let last=0,nextRead=0,nextPost=0,changed=false,pc=null,epoch=null,seq=0,pcChoice=0,channel=null;
 let osGain=1,sound=null;
 function readVolume(){
   try{
     const prefs=JSON.parse(localStorage.getItem('tav.os.settings.v1')||'{}');
     osGain=prefs.mute?0:clamp((prefs.master??70)*(prefs.effects??80)/10000,0,1);
   }catch{osGain=1;}
 }
 readVolume();addEventListener('storage',e=>{if(e.key==='tav.os.settings.v1')readVolume();});
 function voice(){
   TAVAudio.unlock();
   const ctx=TAVAudio.context;
   if(!ctx||sound)return;
   const gain=ctx.createGain(),motor=ctx.createOscillator();
   motor.type='triangle';gain.gain.value=0;motor.frequency.value=88;
   motor.connect(gain).connect(TAVAudio.effectsBus);motor.start();sound={ctx,motor,gain};
 }
 function mix(eye){
   if(!sound)return;
   let intensity=0;
   for(const r of robots)if(r.running){
     const dist=Math.hypot(eye[0]-r.x,eye[2]-r.z);
     intensity=Math.max(intensity,Math.min(1,(Math.abs(r.left)+Math.abs(r.right))*.62)*clamp(1-dist/4.1,0,1));
   }
   const {ctx,motor,gain}=sound;
   motor.frequency.setTargetAtTime(70+117*intensity,ctx.currentTime,.065);
   gain.gain.setTargetAtTime(document.hidden?0:intensity*osGain*.071,ctx.currentTime,.07);
 }
 function feedback(){
   voice();
   if(sound&&osGain){
     const {ctx}=sound,t=ctx.currentTime,osc=ctx.createOscillator(),g=ctx.createGain();
     osc.frequency.value=380;osc.frequency.exponentialRampToValueAtTime(250,t+.06);
     g.gain.value=.048*osGain;g.gain.exponentialRampToValueAtTime(.0001,t+.07);
     osc.connect(g).connect(TAVAudio.effectsBus);osc.start();osc.stop(t+.08);
     osc.onended=()=>{osc.disconnect();g.disconnect();};
   }
 }
 function act(id,key,v){
   const ok=sim.command(id,key,v);
   if(!ok)return false;
   changed=true;
   if(key==='start'||key==='stop'||key==='pause')feedback();
   return true;
 }
 function send(key,v){
   if(key!=='select')demo=false;
   if(key==='select'){selected=v;resetView();}
   else if(!act(selected,key,v))panel.notice('Perintah tidak tersedia');
   panel.show(robots[selected]);changed=true;
 }
 function tap(r){
   if(active||computers.active)return;
   selected=r.id;
   if(r.running)act(selected,'pause');
   else {if(r.mode!=='AUTO')act(selected,'mode','AUTO');act(selected,'start');}
 }
 // TAV Desktop is the only host. Each visit mints a new route and each
 // Robot Studio window gets its own channel. Late replies cannot drive a PC.
 function post(type,extra){
   if(!pc)return;
   pc.contentWindow.postMessage({type,version:1,epoch,channel,...extra},location.origin);
 }
 function telemetry(){return sim.snapshot(robots[pcChoice]);}
 const simple=['select','state','defaults','pause','stop','start','release','reset'];
 computers.attach({
   connect(frame,visit){
     pc=frame;epoch=visit;channel=null;seq=0;
     post('TAV_ROBOT_SESSION',{});
   },
   disconnect(){
     if(pc)post('TAV_ROBOT_SLEEP',{});
     sim.release();pc=null;epoch=channel=null;seq=0;
   },
   receive(msg,visit){
     if(!pc||!msg||msg.version!==1||epoch!==visit||msg.epoch!==epoch)return;
     if(msg.type==='TAV_ROBOT_READY'&&typeof msg.channel==='string'&&msg.channel.length<=80){
       sim.release();channel=msg.channel;seq=0;
       post('TAV_ROBOT_DATA',{state:telemetry()});return;
     }
     if(!channel||channel!==msg.channel)return;
     if(msg.type==='TAV_ROBOT_HIDE'){sim.release();channel=null;return;}
     if(msg.type!=='TAV_ROBOT_CMD'||!Number.isSafeInteger(msg.id)||msg.id<=seq)return;
     seq=msg.id;
     const {robot,action,value}=msg;
     const allowed=simple.includes(action)?value===undefined:['config','mode','drive'].includes(action);
     let ok=false;
     if(allowed&&(robot===0||robot===1)&&(action==='select'||robot===pcChoice)){
       if(action==='select'){sim.release();pcChoice=robot;selected=robot;}
       ok=act(robot,action,value);
     }
     post('TAV_ROBOT_ACK',{id:seq,ok,state:telemetry(),reason:ok?'':'Pilihan, status, atau nilai ditolak'});
   }
 });
 function resetView(){orbit=tilt=0;zoom=1;changed=true;}
 function open(){
   if(!near||active||computers.active)return;
   if(inspection)selected=inspection.id;
   const p=sourceView;
   camera.eye[0]=p.x;camera.eye[1]=p.y;camera.eye[2]=p.z;
   camera.pitch=p.pitch;camera.yaw=p.yaw;camera.lens=p.lens;
   active=true;resetInput();voice();resetView();selector.value=inspection?'follow':'top';
   entry.hidden=quick.hidden=true;world.hidden=false;document.body.classList.add('rb-open');
   panel.show(robots[selected]);canvas.focus();
 }
 const touches=new Map();
 function leave(){
   if(!active)return;
   demo=false;panel.close();sim.release();touches.clear();resetInput();
   world.hidden=true;document.body.classList.remove('rb-open');active=false;changed=true;
 }
 function stopInput(){panel.release();sim.release();touches.clear();last=0;
   if(sound)sound.gain.gain.setTargetAtTime(0,sound.ctx.currentTime,.025);
 }
 entry.onclick=open;
 quick.onclick=()=>{for(const r of robots)if(r.running)act(r.id,'stop');};
 world.querySelector('[data-view=leave]').onclick=leave;
 world.querySelector('[data-view=reset]').onclick=resetView;
 world.querySelector('[data-view=demo]').onclick=()=>{
   panel.close();
   for(const r of robots){sim.command(r.id,'mode','AUTO');sim.command(r.id,'reset');}
   demo=true;changed=true;
 };
 let demo=false;
 selector.onchange=resetView;
 function onkey(e){
   if(!active)return;
   if(e.target===selector&&e.key.startsWith('Arrow'))return;
   if(e.key==='Escape'){e.preventDefault();leave();return;}
   panel.key(e,e.type==='keydown');
 }
 addEventListener('keydown',onkey,true);addEventListener('keyup',onkey,true);
 addEventListener('blur',stopInput);
 document.addEventListener('visibilitychange',()=>{
   stopInput();
 });
 function gap(){
   const a=touches.values(),p=a.next().value,q=a.next().value;
   return Math.max(5,Math.hypot(p.x-q.x,p.y-q.y));
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!active||touches.size>=2)return;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
   const p=touches.get(e.pointerId);if(!p||!active)return;
   const two=touches.size===2,dist=two?gap():0;
   if(!two){orbit+=(e.clientX-p.x)*.006;tilt=clamp(tilt-(e.clientY-p.y)*.005,-1,1);}
   p.x=e.clientX;p.y=e.clientY;
   if(two)zoom=clamp(zoom*gap()/dist,.75,2.5);
   changed=true;
 });
 for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,e=>touches.delete(e.pointerId));
 canvas.addEventListener('wheel',e=>{
   if(active){e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.75,2.5);changed=true;}
 },{passive:false});
 const sourceView={};
 function remember(eye,yaw,pitch,lens){
   if(active)return;
   sourceView.x=eye[0];sourceView.y=eye[1];sourceView.z=eye[2];sourceView.yaw=yaw;sourceView.pitch=pitch;sourceView.lens=lens;
 }
 function aim(t,aspect){
   const r=robots[selected],top=selector.value==='top',side=selector.value==='side';
   let cx=top?-.45:r.x,cz=top?.45:r.z;
   const az=(top?Math.PI/2:side?-Math.PI/2:Math.PI-r.heading)+orbit;
   const elevation=clamp((top?Math.PI/2:side?.67:.465)-tilt,.17,Math.PI/2);
   const radius=top?2.935:side?2.32:1.28;
   const dx=-radius*Math.cos(elevation)*Math.sin(az),dz=radius*Math.cos(elevation)*Math.cos(az);
   const scale=Math.min(1,dx>0?(2.32-cx)/dx:dx<0?(-2.46-cx)/dx:1,
     dz>0?(4.32-cz)/dz:dz<0?(-2.56-cz)/dz:1);
   const ex=cx+dx*scale,ez=cz+dz*scale,ey=.07+radius*Math.sin(elevation);
   const yaw=az,pitch=-Math.atan2(ey-.07,Math.hypot(dx,dz)*scale);
   const lens=zoom*(top?Math.min(.98,aspect*.86):side?1.8:1.42);
   const f=1-Math.exp(-t*(top||side?10:14)),e=camera.eye;
   const delta=Math.atan2(Math.sin(yaw-camera.yaw),Math.cos(yaw-camera.yaw));
   if(Math.abs(delta)+Math.abs(pitch-camera.pitch)+Math.abs(lens-camera.lens)+
      Math.abs(ex-e[0])+Math.abs(ey-e[1])+Math.abs(ez-e[2])>.00005)changed=true;
   e[0]+=(ex-e[0])*f;e[1]+=(ey-e[1])*f;e[2]+=(ez-e[2])*f;
   camera.yaw+=delta*f;
   camera.pitch+=(pitch-camera.pitch)*f;camera.lens+=(lens-camera.lens)*f;
 }
 function tick(t,x,z,available,inspected,eye,aspect){
   const dt=last?clamp((t-last)*.001,0,.15):0;last=t;
   if(document.hidden)return false;
   if(active)panel.tick(t);
   if(demo&&robots.every(r=>r.state==='READY')){
     demo=false;act(0,'start');sim.command(1,'start');
   }
   sim.advance(dt);
   for(const r of robots)if(r.changed){changed=true;r.changed=false;}
   inspection=inspected;
   near=available&&(!!inspection||x>=-2.6&&x<=1.95&&z>=-2.56&&z<=4.54);
   const hide=active||!near,hideQuick=active||!available||!(robots[0].running||robots[1].running);
   if(entry.hidden!==hide)entry.hidden=hide;
   if(quick.hidden!==hideQuick)quick.hidden=hideQuick;
   if(active)aim(dt,aspect);
   if(t>=nextRead){
     nextRead=t+120;
     if(active)panel.show(robots[selected]);
     if(pc){
       const prefs=pc.contentWindow.TAVDesktop?.settings();
       if(prefs)osGain=prefs.mute?0:clamp((+prefs.master||0)*(+prefs.effects||0)/10000,0,1);
     }
     mix(eye);
   }
   if(channel&&t>=nextPost){nextPost=t+125;post('TAV_ROBOT_DATA',{state:telemetry()});}
   const draw=changed;changed=false;return draw;
 }
 return {tick,tap,remember,stopInput,get active(){return active;},get camera(){return camera;},get selected(){return selected;}};
};
