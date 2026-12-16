// V24. One lazily opened desktop per seat. The lab stays accessible if the OS is unavailable.
window.TAVComputers=function(desks,teacher,lock,display,printers,electronics){
 const dock=document.createElement('div'),screen=document.createElement('section');
 dock.id='pcDock';dock.hidden=true;
 dock.innerHTML='<button type="button" id="pcSit"></button>';
 screen.id='pcScreen';screen.hidden=true;
 screen.innerHTML='<div><strong id="pcLabel"></strong><button type="button" id="pcStand">Berdiri</button></div><aside id="pcWait" role="status"><span></span><button type="button" hidden>Coba lagi</button></aside>';
 document.body.append(dock,screen);
 const sit=dock.firstChild,label=screen.querySelector('strong'),wait=screen.querySelector('aside'),retry=wait.lastChild;
 const stations=desks.map(d=>({x:d.x-d.s*.72,z:d.monitorZ,name:'PC '+String(d.id).padStart(2,'0')}));
 stations.push({x:teacher[0],z:teacher[1],name:'PC Guru',teacher:true});
 let mains=true,immersive=false;
 for(const [i,s] of stations.entries()){
  s.id=s.teacher?'guru':'pc'+desks[i].id;s.power=true;s.revision=0;
 }
 const get=id=>stations.find(s=>s.id===id);
 function full(id){
   const s=get(id);if(!mains||!s?.power||current)return;
   nearest=s;enter();
 }
 function toggle(id){
   const s=get(id);if(!s||!mains||current)return;
   const api=s.ready?s.frame.contentWindow.TAVDesktop:null;
   s.power=api?api.viewModel().power==='off':!s.power;
   if(api){if(s.power)api.boot();else api.power('off')}
   s.revision++;
 }
 function preview(id){
   const s=get(id);
   if(!s||!mains||!s.power)return null;
   const data=s.ready?s.frame.contentWindow.TAVDesktop?.viewModel?.():null;
   if(data?.power==='off'){s.power=false;return null}
   if(data?.app==='robot')data.robot=robot?.data();
   if(data?.app==='slicer')data.jobs=printers.list();
   if(data?.app==='environment')data.env=environment?.snapshot('');
   return data||{power:s.frame?'boot':'ready',app:null,title:s.name,lines:[],windows:[]};
 }
 function seat(id){
   const s=get(id);
   if(s&&s.power&&mains&&!s.frame)mount(s);
 }
 function supply(on){
   if(!on&&current)leave();
   mains=on;
 }
 let robot=null,channel=null,sequence=0;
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
 let environment=null;
 const quality=()=>TAVExperience.quality==='hd'?'high':'low';
 addEventListener('tavquality',()=>{if(current)tell(current,'TAV_ENV_QUALITY',{quality:quality()})});
 function envChannel(seat){
   if(!seat?.ready||seat!==current||seat.frame.hidden||document.hidden)return null;
   try{return seat.frame.contentWindow.TAVDesktop.envChannel()}catch{return null}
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
   tell(seat,'tav:seat',{quality:quality(),electronics:1,name:seat.name,teacher:!!seat.teacher,jobs:printers.list()});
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
       if(desktop?.release!==24||desktop.robotBuild!=="25p1")return fail();
       if(immersive&&!desktop.viewModel)return fail();if(seat.power)desktop.boot();clearTimeout(timer);seat.ready=true;seat.failed=false;show(seat);
     }catch(e){console.warn('TAV OS',e);fail();}
   });
   frame.src='./os/TAV-OS-Desktop-Engine-V1.html?v=28p1&pc='+seat.id;
   screen.append(frame);
 }
 function enter(){
   if(!nearest||current||!mains)return;
   lock();try{TAVAudio.unlock();}catch{}visit++;
   current=nearest;dock.hidden=true;screen.hidden=false;
   label.textContent=current.name+'   /   TAV OS';
   if(!current.frame)mount(current);
   show(current);
 }
 function leave(){
   if(!current)return;
   disconnect();tell(current,'tav:sleep',{});
   current.frame.hidden=true;
   current=null;visit++;screen.hidden=true;lock();window.focus();document.dispatchEvent(new Event("tavseatreturn"));
 }
 sit.onclick=enter;
 screen.querySelector('#pcStand').onclick=leave;
 retry.onclick=()=>{if(current?.failed){current.frame.remove();mount(current);show(current);}};
 window.addEventListener('message',async e=>{
   const seat=current,m=e.data,token=visit;
   if(!mains||document.hidden||!seat?.ready||seat.frame.hidden||e.origin!==location.origin||e.source!==seat.frame.contentWindow||m?.visit!==token)return;
   if(m.type==='tav:back'&&m.seat===seat.name){leave();return}
   if(m.type==='TAV_ENV_MOUNT'||m.type==='TAV_ENV_COMMAND'||m.type==='TAV_ENV_PREF'){
     if(m.version!==1||m.seat!==seat.name||seat.frame.hidden||document.hidden)return;
     if(m.type==='TAV_ENV_PREF'){
       if(['high','medium','low'].includes(m.quality)&&seat.frame.contentWindow.TAVDesktop.settingsActive())TAVExperience.setQuality(m.quality);
       return;
     }
     environment?.relay(envChannel(seat),m,r=>tell(seat,r.type,r));return;
   }
   if(m.type==='TAV_ELECTRONICS_OPEN'&&m.version===1&&m.seat===seat.name&&!seat.frame.hidden&&!document.hidden){
     leave();electronics();return;
   }
   const here=()=>current===seat&&visit===token;
   if(m.type==='TAV_ROBOT_CMD'){receiveRobot(seat,m);return;}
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
 let lastPost=0;
 function disconnect(){
   if(channel)robot?.release();
   channel=null;sequence=0;
 }
 function live(seat,key){
   if(!seat?.ready||seat!==current||seat.frame.hidden||document.hidden)return false;
   try{return seat.frame.contentWindow.TAVDesktop.robotChannel()===key;}catch{return false;}
 }
 function attachRobots(api){
   disconnect();robot=api;
   return t=>{
     if(!channel||!live(current,channel)){disconnect();return;}
     if(t-lastPost>=125&&current.frame.contentWindow.TAVDesktop.robotStreaming()){
       lastPost=t;
       tell(current,'TAV_ROBOT_DATA',{version:25,channel,...api.data()});
     }
   };
 }
 function receiveRobot(seat,m){
   if(m.version!==25||typeof m.channel!=='string'||!m.channel||m.channel.length>90||
      !Number.isSafeInteger(m.id)||m.id<1||!live(seat,m.channel))return;
   const reply=(ok,reason='')=>tell(seat,'TAV_ROBOT_ACK',{
      version:25,channel:m.channel,id:m.id,ok,reason,...(ok?robot.data():{})
   });
   if(!robot)return reply(false,'Lab 3D belum tersedia. Coba lagi dari lab.');
   if(m.action==='hello'){
     if(m.id!==1||channel===m.channel)return reply(false,'Sesi lama ditolak');
     disconnect();channel=m.channel;sequence=1;
     reply(true);return;
   }
   if(m.channel!==channel||m.id<=sequence)return reply(false,'Perintah kedaluwarsa');
   sequence=m.id;
   if(m.action==='state'&&m.value===undefined&&(m.robot===0||m.robot===1))return reply(true);
   const ok=robot.send(m.action,m.value,m.robot);
   reply(ok,ok?'':'Periksa robot, status atau nilai kontrol');
 }

 function tick(t){
   environment?.stream(envChannel(current),t,r=>tell(current,r.type,r));
   if(channel&&(!live(current,channel)||document.hidden))disconnect();
   if(current?.ready&&t-lastSync>=300){
     lastSync=t;tell(current,'tav:queue',{jobs:printers.list()});
   }
 }
 return {full,seat,toggle,preview,supply,interactive(on){immersive=on;screen.querySelector('#pcStand').textContent=on?'Kembali ke kursi':'Berdiri';if(!on)supply(true)},attachEnvironment(api){environment=api},nearby,leave,tick,attachRobots,get active(){return !!current;}};
};
window.TAVComputers.v24=true;
