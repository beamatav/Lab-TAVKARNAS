// The character, the floor and the inspection view use one GLB on the same GPU.
const query=new URL(import.meta.url).search;
const {move,rotX,rotY,pose,point}=await import('./collection-render.js'+query);
const groups=['Shell','Straps','Flap','MainPull','Slider'];
export async function loadPack(gl,suffix=query){
 const pivots={},double=new Set(groups);
 const model=await TAVModels.load(gl,'./assets/v31/Tas-TAV-V31.glb'+suffix,{
  pivots,unlit:true,namedGroups:groups
 });
 if(!model.triangles||groups.some(n=>!pivots[n])){
  TAVModels.dispose(gl,model);throw Error('Periksa berkas Tas-TAV-V31.glb');
 }
 return {...model,pivots,double};
}
const smooth=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t)};
const loose=[1,0,0,0,0,1,0,0,0,0,.24,0];
export function posePack(model,progress=0){
 const [x,y,z]=model.pivots.Flap;
 const flap=pose(move(x,y,z),rotX(.86*smooth((progress-.33)/.67)),move(-x,-y,-z));
 const s=smooth(progress/.45);
 return {Straps:loose,Flap:flap,Slider:pose(flap,move(.182*s,-.004*s,0))};
}
export function groundPose({x,z,a}){
 return pose(move(x,.0055,z),rotY(a),move(0,0,-.08));
}
export function components(gfx,root,slots){
 // One visible model per occupied section of the opened front compartment.
 slots.forEach((r,i)=>{
  if(!r?.model)return;
  const k=/Resistor|Diode/.test(r.type)?4.1:r.type==='IC_DIP8'?2.4:4.45;
  const at=pose(root,move((i-1.5)*.052,.171,.174),rotX(.24),[k,0,0,0,0,k,0,0,0,0,k,0]);
  gfx.add(r.model,at,{},false,.14);
 });
}
export function drawPack(gfx,model,ratio,angle,tilt,progress,slots=[]){
 const root=pose(rotY(angle),move(0,0,-.084));
 const p=point(root,[0,.001,.092]);
 const lens=Math.min(3.28,ratio*3.15);
 const cam={eye:[0,.236+Math.sin(tilt),Math.cos(tilt)],yaw:0,pitch:-tilt,lens,near:.02,aspect:ratio};
 const light={base:[.59,.65,.72],sun:[.94,.84,.72],zone:[1,.7,1],slope:[-.64,.77]};
 gfx.clear();
 gfx.block(p,[.58,.0001,.47],[1,1,1],.53,3,angle);
 gfx.add(model,root,posePack(model,progress),false,.09);
 if(progress>.47)components(gfx,root,slots);
 gfx.draw(cam,light,false,null);
 gfx.draw(cam,light,true,null);
}
// Render into the room's drawing buffer *before* its next clear. Copy only the
// preview rectangle and only when orientation, contents or zipper has changed.
export function copyPreview(gl,gfx,model,canvas,angle,tilt,progress,slots){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const factor=Math.min(TAVExperience.quality==='hd'?2:1.2,devicePixelRatio||1,
  gl.drawingBufferWidth/w,gl.drawingBufferHeight/h,740/Math.max(w,h));
 const W=Math.max(1,Math.round(w*factor)),H=Math.max(1,Math.round(h*factor));
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const vp=gl.getParameter(gl.VIEWPORT),color=gl.getParameter(gl.COLOR_CLEAR_VALUE);
 const mask=gl.getParameter(gl.DEPTH_WRITEMASK);
 try{
  gl.viewport(0,0,W,H);gl.depthMask(true);
  gl.clearColor(222/255,230/255,231/255,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  drawPack(gfx,model,W/H,angle,tilt,progress,slots);
  canvas.getContext('2d').drawImage(gl.canvas,0,gl.drawingBufferHeight-H,W,H,0,0,W,H);
 }finally{
  gl.viewport(...vp);gl.clearColor(...color);gl.depthMask(mask);gfx.clear();
 }
}

export function heldPart(gfx,actor,row){
 if(!row?.model)return;
 const p=actor?.partGrip;
 if(!p)return;
 const k=row.type==='IC_DIP8'?2.5:3.4;
 gfx.add(row.model,pose(move(...p),rotY(-actor.bodyYaw),rotX(-.32),[k,0,0,0,0,k,0,0,0,0,k,0]),{},false,.18);
}
