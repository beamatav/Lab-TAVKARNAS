import Panel from './robot-panel.js?v=25p1';
// The 2D editor below the tabs owns only its own user-created track.
const live=$('studioLive'),editor=$('localEditor'),tab=$('liveTab'),local=$('localTab');
const status=$('connection'),screen=$('map25'),brush=screen.getContext('2d');
const map=new Image(),embedded=parent!==window&&location.origin!=='null';
let route=null,seq=0,lastAck=0,current=null,localOnly=false,watch=0,received=0,probe=0,online=false;
const ui=Panel($('remote25'),request);
function request(action,value){
 if(!route||(!online&&action!=='hello')||(live.hidden&&!['hello','release','state'].includes(action)))return;
 parent.postMessage({type:'TAV_ROBOT_CMD',version:25,visit:route.visit,channel:route.channel,
   robot:current?.selected??0,id:++seq,action,value},location.origin);
}
function mapView(){
 if(!current||!map.naturalWidth||live.hidden)return;
 const w=screen.width,h=screen.height,b=brush;
 b.save();b.setTransform(0,-h/512,w/512,0,0,h);
 b.drawImage(map,0,1536,512,512,0,0,512,512);
 b.restore();
 for(const r of current.robots){
   const x=(1+(r.z+2.4)*510/5.7)*w/512,y=h-(1+(r.x+2.375)*510/3.85)*h/512;
   b.save();b.translate(x,y);b.rotate(-r.heading);
   b.fillStyle=r.id?'#1558be':'#d62b48';b.lineWidth=4;
   b.strokeStyle='#fff';b.beginPath();b.arc(0,0,22,0,Math.PI*2);b.fill();b.stroke();
   if(r.id===current.selected){
     b.strokeStyle='#092b39';b.beginPath();b.arc(0,0,27,0,Math.PI*2);b.stroke();
   }
   b.fillStyle='#fff';b.beginPath();b.moveTo(14,0);b.lineTo(-9,10);b.lineTo(-5,0);b.lineTo(-9,-10);b.closePath();b.fill();
   b.restore();
 }
}
map.onload=mapView;
map.onerror=()=>ui.notice('Tekstur mat gagal dimuat. Buka ulang Studio.');
function stopEditor(){
 if(state==='running')$('pause').click();
 cancelAnimationFrame(raf);prevTime=0;
}
function switchView(show,reason){
 if(show&&!online)return;
 if(show){
   stopEditor();
   if(!map.src)map.src='../assets/textures/lab.png?v=18';
 }else ui.close();
 live.hidden=!show;editor.hidden=show;
 if(online)parent.postMessage({type:'TAV_ROBOT_VIEW',version:25,channel:route.channel,visit:route.visit,local:!show},location.origin);
 tab.setAttribute('aria-pressed',String(show));local.setAttribute('aria-pressed',String(!show));
 status.dataset.online=String(show&&online);
 status.textContent=show?'● Lab 3D Terhubung':(reason||'Latihan lokal 2D · mat lab tetap');
 if(show)paint();
}
function paint(){
 if(!live.hidden&&current){
   ui.show(current.robots[current.selected],current.robots[1-current.selected]);
   mapView();
 }
}
function disconnect(reason){
 ui.release();
 if(online)parent.postMessage({type:'TAV_ROBOT_VIEW',version:25,channel:route.channel,visit:route.visit,local:true},location.origin);
 route=current=null;online=false;probe=0;
 clearInterval(watch);watch=0;stopEditor();
 switchView(false,reason);
 tab.textContent='Coba Lab 3D';tab.disabled=!embedded;
}
function offer(){
 if(embedded)parent.postMessage({type:'TAV_ROBOT_MOUNT',version:25},location.origin);
}
window.addEventListener('message',e=>{
 const m=e.data;
 if(!embedded||e.source!==parent||e.origin!==location.origin||m?.version!==25)return;
 if(m.type==='TAV_ROBOT_OFFER'&&typeof m.channel==='string'&&Number.isSafeInteger(m.visit)&&m.visit>0){
   if(route?.channel===m.channel)return;
   ui.release();online=false;seq=lastAck=0;route=m;current=null;
   probe=0;received=performance.now();tab.disabled=true;
   status.textContent='Menghubungkan ke lab…';request('hello');
   clearInterval(watch);
   watch=setInterval(()=>{
     const t=performance.now();
     if(online&&live.hidden)return;
     if(!online){
       if(t-received>4500)disconnect('Koneksi terputus · latihan 2D');
       return;
     }
     // A slow or suspended renderer can delay animation frames. Confirm
     // the connection through the existing command channel before leaving.
     if(t-received>1300){
       if(!probe){probe=t;ui.release();request('state');}
       else if(t-probe>3200)disconnect('Koneksi terputus · latihan 2D');
     }else if(t-received<750)ui.tick(t);
   },125);
   return;
 }
 if(!route||m.channel!==route.channel)return;
 if(m.type==='TAV_ROBOT_HIDE'){disconnect('Latihan lokal 2D');return;}
 if(m.visit!==route.visit)return;
 if(m.type==='TAV_ROBOT_ACK'){
   if(!Number.isSafeInteger(m.id)||m.id<=lastAck||m.id>seq)return;
   lastAck=m.id;
   if(!m.ok){
     if(!online)disconnect('Lab tidak tersedia · latihan 2D');
     else ui.notice(m.reason||'Perintah ditolak');
     return;
   }
   if(!online&&m.id!==1)return;
 }else if(m.type!=='TAV_ROBOT_DATA'||!online)return;
 if(!Array.isArray(m.robots)||m.robots.length!==2||![0,1].includes(m.selected))return;
 current=m;received=performance.now();probe=0;
 if(!online){
   online=true;tab.disabled=false;tab.textContent='Lab 3D';switchView(!localOnly);
 }else paint();
});
tab.onclick=()=>{localOnly=false;if(!online){offer();return;}received=performance.now();switchView(true);request('state');};
local.onclick=()=>{localOnly=true;switchView(false);};
for(const t of ['keydown','keyup'])window.addEventListener(t,e=>{if(!live.hidden)ui.key(e,t==='keydown');});
window.addEventListener('blur',ui.release);
window.addEventListener('pagehide',()=>disconnect());
document.addEventListener('visibilitychange',()=>{if(document.hidden){ui.release();stopEditor();}});
window.robotStudioRelease=Panel.release;
offer();
