// Short, gesture-initiated Web Audio Foley. One shared gain and noise buffer.
window.TAVAudio=(()=>{
 let ctx,bus,noise,volume=.43,muted=false;
 function unlock(){
   if(!window.AudioContext)return;
   if(!ctx){
     ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=muted?0:volume;bus.connect(ctx.destination);
     noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.32),ctx.sampleRate);
     const a=noise.getChannelData(0);
     for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function tone(f,to,len,amp,delay=0,rustle=false){
   const t=ctx.currentTime+delay,env=ctx.createGain(),src=rustle?ctx.createBufferSource():ctx.createOscillator();
   const out=rustle?ctx.createBiquadFilter():src;
   if(rustle){src.buffer=noise;out.type='bandpass';out.Q.value=1.2;src.connect(out);}
   out.frequency.setValueAtTime(f,t);out.frequency.exponentialRampToValueAtTime(to,t+len);
   env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(amp,t+Math.min(.012,len*.11));
   env.gain.exponentialRampToValueAtTime(.0001,t+len);out.connect(env);env.connect(bus);
   src.onended=()=>{src.disconnect();out.disconnect();env.disconnect();};src.start(t);src.stop(t+len+.008);
 }
 function play(type='click'){
   if(!ctx||muted||!volume)return;
   switch(type){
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
 function mix(v,m){volume=v;muted=m;if(bus)bus.gain.setTargetAtTime(m?0:v,ctx.currentTime,.012);}
 return {unlock,play,mix,get muted(){return muted;},get context(){return ctx;}};
})();
