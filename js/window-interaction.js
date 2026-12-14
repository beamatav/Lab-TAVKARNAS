// V22 window.glb stores whole frame, glazing and hardware by material.
// Ranges below are triangle offsets in those meshes, not extra geometry.
window.TAVSash=function(model,X,Y,Z){
 const layout={
   Static_handle:[12,0,12],Static_gasket:[192,96,48],Static_glass:[48,24,12],
   Static_alu:[184,112,48],Static_edge:[96,0,0]
 };
 const parts=[];
 for(const r of model.ranges){
   const cut=layout[r.group];
   if(!cut||cut[0]*3!==r.count)throw Error('Geometri jendela berubah: '+r.group);
   const [total,index,size]=cut;
   function add(group,start,count){
     if(count)parts.push({...r,group,first:r.first+start*3,count:count*3});
   }
   add('fixed',0,index);add('sash',index,size);add('fixed',index+size,total-index-size);
 }
 if(parts.reduce((n,r)=>n+r.count,0)!==model.triangles*3)throw Error('Segitiga jendela tidak lengkap');
 model.ranges=parts;
 // Exterior view: handle on right stile of lower left sash. Swing to corridor.
 const px=-.6175,pz=.045,span=.587;
 let amount=0,start=0,target=0,elapsed=0;
 const angle=t=>t*1.32;
 function hit(x,z,f=amount){
   if(z<Z)return false;
   const a=angle(f),c=Math.cos(a),s=Math.sin(a),dx=x-X-px,dz=z-Z-pz;
   const u=c*dx+s*dz,v=-s*dx+c*dz;
   return Math.hypot(u-Math.min(span,Math.max(0,u)),v-Math.min(0,Math.max(-.0595,v)))<.165;
 }
 function toggle(close=false){
   const next=close?0:1-target;
   if(target===next)return;
   start=amount;elapsed=0;target=next;TAVAudio.play('switch');
 }
 function update(dt,x,z){
   if(amount===target)return false;
   const duration=Math.max(.18,.83*Math.abs(target-start));
   const t=Math.min(1,(elapsed+dt)/duration);
   const f=start+(target-start)*t*t*(3-2*t);
   if(hit(x,z,f))return false;
   elapsed+=dt;amount=t===1?target:f;
   return true;
 }
 function draw(gl,bind,opacity,p0,p1,p2,transparent){
   const a=angle(amount),c=Math.cos(a),s=Math.sin(a);
   gl.uniform4f(p0,1,0,0,X);gl.uniform4f(p1,0,1,0,Y);gl.uniform4f(p2,0,0,1,Z);
   TAVModels.draw(gl,model,bind,opacity,'fixed',transparent);
   gl.uniform4f(p0,c,0,-s,X+px-c*px+s*pz);
   gl.uniform4f(p2,s,0,c,Z+pz-s*px-c*pz);
   TAVModels.draw(gl,model,bind,opacity,'sash',transparent);
 }
 function point(dx,y,z){
   const a=angle(amount),c=Math.cos(a),s=Math.sin(a);
   return [X+px+c*dx-s*(z-pz),Y+y,Z+pz+s*dx+c*(z-pz)];
 }
 return {draw,hit,toggle,update,handle:()=>point(.5325,.66,.038),center:()=>point(.2935,.607,.008),
   get state(){return target?(amount===1?'OPEN':'OPENING'):(amount===0?'CLOSED':'CLOSING');},
   get target(){return target;},get amount(){return amount;}};
};
