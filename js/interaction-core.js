// V28. Canvas projection is identical to the WebGL room, including custom lenses.
export const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
export function read(key){
 try{const v=localStorage.getItem(key);if(v&&v.length<=8192){const data=JSON.parse(v);if(data?.version===1)return data}}catch{}
 return {};
}
export function save(key,fields){
 try{localStorage.setItem(key,JSON.stringify({version:1,...fields}));return true}catch{return false}
}
export function camera(eye,to,lens){
 const [x,y,z]=to.map((v,i)=>v-eye[i]);
 return {eye,yaw:Math.atan2(x,-z),pitch:Math.atan2(y,Math.hypot(x,z)),lens};
}
export function ray(canvas,{eye,yaw,pitch,lens},px,py){
 const b=canvas.getBoundingClientRect(),u=(2*(px-b.left)-b.width)/b.height/lens,v=(b.height-2*(py-b.top))/b.height/lens;
 const c=Math.cos(yaw),s=Math.sin(yaw),h=Math.cos(pitch)-v*Math.sin(pitch);
 const d=[u*c+s*h,Math.sin(pitch)+v*Math.cos(pitch),u*s-c*h],l=Math.hypot(...d);
 return {eye,dir:d.map(a=>a/l)};
}
// Oriented local slab intersection. Rotation about Y matches the room shader.
function distance({eye,dir},center,extent,yaw=0){
 const c=Math.cos(yaw),s=Math.sin(yaw),x=eye[0]-center[0],z=eye[2]-center[2];
 const o=[x*c-z*s,eye[1]-center[1],x*s+z*c],a=[dir[0]*c-dir[2]*s,dir[1],dir[0]*s+dir[2]*c];
 let near=-Infinity,far=Infinity;
 for(let i=0;i<3;i++){
  if(Math.abs(a[i])<1e-7){if(Math.abs(o[i])>extent[i])return Infinity;continue}
  const lo=(-extent[i]-o[i])/a[i],hi=(extent[i]-o[i])/a[i];
  near=Math.max(near,Math.min(lo,hi));far=Math.min(far,Math.max(lo,hi));
  if(far<near)return Infinity;
 }
 return near>.009?near:Infinity;
}
export function closest(r,register,verify=true){
 let best=null;
 function box(id,center,half,action,reach=2.24,yaw=0,priority=0,drag=null){
   const depth=distance(r,center,half,yaw);
   if(depth>(r.origin?8:reach)||!Number.isFinite(depth))return;
   if(!best||depth<best.depth-.001||Math.abs(depth-best.depth)<=.001&&best.priority<priority)
     best={id,action,depth,priority,drag,reach};
 }
 register(box,r);
 // Projection starts at the actual lens. A second ray starts at the
 // player's eyes, so zooming out never extends reach around a wall.
 if(verify&&r.origin&&best?.action&&best.id!=='hand'){
  const d=r.eye.map((v,i)=>v+r.dir[i]*best.depth-r.origin[i]),length=Math.hypot(...d);
  if(length>best.reach+.06||length<.001)return null;
  const obstacle=closest({eye:r.origin,dir:d.map(v=>v/length)},register,false);
  if(obstacle&&obstacle.id!==best.id&&obstacle.depth<length-.036)return null;
 }
 return best;
}
export function floor(r,y){
 if(r.dir[1]>=-.04)return null;
 const t=(y-r.eye[1])/r.dir[1];return [r.eye[0]+r.dir[0]*t,r.eye[2]+r.dir[2]*t];
}
export function gestures(canvas,pose,register,free,turn,stop,refresh,signal){
 let touch=null,hover='',sample=0;
 const contacts=new Set();
 const cast=e=>ray(canvas,pose(),e.clientX,e.clientY);
 function cancel(){touch=null;contacts.clear();stop()}
 function down(e){
  if(e.button!==0||!free())return;
  contacts.add(e.pointerId);
  canvas.setPointerCapture(e.pointerId);
  if(contacts.size>1){touch=null;return}
  const r=cast(e),hit=closest(r,register);
  touch={id:e.pointerId,x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY,at:e.timeStamp,r,hit};
 }
 function move(e){
  if(!free())return;
  if(!touch){
   if(!contacts.size&&e.pointerType==='mouse'&&performance.now()-sample>75){
    sample=performance.now();const h=closest(cast(e),register),id=h?.action?h.id:'';
    if(id!==hover){hover=id;canvas.style.cursor=id?'pointer':'';refresh()}
   }
   return;
  }
  const t=touch;if(t.id!==e.pointerId)return;
  if(!t.moved&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<7)return;
  if(!t.moved){t.moved=true;t.chair=t.hit?.drag?.(t.r)}
  if(t.chair)t.chair(cast(e));else turn((e.clientX-t.a)*.005,-(e.clientY-t.b)*.005);
  t.a=e.clientX;t.b=e.clientY;
 }
 function up(e){
  contacts.delete(e.pointerId);
  const t=touch;if(!t||t.id!==e.pointerId)return;touch=null;
  if(e.type!=='pointerup'){stop();return}
  if(t.moved||!free()||e.timeStamp-t.at>850||Math.hypot(e.clientX-t.x,e.clientY-t.y)>=7)return;
  const h=closest(cast(e),register);
  if(h?.action&&h.id===t.hit?.id){TAVAudio.unlock();h.action();refresh()}
 }
 for(const [name,fn] of Object.entries({pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up}))
  canvas.addEventListener(name,fn,{signal});
 addEventListener('blur',cancel,{signal});document.addEventListener('visibilitychange',cancel,{signal});
 return {cancel,get hover(){return hover},use(){
   const b=canvas.getBoundingClientRect(),h=closest(ray(canvas,pose(),b.left+b.width/2,b.top+b.height/2),register);
   if(free()&&h?.action){h.action();refresh();return true}return false;
 }};
}
