// V24. One lazily opened desktop per seat. The lab stays accessible if the OS is unavailable.
window.TAVComputers=function(desks,teacher,lock,display,printers){
 const dock=document.createElement('div'),screen=document.createElement('section');
 dock.id='pcDock';dock.hidden=true;
 dock.innerHTML='<button type="button" id="pcSit"></button>';
 screen.id='pcScreen';screen.hidden=true;
 screen.innerHTML='<div><strong id="pcLabel"></strong><button type="button" id="pcStand">Berdiri</button></div><aside id="pcWait" role="status"><span></span><button type="button" hidden>Coba lagi</button></aside>';
 document.body.append(dock,screen);
 const sit=dock.firstChild,label=screen.querySelector('strong'),wait=screen.querySelector('aside'),retry=wait.lastChild;
 const stations=desks.map((d,i)=>({x:d.x-d.s*.72,z:d.monitorZ,name:'PC '+String(i+1).padStart(2,'0')}));
 stations.push({x:teacher[0],z:teacher[1],name:'PC Guru',teacher:true});
 let nearest=null,current=null,visit=0,lastSync=0;
 function nearby(x,z,available){
   if(current)return;
   nearest=null;let min=1.54;
   if(available)for(const p of stations){
     const distance=Math.hypot(x-p.x,z-p.z);
     if(distance<min){min=distance;nearest=p;}
   }
   if(dock.hidden!==!nearest)dock.hidden=!nearest;
   if(nearest&&sit.textContent!=='Duduk · '+nearest.name)sit.textContent='Duduk · '+nearest.name;
 }
 function tell(seat,type,data){
   if(seat===current&&seat.ready)seat.frame.contentWindow.postMessage({type,visit,...data},location.origin);
 }
 function show(seat){
   if(seat!==current)return;
   wait.hidden=seat.ready;
   if(!seat.ready){
     wait.firstChild.textContent=seat.failed?'Desktop gagal dimuat. Periksa os/TAV-OS-Desktop-Engine-V1.html dan koneksi.':'Membuka TAV OS…';
     retry.hidden=!seat.failed;
     return;
   }
   seat.frame.hidden=false;
   tell(seat,'tav:seat',{name:seat.name,teacher:!!seat.teacher,jobs:printers.list()});
   seat.frame.focus();
 }
 function mount(seat){
   const frame=document.createElement('iframe');
   seat.ready=seat.failed=false;
   seat.frame=frame;frame.title=seat.name;frame.allowFullscreen=true;frame.hidden=true;
   const fail=()=>{
     if(seat.frame!==frame||seat.ready)return;
     clearTimeout(timer);seat.failed=true;show(seat);
   };
   const timer=setTimeout(fail,30000);
   frame.addEventListener('error',fail);
   frame.addEventListener('load',()=>{
     if(seat.frame!==frame)return;
     try{
       const desktop=frame.contentWindow.TAVDesktop;
       if(desktop?.release!==24)return fail();
       desktop.boot();clearTimeout(timer);seat.ready=true;seat.failed=false;show(seat);
     }catch(e){console.warn('TAV OS',e);fail();}
   });
   frame.src='./os/TAV-OS-Desktop-Engine-V1.html?v=24r1';
   screen.append(frame);
 }
 function enter(){
   if(!nearest||current)return;
   lock();TAVAudio.unlock();visit++;
   current=nearest;dock.hidden=true;screen.hidden=false;
   label.textContent=current.name+'   /   TAV OS';
   if(!current.frame)mount(current);
   show(current);
 }
 function leave(){
   if(!current)return;
   tell(current,'tav:sleep',{});
   current.frame.hidden=true;
   current=null;visit++;screen.hidden=true;lock();window.focus();
 }
 sit.onclick=enter;
 screen.querySelector('#pcStand').onclick=leave;
 retry.onclick=()=>{if(current?.failed){current.frame.remove();mount(current);show(current);}};
 window.addEventListener('message',async e=>{
   const seat=current,m=e.data,token=visit;
   if(!seat?.ready||e.origin!==location.origin||e.source!==seat.frame.contentWindow||m?.visit!==token)return;
   const here=()=>current===seat&&visit===token;
   if(m.type==='TAV_TV_OUTPUT'){
     let ok=false;
     if(seat.teacher&&m.version===1){
       try{
         if(m.action==='reset')ok=await display(null);
         if(m.action==='slide'&&typeof m.image==='string'&&m.image.startsWith('data:image/jpeg;base64,')&&m.image.length<6000000)ok=await display(m.image);
       }catch(e){console.warn('TV',e);}
     }
     if(here())tell(seat,'TAV_TV_ACK',{ok,version:1,revision:m.revision});
   }else if(m.type==='tav:slicer-job'){
     if(!['send','pause','resume','cancel','query'].includes(m.action))return;
     let note='';
     try{
       if(m.action!=='query')note=await printers.perform(m.action,m.printer,m.value,here);
     }catch(e){note=e.message;}
     if(here())tell(seat,'tav:queue',{jobs:printers.list(),note});
   }else if(m.type==='tav:printer-view'&&['creality','kingroon'].includes(m.printer)){
     leave();
     const menu=document.getElementById('spot');
     menu.selectedIndex=m.printer==='kingroon'?14:15;menu.onchange();
   }
 });
 function tick(t){
   if(current?.ready&&t-lastSync>=300){
     lastSync=t;tell(current,'tav:queue',{jobs:printers.list()});
   }
 }
 return {nearby,leave,tick,get active(){return !!current;}};
};
window.TAVComputers.v24=true;
