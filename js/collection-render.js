// V30 uses the indexed V29 GLB loader and a separate material pass in the same context.
// Row-major affine transforms in metres. The loader has already flattened all node TRS.
export const move=(x=0,y=0,z=0)=>[1,0,0,x,0,1,0,y,0,0,1,z];
export const rotY=a=>[Math.cos(a),0,Math.sin(a),0,0,1,0,0,-Math.sin(a),0,Math.cos(a),0];
export const rotX=a=>[1,0,0,0,0,Math.cos(a),-Math.sin(a),0,0,Math.sin(a),Math.cos(a),0];
export function mul(A,B){
 const m=[];
 for(let i=0;i<12;i+=4)for(let j=0;j<4;j++)m.push(A[i]*B[j]+A[i+1]*B[j+4]+A[i+2]*B[j+8]+(j===3?A[i+3]:0));
 return m;
}
export const pose=(...args)=>args.reduce(mul);
export const point=(m,[x,y,z],t=1)=>[0,4,8].map(i=>m[i]*x+m[i+1]*y+m[i+2]*z+m[i+3]*t);
export function local(m,p,t=1){
 const [x,y,z]=p.map((v,i)=>v-t*m[4*i+3]);
 return [0,1,2].map(i=>x*m[i]+y*m[i+4]+z*m[i+8]);
}
const size=([x,y,z])=>[x,0,0,0,0,y,0,0,0,0,z,0];
const vs=`precision highp float;
attribute vec3 vertex,paint;
attribute vec2 tex;
attribute vec4 surface;
uniform vec4 a,b,c,rot,projection;
uniform vec3 eye;
uniform mediump int kind;
varying vec3 P,N,color;
varying vec2 uv,rm;
void main(){
 vec4 v=vec4(vertex,1.);
 P=vec3(dot(a,v),dot(b,v),dot(c,v));
 vec3 n=surface.xyz;
 // Some V26 components have no NORMAL attribute. A zero-length vector
 // gives undefined lighting on mobile GPUs and black parts in the pocket.
 N=dot(n,n)<.00001?vec3(0.,.8,.6):normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n)));
 float m=floor(surface.w*127.+.5);
 rm=vec2(mod(m,16.)/15.,floor(m/16.)/7.);
 color=paint;
 uv=kind==1?vec2(vertex.x/.073+.5,.5-vertex.y/.158):tex;
 vec3 q=P-eye;
 float x=dot(q.xz,rot.xy),z=q.x*rot.y-q.z*rot.x,d=z*rot.z+q.y*rot.w;
 gl_Position=vec4(x*projection.x,(q.y*rot.z-z*rot.w)*projection.y,d*projection.z-projection.w,d);
}`;
const fs=`precision highp float;
uniform vec3 eye,base,sun,zones,tint;
uniform vec2 slope;
uniform float alpha,shine;
uniform sampler2D image;
uniform mediump int kind;
uniform bool hd;
varying vec3 P,N,color;
varying vec2 uv,rm;
vec3 linear(vec3 s){return mix(s/12.92,pow((s+.055)/1.055,vec3(2.4)),step(.04045,s));}
vec3 srgb(vec3 s){return mix(s*12.92,1.055*pow(s,vec3(1./2.4))-.055,step(.0031308,s));}
void main(){
 if(kind==1){gl_FragColor=vec4(texture2D(image,clamp(uv,0.,1.)).rgb,1.);return;}
 if(kind==5){
  float r=length((uv-.5)*vec2(10.,4.));
  gl_FragColor=vec4(mix(vec3(.085,.196,.21),vec3(.017,.064,.084),smoothstep(.05,.75,r)),alpha);return;
 }
 if(kind==3){
  vec2 h=2.*uv-1.;
  gl_FragColor=vec4(.035,.039,.046,alpha*pow(max(0.,1.-dot(h,h)),1.7));return;
 }
 vec3 n=normalize(N),v=normalize(eye-P);
 if(!gl_FrontFacing)n=-n;
 vec3 albedo=linear(color)*tint*linear(texture2D(image,uv).rgb);
 float rough=max(.11,rm.x),metal=rm.y;
 vec3 L=normalize(vec3(slope.x,1.,slope.y));
 vec3 incident=base*(1.08+.28*n.y)+sun*(.12+.23*max(0.,dot(L,n)));
 float bulbs=dot(zones,vec3(.12,.17,.16));
 vec3 key=normalize(vec3(-.53,.72,-.46));
 vec3 h=normalize(key+v);
 float glint=pow(max(dot(n,h),0.),mix(92.,7.,rough));
 incident+=bulbs*(.62+.66*max(0.,dot(n,key)))+shine;
 vec3 light=albedo*incident;
 vec3 R=reflect(-v,n);
 float fres=pow(1.-clamp(dot(n,v),0.,1.),4.);
 vec3 spec=vec3(.055+glint*.56);
 if(hd){
  float strip=pow(max(0.,1.-abs(R.y-.67)*4.),3.)*step(.2,abs(R.x));
  float window=pow(max(0.,R.z),5.);
  spec=base*(.19+.18*R.y)+vec3(1.,.96,.88)*(glint+.7*strip*bulbs)
       +sun*(.42*window+.06)+fres*.18;
 }
 light+=spec*mix(vec3(.074),albedo,metal)*(.96-.65*rough);
 if(kind==2)light+=vec3(.17,.23,.25)+spec*(.4+fres*.28);
 if(kind==4)light+=tint*.48;
 gl_FragColor=vec4(srgb(clamp(light,0.,1.)),alpha);
}`;
// Unit cube for sliding glass and rails. A single upper face is used for contact patches.
function cube(){
 const data=[],surface=[];
 const faces=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
 for(const n of faces){
  const u=n[1]?[1,0,0]:[n[2],0,-n[0]],v=n[1]?[0,0,-n[1]]:[0,1,0];
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   data.push(...n.map((k,i)=>(k+x*u[i]+y*v[i])*.5),(x+1)/2,(y+1)/2,1,1,1);
   surface.push(...n.map(x=>x*127),55);
  }
 }
 return [new Float32Array(data),new Int8Array(surface)];
}
export async function loadAsset(gl,file,query){
 const pivots={},double=new Set();
 const model=await TAVModels.load(gl,'./assets/v30/'+file+'.glb'+query,{
  unlit:true,glass:true,pivots,namedGroups:['Rocker','LockerDoor','Screen','ShipCover'],
  part(node,part,material,mat){
   const name=part+'/'+material;
   if(mat.doubleSided)double.add(name);
   return name;
  }
 });
 if(!model.triangles||['Rocker','LockerDoor','Screen','ShipCover'].some((name,i)=>
    ['Saklar-XL','Gadget-Locker','iPhone17ProMax-Orange','Kapal'][i]===file&&!pivots[name])){
  TAVModels.dispose(gl,model);throw Error('Geometri tidak lengkap · '+file);
 }
 return {...model,pivots,double};
}
export function renderer(gl){
 const program=gl.createProgram(),trash=[()=>gl.deleteProgram(program)];
 const release=()=>{while(trash.length)trash.pop()()};
 const ab=gl.ARRAY_BUFFER,ib=gl.ELEMENT_ARRAY_BUFFER,T=gl.TEXTURE_2D,gp=k=>gl.getParameter(k);
 const vao=gl.getExtension('OES_vertex_array_object'),own=vao?.createVertexArrayOES();
 if(vao)trash.push(()=>vao.deleteVertexArrayOES(own));
 function buffer(data){
  const b=gl.createBuffer(),old=gp(gl.ARRAY_BUFFER_BINDING);
  gl.bindBuffer(ab,b);gl.bufferData(ab,data,gl.STATIC_DRAW);gl.bindBuffer(ab,old);
  trash.push(()=>gl.deleteBuffer(b));return b;
 }
 function texture(){
  const t=gl.createTexture(),old=gp(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(T,t);gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(T,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
  gl.bindTexture(T,old);trash.push(()=>gl.deleteTexture(t));return t;
 }
 const names=['vertex','tex','paint','surface'],u={};
 try{
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   const log=gl.getShaderInfoLog(sh);gl.attachShader(program,sh);gl.deleteShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(log);
  }
  names.forEach((k,i)=>gl.bindAttribLocation(program,i,k));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
   const name=gl.getActiveUniform(program,i).name;u[name]=gl.getUniformLocation(program,name);
  }
 }catch(e){release();throw e}
 const [v,n]=cube(),box={buffer:buffer(v),meta:buffer(n)},white=texture(),screen=texture();
 const q=[],unit=[1,1,1];
 function block(p,dimensions,tint,alpha=1,kind=0,yaw=0){
  q.push({model:box,r:{texture:white,alpha,first:kind===3?24:0,count:kind===3?6:36},
   m:pose(move(...p),rotY(yaw),size(dimensions)),kind,tint,center:p});
 }
 function add(model,root,moving={},display=false,shine=0,filter=null,indicator=false){
  for(const r of model.ranges){
   if(filter&&!filter(r))continue;
   const group=r.group.split('/')[0],m=moving[group]?mul(root,moving[group]):root;
   const center=point(m,model.pivots[group]||[0,0,0]);
   // The indicator is part of the supplied rocker. Its glow follows
   // the same moving vertices even when viewed from the side.
   const lit=indicator&&r.group==='Rocker/Cosmic Orange';
   const kind=lit?4:r.alpha<1?2:display&&r.group==='Screen/Optics'?1:0;
   q.push({model,r,m,center,shine,kind,tint:lit?[.08,1,.52]:unit});
  }
 }
 let rev=-1;
 function draw(camera,light,glass,display){
  const {eye,yaw,pitch,lens,near,aspect}=camera;
  const list=q.filter(item=>(item.r.alpha<1)===glass);
  if(glass){
   const distance=({center})=>Math.hypot(...center.map((v,i)=>v-eye[i]));
   list.sort((a,b)=>distance(b)-distance(a));q.length=0;
  }
  if(!list.length)return;
  const old=gp(gl.CURRENT_PROGRAM),active=gp(gl.ACTIVE_TEXTURE),depth=gp(gl.DEPTH_WRITEMASK),
   prevA=gp(gl.ARRAY_BUFFER_BINDING),prevI=gp(gl.ELEMENT_ARRAY_BUFFER_BINDING),
   bound=vao&&gp(vao.VERTEX_ARRAY_BINDING_OES),mode=gp(gl.CULL_FACE_MODE);
  const flags=[gl.BLEND,gl.DEPTH_TEST,gl.CULL_FACE].map(k=>[k,gl.isEnabled(k)]);
  const bf=[gl.BLEND_SRC_RGB,gl.BLEND_DST_RGB,gl.BLEND_SRC_ALPHA,gl.BLEND_DST_ALPHA].map(gp);
  gl.activeTexture(gl.TEXTURE0);const tex=gp(gl.TEXTURE_BINDING_2D),saved=[];
  if(vao)vao.bindVertexArrayOES(own);
  else for(let i=0;i<4;i++){
   const val=k=>gl.getVertexAttrib(i,k);
   saved.push([val(gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),val(gl.VERTEX_ATTRIB_ARRAY_ENABLED),val(gl.VERTEX_ATTRIB_ARRAY_SIZE),
    val(gl.VERTEX_ATTRIB_ARRAY_TYPE),val(gl.VERTEX_ATTRIB_ARRAY_NORMALIZED),val(gl.VERTEX_ATTRIB_ARRAY_STRIDE),gl.getVertexAttribOffset(i,gl.VERTEX_ATTRIB_ARRAY_POINTER)]);
  }
  try{
   gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthMask(!glass);
   if(glass){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}else gl.disable(gl.BLEND);
   gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.sun,light.sun);gl.uniform3fv(u.base,light.base);gl.uniform3fv(u.zones,light.zone);gl.uniform2fv(u.slope,light.slope);
   gl.uniform4f(u.rot,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
   gl.uniform4f(u.projection,lens/aspect,lens,(24+near)/(24-near),48*near/(24-near));
   gl.uniform1i(u.image,0);gl.uniform1i(u.hd,TAVExperience.quality==='hd');
   if(display&&display.rev!==rev){
    gl.bindTexture(T,screen);gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,display.canvas);rev=display.rev;
   }
   let prev;
   for(const {model,r,m,tint,kind,shine} of list){
    if(prev!==model){
     gl.bindBuffer(ab,model.buffer);
     for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);
     gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,32,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,32,20);
     gl.bindBuffer(ab,model.meta||TAVModels.surfaces.get(model.buffer));gl.vertexAttribPointer(3,4,gl.BYTE,true,4,0);
     if(model.ib)gl.bindBuffer(ib,model.ib);prev=model;
    }
    gl.bindTexture(T,kind===1?screen:r.texture);
    gl.uniform4f(u.a,...m.slice(0,4));gl.uniform4f(u.b,...m.slice(4,8));gl.uniform4f(u.c,...m.slice(8,12));
    gl.uniform3fv(u.tint,tint);gl.uniform1f(u.alpha,r.alpha);gl.uniform1i(u.kind,kind);gl.uniform1f(u.shine,shine||0);
    const triangles=()=>model.ib?gl.drawElements(gl.TRIANGLES,r.count,gl.UNSIGNED_INT,r.first*4):gl.drawArrays(gl.TRIANGLES,r.first,r.count);
    const both=model.double?.has(r.group);
    if(glass&&both){gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);triangles()}
    if(both&&!glass)gl.disable(gl.CULL_FACE);else{gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)}
    triangles();
   }
  }finally{
   if(vao)vao.bindVertexArrayOES(bound);
   else saved.forEach(([b,on,...args],i)=>{if(b){gl.bindBuffer(ab,b);gl.vertexAttribPointer(i,...args)}if(on)gl.enableVertexAttribArray(i);else gl.disableVertexAttribArray(i)});
   gl.bindBuffer(ab,prevA);gl.bindBuffer(ib,prevI);
   gl.useProgram(old);gl.bindTexture(T,tex);gl.activeTexture(active);gl.depthMask(depth);gl.cullFace(mode);
   gl.blendFuncSeparate(...bf);for(const [k,on] of flags)on?gl.enable(k):gl.disable(k);
  }
 }
 return {add,block,draw,clear(){q.length=0},dispose:release};
}
