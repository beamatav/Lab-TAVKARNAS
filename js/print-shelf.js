// The supplied rack uses metres, Y up, with its front facing local +Z.
// Keep the glTF hierarchy and mount the whole assembly on the west wall.
window.TAVPrintShelf=async function(gl,slots,obstacles){
 const asset=await TAVCatalog.loadAsset(gl,{file:'Rak_Hasil_3D_TAV_V1'});
 const {nodes,dim,low,high}=asset;
 const node=name=>{
   const n=nodes.find(n=>n.name===name);
   if(!n?.world)throw Error('Node rak tidak tersedia: '+name);
   return n;
 };
 if(dim.some((d,i)=>!Number.isFinite(d)||Math.abs(d-[.7,.65,.2][i])>.002))throw Error('Ukuran rak tidak sesuai');
 // Inner wall x = -3.955. Keep a 2 mm clearance behind the mounting plates.
 const a=node('Wall_Anchor').world;
 const matrix=new Float32Array([0,0,-1,0, 0,1,0,0, 1,0,0,0,
   -3.953-a[14],1.635-a[13],-4.367+a[12],1]);
 const point=name=>{
   const p=node(name).world;
   return [matrix[12]+p[14],matrix[13]+p[13],matrix[14]-p[12]];
 };
 const interaction=point('Interaction_Point');
 const levels=['Shelf_Top','Shelf_Middle','Shelf_Bottom'].map(name=>{
   const board=node(name);
   return matrix[13]+board.world[13]+Math.max(...board.ranges.map(r=>r.hi));
 });
 const next=slots.map((_,i)=>{
   const pos=point('Print_Slot_'+String(i+1).padStart(2,'0'));
   const surface=levels[Math.floor(i/3)];
   if(!Number.isFinite(surface)||!pos.every(Number.isFinite)||Math.abs(pos[1]-surface)>.001||
      Math.abs(pos[2]-matrix[14])>.25||Math.abs(pos[0]-matrix[12])>.06)
     throw Error('Posisi slot rak tidak sesuai');
   pos[1]+=.00012;
   return pos;
 });
 // Share one small black foot between upright, pointed badges. Empty slots
 // have no geometry. The flat bottom edge of the name tag needs no support.
 const material=asset.draws.flatMap(n=>n.ranges).find(r=>r.material.name==='Black powder-coated steel')?.material;
 const stand=makeFoot(material||node('Left_Metal_Frame_Mesh').ranges[0].material);
 const footPose=TAVService.translate(0,0,0);
 const pose=new Float32Array(16);pose[15]=1;
 next.forEach((pos,i)=>slots[i].at=pos);
 obstacles.push([matrix[12]+low[2],matrix[12]+high[2],matrix[14]-high[0],matrix[14]-low[0]]);
 return {asset,matrix,interaction,center:next[4],drawItem};

 function drawItem(view,item,at,accent){
   const s=item.scale,foot=item.c.model!=='name';
   if(foot){
     footPose[12]=at[0];footPose[13]=at[1];footPose[14]=at[2];
     view.draw(stand,footPose);
   }
   // Relief +Y faces the room (+X). Put the lowest edge on the base.
   pose[2]=-s;pose[4]=s;pose[9]=-s;
   pose[12]=at[0];pose[13]=at[1]+item.asset.high[2]*s+(foot?.003:0);pose[14]=at[2];
   view.draw(item,pose,1,accent);
 }
 function makeFoot(material){
   const vertices=[],indices=[];
   function block(lo,hi){
     for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
       const start=vertices.length/8,normal=[0,0,0];normal[axis]=sign;
       for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
         const p=[...lo],b=(axis+1)%3,c=(axis+2)%3;
         p[axis]=sign>0?hi[axis]:lo[axis];if(u)p[b]=hi[b];if(v)p[c]=hi[c];
         vertices.push(...p,u,v,...normal);
       }
       for(const i of sign>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])indices.push(start+i);
     }
   }
   block([-.024,0,-.032],[.014,.003,.032]);
   block([-.004,.003,-.008],[0,.038,.008]);
   function upload(target,data){
     const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;
   }
   const range={first:0,count:indices.length,lo:0,hi:.038,material};
   return {asset:{buffer:upload(gl.ARRAY_BUFFER,new Float32Array(vertices)),
     ib:upload(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices)),
     draws:[{world:TAVService.translate(0,0,0),ranges:[range]}]}};
 }
};
