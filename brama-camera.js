// Swept camera sphere against room geometry. The V28 footprint list is 2D,
// so lift its colliders to the height of each piece of furniture.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
const dist=(a,b)=>Math.hypot(...delta(a,b));
const smooth=t=>t*t*(3-2*t);
const atan=(x,z)=>Math.atan2(x,-z);
const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
function look(eye,to,fov,near){
 const [x,y,z]=delta(to,eye);
 return {eye,yaw:atan(x,z),pitch:Math.atan2(y,Math.hypot(x,z)),lens:1/Math.tan(fov/2),near};
}
export function sweep(start,end,radius,boxes){
 let stop=1;
 const d=delta(end,start);
 for(const [center,half,yaw] of boxes){
  const p=delta(start,center),v=d.slice();
  if(yaw){
   const c=Math.cos(yaw),s=Math.sin(yaw);
   for(const a of [p,v])[a[0],a[2]]=[a[0]*c-a[2]*s,a[0]*s+a[2]*c];
  }
  let lo=0,hi=stop;
  for(let i=0;i<3;i++){
   const h=half[i]+radius;
   if(Math.abs(v[i])<1e-7){if(Math.abs(p[i])>h){hi=-1;break}continue}
   const a=(-h-p[i])/v[i],b=(h-p[i])/v[i];
   lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
   if(hi<lo)break;
  }
  if(hi>=lo&&hi>0)stop=Math.max(0,lo-.001);
 }
 return stop;
}
function geometry(o){
 const boxes=[];
 const add=(x,y,z,a,b,c)=>boxes.push([[x,y,z],[a,b,c]]);
 add(0,-.1,1,13,.105,13);add(0,3.45,1,5,.22,6.2);
 add(0,1.7,-5,4,1.7,.065);
 for(const s of [-1,1]){
  add(4*s,1.7,0,.07,1.7,5.05);add(2.43*s,1.7,5,1.59,1.7,.073);
  for(const x of [1.26,3.78])add(x*s,1.66,6.86,.13,1.66,.14);
 }
 add(0,3,5,1,.45,.08);add(0,.48,6.93,4,.485,.16);
 for(const [l,r,a,b] of o.obstacles){
  const x=(l+r)/2,z=(a+b)/2;
  if(a>=4.9&&b<=5.1)continue;
  const h=x>3&&z>1?2.55:z>5?1.21:z< -4?1.91:x< -2.7&&z>1.7?1.9:
    z< -3.01&&x>0?1.51:Math.abs(x)>3?1.5:.87;
  add(x,h/2,z,(r-l)/2,h/2,(b-a)/2);
 }
 // There is a path between the camera and the screen through the air
 // above a tabletop. Keep screen boxes separate from the lower cabinet.
 for(const d of o.desks)add(d.x+d.s*.102,1.107,d.monitorZ,.11,.28,.36);
 add(1.05,1.17,-3.47,.34,.24,.069);
 return ()=>{
  const out=boxes.concat(o.extras?.()?.cameraBoxes()||[]),w=o.util.sash;
  o.doors((_,center,half,fn,reach,yaw)=>out.push([center,half,yaw]));
  out.push([w.center(),[.296,.601,.04],-w.amount*1.32]);
  for(const [x,,z] of [...o.util.chairs,o.interaction.teacher])out.push([[x,.273,z],[.222,.273,.222]]);
  return out;
 };
}
export function orbit(o,helper,config){
 const collect=geometry(o),{modes,collision,controller}=config;
 const radius=collision.radiusM+collision.safetyMarginM;
 let zoom={},prior=null,focus=null,ramp=null,cam=null,distance=Infinity,eyes=null,collapsed=false;
 let shoulder=null,inside=false;
 function reset(){focus=cam=ramp=eyes=shoulder=null;distance=Infinity;inside=collapsed=false}
 function cycle(){
  if(ramp)return;
  prior=helper.mode;
  helper.cycle();
  if(cam)ramp={t:0,start:cam,from:focus};
 }
 function magnify(factor){
  const mode=helper.mode,m=modes[mode];
  if(!m.zoomRangeM||ramp)return;
  const n=zoom[mode]??dist(m.localOffset,m.targetOffset);
  zoom[mode]=clamp(n*factor,...m.zoomRangeM);
 }
 function shoot(dt,rig,yaw,pitch,bias,seat){
  const chest=rig.socket('Camera_Chest'),anchor=rig.socket('Camera_Eyes');
  const mode=helper.mode,first=mode==='eyes'&&!seat,boxes=collect();
  const alpha=1-Math.exp(-dt/controller.targetDampingSeconds);
  // Only the bob in the vertical axis is damped. A moving player must
  // never leave the camera pivot behind a closed door.
  eyes=[anchor[0],eyes?lerp(eyes[1],anchor[1],alpha):anchor[1],anchor[2]];
  const center=[...chest];center[1]=eyes[1]+.018;
  const eyeCap=sweep(center,eyes,collision.firstPersonRadiusM,boxes);
  eyes=mix(center,eyes,eyeCap);
  const goal=helper.camera({chest,eyes,yaw,pitch:first?pitch:pitch-bias,zoom:zoom[mode]});
  let {position,target,near,fov}=goal;
  // Ease the lens off the centreline near a desk. The actor would
  // otherwise cover the very seat or monitor the user wants to tap.
  let aside=0;
  if(!seat&&mode==='back'&&!ramp){
   const s=Math.sin(yaw),c=Math.cos(yaw);
   for(const [x,,z] of [...o.util.chairs,o.interaction.teacher,[.78,0,-3.35]]){
    const u=x-chest[0],v=z-chest[2],forward=u*s-v*c,side=u*c+v*s;
    if(forward<.14||forward>1.78||Math.abs(side)>.88)continue;
    const influence=clamp(Math.min((1.78-forward)/.68,(.88-Math.abs(side))/.46),0,1);
    aside=Math.max(aside,smooth(influence));
   }
   shoulder=shoulder==null?aside:lerp(shoulder,aside,alpha);
   const side=Math.min(1.4,dist(target,position)*.56)*shoulder;
   position[0]-=side*c;position[2]-=side*s;
   position[1]+=.28*shoulder;
  }else shoulder=null;
  if(seat){
   const s=Math.sin(seat.angle),c=Math.cos(seat.angle),[x,y,z]=chest;
   target=[x,y-.16,z];fov=1.19;near=.027;
   // Choose the side with space for the sit / stand shot once per seat.
   const side=k=>[x+c*k*1.58-s*.59,y+.54,z+s*k*1.58+c*.59];
   seat.side??=sweep(target,side(1),radius,boxes)>=sweep(target,side(-1),radius,boxes)?1:-1;
   position=side(seat.side);
  }
  const eased=ramp?smooth(Math.min(1,(ramp.t+=dt)/controller.modeBlendSeconds)):1;
  if(ramp){
   const {start,from}=ramp;
   fov=lerp(2*Math.atan(1/start.lens),fov,eased);
   if(prior==='back'&&mode==='front'){
    const a=delta(start.eye,from),b=delta(position,target);
    const theta=atan(a[0],a[2])+wrap(atan(b[0],b[2])-atan(a[0],a[2]))*eased;
    const d=lerp(Math.hypot(a[0],a[2]),Math.hypot(b[0],b[2]),eased);
    target=mix(from,target,eased);
    position=[target[0]+d*Math.sin(theta),target[1]+lerp(a[1],b[1],eased),target[2]-d*Math.cos(theta)];
   }else if(first){
    // Approach the face along an arc, finishing in the forward direction.
    const a=delta(start.eye,chest),theta=atan(a[0],a[2])+Math.PI*eased;
    const d=Math.hypot(a[0],a[2])*(1-eased);
    position=mix(chest,eyes,eased);position[0]+=d*Math.sin(theta);position[2]-=d*Math.cos(theta);
    position[1]+=a[1]*(1-eased);
    target=mix(chest,target,eased);
   }else{
    position=mix(eyes,position,eased);
    target=mix([eyes[0]+Math.sin(yaw),eyes[1],eyes[2]-Math.cos(yaw)],target,eased);
   }
  }
  if(first&&eased===1){
   if(ramp&&cam){
    const t=sweep(cam.eye,eyes,collision.firstPersonRadiusM,boxes);
    if(t>0&&t<1){
     const next=mix(cam.eye,eyes,t);
     if(sweep(chest,next,collision.firstPersonRadiusM,boxes)===1)eyes=next;
    }
   }
   cam=look(eyes,target,fov,near);focus=target;distance=Infinity;collapsed=false;
  }else{
   const transition=ramp&&(first||prior==='eyes');
   const pivot=transition?chest:target;
   if(focus&&!ramp)pivot[1]=lerp(focus[1],pivot[1],alpha);
   focus=pivot.slice();
   let r=radius;
   if(transition)r=lerp(collision.firstPersonRadiusM,r,first?1-eased:eased);
   const want=dist(pivot,position),max=want*sweep(pivot,position,r,boxes);
   distance=Math.min(max,Number.isFinite(distance)?lerp(distance,want,1-Math.exp(-dt/collision.recoverSeconds)):want);
   let next=mix(pivot,position,distance/Math.max(want,.0001));
   if(cam&&!collapsed){
    // A swept chord prevents an orbit from crossing a corner between frames.
    // When a leaf closes on the old position, fall back to the radial sweep.
    const t=sweep(cam.eye,next,r,boxes);
    if(t>0&&t<1){
     const chord=mix(cam.eye,next,t);
     if(sweep(pivot,chord,r,boxes)===1)next=chord;
    }
   }
   collapsed=!seat&&!transition&&dist(next,pivot)<.7;
   if(collapsed){
    const a=yaw+(mode==='front'?Math.PI:0),p=pitch;
    cam={eye:eyes.slice(),yaw:a,pitch:p,near:.035,lens:1/Math.tan(1.24/2)};
   }else cam=look(next,target,fov,near);
   if(transition&&first){
    const k=smooth(eased);
    cam.yaw+=wrap(yaw-cam.yaw)*k;cam.pitch=lerp(cam.pitch,pitch,k);
   }
  }
  inside=collapsed||dist(cam.eye,eyes)<.38;
  if(eased===1)ramp=null;
  return cam;
 }
 return {shoot,cycle,magnify,reset,
  safe(from,to){return mix(from,to,sweep(from,to,.065,collect()))},get busy(){return !!ramp},get inside(){return inside},
  get eyes(){return eyes},get zoom(){return zoom[helper.mode]}};
}
