// Mounted after the V29 interaction layer. No additional animation loop.
const query=new URL(import.meta.url).search;
const [{renderer,loadAsset,move,rotX,rotY,pose,point,local},{phoneUI},{ray,camera}]=await Promise.all(
 ['collection-render','student-phone','interaction-core'].map(n=>import('./'+n+'.js'+query)));
const pi=Math.PI,clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const smooth=x=>x*x*(3-2*x);
const mirror=p=>p.map(x=>-x);
const around=(p,rot)=>pose(move(...p),rot,move(...mirror(p)));
const sd=(x,z,c,h,yaw)=>{
 const a=local(pose(move(...c),rotY(yaw)),[x,c[1],z]);
 return Math.hypot(Math.max(0,Math.abs(a[0])-h[0]),Math.max(0,Math.abs(a[2])-h[2]));
};
const sizes=[[.176,.663,.149],[.24,.321,.085],[.234,.275,.162],[.378,.236,.17]];
const names=['Gadget-Locker','iPhone17ProMax-Orange','Saklar-XL'];
const phoneName=names[1],lockName=names[0],lightName=names[2];
const caseOrigin=[3.48,1.03,2.13],switchOrigin=[1.15,1.35,4.935];
const lockYaw=pi,plate=pose(move(...switchOrigin),rotY(pi));
const lockPivot=[-.229,0,.139];
const frontX=i=>3.24-.014*i;
const panelZ=(i,value)=>2.13+(i?1:-1)*.202*(1-2*value);
const panelPos=(i,v)=>[frontX(i),1.029,panelZ(i,v)];
const handlePos=(i,v)=>[3.201,i?.814:1.167,panelZ(i,v)+(i?.168:-.168)];
const targetNames=['Depan','Tengah','Belakang'];
export function create(o){
 const {gl,canvas,interaction:world,env,dirty,hero,freeUI,button,retry}=o;
 const items=TAV30.items.map(([k,n,d,[x,y,z]])=>[k,n,d,[x,y+.0075,z]]);
 const {locker,slots}=TAV30,lock=pose(move(...locker),rotY(lockYaw));
 const events=new AbortController(),{signal}=events;
 const gfx=renderer(gl),assets=new Map();
 const info=document.createElement('section');
 info.id='awardInfo';info.setAttribute('aria-live','polite');info.hidden=true;
 const title=document.createElement('strong'),description=document.createElement('span');
 info.append(title,description);document.body.append(info);
 const location=document.querySelector('#spot');
 const option=new Option('Gadget Locker','locker');location.add(option);
 let storage;try{storage=localStorage}catch{}
 let state=TAV30.create(storage),door=0,blocked=false,selected=null,focus=null,delay=0,last=0;
 let alive=true,attempt=0,loading=false,collection=false,hover=0,phonePose=null;
 let phoneCam=null,phoneReady=false,pack=null;
 // A failed optional import must not prevent any of the V30 collections from loading.
 let packTries=0;
 function mountPack(){
  const stamp=packTries++?'&retry='+Date.now():'';
  import('./backpack.js'+query+stamp).then(api=>{
   if(alive)pack=api.backpack({...o,gfx,signal,storage});
  }).catch(error=>{
   if(!alive)return;
   console.warn('V31',error);
   const retryPack=document.createElement('button');retryPack.textContent='Muat ulang tas';
   retryPack.onclick=()=>{retryPack.remove();mountPack()};button.before(retryPack);
   signal.addEventListener('abort',()=>retryPack.remove(),{once:true});
  });
 }
 const panels=[0,1].map(()=>({v:0,start:0,target:0,t:1,dragging:false}));
 const has=k=>assets.has(k);
 const phone=phoneUI({canvas,dirty,storage,signal,close:()=>world.leave()});
 const mode=world.mode;
 function sync(){
  const disabled=!!state.slot;
  const hide=!phoneReady||mode()!=='walk'||!freeUI()||!!hero()?.locked;
  if(button.hidden!==hide)button.hidden=hide;
  if(button.disabled!==disabled)button.disabled=disabled;
  const msg=disabled?'HP dititipkan di slot '+state.slot:'Buka HP murid · P';
  if(button.title!==msg){button.title=msg;button.setAttribute('aria-label',msg)}
  if(button.dataset.slot!==String(state.slot||''))button.dataset.slot=state.slot||'';
 }
 async function load(){
  if(!alive||loading)return;
  loading=true;retry.hidden=true;
  const files=[...items.map(it=>it[0]),...names].filter(k=>!has(k));
  const suffix=query+(attempt++?'&assetRetry='+Date.now():'');
  const failed=[];
  await Promise.all(files.map(async file=>{
   try{
    const model=await loadAsset(gl,file,suffix);
    if(!alive){TAVModels.dispose(gl,model);return}
    assets.set(file,model);
   }catch(error){failed.push(file);console.warn('V30',file,error.message)}
  }));
  if(!alive)return;
  loading=false;retry.title='';collection=items.every(it=>has(it[0]));
  phoneReady=has(phoneName);env.switchXL=has(lightName);
  if(failed.length){
   retry.hidden=false;retry.title=failed.join(', ');retry.textContent='Coba lagi · '+failed.length+' aset V30';
   world.hint('Belum termuat · '+failed.join(', '));
  }
  document.body.dataset.v30=String(assets.size);sync();dirty();
 }
 retry.onclick=load;
 function cameraPose(kind,eye,to,lens){
  world.enter(kind,eye,to,lens);
  if(kind!=='phone')world.camera.near=.009;
  sync();
 }
 function cabinet(){
  if(!collection)return false;
  cameraPose('awards',[2.14,1.018,2.13],[3.44,1.018,2.13],1.063);
  world.hint('Ketuk gagang atau geser kaca · pilih koleksi yang terbuka');
  return true;
 }
 function lockerView(){
  if(!has(lockName))return false;
  cameraPose('locker',[-1.19,1.354,4.055],[-1.19,1.354,4.8],1.425);
  world.hint(state.slot?'HP ada di slot '+state.slot:'Ketuk pintu loker untuk membuka');
  return true;
 }
 function lightView(){
  cameraPose('switch',[1.15,1.35,4.685],[1.15,1.35,4.92],2.42);
  world.hint('Depan  ·  Tengah  ·  Belakang');
 }
 function choose(k){
  if(k==='v31-bag')return pack?.visit()??false;
  if(k==='Lemari piala')return cabinet();
  if(k==='locker')return lockerView();
  if(k==='switch'&&has(lightName)){lightView();return true}
  return false;
 }
 function enterPhone(){
  if(mode()==='phone'){world.leave();return}
  if(!phoneReady||!freeUI()||mode()!=='walk'||hero()?.locked||!TAVExperience.canPlay())return;
  if(state.slot)return world.hint('Ambil HP di loker · slot '+state.slot);
  if(world.hand.id||o.carrying())return world.hint('Letakkan benda bawaan lebih dahulu');
  if(!hero()?.ready)return world.hint('Tunggu Brama siap untuk memegang HP');
  cameraPose('phone',[0,1,0],[0,1,-1],1.5);phone.open();dirty();
 }
 button.onclick=enterPhone;
 addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat||e.metaKey||e.altKey||e.ctrlKey||e.target?.matches?.('input,textarea,select,[contenteditable=true]'))return;
  if(e.code==='KeyP'){e.preventDefault();enterPhone()}
 },{signal});
 function slide(i,value){
  const p=panels[i];p.start=p.v;p.target=value??(p.v<.5?1:0);p.t=p.start===p.target?1:0;p.dragging=false;dirty();
 }
 function drag(i,r){
  const p=panels[i],start=p.v,depth=frontX(i);
  const at=ray=>ray.eye[2]+ray.dir[2]*(depth-ray.eye[0])/ray.dir[0],a=at(r);
  return current=>{
   if(!Number.isFinite(a)||Math.abs(current.dir[0])<.08)return;
   p.t=1;p.dragging=true;p.v=clamp(start+(at(current)-a)/((i?-1:1)*.404),0,1);dirty();
  };
 }
 function focusItem(i){
  if(selected||panels.some(p=>p.t<1))return;
  const from=mode();
  selected={i,saved:world.camera&&{...world.camera},from,rot:0,tilt:0,zoom:1};
  const y=i===3?.92:1.25;
  cameraPose('inspect',[1.94,y,2.13],[2.84,y,2.13],1.96);
  const item=items[i];
  title.textContent=item[1];description.textContent=item[2]+(i===2?' · SMK Karya Nasional Kuningan':'');
  info.hidden=false;document.querySelector('#realHint').hidden=true;
  focus=[2.84,y+sizes[i][1]*.066,2.13];focusLens();dirty();
 }
 function focusLens(){
  const h=Math.max(sizes[selected.i][1],.23,sizes[selected.i][0]*canvas.clientHeight/canvas.clientWidth);
  world.camera.lens=1.28/h*selected.zoom;
 }
 function leave(force=false){
  if(mode()==='phone'){phone.close();phoneCam=phonePose=null}
  if(selected){
   const old=selected;selected=focus=null;info.hidden=true;
   if(!force&&old.saved){
    Object.assign(world.camera,old.saved);
    document.body.dataset.pov=old.from;dirty();return true;
   }
  }
  hover=0;return false;
 }
 function turn(dx,dy){
  if(!selected)return mode()==='phone';
  selected.rot+=dx*2.25;selected.tilt=clamp(selected.tilt+dy,-1.13,1.13);dirty();return true;
 }
 const contacts=new Map();let pinch=0;
 function zoom(f){
  if(!selected)return;
  selected.zoom=clamp(selected.zoom*f,.56,2.8);focusLens();dirty();
 }
 function fingers(e){
  if(e.pointerType!=='touch'||!selected)return;
  if(e.type==='pointerdown'||(e.type==='pointermove'&&contacts.has(e.pointerId)))contacts.set(e.pointerId,[e.clientX,e.clientY]);
  else contacts.delete(e.pointerId);
  if(contacts.size!==2){pinch=0;return}
  const [a,b]=contacts.values(),d=Math.max(10,Math.hypot(a[0]-b[0],a[1]-b[1]));
  if(pinch)zoom(d/pinch);
  pinch=d;
 }
 canvas.addEventListener('wheel',e=>{if(selected&&!e.ctrlKey){e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.0015,-.6,.6)))}},{signal,passive:false});
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,fingers,{signal});
 function finishDrag(){
  contacts.clear();pinch=0;
  panels.forEach((p,i)=>{if(p.dragging)slide(i,p.v>.5?1:0)});
 }
 for(const name of ['pointerup','pointercancel','blur'])addEventListener(name,finishDrag,{signal});
 function doorBounds(t=door){
  const angle=-smooth(t)*pi*97/180;
  const m=pose(lock,move(...lockPivot),rotY(angle));
  return [point(m,[.229,.389,0]),[.229,.389,.014],pi+angle];
 }
 function collides(t){
  const [c,h,a]=doorBounds(t),[x,z]=worldPlayer();
  if(sd(x,z,c,h,a)<.162)return true;
  // Test the current segment against both moving door leaves.
  let hit=false;
  o.doors((id,C,H,fn,r,yaw)=>{
   for(let i=-5;i<=5;i++){
    const u=i*.0458;
    if(sd(c[0]+u*Math.cos(a),c[2]-u*Math.sin(a),C,H,yaw)<.021)hit=true;
   }
  });
  return hit;
 }
 function worldPlayer(){const {x,z}=o.position();return [x,z]}
 function toggle(){
  if(door!==0&&door!==1&&!blocked)return;
  state.toggle();blocked=false;dirty();TAVAudio.play('switch');
 }
 function tapSlot(n){
  if(door!==1||!state.open||!phoneReady||delay>0)return;
  const taken=state.slot;
  if(!state.tap(n,false)){world.hint('Ambil HP dari slot '+taken+' lebih dahulu');return}
  delay=.42;hover=n;sync();dirty();TAVAudio.play(taken?'pick':'place');
  world.hint(state.slot?'HP tersimpan di slot '+n:'HP diambil · akses aktif');
 }
 function syncSlot(){
  const next=TAV30.create(storage);
  if(state.open)next.toggle();
  state=next;
  if(state.slot&&mode()==='phone')world.leave();
  sync();dirty();
 }
 addEventListener('storage',e=>{if(e.key==='tav.v30.phone.slot'||e.key===null)syncSlot()},{signal});
 function register(box,r){
  const v=mode(),walk=v==='walk';
  if(pack?.open||v==='phone'||selected)return true;
  if(walk)pack?.register(box);
  if(collection&&(walk||v==='awards')){
   if(r.eye[0]<3.245){
    for(let i=0;i<2;i++){
     const p=panels[i];
     box('panel'+i,panelPos(i,p.v),[.004,.906,.204],()=>walk?cabinet():slide(i),2.35,0,3,raw=>drag(i,raw));
     box('grip'+i,handlePos(i,p.v),[.022,.098,.023],()=>slide(i),2.35,0,7,raw=>drag(i,raw));
    }
    for(let i=0;i<4;i++){
     const [x,y,z]=items[i][3],s=sizes[i];
     box('award'+i,[x,y+s[1]/2,z],s.map(v=>v/2),()=>focusItem(i),2.35,0-pi/2,4);
    }
    for(const z of [1.719,2.541])box('case-side',[3.477,1.02,z],[.235,.94,.013],walk?cabinet:null);
    for(const y of [.55,.97,1.945])box('shelf-'+y,[3.48,y+.0075,2.13],[.23,.011,.42],walk?cabinet:null);
    box('case-back',[3.695,1.02,2.13],[.013,.94,.42],walk?cabinet:null);
   }
   if(!walk)return true;
  }
  if(has(lockName)&&(walk||v==='locker')&&r.eye[2]<4.95){
   const [center,half,yaw]=doorBounds();
   box('locker-door',center,half,walk?lockerView:toggle,2.35,yaw,6);
   if(!walk&&door===1&&state.open&&phoneReady){
    for(const {number:n,center:[x,y]} of slots){
     box('slot-'+n,point(lock,[x,y+.009,.122]),[.0209,.093,.009],()=>tapSlot(n),1.9,0,5);
    }
   }
   box('locker',point(lock,[0,.462,.053]),[.23,.463,.052],walk?lockerView:toggle,2.25,0,2);
   if(!walk)return true;
  }
  if(has(lightName)&&(walk||v==='switch')&&r.eye[2]<4.947){
   for(let i=0;i<3;i++){
    box('zone'+i,[1.15+(1-i)*.034,1.35,4.91],[.01697,.055,.009],()=>{
     const s=env.state.s;
     env.state.update({autoLights:false,zones:s.zones.map((k,j)=>i===j?!k:k)});
     TAVAudio.play('switch');world.hint(targetNames[i]+(s.zones[i]?' · menyala':' · mati'));dirty();
    },1.9,0,8);
   }
   box('wall-plate',[1.15,1.35,4.928],[.088,.082,.009],lightView,1.95);
  }
  return false;
 }
 function tick(t){
  const dt=last?clamp((t-last)*.001,0,.25):0;last=t;
  pack?.tick(t);
  if(delay>0){delay-=dt;dirty()}
  for(const p of panels)if(p.t<1){
   p.t=Math.min(1,p.t+dt/.39);p.v=p.start+(p.target-p.start)*smooth(p.t);dirty();
  }
  if(door!==Number(state.open)&&!blocked){
   const next=clamp(door+dt*(state.open?1:-1)/.55,0,1);
   for(let i=1,from=door;i<=12;i++){
    const x=from+(next-from)*i/12;
    if(collides(x)){
     blocked=true;world.hint('Pintu terhalang · mundur sedikit dan ketuk ulang');break;
    }
    door=i===12?next:x;
   }
   if(door===1)world.hint(state.slot?'Ketuk HP pada slot '+state.slot:'Pilih satu dari 40 slot untuk menitipkan HP');
   dirty();
  }
  if(mode()==='locker'){
   const n=Number(world.hover?.split('slot-')[1])||0;
   if(delay<=0&&n!==hover){hover=n;dirty()}
  }
  if(selected)focusLens();
  if(mode()==='phone'&&!hero()?.ready)world.leave();
  sync();
 }
 function hit(x,z){
  if(pack?.hit(x,z))return true;
  if(!has(lockName))return false;
  return sd(x,z,...doorBounds())<.16||sd(x,z,[-1.19,1.35,4.87],[.23,.46,.067],pi)<.16;
 }
 function cameraBoxes(){
  return has(lockName)?[doorBounds(),[[-1.19,1.35,4.87],[.23,.46,.067],pi]]:[];
 }

 function afterPose(t){
  if(mode()!=='phone'||!hero()?.ready)return;
  // Screen normal points up and back toward the eyes. Keep the fingers
  // behind the shell. Both the projection and picking use this transform.
  const rig=hero().phoneRig,{hand,body}=rig;
  const orient=pose(rotY(-body),rotX(-.51));
  phonePose=pose(move(...hand),orient,move(-.060,.060,.044));
  const eye=point(phonePose,[0,0,.314]),center=point(phonePose,[0,0,0]);
  phoneCam={...camera(eye,center,3.40),near:.007};
  Object.assign(world.camera,phoneCam);
  phone.tick(t,phonePose,rig);
 }
 function pointer(e){
  if(mode()!=='phone'||!phonePose||!phoneCam)return;
  e.stopImmediatePropagation();
  const r=ray(canvas,phoneCam,e.clientX,e.clientY);
  const origin=local(phonePose,r.eye),d=local(phonePose,r.dir,0);
  if(d[2]>=0)return;
  const t=(.00486-origin[2])/d[2];
  const x=.5+(origin[0]+d[0]*t)/.073,y=.5-(origin[1]+d[1]*t)/.158;
  phone.pointer(e,x,y);
 }
 for(const type of ['pointerdown','pointermove','pointercancel','pointerup'])canvas.addEventListener(type,pointer,{signal,capture:true});
 function populate(pass){
  const {block,add}=gfx;
  pack?.populate(pass);
  const hd=TAVExperience.quality==='hd';
  if(collection&&(selected||o.visible(...caseOrigin,1.15))){
   for(let i=0;i<4;i++){
    const [key,,,p]=items[i],h=sizes[i][1],inspect=selected?.i===i;
    const root=inspect?pose(move(...focus),rotY(-pi/2+selected.rot),rotX(selected.tilt),move(0,-h/2,0)):
      pose(move(...p),rotY(-pi/2));
    add(assets.get(key),root,{},false,inspect?.27:0);
    if(!inspect&&hd)block([p[0],p[1]+.0016,p[2]],[sizes[i][2]*1.46,.0002,sizes[i][0]*1.35],[1,1,1],.50,3);
   }
   // One translucent veil behind the inspected piece. Depth testing keeps
   // the rotated geometry and its actual glass cover in front of the veil.
   if(selected)block([3.186,focus[1],2.13],[.0003,4,10],[1,1,1],.885,5);
   const trim=[.48,.56,.56],edge=[.21,.3,.31];
   for(const y of [.131,1.932]){
    block([3.239,y,2.13],[.047,.019,.841],trim);
    block([3.215,y,2.13],[.002,.009,.83],edge);
   }
   for(let i=0;i<2;i++){
    const v=panels[i].v,p=panelPos(i,v),h=handlePos(i,v);
    block(p,[.004,1.786,.404],[.52,.76,.81],hd?.108:.08,2);
    for(const k of [-1,1])block([p[0],p[1],p[2]+k*.20],[.009,1.8,.006],trim);
    block(h,[.017,.141,.014],[.055,.087,.088]);
    for(const k of [-1,1])block([3.219,h[1]+k*.061,h[2]],[.039,.016,.018],trim);
   }
  }
  if(has(lockName)&&o.visible(-1.19,1.36,4.71,.91)){
   const pivot=assets.get(lockName).pivots.LockerDoor;
   add(assets.get(lockName),lock,{LockerDoor:around(pivot,rotY(-smooth(door)*pi*97/180))});
   if(state.slot&&phoneReady){
    const slot=slots[state.slot-1];
    add(assets.get(phoneName),pose(lock,move(...slot.center),rotY(slot.yaw)));
   }
   const mark=hover||state.slot;
   if(mode()==='locker'&&state.open&&door===1&&mark){
    const [x,y]=slots[mark-1].center;
    const rgb=state.slot===mark?[1,.43,.075]:[.13,.8,.63];
    for(const k of [-1,1]){
     block(point(lock,[x+k*.019,y+.008,.132]),[.002,.175,.002],rgb,1,4);
     block(point(lock,[x,y+.008+k*.087,.132]),[.04,.003,.002],rgb,1,4);
    }
   }
  }
  if(has(lightName)&&o.visible(1.15,1.35,4.91,.15)){
   const m=assets.get(lightName);
   add(m,plate,{},false,0,r=>!r.group.startsWith('Rocker/'));
   for(let i=0;i<3;i++){
    const active=env.state.s.mains&&env.state.s.zones[i];
    const rocker=pose(move((i-1)*.034,0,0),around(m.pivots.Rocker,rotX(env.state.fx.rock[i]*pi/150)),
     [.314,0,0,0,0,.91,0,0,0,0,1,0]);
    add(m,plate,{Rocker:rocker},false,0,r=>r.group.startsWith('Rocker/'),active);
   }
  }
  if(!pass&&mode()==='phone'&&phonePose&&phoneReady&&!state.slot)add(assets.get(phoneName),phonePose,{},true,.13);
 }
 function draw(cam,glass,pass){
  if(!glass){gfx.clear();populate(pass)}
  gfx.draw(cam,env.gfx.light,glass,!pass&&mode()==='phone'?phone:null);
 }
 function dispose(){
  alive=false;events.abort();pack?.dispose();phone.dispose();info.remove();option.remove();
  env.switchXL=false;button.hidden=retry.hidden=true;button.onclick=retry.onclick=null;
  for(const m of assets.values())TAVModels.dispose(gl,m);
  assets.clear();gfx.dispose();delete document.body.dataset.v30;
 }
 load();mountPack();
 return {packBlocks:(x,z,r)=>pack?.hit(x,z,r),previewPack:t=>pack?.preview(t),get packOpen(){return !!pack?.open},tick,dispose,choose,leave,turn,register,hit,cameraBoxes,afterPose,draw,
  get collection(){return collection},get switches(){return has(lightName)},
  get capture(){return mode()==='phone'?phone.capture:null},captureFrame(){phone.captureFrame()},
  get slot(){return state.slot},get door(){return door},get panels(){return panels.map(p=>p.v)},
  get app(){return phone.app},get selection(){return selected?.i}};
}
