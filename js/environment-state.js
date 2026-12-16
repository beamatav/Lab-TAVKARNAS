// One simulation driven by lab.draw. The desktop and the physical controls are clients.
const weather={clear:[29,55,.04,0,0],cloudy:[27,65,.46,0,0],overcast:[25,77,.84,0,.14],
 rain:[23,90,.82,.78,.18],storm:[22,94,1,1,.24],fog:[21,96,.73,0,1]};
const defaults={weather:'clear',minutes:540,autoWeather:false,autoTime:false,speed:30,intensity:65,reduceFlash:true,
 zones:[true,true,true],autoLights:false,corridor:false,lightLevel:80,ac:false,setpoint:25,fan:'off',
 windowOpen:false,blindTilt:15,blindLift:0,mains:true,ambience:true,spatial:true,volume:45,quality:'high'};
const ranges={minutes:[0,1440],intensity:[0,100],lightLevel:[0,100],setpoint:[16,30],blindTilt:[0,85],blindLift:[0,100],volume:[0,100]};
const enums={weather:Object.keys(weather),speed:[1,30,60,120],fan:['off','low','medium','high','auto'],quality:['low','medium','high']};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function valid(k,v){
 if(!Object.hasOwn(defaults,k))return false;
 if(k==='zones')return Array.isArray(v)&&v.length===3&&[...v].every(x=>typeof x==='boolean');
 if(enums[k])return enums[k].includes(v);
 if(ranges[k])return Number.isFinite(v)&&v>=ranges[k][0]&&v<=ranges[k][1]&&v<1440;
 return typeof v==='boolean';
}
function patch(o){
 if(!o||Object.getPrototypeOf(o)!==Object.prototype||!Object.keys(o).length||!Object.entries(o).every(([k,v])=>valid(k,v)))throw Error('Nilai di luar batas');
 return o;
}
function sound(){
 let voices=[],failed=false;
 const clear=()=>{for(const v of voices){v.src.stop();for(const n of Object.values(v))n.disconnect()}voices=[]};
 function mix(s,rain,cloud,rpm,x,z,yaw,door,windowAmount){
  const a=window.TAVAudio,c=a?.context;
  if(!c||failed||c.state!=='running')return;
  if(!s.ambience||!s.volume||a.muted){for(const v of voices)v.gain.gain.setTargetAtTime(0,c.currentTime,.08);return}
  try{
   if(!voices.length)for(const hz of [3600,315,140]){
    const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),pan=c.createStereoPanner?.()||c.createGain();
    src.buffer=a.noiseBuffer;src.loop=true;filter.type='lowpass';filter.frequency.value=hz;gain.gain.value=0;
    src.connect(filter).connect(gain).connect(pan).connect(a.effectsBus);src.start(0,hz/4096);voices.push({src,filter,gain,pan});
   }
   const opening=Math.min(1,.14+.52*door+.46*windowAmount+clamp(z-4.7,0,1));
   const levels=[[-.3,6.8,rain*.62*opening],[-2.2,5.2,(.03+cloud*.33)*opening],[1.65,4.94,.46*rpm/950]];
   voices.forEach(({pan,gain},i)=>{
    const [X,Z,v]=levels[i],dx=X-x,dz=Z-z,d=Math.hypot(dx,dz);
    gain.gain.setTargetAtTime(s.volume*.01*v/(1+d*.27),c.currentTime,.16);
    pan.pan?.setTargetAtTime(s.spatial?(dx*Math.cos(yaw)+dz*Math.sin(yaw))/(1+d):0,c.currentTime,.13);
   });
  }catch{failed=true;clear()}
 }
 return {clear,mix};
}
export function createState({sash,ac,applyAC,refresh}){
 const storage='tav.lab.environment.v1',s={...defaults},audio=sound(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 try{const saved=JSON.parse(localStorage.getItem(storage));if(saved?.version===1)Object.assign(s,patch(saved.preferences))}catch{}
 Object.assign(s,ac(),{windowOpen:!!sash.target,quality:TAVExperience.quality==='hd'?'high':'low'});
 const sim={temp:27,humidity:65,battery:100,energy:0,test:0};
 const w=weather[s.weather],fx={cloud:w[2],rain:w[3]*s.intensity/100,fog:w[4],wet:0,flash:0,rpm:0,spin:0,
   tilt:0,lift:0,rock:[0,0,0],emergency:false,clock:true,unit:false,memory:0,low:27,high:27,press:'',time:0,button:0};
 let revision=0,elapsed=0,previous=0,seed=2701,volumeAt=0,route=null;
 function update(p){
   patch(p);Object.assign(s,p);
   if(s.quality==='medium')s.quality='low';
   const q=s.quality==='high'?'hd':'light';
   if(q!==TAVExperience.quality)TAVExperience.setQuality(q);
   if(!!sash.target!==s.windowOpen)sash.toggle(!s.windowOpen);
   applyAC(s.ac&&s.mains,s.setpoint);
   if('weather' in p)elapsed=0;
   if(reduce.matches)s.reduceFlash=true;
   try{
    const {mains,ac,setpoint,windowOpen,quality,...preferences}=s;
    localStorage.setItem(storage,JSON.stringify({version:1,preferences}));
   }catch{}
   revision++;refresh();
 }
 function test(){if(sim.battery<=0)throw Error('Baterai kosong');sim.test=3;revision++;refresh()}
 function button(name){
   if(name==='mode')fx.clock=!fx.clock;
   if(name==='unit')fx.unit=!fx.unit;
   if(name==='memory')fx.memory=(fx.memory+1)%3;
   if(name==='test'&&sim.battery>0)test();
   fx.press=name;fx.button=.24;refresh();
 }
 function snapshot(channel){return {type:'TAV_ENV_STATE',version:1,channel,revision,settings:{...s,zones:s.zones.slice()},telemetry:{...sim}}}
 function relay(channel,m,reply){
   if(!channel||document.hidden||m.version!==1||channel!==m.channel)return;
   if(m.type==='TAV_ENV_MOUNT'){
    if(route?.channel!==channel)route={channel,id:0,start:0,rate:0,last:0};
    else if(performance.now()-route.last<250)return;
    route.last=performance.now();
    reply(snapshot(channel));return;
   }
   if(m.type!=='TAV_ENV_COMMAND'||route?.channel!==channel||!Number.isSafeInteger(m.id)||m.id<1)return;
   const now=performance.now();
   if(now-route.start>=1000){route.start=now;route.rate=0}
   if(++route.rate>24)return;
   let ok=false,reason='';
   try{
     if(m.id<=route.id)throw Error('ID kedaluwarsa');
     route.id=m.id;
     const v=m.value;
     if(m.action==='test'&&v===null)test();
     else if(m.action==='preset')update(patch(v));
     else if(m.action==='set'&&typeof v?.key==='string'&&Object.keys(v).length===2&&valid(v.key,v.value))update({[v.key]:v.value});
     else throw Error('Perintah tidak valid');
     ok=true;
   }catch(e){reason=e.message}
   reply({type:'TAV_ENV_ACK',version:1,channel,id:m.id,ok,reason});reply(snapshot(channel));
 }
 function stream(channel,t,reply){
   if(!channel){route=null;return}
   if(route?.channel!==channel||document.hidden||t-route.last<333)return;
   route.last=t;reply(snapshot(channel));
 }
 function tick(t,x,z,yaw,door){
   const dt=previous?clamp((t-previous)/1000,0,2):0;previous=t;fx.time+=dt;
   if(s.autoTime)s.minutes=(s.minutes+dt*s.speed/60)%1440;
   if(s.autoWeather&&(elapsed+=dt)>=45){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    s.weather=enums.weather[(enums.weather.indexOf(s.weather)+1+seed%5)%6];elapsed=0;
   }
   s.windowOpen=!!sash.target;
   const day=Math.max(0,Math.sin((s.minutes-360)*Math.PI/720)),w=weather[s.weather],strength=s.intensity*.01;
   if(s.autoLights){
    const on=day<.45||w[2]>.65;
    if(!s.zones.every(v=>v===on))s.zones=[on,on,on];s.corridor=on;
   }
   const smooth=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k));
   const move=(a,b,v)=>a+clamp(b-a,-v*dt,v*dt);
   fx.cloud=smooth(fx.cloud,w[2],.82);fx.rain=smooth(fx.rain,w[3]*strength,1.35);
   fx.fog=smooth(fx.fog,w[4]*(.35+strength),1);fx.wet=smooth(fx.wet,fx.rain,fx.rain>fx.wet?.55:.075);
   fx.flash=!s.reduceFlash&&!reduce.matches&&s.weather==='storm'?Math.max(0,1-Math.abs(fx.time%23-11)*1.6)*.12:0;
   fx.tilt=move(fx.tilt,(s.blindLift||fx.lift)?0:s.blindTilt,290);
   if(!fx.tilt)fx.lift=move(fx.lift,s.blindLift,134);
   s.zones.forEach((v,i)=>fx.rock[i]=move(fx.rock[i],v?5:-5,65));
   const fan=!s.mains?'off':s.fan==='auto'?(sim.temp>28?'high':sim.temp>25?'low':'off'):s.fan;
   fx.rpm=smooth(fx.rpm,({off:0,low:360,medium:650,high:950})[fan],3.2);
   fx.spin=(fx.spin+dt*fx.rpm*Math.PI/30)%(Math.PI*2);
   const outside=w[0]+3*Math.sin((s.minutes-480)*Math.PI/720),cool=s.ac&&s.mains;
   const target=cool?s.setpoint+(s.windowOpen?1.8:.3):outside+(s.windowOpen?0:day*(1-(1-fx.lift/100)*fx.tilt/85)*1.1);
   sim.temp=clamp(smooth(sim.temp,target,.025*(1+Number(s.windowOpen)+Number(fan!=='off'))),0,60);
   sim.humidity=clamp(smooth(sim.humidity,w[1]-(cool?14:0),.025),0,100);
   fx.low=Math.min(fx.low,sim.temp);fx.high=Math.max(fx.high,sim.temp);
   fx.button=Math.max(0,fx.button-dt);
   sim.battery=clamp(sim.battery+dt*((!s.mains||sim.test>0)?-.11:.08),0,100);
   sim.test=Math.max(0,sim.test-dt);fx.emergency=(!s.mains||sim.test>0)&&sim.battery>0;
   if(s.mains)sim.energy+=dt*(s.zones.filter(Boolean).length*72*s.lightLevel/100+(s.corridor?24:0)+(cool?420:0)+({off:0,low:12,medium:20,high:32})[fan])/3600000;
   if(t-volumeAt>120){volumeAt=t;audio.mix(s,fx.rain,fx.cloud,fx.rpm,x,z,yaw,door,sash.amount)}
   revision++;
 }
 function pause(){previous=0;audio.clear()}
 function quality(){s.quality=TAVExperience.quality==='hd'?'high':'low';revision++;refresh()}
 const unlock=()=>{try{TAVAudio.unlock()}catch{}};
 const events=new AbortController(),opt={signal:events.signal};
 addEventListener('tavquality',quality,opt);addEventListener('pointerdown',unlock,{...opt,capture:true});addEventListener('keydown',unlock,opt);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();route=null}},opt);
 addEventListener('pagehide',pause,opt);
 return {s,sim,fx,tick,update,button,relay,stream,pause,snapshot,dispose(){events.abort();pause()}};
}

