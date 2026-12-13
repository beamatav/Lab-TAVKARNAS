// Jobs use the existing RAF clock. No interval and no connection to a device.
window.TAVPrintJobs=function(gl,notify){
 const C=TAVCatalog;
 const list=['Creality Ender 3 V3 SE','Kingroon KP3S'].map((title,id)=>({
   title,id,state:'IDLE',time:0,total:0,progress:0,item:null,last:null,voice:null
 }));
 const busy=i=>!!list[i].item;
 function stage(i,state){
   if(!busy(i))list[i].state=state;
 }
 function start(i,asset,c,total){
   if(busy(i)||!asset||!C.valid(c)||!Number.isFinite(total)||total<=0)return false;
   const item=C.make(gl,asset,c);
   item.id='p'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
   Object.assign(list[i],{item,total,time:0,progress:0,state:'PRINTING',last:null});
   return true;
 }
 function pause(i){
   const j=list[i];if(j.state!=='PRINTING')return;
   j.last=null;j.state='PAUSED';stop(j);
 }
 function resume(i){
   const j=list[i];if(j.state!=='PAUSED')return;
   j.last=null;j.state='PRINTING';
 }
 function clear(j,state){
   stop(j);Object.assign(j,{item:null,progress:0,time:0,total:0,last:null,state});
 }
 function cancel(i){
   const j=list[i];if(!['PAUSED','PRINTING'].includes(j.state))return;
   C.dispose(gl,j.item);clear(j,'CANCELLED');
 }
 function take(i,collection){
   const j=list[i];if(j.state!=='COMPLETED'||!collection.accept(j.item))return false;
   clear(j,'IDLE');return true;
 }
 function stop(j){
   if(!j.voice)return;
   const {ctx,a,b,level}=j.voice;
   level.gain.setTargetAtTime(0,ctx.currentTime,.025);
   a.stop(ctx.currentTime+.14);b.stop(ctx.currentTime+.14);j.voice=null;
 }
 function motor(j,on){
   const ctx=TAVAudio.context;
   if(!on||document.hidden||!ctx||ctx.state!=='running'||TAVAudio.muted){stop(j);return;}
   if(!j.voice){
     const level=ctx.createGain(),a=ctx.createOscillator(),b=ctx.createBufferSource(),h=ctx.createBiquadFilter();
     level.gain.value=0;level.connect(TAVAudio.effectsBus);
     a.type='triangle';a.connect(level);b.buffer=TAVAudio.noiseBuffer;b.loop=true;
     h.type='lowpass';h.frequency.value=610;h.Q.value=.2;b.connect(h).connect(level);
     a.onended=()=>{a.disconnect();b.disconnect();h.disconnect();level.disconnect();};
     a.start();b.start();level.gain.setTargetAtTime(.027,ctx.currentTime,.09);
     j.voice={ctx,a,b,level};
   }
   j.voice.a.frequency.setTargetAtTime(87+19*j.id+34*Math.abs(Math.sin(j.time*2.1)),ctx.currentTime,.08);
 }
 function tick(t,hear){
   let changed=false;
   for(const j of list){
     if(j.state!=='PRINTING')continue;
     if(j.last!==null)j.time=Math.min(j.total,j.time+Math.max(0,t-j.last)*.001);
     j.last=t;j.progress=j.time/j.total;changed=true;
     if(j.progress>=1){
       j.state='COMPLETED';stop(j);notify(j.title+' · Cetakan siap diambil');
       if(hear)TAVAudio.play('win');
     }else motor(j,hear);
   }
   return changed;
 }
 function suspend(){for(const j of list){stop(j);j.last=null;}}
 document.addEventListener('visibilitychange',suspend);
 return {list,busy,stage,start,pause,resume,cancel,take,tick,suspend};
};
