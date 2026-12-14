// Adapter for the supplied TAV Desktop Engine. Keep an opened desktop per
// workstation so switching seats preserves windows and unsaved documents.
window.TAVComputers = function (desks, teacher, lock, display) {
 const dock=document.createElement('div'), screen=document.createElement('section');
 dock.id='pcDock'; dock.hidden=true;
 dock.innerHTML='<button type="button" id="pcSit"></button>';
 screen.id='pcScreen'; screen.hidden=true;
 screen.innerHTML='<div><strong id="pcLabel"></strong><button type="button" id="pcStand">Berdiri</button></div>';
 document.body.append(dock,screen);
 const desktops=new Map(),sit=dock.firstChild;
 let nearest=null,current=null,epoch=0,bridge=null;
 const stations=desks.map((d,i)=>({x:d.x-d.s*.72,z:d.monitorZ,name:'PC '+String(i+1).padStart(2,'0')}));
 stations.push({x:teacher[0],z:teacher[1],name:'PC Guru'});
 function nearby(x,z,available){
   if(current)return;
   let min=1.52;
   nearest=null;
   if(available)for(const p of stations){
     const distance=Math.hypot(x-p.x,z-p.z);
     if(distance<min){min=distance;nearest=p;}
   }
   if(dock.hidden!==!nearest)dock.hidden=!nearest;
   if(nearest&&sit.textContent!=='Duduk · '+nearest.name)sit.textContent='Duduk · '+nearest.name;
 }
 function enter(){
   if(!nearest||current)return;
   lock();TAVAudio.unlock();
   const seat=nearest;
   current=seat;epoch++;dock.hidden=true;screen.hidden=false;
   document.body.classList.add('atPC');
   document.getElementById('pcLabel').textContent=seat.name+'   /   TAV OS';
   if(!desktops.has(seat)){
     const frame=document.createElement('iframe');
     frame.title=seat.name;frame.allowFullscreen=true;
     desktops.set(seat,frame);
     frame.addEventListener('load',()=>{
       if(!frame.contentWindow.TAVDesktop){
         document.getElementById('pcLabel').textContent='TAV OS tidak tersedia. Periksa folder os/.';
         return;
       }
       frame.contentWindow.TAVDesktop.boot();
       if(current===seat)bridge?.connect(frame,epoch);
     });
     frame.src='./os/TAV-OS-Desktop-Engine-V1.html?v=25';
     screen.append(frame);
   }
   const frame=desktops.get(seat);
   frame.hidden=false;
   if(frame.contentWindow.TAVDesktop)bridge?.connect(frame,epoch);
   frame.focus();
 }
 function leave(){
   if(!current)return;
   bridge?.disconnect();
   desktops.get(current).hidden=true;
   screen.hidden=true;current=null;epoch++;
   document.body.classList.remove('atPC');
   lock();window.focus();
 }
 sit.onclick=enter;
 document.getElementById('pcStand').onclick=leave;
 addEventListener('message',e=>{
   if(!current||e.origin!==location.origin||e.source!==desktops.get(current).contentWindow)return;
   const msg=e.data;
   if(msg?.type==='TAV_TV_OUTPUT'&&current===stations[6]){
     if(msg.action==='reset')display(null);
     if(msg.action==='slide'&&typeof msg.image==='string'&&msg.image.startsWith('data:image/jpeg;base64,')&&msg.image.length<6000000)display(msg.image);
   }
   bridge?.receive(msg,epoch);
 });
 return {nearby,leave,attach(handler){bridge=handler;},get active(){return !!current;}};
};
