// Brama V3. glTF coordinates stay local up to the single scene root below.
const cl=(v,l,h)=>Math.max(l,Math.min(h,v)),pi=Math.PI;
const types={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
export function decode(bin,config){
 const dv=new DataView(bin),u=i=>dv.getUint32(i,true);
 if(u(0)!==0x46546c67||u(4)!==2||u(8)!==bin.byteLength||u(16)!==0x4e4f534a)throw Error('GLB V3 tidak lengkap');
 const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,20,u(12))));
 const pos=28+u(12),size=u(pos-8);
 if(u(pos-4)!==0x004e4942||pos+size>bin.byteLength||g.asset.version!=='2.0')throw Error('BIN glTF tidak lengkap');
 const skin=g.skins?.[0];
 if(skin?.name!==config.skin||skin.joints.length!==config.jointCount||config.jointCount!==55||
    g.meshes.length!==29||g.animations.length!==8||g.nodes.some(n=>n.mesh!=null&&n.skin!==0))
  throw Error('Rig Brama tidak cocok dengan V3');
 function view(id){
  const b=g.bufferViews[id];
  if(!b||b.buffer!==0||(b.byteOffset||0)+b.byteLength>size)throw Error('Rentang GLB rusak');
  return b
 }
 const cache=new Map();
 function read(id){
  if(cache.has(id))return cache.get(id);
  const a=g.accessors[id],b=view(a.bufferView),C=types[a.componentType],n=({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type];
  const step=C.BYTES_PER_ELEMENT,stride=b.byteStride||n*step,start=a.byteOffset||0,base=pos+(b.byteOffset||0)+start;
  if(a.sparse||!n||stride<n*step||start+(a.count-1)*stride+n*step>b.byteLength)throw Error('Accessor glTF tidak cocok');
  let v;
  if(stride===n*step&&base%step===0)v=new C(bin,base,a.count*n);
  else{
   v=new C(a.count*n);
   const bytes=new Uint8Array(v.buffer);
   for(let i=0;i<a.count;i++)bytes.set(new Uint8Array(bin,base+i*stride,n*step),i*n*step);
  }
  cache.set(id,v);return v
 }
 function floats(id,joints=false){
  const a=g.accessors[id],v=read(id);
  if(!a.normalized||joints)return v;
  const max=({5120:127,5121:255,5122:32767,5123:65535})[a.componentType];
  return Float32Array.from(v,k=>Math.max(-1,k/max))
 }
 function image(i){
  const im=g.images[i],b=view(im.bufferView);
  return new Blob([new Uint8Array(bin,pos+(b.byteOffset||0),b.byteLength)],{type:im.mimeType})
 }
 return {g,skin,read,floats,image}
}
const mat=()=>new Float32Array(16);
function trs(m,p,q,s){
 const [x,y,z,w]=q,[a,b,c]=s;
 m[0]=a*(1-2*(y*y+z*z));m[1]=2*a*(x*y+z*w);m[2]=2*a*(x*z-y*w);
 m[4]=2*b*(x*y-z*w);m[5]=b*(1-2*(x*x+z*z));m[6]=2*b*(y*z+x*w);
 m[8]=2*c*(x*z+y*w);m[9]=2*c*(y*z-x*w);m[10]=c*(1-2*(x*x+y*y));
 m[12]=p[0];m[13]=p[1];m[14]=p[2];m[15]=1;
}
function mul(o,a,b){
 for(let j=0;j<16;j+=4){
  for(let i=0;i<4;i++)o[j+i]=a[i]*b[j]+a[4+i]*b[j+1]+a[8+i]*b[j+2]+a[12+i]*b[j+3];
 }
}
// Interpolate a pair of short TRS vectors, including antipodal quaternions.
function mix(out,A,i,B,j,f,quat){
 let a=1-f,b=f;
 if(quat){
  const d=A[i]*B[j]+A[i+1]*B[j+1]+A[i+2]*B[j+2]+A[i+3]*B[j+3];
  if(Math.abs(d)<.9995){
   const w=Math.acos(Math.abs(d)),k=1/Math.sin(w);a=Math.sin((1-f)*w)*k;b=Math.sin(f*w)*k;
  }
  if(d<0)b=-b;
 }
 for(let k=0;k<out.length;k++)out[k]=a*A[i+k]+b*B[j+k];
 if(quat){const n=Math.hypot(...out)||1;for(let k=0;k<4;k++)out[k]/=n}
}
export function rig(model,config){
 const {g,read,skin}=model,bind=read(skin.inverseBindMatrices),joints=skin.joints;
 const palette=new Float32Array(12*joints.length),world=mat(),temp=mat();
 const nodes=g.nodes.map((n,id)=>{
  const rest=[n.translation||[0,0,0],n.rotation||[0,0,0,1],n.scale||[1,1,1]];
  return {id,name:n.name,rest,pose:rest.map(x=>Float32Array.from(x)),from:rest.map(x=>Float32Array.from(x)),local:mat(),m:mat()}
 });
 const names=new Map(nodes.map(n=>[n.name,n])),all=[];
 function walk(i,parent){let n=nodes[i];n.parent=parent;all.push(n);for(const j of g.nodes[i].children||[])walk(j,n.m)}
 for(const i of g.scenes[g.scene||0].nodes)walk(i,world);
 for(const k of Object.keys(config.anchors))if(!names.has(k))throw Error('Anchor '+k);
 const clips={};
 for(const a of g.animations){
  let duration=0;
  const tracks=a.channels.map(c=>{
   const s=a.samplers[c.sampler],t=read(s.input),v=read(s.output),k=['translation','rotation','scale'].indexOf(c.target.path);
   if(k<0||(s.interpolation||'LINEAR')!=='LINEAR')throw Error('Sampler animasi '+a.name);
   duration=Math.max(duration,t[t.length-1]);return {t,v,k,node:nodes[c.target.node],out:nodes[c.target.node].pose[k]}
  });
  clips[a.name]={duration,tracks,loop:config.animations[a.name].loop};
 }
 for(const k of Object.values(config.clipNames))if(!clips[k]?.duration)throw Error('Klip '+k);
 let name='',time=0,fade=0,span=0,epoch=0;
 function play(next,seconds=config.animations[next].crossFadeSeconds){
  if(name===next)return;
  for(const n of all)for(let i=0;i<3;i++)n.from[i].set(n.pose[i]);
  const stride=/^(Walk|Run)$/;
  time=stride.test(name)&&stride.test(next)?time/clips[name].duration*clips[next].duration:0;
  span=fade=name?seconds:0;name=next;
 }
 function sample({t,v,k},time,out){
  let i=0,j=t.length-1;
  while(j-i>1){const h=(i+j)>>1;if(t[h]<=time)i=h;else j=h}
  const f=cl((time-t[i])/(t[j]-t[i]||1),0,1);
  mix(out,v,i*out.length,v,j*out.length,f,k===1);
 }
 // Keep the glass in front of the body by sampling only the right arm
 // of the supplied Reach clip. Stride, eye and left arm stay animated.
 const carryTracks=clips.Reach.tracks.filter(a=>a.node.name.endsWith('.R')&&
   !/^(Eye|Thigh|Shin|Foot|Toe)/.test(a.node.name));
 const hand=new Float32Array(4);
 function evaluate(xyz,yaw,seatHeight=0,seated=0,carry=0){
  const clip=clips[name];
  for(const n of all)for(let k=0;k<3;k++)n.pose[k].set(n.rest[k]);
  for(const track of clip.tracks)sample(track,time,track.out);
  if(carry>0)for(const track of carryTracks){
   const {out,k}=track;
   sample(track,.54,hand.subarray(0,out.length));
   mix(out,out,0,hand,0,carry,k===1);
  }
  if(fade>0){
   const u=1-fade/span,w=u*u*(3-2*u);
   for(const n of all)for(let k=0;k<3;k++)mix(n.pose[k],n.from[k],0,n.pose[k],0,w,k===1)
  }
  const a=pi-yaw;
  trs(world,xyz,[0,Math.sin(a/2),0,Math.cos(a/2)],[1,1,1]);
  // At rest the chair supplies the hip height. Extend the lower leg toward
  // the floor without translating the shoes or scaling the complete player.
  const lift=seatHeight*seated;
  for(const n of all){
   trs(n.local,...n.pose);mul(n.m,n.parent,n.local);
   if(lift&&/^Shin\./.test(n.name)){
    const foot=names.get('Foot.'+n.name.at(-1));
    const [x,y,z]=foot.pose[0],dy=x*n.m[1]+y*n.m[5]+z*n.m[9];
    if(dy<-.12){
     const scale=cl(1-lift/dy,.85,1.32);
     n.m[1]*=scale;n.m[5]*=scale;n.m[9]*=scale;
    }
   }
   if(lift&&/^Foot\./.test(n.name)){
    for(let i=0;i<12;i+=4){
     const len=Math.hypot(n.m[i],n.m[i+1],n.m[i+2])||1;
     n.m[i]/=len;n.m[i+1]/=len;n.m[i+2]/=len;
    }
   }
  }
  for(let i=0;i<joints.length;i++){
   mul(temp,nodes[joints[i]].m,bind.subarray(i*16,i*16+16));
   for(let r=0;r<3;r++)for(let k=0;k<4;k++)palette[12*i+4*r+k]=temp[4*k+r];
  }
  epoch++;
 }
 function step(dt,rate=1){
  const clip=clips[name];time+=Math.max(0,dt)*rate;
  if(clip.loop)time%=clip.duration;else time=Math.min(clip.duration,time);
  fade=Math.max(0,fade-dt);
 }
 function socket(key,offset=[0,0,0]){
  const m=names.get(key).m,[x,y,z]=offset;
  return [0,1,2].map(i=>m[12+i]+x*m[i]+y*m[i+4]+z*m[i+8])
 }
 play('Idle');evaluate([0,0,0],pi);
 return {palette,play,step,evaluate,socket,get name(){return name},get time(){return time},get phase(){return time/clips[name].duration},
  get epoch(){return epoch},restore(other){play(other.name,0);time=other.time}};
}
