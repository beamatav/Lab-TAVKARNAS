// All distances are metres. Reuse the room's strip generator and Catmull-Rom
// lead. The service pass owns its plug animations and never edits room draws.
window.TAVCables=(()=>{
 const {deskX:X,deskZ:Z,translate}=TAVService;
 const strip=[X-.34,.8,Z-.224];
 let casing,token,rockerStart;
 function build({data,printerPowerStrip,box,standTube,v10Cord}){
   const start=data.length;
   printerPowerStrip(0,0,0,true);
   casing=new Float32Array(data.splice(start));
   for(let k=0;k<casing.length;k+=8){
     const y=casing[k+1];
     casing[k]+=strip[0];casing[k+1]=strip[1]+casing[k+2];casing[k+2]=strip[2]-y;
     for(let i=5;i<8;i++)casing[k+i]=Math.min(1,casing[k+i]*1.055);
   }
   // One rocker on the left margin of the service strip only.
   const sx=strip[0]-.171;
   box(sx,.836,strip[2],.019,.003,.032,'353c41');
   const base=data.splice(start);
   rockerStart=(casing.length+base.length)/8;
   box(0,-.003,0,.015,.006,.026,'ac4635');
   box(0,.003,-.006,.008,.0007,.002,'fff5cc');
   const rocker=data.splice(start),all=new Float32Array(casing.length+base.length+rocker.length);
   all.set(casing);all.set(base,casing.length);all.set(rocker,rockerStart*8);casing=all;
   // A collectible, deliberately distinct from actual electronics.
   box(0,-.014,0,.061,.028,.055,'19b8b8');
   box(0,.014,0,.045,.004,.038,'c2fffc');
   box(0,.018,0,.014,.002,.027,'168897');
   token=new Float32Array(data.splice(start));
   const wallX=-.084;
   box(wallX,.979,-4.938,.098,.104,.024,'e4e2d6');
   box(wallX,.996,-4.92,.07,.067,.022,'c1c2b6');
   box(wallX,1.007,-4.894,.047,.046,.037,'262628');
   standTube([wallX,1.02,-4.883],[wallX,.984,-4.87],.007,'232327');
   const x=strip[0]+.135;
   standTube([x,.819,-3.71],[x,.819,-3.74],.007,'272729');
   v10Cord([[x,.819,-3.732],[x,.819,-3.752],[x,.816,-3.771],[x,.793,-3.783],
     [x,.724,-3.795],[x+.014,.48,-3.808],[x+.07,.19,-3.829],[x+.14,.042,-3.858],
     [x+.205,.009,-3.889],[-.255,.0054,-3.923],[-.105,.0044,-3.985],[-.071,.0043,-4.094],
     [-.06,.00434,-4.37],[-.089,.0057,-4.68],[-.1,.014,-4.802],[-.103,.105,-4.852],
     [-.101,.42,-4.887],[-.092,.79,-4.858],[wallX,.946,-4.865],[wallX,.99,-4.872]],.0042,'242529');
 }
 function install(gl,models,white){
   function add(vertices,name,sphere,hidden){
     const count=vertices.length/8,indices=Uint16Array.from({length:count},(_,i)=>i);
     const mat={support:3,tint:[1,1,1],finish:[0,1,0],maps:[white,white,white]};
     const node={world:new Float32Array(translate(0,0,0)),name,ranges:[{first:0,count,base:0,vertices:count,material:mat}]};
     function buffer(target,src){const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,src,gl.STATIC_DRAW);return b;}
     models.set(name,{id:models.size,title:name,draws:[node],sphere,hidden,
       buffer:buffer(gl.ARRAY_BUFFER,vertices),ib:buffer(gl.ELEMENT_ARRAY_BUFFER,indices),indices,vertices});
   }
   add(casing,'Terminal 4 soket',[...strip,.21],false);
   const stripModel=models.get('Terminal 4 soket'),flat=stripModel.draws[0].ranges[0];
   const switchRange={...flat,first:rockerStart,base:rockerStart,count:flat.count-rockerStart,vertices:flat.count-rockerStart};
   flat.count=flat.vertices=rockerStart;
   stripModel.draws.push({name:'Strip_Switch',ranges:[switchRange],world:new Float32Array(translate(strip[0]-.171,.842,strip[2]))});
   add(token,'Token daur ulang',[X-.839,.6,Z+.132,.62],true);
   casing=token=null;
 }
 // Ring positions on the two original GLB cable meshes. Keep their indices,
 // caps, draw materials and node identities. Calculate the rest pose once.
 function route(gl,m,node){
   const range=node.ranges[0],v=m.vertices,idx=m.indices;
   const rings=(range.vertices-24)/12,first=range.base;
   const isPower=node.name==='power_cable',blower=m.id===6;
   const path=blower?
    [[.293,.023,-.117],[.293,.018,-.153],[.274,.006,-.199],[.22,.005,-.238],[.117,.007,-.255],
     [.023,.005,-.244],[-.063,.012,-.211],[-.13,.044,-.219],[-.199,.047,-.224]]:
    [[-.051,.024,-.144],[-.061,.017,-.169],[-.11,.009,-.164],[-.164,.007,-.127],
     [-.225,.012,-.125],[-.255,.048,-.175],[-.284,.0465,-.224]];
   function point(t){
     const q=t*(path.length-1),i=Math.min(Math.floor(q),path.length-2),s=q-i;
     return path[i].map((b,k)=>{
       const a=path[Math.max(0,i-1)][k],c=path[i+1][k],d=path[Math.min(path.length-1,i+2)][k];
       return .5*(2*b+(-a+c)*s+(2*a-5*b+4*c-d)*s*s+(-a+3*b-3*c+d)*s*s*s);
     });
   }
   // Each exported band has 12 quads. Recover its circular ordering via
   // shared edges, including the first two interleaved rings and end caps.
   const rows=[];
   for(let j=0;j<rings-1;j++){
     const edges=new Map();
     for(let i=0;i<72;i+=3){
       const k=range.first+72*j+i;
       for(let e=0;e<3;e++){
         const a=idx[k+e],b=idx[k+(e+1)%3],key=Math.min(a,b)*65536+Math.max(a,b);
         if(edges.has(key))edges.delete(key);else edges.set(key,[a,b]);
       }
     }
     const isStart=a=>j===0?idx.subarray(range.first+72,range.first+144).indexOf(a)<0:a<first+(j+1)*12;
     const row=new Map();
     for(const [a,b] of edges.values())if(isStart(a)===(!j))row.set(a,b);
     if(!j){
       const startRow=new Map();
       for(const [a,b] of edges.values())if(isStart(a))startRow.set(b,a);
       rows.push(startRow);row.clear();
       for(const [a,b] of edges.values())if(!isStart(a))row.set(a,b);
     }
     rows.push(row);
   }
   let prev=null;
   const old=v.slice(first*8,(first+range.vertices)*8);
   function dist(i,j){
     let d=0;
     for(let k=0;k<3;k++)d+=(old[(i-first)*8+k]-old[(j-first)*8+k])**2;
     return d;
   }
   for(let r=0;r<rings;r++){
     const row=rows[r],t=r/(rings-1);
     let a=row.keys().next().value;
     if(prev!=null)for(const b of row.keys())if(dist(prev,b)<dist(prev,a))a=b;
     prev=a;
     const p=point(t),q=point(Math.min(t+.001,1)),l=point(Math.max(0,t-.001));
     let dx=q[0]-l[0],dy=q[1]-l[1],dz=q[2]-l[2];
     const h=Math.hypot(dx,dz),len=Math.hypot(h,dy);
     const weight=Math.min(1,Math.max(0,(t-(isPower?.54:.48))/(isPower?.44:.51)));
     for(let i=0;i<12;i++,a=row.get(a)){
       const k=a*8;
       v[k+3]=weight*weight*(3-2*weight);
       v[k+4]=v[k+3];
       if(!isPower)continue;
       // Limit vertical travel at bends so the original radius clears the top.
       v[k+4]=Math.min(1,Math.max(0,(p[1]-(blower?.007:.0065))/.04))*Math.min(1,t*2);
       const c=Math.cos(i*Math.PI/6),s=Math.sin(i*Math.PI/6);
       const n=[c*dz/h-s*dy*dx/h/len,s*h/len,-c*dx/h-s*dy*dz/h/len];
       for(let axis=0;axis<3;axis++){
         v[k+axis]=p[axis]+n[axis]*(blower?.003:.0027)+[X,.8,Z][axis]-node.world[12+axis];
         v[k+axis+5]=n[axis];
       }
     }
   }
   for(let i=first+rings*12;i<first+range.vertices;i++){
     let a=first;
     for(const j of rows[i<first+rings*12+12?0:rings-1].keys())if(dist(i,j)<dist(i,a))a=j;
     v.copyWithin(i*8,a*8,a*8+8);
   }
   node.bend=new Float32Array(3);
   gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);
   gl.bufferSubData(gl.ARRAY_BUFFER,first*32,v.subarray(first*8,(first+range.vertices)*8));
 }
 return {build,install,route,strip};
})();
