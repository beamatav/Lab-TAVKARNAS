// All Lab 3D controls wait for the same game-side controller.
// The original local editor is suspended whenever this tab is visible.
(()=>{
 const live=document.querySelector('#studioLive');
 const editor=document.querySelector('#localEditor'),tab=document.querySelector('#liveTab'),local=document.querySelector('#localTab');
 const status=document.querySelector('#connection'),screen=document.querySelector('#map25'),brush=screen.getContext('2d');
 const map=new Image();
 const embedded=parent!==window&&location.origin!=='null';
 let route=null,channel=null,seq=0,current=null,lastAck=0,preferLocal=false,watch=0;
 const ui=TAVRobotPanel(document.querySelector('#remote25'),request);
 function request(action,value){
   if(!channel||live.hidden&&action!=='release')return;
   const robot=action==='select'?value:current?.id??0;
   const msg={type:'TAV_ROBOT_CMD',version:1,epoch:route,channel,id:++seq,robot,action};
   if(action!=='select'&&value!==undefined)msg.value=value;
   parent.postMessage(msg,location.origin);
 }
 function drawMap(r){
   if(!r||!map.naturalWidth||live.hidden)return;
   const w=screen.width,h=screen.height,b=brush;
   b.save();b.setTransform(0,-h/512,w/512,0,0,h);
   b.drawImage(map,0,1536,512,512,0,0,512,512);
   b.restore();
   b.save();
   b.translate((1+(r.z+2.4)*510/5.7)*w/512,h-(1+(r.x+2.375)*510/3.85)*h/512);
   b.rotate(-r.heading);
   b.fillStyle=r.id?'#125cb7':'#d82e47';
   b.strokeStyle='#fff';b.lineWidth=3;
   b.beginPath();b.arc(0,0,22,0,Math.PI*2);b.fill();b.stroke();
   b.fillStyle='#fff';b.beginPath();b.moveTo(16,0);b.lineTo(-10,10);b.lineTo(-5,0);b.lineTo(-10,-10);b.closePath();b.fill();
   b.restore();
 }
 map.onload=()=>drawMap(current);
 function swap(show){
   if(show&&!channel)return;
   if(show){
     if(!map.src)map.src='../assets/textures/lab.png?v=18';
     if(state==='running')document.querySelector('#pause').click();
     cancelAnimationFrame(raf);prevTime=0;
   }else{
     ui.close();
     if(editor.hidden)prevTime=0;
   }
   live.hidden=!show;editor.hidden=show;
   tab.setAttribute('aria-pressed',String(show));local.setAttribute('aria-pressed',String(!show));
   status.textContent=show?'Menunggu data lab…':'Pratinjau lokal · 2D';
   if(show&&current)paint(current);
 }
 function paint(r){
   current=r;
   if(live.hidden)return;
   status.textContent='● Lab terhubung';
   ui.show(r);drawMap(r);ui.tick(performance.now());
 }
 function suspend(){
   ui.release();channel=null;route=null;current=null;
   clearInterval(watch);watch=0;tab.disabled=true;swap(false);
   if(state==='running')document.querySelector('#pause').click();
 }
 let received=0;
 function watchdog(){
   received=performance.now();
   if(!watch)watch=setInterval(()=>{
     if(performance.now()-received>10000){suspend();if(embedded)parent.postMessage({type:'TAV_STUDIO_MOUNT',version:1},location.origin);}
   },2500);
 }
 addEventListener('message',e=>{
   if(!embedded||e.source!==parent||e.origin!==location.origin||e.data?.version!==1)return;
   const m=e.data;
   if(m.type==='TAV_ROBOT_READY'&&typeof m.channel==='string'&&Number.isSafeInteger(m.epoch)){
     route=m.epoch;channel=m.channel;seq=lastAck=0;current=null;
     tab.disabled=false;swap(!preferLocal);watchdog();return;
   }
   if(!channel||m.channel!==channel||m.epoch!==route)return;
   if(m.type==='TAV_ROBOT_HIDE'){suspend();return;}
   if(m.type==='TAV_ROBOT_ACK'){
     if(!Number.isSafeInteger(m.id)||m.id<=lastAck||m.id>seq)return;
     lastAck=m.id;
     if(!m.ok)ui.notice(m.reason);
   }else if(m.type!=='TAV_ROBOT_DATA')return;
   if(m.state){watchdog();paint(m.state);}
 });
 tab.onclick=()=>{preferLocal=false;swap(true);request('state');};
 local.onclick=()=>{preferLocal=true;swap(false);};
 for(const ev of ['keydown','keyup'])addEventListener(ev,e=>{if(!live.hidden)ui.key(e,ev==='keydown');});
 addEventListener('blur',ui.release);
 addEventListener('pagehide',()=>{ui.release();clearInterval(watch);watch=0;cancelAnimationFrame(raf);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ui.release();});
 if(embedded)parent.postMessage({type:'TAV_STUDIO_MOUNT',version:1},location.origin);
})();
