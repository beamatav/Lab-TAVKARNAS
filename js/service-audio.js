// Short, gesture-initiated Web Audio Foley. Shared effect / room buses with bounded voices.
window.TAVAudio=(()=>{
 let ctx,bus,noise,volume=.43,muted=false,fx,pan,room,air,filter,ambient=.26,effects=.83;
 const voices=new Set();
 function alive(on){
   if(!ctx)return;
   if(air){
     const old=air,gain=room,node=filter;
     gain.gain.setTargetAtTime(0,ctx.currentTime,.024);
     old.onended=()=>{old.disconnect();node.disconnect();gain.disconnect();};old.stop(ctx.currentTime+.15);air=null;
   }
   if(!on){
     for(const src of voices)try{src.stop();}catch{}
     voices.clear();return;
   }
   if(muted||!ambient||!volume)return;
   air=ctx.createBufferSource();air.loop=true;air.buffer=noise;
   filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=480;
   room=ctx.createGain();room.gain.value=0;
   air.connect(filter).connect(room).connect(bus);
   room.gain.setTargetAtTime(ambient*.16,ctx.currentTime,.27);air.start();
 }
 function levels(master,sfx,bg,m){
   muted=m;volume=master;ambient=bg;effects=sfx;
   if(!ctx)return;
   bus.gain.setTargetAtTime(m?0:master,ctx.currentTime,.015);
   fx.gain.setTargetAtTime(sfx,ctx.currentTime,.015);
   if(!m&&bg&&volume&&TAVPlay.running){
     if(air)room.gain.setTargetAtTime(bg*.16,ctx.currentTime,.08);else alive(true);
   }else alive(false);
 }
 function unlock(){
   if(!window.AudioContext)return;
   if(!ctx){
     ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=muted?0:volume;bus.connect(ctx.destination);
     fx=ctx.createGain();fx.gain.value=effects;pan=ctx.createStereoPanner?.()||ctx.createGain();
     fx.connect(pan).connect(bus);
     noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*2.3),ctx.sampleRate);
     const a=noise.getChannelData(0);
     for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function tone(f,to,len,amp,delay=0,rustle=false){
   if(voices.size>22)return;
   const t=ctx.currentTime+delay,env=ctx.createGain(),src=rustle?ctx.createBufferSource():ctx.createOscillator();
   const out=rustle?ctx.createBiquadFilter():src;
   if(rustle){src.buffer=noise;out.type='bandpass';out.Q.value=1.2;src.connect(out);}
   out.frequency.setValueAtTime(f,t);out.frequency.exponentialRampToValueAtTime(to,t+len);
   env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(amp,t+Math.min(.012,len*.11));
   if(len>.6)env.gain.linearRampToValueAtTime(amp*.65,t+len*.7);
   env.gain.exponentialRampToValueAtTime(.0001,t+len);out.connect(env);env.connect(fx);voices.add(src);
   src.onended=()=>{voices.delete(src);src.disconnect();out.disconnect();env.disconnect();};src.start(t);src.stop(t+len+.008);
 }
 function play(type='click'){
   if(!ctx||muted||!volume)return;
   const tool=TAVMotion.held,pos=TAVMotion.tip(tool)||TAVMotion.list[TAVPlay.selected]?.sphere;
   if(pan.pan)pan.pan.setTargetAtTime(pos?Math.max(-.68,Math.min(.68,(pos[0]-TAVCamera.view.eye[0])*1.24)):0,ctx.currentTime,.03);
   const f=1+Math.random()*.08;
   switch(type){
     case 'metal':tone(2340*f,1780,.12,.064);tone(3600,1600,.065,.21,.035,true);break;
     case 'pickup':tone(620,1080,.15,.10);tone(2640,1880,.10,.045,.04);break;
     case 'snap':tone(1890*f,600,.085,.16,.19,true);tone(880,1120,.14,.08,.23);break;
     case 'plastic':tone(510,105,.15,.23);tone(620,330,.1,.12,.11,true);break;
     case 'pulse':tone(420,990,.63,.053);tone(2100,1200,.44,.07,.07,true);break;
     case 'join':tone(2100,1420,.14,.09,0,true);tone(880,1100,.25,.11);tone(1320,1320,.28,.08,.075);break;
     case 'spool':for(let j=0;j<5;j++)tone(1400+j*260,570,.075,.21,j*.092,true);break;
     case 'motor':tone(84,131,1.06,.085);tone(168,262,1,.032);tone(370,1320,1.06,.23,0,true);break;
     case 'win': [659,831,988].forEach((f,i)=>tone(f,f,.24,.14,i*.083));break;
     case 'lid':tone(540,1200,.26,.16,0,true);tone(280,112,.12,.32,.47);tone(1220,630,.08,.19,.49,true);break;
     case 'plug':tone(690,2100,.18,.13,0,true);tone(380,115,.11,.38,.34);tone(2100,640,.065,.33,.68,true);break;
     case 'switch':tone(320,135,.072,.34);tone(2600,945,.055,.33,.035,true);break;
     case 'pick':tone(460,1600,.15,.22,0,true);tone(560,860,.09,.085);break;
     case 'place':tone(220,88,.11,.31,.36);tone(1750,690,.085,.22,.36,true);break;
     case 'dial':tone(3500,1900,.032,.35,0,true);tone(740,260,.054,.17);break;
     case 'view':tone(240,940,.23,.084,0,true);break;
     case 'light':tone(1600,800,.083,.096);tone(2320,680,.085,.16,0,true);break;
     default:tone(1160,590,.054,.096);tone(1900,780,.032,.12,0,true);
   }
 }
 return {unlock,play,levels,alive,get muted(){return muted;},get context(){return ctx;},get effectsBus(){return fx;},get noiseBuffer(){return noise;}};
})();
