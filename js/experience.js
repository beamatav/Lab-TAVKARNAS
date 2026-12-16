/* V24 Recovery. Initialization never relies on the desktop iframe. */
(()=>{
 const $=id=>document.getElementById(id),boot=window.TAVBoot;
 const overlay=$('experience'),title=$('experienceTitle'),msg=$('experienceText'),bar=$('experienceProgress'),start=$('experienceStart'),qualityButton=$('quality'),full=$('fullscreen');
 const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&matchMedia('(max-width:1100px)').matches;
 let loaded=false,entered=!mobile,quality='hd';
 const portrait=()=>mobile&&innerHeight>innerWidth;
 function refresh(){
   if(boot.error){boot.paint();return;}
   if(!loaded)return;
   bar.hidden=true;
   if(portrait()){
     overlay.hidden=false;title.textContent='Putar HP ke landscape';
     msg.textContent='Mainkan dalam posisi mendatar. Aktifkan rotasi layar jika diperlukan.';
     start.hidden=false;start.textContent='Masuk layar penuh';
   }else if(!entered){
     overlay.hidden=false;title.textContent='Lab Robotic';
     msg.textContent='Mode landscape · model 3D HD · joystick dua jari';
     start.hidden=false;start.textContent='Mulai tur layar penuh';
   }else overlay.hidden=true;
 }
 async function fullscreen(){
   if(boot.error){boot.retry();return;}
   entered=true;refresh();
   try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen?.();}catch{}
   try{if(mobile&&document.fullscreenElement)await screen.orientation?.lock?.('landscape');}catch{}
   refresh();
 }
 function progress(message,value){
   if(boot.error||loaded)return;
   boot.watch(message);msg.textContent=message;bar.value=value;
 }
 // Read the entire response under the same deadline, including slow binary bodies.
 async function read(url,type='arrayBuffer'){
   const name=url.replace(/^\.\//,''),control=new AbortController();
   const timer=setTimeout(()=>control.abort(),55000);
   if(!loaded)boot.pending.add(name);
   try{
     const response=await fetch(url,{signal:control.signal});
     if(!response.ok)throw Error('HTTP '+response.status);
     if((response.headers.get('content-type')||'').includes('text/html'))throw Error('Server mengirim halaman HTML');
     return await response[type]();
   }catch(e){
     const why=control.signal.aborted?'Batas waktu 55 detik':e.message;
     throw Error(name+' · '+why);
   }finally{clearTimeout(timer);boot.pending.delete(name);}
 }
 start.onclick=full.onclick=fullscreen;
 function setQuality(value){
   quality=value==='hd'||value==='high'?'hd':'light';
   qualityButton.textContent=quality==='hd'?'HD':'Ringan';
   try{localStorage.setItem('tav.experience.quality.v1',quality)}catch{}
   dispatchEvent(new CustomEvent('tavquality',{detail:quality}));
 }
 try{
   const old=JSON.parse(localStorage.getItem('tav.os.settings.v1')||'{}').quality;
   setQuality(localStorage.getItem('tav.experience.quality.v1')||old||'hd');
 }catch{setQuality('hd')}
 qualityButton.onclick=()=>setQuality(quality==='hd'?'light':'hd');
 addEventListener('resize',refresh);addEventListener('orientationchange',refresh);
 document.addEventListener('fullscreenchange',refresh);
 $('view').addEventListener('webglcontextlost',e=>{
   e.preventDefault();boot.fail('Konteks WebGL terputus. Tutup tab berat untuk mengosongkan memori grafis.');
 });
 window.TAVExperience={setQuality,get quality(){return quality;},canPlay:()=>loaded&&!boot.error&&entered&&!portrait(),progress,read,
   ready(){if(!boot.ready())return;loaded=true;bar.value=1;refresh();},fail:boot.fail};
 refresh();
})();
