/* V12 landscape-first mobile experience. Fullscreen/rotation locks are requested only on user gesture. */
(()=>{
 const overlay=document.querySelector('#experience'),title=document.querySelector('#experienceTitle'),msg=document.querySelector('#experienceText'),bar=document.querySelector('#experienceProgress'),start=document.querySelector('#experienceStart'),qualityButton=document.querySelector('#quality'),full=document.querySelector('#fullscreen');
 const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&matchMedia('(max-width:1100px)').matches;
 let loaded=false,error='',entered=!mobile,quality='hd';
 const portrait=()=>mobile&&innerHeight>innerWidth;
 function refresh(){
  if(error){overlay.hidden=false;title.textContent='Lab belum dapat dibuka';msg.textContent=error;bar.hidden=true;start.hidden=false;start.textContent='Muat ulang';return;}
  if(!loaded)return;
  bar.hidden=true;
  if(portrait()){overlay.hidden=false;title.textContent='Putar HP ke landscape';msg.textContent='Lab Robotic dirancang untuk dimainkan mendatar. Aktifkan rotasi layar jika diperlukan.';start.hidden=false;start.textContent='Masuk layar penuh';}
  else if(!entered){overlay.hidden=false;title.textContent='Lab Robotic';msg.textContent='Mode landscape · model 3D HD · joystick dua jari';start.hidden=false;start.textContent='Mulai tur layar penuh';}
  else overlay.hidden=true;
 }
 async function fullscreen(){try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();}catch(e){}try{if(mobile&&screen.orientation?.lock)await screen.orientation.lock('landscape');}catch(e){}entered=true;refresh();}
 start.onclick=()=>{if(error){location.reload();return;}fullscreen();};full.onclick=fullscreen;
 qualityButton.onclick=()=>{quality=quality==='hd'?'light':'hd';qualityButton.textContent=quality==='hd'?'HD':'Ringan';};
 addEventListener('resize',refresh);addEventListener('orientationchange',refresh);document.addEventListener('fullscreenchange',refresh);
 window.TAVExperience={get quality(){return quality;},canPlay:()=>loaded&&!error&&entered&&!portrait(),progress:(message,value)=>{msg.textContent=message;bar.value=value;},ready:()=>{loaded=true;bar.value=1;refresh();},fail:message=>{error=message;refresh();}};
})();
