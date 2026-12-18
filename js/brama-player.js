// Optional player. The only clock is lab.frame(t), including transitions.
const query=new URL(import.meta.url).search;
const [{decode,rig},{build},{orbit}]=await Promise.all(
 ['brama-rig','brama-render','brama-camera'].map(n=>import('./'+n+'.js'+query)));
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const smooth=t=>t*t*(3-2*t);
const angle=v=>Math.atan2(Math.sin(v),Math.cos(v));
// The printed track is a .012 m board beginning .012 m above the tile.
const floorY=(x,z)=>.024*smooth(clamp(Math.min(1.925-Math.abs(x+.45),2.85-Math.abs(z-.45))/.085+.5,0,1));
const labels={back:'Belakang',front:'Depan',eyes:'Mata'};
const typing=()=>document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');
export function create(o){
 const {gl,canvas,button,retry,dirty,clear,interaction}=o;
 const events=new AbortController(),{signal}=events;
 let config,helper,view,model,renderer,variant,request,count=0,expired=false;
 let body=0,bias=0,last=0,lastX,lastZ,cam=null,seat=null,task=null,warp=true,suspended=false;
 let rate=1,speed=0,travel=0,remote=null,grip=false,motionDt=0;
 const ready=()=>!!renderer;
 let retrying=false,shadowPose=null,shadowRevision=0;
 // Idle breathing should not invalidate the entire room's 4K depth map.
 // Pose, contact shadows and camera are still updated on every frame.
 function shadowKey(){
  if(!ready())return '';
  if(model.name!=='Idle'&&model.name!=='Sit'){
   shadowPose=null;return ++shadowRevision;
  }
  const points=[...model.socket('Hips'),...model.socket('Shoe_Socket_L'),
   ...model.socket('Shoe_Socket_R'),...model.socket('Attach_Hand_R'),body];
  if(!shadowPose||points.some((v,i)=>Math.abs(v-shadowPose[i])>.021)){
   shadowPose=points;shadowRevision++;
  }
  return shadowRevision;
 }
 const locked=()=>!!task||!!(seat&&!seat.inside)||!!view?.busy;
 const explore=()=>ready()&&o.available()&&!seat;
 function describe(){
  const mode=helper.mode;
  const title='Kamera '+labels[mode].toLowerCase()+' · V untuk mengganti';
  button.setAttribute('aria-label',title);button.title=title;button.dataset.mode=mode;
 }
 function fail(error){
  if(expired)return;
  request?.abort();renderer?.dispose();renderer=variant=cam=null;button.hidden=true;
  if(seat&&!seat.inside)o.restore(seat.before);
  grip=false;
  seat=task=null;view?.reset();warp=true;
  retrying=true;retry.hidden=false;retry.title=String(error.message||error);
  interaction.hint('Brama belum tersedia · eksplorasi tetap aktif');
  console.warn('Brama V29',retry.title);dirty();
 }
 async function load(){
  request?.abort();
  const ctrl=request=new AbortController(),attempt=++count;
  let timeout;
  function progress(){
   clearTimeout(timeout);timeout=setTimeout(()=>ctrl.abort(),55000);
  }
  progress();
  function current(){return !expired&&request===ctrl}
  const suffix='?v=29p1'+(retrying?'&retry='+attempt:'');
  async function fetchAsset(path,json=false){
   const url=new URL(path+suffix,document.baseURI);
   const r=await fetch(url,{signal:ctrl.signal});
   if(!r.ok)throw Error(path.split('/').pop()+' · HTTP '+r.status);
   return json?r.json():r.arrayBuffer();
  }
  retry.hidden=true;retry.title="";
  try{
   if(!helper){
    if(!globalThis.BramaV29)await import('./brama-v29.js'+suffix);
    const cfg=await fetchAsset('./assets/player/BramaCamera.json',true);
    progress();
    if(!current())return;
    if(cfg.schemaVersion!==2||cfg.cycle?.join()!=='back,front,eyes')throw Error('Konfigurasi Brama V3 tidak sesuai');
    let store;try{store=localStorage}catch{}
    config=cfg;helper=BramaV29.create(config,store);view=orbit(o,helper,config);
    describe();
   }
   const quality=TAVExperience.quality,path=helper.asset(quality);
   if(variant===path)return;
   const data=await fetchAsset(path);
   if(!current())return;
   progress();
   const asset=decode(data,config),next=rig(asset,config);
   const nextGPU=await build(gl,asset,ctrl.signal,quality==='hd');
   if(!current()||ctrl.signal.aborted){
    nextGPU.dispose();if(current())throw Error('Waktu muat Brama habis');return;
   }
   const old=renderer;
   if(old)next.restore(model);
   renderer=nextGPU;model=next;variant=path;retrying=false;old?.dispose();
   if(!old){
    last=0;warp=true;
    interaction.hint(matchMedia('(pointer:coarse)').matches?'Ikon kamera untuk berganti sudut · dorong penuh untuk lari':'V kamera · Shift lari · gulir untuk zoom');
   }
   dirty();
  }catch(e){if(current())fail(ctrl.signal.aborted?Error('Waktu muat Brama habis'):e)}
  finally{clearTimeout(timeout)}
 }
 function cycle(){
  if(!explore()||locked()||typing()||!TAVExperience.canPlay())return;
  view.cycle();describe();clear();dirty();
  interaction.hint('Kamera · '+labels[helper.mode]);
 }
 button.addEventListener('click',()=>{cycle();canvas.focus({preventScroll:true})},{signal});
 addEventListener('keydown',e=>{
  if(e.code!==config?.keyboardCycle||e.repeat||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
  cycle();
 },{signal});
 addEventListener('tavquality',load,{signal});
 retry.onclick=load;
 const touches=new Map();
 let pinch=0;
 function zoom(factor){
  if(explore()&&!locked()){view.magnify(factor);dirty()}
 }
 function touch(e){
  if(e.pointerType!=='touch')return;
  if(e.type==='pointerdown'||(e.type==='pointermove'&&touches.has(e.pointerId)))
   touches.set(e.pointerId,[e.clientX,e.clientY]);
  else touches.delete(e.pointerId);
  if(touches.size!==2){pinch=0;return}
  const [a,b]=touches.values(),d=Math.max(12,Math.hypot(a[0]-b[0],a[1]-b[1]));
  if(pinch)zoom(pinch/d);
  pinch=d;
 }
 canvas.addEventListener('wheel',e=>{
  if(!explore()||e.ctrlKey)return;
  e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0014,-.55,.55)));
 },{signal,passive:false});
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,touch,{signal});
 function pause(){last=0;speed=pinch=0;touches.clear();clear()}
 addEventListener('blur',pause,{signal});
 addEventListener('pointercancel',pause,{signal});
 document.addEventListener('visibilitychange',pause,{signal});
 function advance(x,z,yaw,a,f,fast,analog,dt){
  travel=0;rate=1;motionDt=dt;
  if(locked()||seat||!o.available()||typing()||dt<=0){speed=0;return [x,z]}
  const mag=Math.hypot(a,f);
  if(mag<=(analog?.115:0)){speed=0;return [x,z]}
  // Match the current view once, including the front camera's reversal.
  const base=cam&&!warp?cam.yaw:yaw+(helper.mode==='front'?Math.PI:0);
  const u=(a*Math.cos(base)+f*Math.sin(base))/mag,v=(a*Math.sin(base)-f*Math.cos(base))/mag;
  const direction=Math.atan2(u,-v);
  const back=Math.cos(direction-body)<-.66;
  const stick=clamp((mag-.115)/.885,0,1);
  const sprint=analog?smooth(clamp((stick-.55)/.45,0,1)):Number(fast);
  const target=(back?.541:.784+sprint*1.278)*(analog?Math.min(1,stick*2.2):1);
  speed=analog?speed+(target-speed)*(1-Math.exp(-dt/.065)):target;
  const steps=Math.max(1,Math.ceil(dt*speed/.048)),step=dt*speed/steps;
  const x0=x,z0=z;
  for(let i=0;i<steps;i++){
   if(o.free(x+u*step,z))x+=u*step;
   if(o.free(x,z+v*step))z+=v*step;
  }
  travel=Math.hypot(x-x0,z-z0);
  if(travel>0&&helper.mode!=='eyes'){
   const wish=Math.atan2(x-x0,z0-z)+(back?Math.PI:0);
   body+=angle(wish-body)*(1-Math.exp(-dt/.067));
  }
  const motion=helper.motion(travel/dt,back,speed>1.32);
  model.play(motion.clip);rate=motion.rate;
  return [x,z];
 }
 function sit(s,enter){
  if(!ready())return enter();
  if(locked()||seat)return;
  const [x,,z]=s.p,target=s.screen||[x+(s.id==='electronics'?1:0),0,z-(s.id==='service'?1:0)];
  const a=Math.atan2(target[0]-x,z-target[2]);
  const root=helper.seatRoot([x,s.id==='guru'?.493:.54,z],a);
  seat={angle:a,root,before:o.state(),body,enter,inside:false,hold:0,id:s.id};
  model.play('SitDown',.12);body=a;view.reset();clear();dirty();
 }
 function safeExit(before){
  if(o.free(before.x,before.z))return before;
  for(let n=1;n<=32;n++)for(let k=0;k<24;k++){
   const x=before.x+n*.085*Math.cos(k*Math.PI/12),z=before.z+n*.085*Math.sin(k*Math.PI/12);
   if(o.free(x,z))return {...before,x,z};
  }
  return null;
 }
 function stand(){
  if(!seat?.inside)return;
  seat.inside=false;seat.up=true;clear();view.reset();model.play('StandUp',.12);dirty();
 }
 function reach(commit,kind='cup',done){
  if(!ready()){commit();done?.();return}
  if(locked()||seat)return;
  clear();task={kind,commit,done};model.play('Reach',.14);dirty();
 }
 function hold(kind,drink=0){
  if(!ready()||!cam||seat)return null;
  // The remote occupies the reaching hand. Keep an existing drink
  // on the other socket for the short pickup / return animation.
  const other=task?.kind==='remote'&&kind!=='remote';
  const p=model.socket(other?'Attach_Hand_L':'Attach_Hand_R',
    kind==='remote'?[.006,.012,.02]:[other?-.012:.012,.014,.025]);
  p[1]-=kind==='remote'?.014:.047;
  if(!drink)return p;
  const mouth=model.socket('Camera_Eyes');mouth[1]-=.184;
  return p.map((v,i)=>v+(mouth[i]-v)*drink);
 }
 function tick(t){
  const dt=last?clamp((t-last)/1000,0,.32):0;last=t;
  if(!ready())return;
  let {x,z,yaw,pitch}=o.state();
  if(warp||Math.hypot(lastX-x,lastZ-z)>.61){
   view.reset();bias=pitch;body=seat?.angle??yaw;warp=false;
  }
  lastX=x;lastZ=z;
  if(!seat&&!task){
   if(!travel)model.play('Idle');
   if(helper.mode==='eyes'&&o.available())body=yaw;
  }
  model.step(travel?motionDt:dt,rate);
  travel=0;
  if(task&&model.phase>=.48&&task.commit){
   const fn=task.commit;task.commit=null;fn();
  }
  if(task&&model.phase>=1){
   const fn=task.done;task=null;model.play('Idle');fn?.();
  }
  if(seat){
   if(model.name==='SitDown'&&model.phase>=1)model.play('Sit',.06);
   if(model.name==='Sit'&&!seat.inside&&(seat.hold+=dt)>.76){
    seat.inside=true;const enter=seat.enter;seat.enter=null;enter();
   }
   if(seat?.up&&model.phase>=1){
    const before=safeExit(seat.before);
    if(before){
     o.restore(before);({x,z,yaw,pitch}=before);body=seat.body;seat=null;view.reset();clear();model.play('Idle',.1);
    }else interaction.hint('Jalan keluar kursi terhalang');
   }
  }
  if(seat){
   const [u,h,v]=seat.root;
   const w=model.name==='Sit'?1:smooth(seat.up?1-model.phase:model.phase);
   model.evaluate([u,h*w,v],seat.angle,h,w);
  }else{
   let carry=Number(!!interaction.hand?.part||interaction.cold.held||interaction.mode()==='phone');
   if(task){
    const phase=model.phase;
    carry*=smooth(clamp(Math.abs(phase-.5)*3,0,1));
   }
   model.evaluate([x,floorY(x,z),z],body,0,0,carry);
  }
  const active=explore()||seat&&!seat.inside;
  if(active){
   if(suspended)view.reset();
   cam=view.shoot(dt,model,yaw,pitch,bias,seat);
   dirty();
  }else cam=null;
  suspended=!active;
  const hide=!explore()||!!task;
  if(button.hidden!==hide)button.hidden=hide;
  if(button.disabled!==!!view.busy)button.disabled=!!view.busy;
  if(task||seat&&!seat.inside)dirty();
 }
 function draw(camera,light,shadow,pass=''){
  if(!ready()||!shadow&&(!cam&&!pass||pass==='rear'))return;
  try{
   renderer.draw(model,camera,light,shadow,n=>pass!=='selfie'&&!seat&&(helper.hide(n)||(view.inside||pass==='phone')&&
     (config.modes.eyes.hideMeshes.includes(n)||config.modes.eyes.hideMeshPrefixes.some(p=>n.startsWith(p)))));
  }catch(e){fail(e)}
 }
 load();
 return {
  tick(t){try{tick(t)}catch(e){fail(e)}},
  advance,sit,stand,reach,hold,draw,pause,
  snap(){warp=true},get ready(){return ready()},get locked(){return locked()},
  get seated(){return !!seat},get camera(){return cam},get mode(){return helper?.mode},
  get origin(){return cam&&!seat?view.eyes:null},
  get stamp(){return shadowKey()},
  get variant(){return variant},get animation(){return model?.name},
  get zoom(){return view?.zoom},get bodyYaw(){return body},
  // Pose the backpack from the animated chest basis, with +Z away from the wearer.
  get packPose(){
   if(!ready()||!cam||seat||helper.mode==='eyes'||view?.inside)return null;
   const at=(x,y,z)=>model.socket('Camera_Chest',[x,y,z]);
   const p=at(0,-.31,-.119),a=at(-1,-.31,-.119),b=at(0,.69,-.119),c=at(0,-.31,-1.119);
   if(Math.hypot(...p.map((v,i)=>v-cam.eye[i]))<.48)return null;
   return [0,1,2].flatMap(i=>[a[i]-p[i],b[i]-p[i],c[i]-p[i],p[i]]);
  },
  get partGrip(){
   if(!ready()||!cam||seat||task||!interaction.hand?.part)return null;
   return model.socket('Attach_Hand_R',[0,.013,.019]);
  },
  get phoneRig(){
   return ready()?{body,hand:model.socket('Attach_Hand_R'),eyes:model.socket('Camera_Eyes'),
    chest:model.socket('Camera_Chest'),safe:view.safe}:null;
  },
  get remoteHand(){return grip?hold('remote'):null},
  takeRemote(open){
   if(!ready())return open();
   remote=o.state();
   reach(()=>grip=true,'remote',()=>{grip=false;open()});
  },
  returnRemote(){
   if(!remote)return;
   o.restore(remote);remote=null;
   if(explore()&&!locked()){grip=true;reach(()=>grip=false,'remote')}else grip=false;
  },
  dispose(){expired=true;events.abort();request?.abort();renderer?.dispose();button.hidden=retry.hidden=true;retry.onclick=null}
 };
}
