// Same world depth, directional atlas and projection as the V28 room.
// Three rows per affine skin matrix keep 55 bones under the ES2 uniform limit.
const vs=`precision highp float;
attribute vec3 vertex,normal;
attribute vec2 texcoord;
attribute vec4 tangent;
#ifndef HOST
attribute vec4 joints,weights;
uniform vec4 bones[165];
vec4 row(int r){
 ivec4 i=ivec4(joints)*3+ivec4(r);
 return (bones[i.x]*weights.x+bones[i.y]*weights.y+bones[i.z]*weights.z+bones[i.w]*weights.w)/max(.001,dot(weights,vec4(1.)));
}
#endif
uniform vec3 eye;
uniform vec4 rot,projection,foot;
uniform vec2 slope;
uniform mediump int pass;
varying vec3 P,N;
varying vec4 T;
varying vec2 uv;
void main(){
 uv=texcoord;
 if(pass==2){
  uv=vertex.xy;
  vec2 ground=foot.xy+vertex.xy*foot.zw;
  bool track=abs(ground.x+.45)<1.925&&abs(ground.y-.45)<2.85;
  P=vec3(ground.x,track?.028:.004,ground.y);
  N=vec3(0.,1.,0.);T=vec4(1.,0.,0.,1.);
 }else{
 #ifdef HOST
  P=vertex;N=normal;T=tangent;
 #else
  vec4 a=row(0),b=row(1),c=row(2),p=vec4(vertex,1.);
  P=vec3(dot(a,p),dot(b,p),dot(c,p));
  N=vec3(dot(cross(b.xyz,c.xyz),normal),dot(cross(c.xyz,a.xyz),normal),dot(cross(a.xyz,b.xyz),normal));
  T=vec4(dot(a.xyz,tangent.xyz),dot(b.xyz,tangent.xyz),dot(c.xyz,tangent.xyz),tangent.w);
 #endif
 }
 if(pass==1){
  gl_Position=vec4((P.xz-P.y*slope-vec2(0.,1.45))*2./vec2(13.,15.),1.-2.*(P.y+.65)/6.,1.);
 }else{
  vec3 v=P-eye;float x=v.x*rot.x+v.z*rot.y,z=v.x*rot.y-v.z*rot.x,d=z*rot.z+v.y*rot.w;
  gl_Position=vec4(x*projection.x,(v.y*rot.z-z*rot.w)*projection.y,d*projection.z-projection.w,d);
 }
}`;
const fs=`precision highp float;
varying vec3 P,N;
varying vec4 T;
varying vec2 uv;
uniform sampler2D fabric,bumps,mr,depthTex;
uniform vec4 color,material;
uniform vec3 eye,sun,ambient,zones;
uniform float cutoff,shadowStep,shade;
uniform vec2 slope;
uniform mediump int pass;
uniform bool hd,shadows;
vec3 linear(vec3 s){return mix(s/12.92,pow((s+.055)/1.055,vec3(2.4)),step(.04045,s));}
vec3 rgb(vec3 a){return mix(a*12.92,1.055*pow(a,vec3(.416667))-.055,step(.0031308,a));}
float visibility(){
 if(!shadows)return 1.;
 vec2 p=(P.xz-P.y*slope-vec2(0.,1.45))/vec2(13.,15.)+.5;
 if(min(p.x,p.y)<.002||max(p.x,p.y)>.998)return 1.;
 float z=1.-(P.y+.65)/6.-.0013,lit=0.;
 for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)
  lit+=step(z,texture2D(depthTex,p+vec2(float(a),float(b))*shadowStep).r);
 return lit/9.;
}
void main(){
 if(pass==2){
  float f=max(0.,1.-dot(uv,uv));gl_FragColor=vec4(.03,.027,.022,f*f*shade);return;
 }
 vec4 source=texture2D(fabric,uv);
 float alpha=source.a*color.a;
 if(alpha<cutoff)discard;
 if(pass==1){gl_FragColor=vec4(1.);return;}
 vec3 base=linear(source.rgb)*color.rgb;
 vec3 n=normalize(N);
 if(!gl_FrontFacing)n=-n;
 if(hd&&material.z>0.){
  vec3 t=normalize(T.xyz-n*dot(n,T.xyz));
  vec3 s=texture2D(bumps,uv).xyz*2.-1.;
  n=normalize(t*s.x*material.z+cross(n,t)*T.w*s.y*material.z+n*s.z);
 }
 vec2 r=texture2D(mr,uv).gb*material.xy;
 float rough=clamp(r.x,.12,1.),metal=r.y;
 vec3 V=normalize(eye-P),L=normalize(vec3(slope.x,1.,slope.y));
 float nl=max(dot(n,L),0.);
 float indoor=1.-smoothstep(4.85,5.2,P.z);
 vec3 light=ambient*(.92+.24*n.y);
 float direct=visibility()*(1.-.66*indoor);
 vec3 lit=sun*(.13+nl*direct);
 vec3 spec=vec3(0.);
 for(int i=0;i<3;i++){
  vec3 delta=vec3(0.,3.32,-3.4+float(i)*3.55)-P;
  vec3 D=normalize(delta);
  float b=indoor*zones[i]*4.7/(3.+dot(delta,delta));
  lit+=vec3(1.03,1.,.964)*b*(.23+.77*max(dot(n,D),0.));
  if(hd)spec+=vec3(b*pow(max(dot(n,normalize(D+V)),0.),mix(82.,5.,rough)));
 }
 float rim=pow(1.-max(0.,dot(V,n)),3.);
 vec3 fres=mix(vec3(.052*material.w),base,metal);
 spec+=sun*direct*pow(max(dot(n,normalize(V+L)),0.),mix(110.,6.,rough));
 vec3 outColor=base*(light+lit)*(1.-metal*.65)+fres*(spec+rim*.36*light)*(1.3-rough);
 gl_FragColor=vec4(rgb(clamp(outColor,0.,1.)),cutoff<0.?alpha:1.);
}`;
const fields=['vertex','normal','texcoord','tangent','joints','weights'];
function compile(gl,cpu){
 const p=gl.createProgram();
 try{
  for(const [type,src] of [[gl.VERTEX_SHADER,(cpu?'#define HOST\n':'')+vs],[gl.FRAGMENT_SHADER,fs]]){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   gl.attachShader(p,s);gl.deleteShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  }
  fields.forEach((name,i)=>gl.bindAttribLocation(p,i,name));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p
 }catch(e){gl.deleteProgram(p);throw e}
}
// Low-uniform devices use the same four influences and inverse-transpose normals.
export function deform(data,output,palette){
 const r=new Float32Array(12);
 for(let i=0;i<data.length;i+=20){
  r.fill(0);
  for(let j=0;j<4;j++){
   const k=data[i+j+12]*12,w=data[i+j+16];
   if(w)for(let n=0;n<12;n++)r[n]+=w*palette[k+n];
  }
  for(let j=0;j<3;j++){
   const a=j*4,b=(a+4)%12,c=(a+8)%12;
   output[i+j]=r[a]*data[i]+r[a+1]*data[i+1]+r[a+2]*data[i+2]+r[a+3];
   output[i+j+3]=(r[b+1]*r[c+2]-r[b+2]*r[c+1])*data[i+3]+(r[b+2]*r[c]-r[b]*r[c+2])*data[i+4]+(r[b]*r[c+1]-r[b+1]*r[c])*data[i+5];
   output[i+j+8]=r[a]*data[i+8]+r[a+1]*data[i+9]+r[a+2]*data[i+10];
  }
 }
}
export async function build(gl,model,signal,hd){
 const {g,read,floats,image}=model,limit=gl.getParameter(gl.MAX_TEXTURE_SIZE);
 const images=[],drop=[],parts=[],textures=new Map();
 const vao=gl.getExtension('OES_vertex_array_object'),af=gl.getExtension('EXT_texture_filter_anisotropic');
 const dispose=()=>{while(drop.length)drop.pop()()};
 let program,cpu=gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)<176;
 try{
  // Start independent image decodes together. Await the entire batch so
  // a failed or cancelled job cannot leave a late bitmap unreleased.
  signal.throwIfAborted();
  const batch=await Promise.allSettled(g.images.map(async(_,i)=>{
   const im=await createImageBitmap(image(i),{colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:'none'});
   images[i]=im;
   if(im.width>limit||im.height>limit)throw Error('Tekstur melampaui batas GPU');
  }));
  signal.throwIfAborted();
  const failed=batch.find(x=>x.status==='rejected');
  if(failed)throw failed.reason;
  try{program=compile(gl,cpu)}catch(e){if(cpu)throw e;cpu=true;program=compile(gl,true)}
  drop.push(()=>gl.deleteProgram(program));
  const u={};
  for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
   const n=gl.getActiveUniform(program,i).name;u[n.split('[')[0]]=gl.getUniformLocation(program,n);
  }
  const own=vao?.createVertexArrayOES();
  if(vao)drop.push(()=>vao.deleteVertexArrayOES(own));
  function texture(slot){
   const t=g.textures[slot?.index],sampler=g.samplers?.[t?.sampler]||{},id=t?t.source+'/'+t.sampler:'plain';
   if(textures.has(id))return textures.get(id);
   const tex=gl.createTexture(),target=gl.TEXTURE_2D;
   if(!tex)throw Error('Alokasi tekstur');
   drop.push(()=>gl.deleteTexture(tex));textures.set(id,tex);gl.bindTexture(target,tex);
   const im=images[t?.source];
   if(im)gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
   else gl.texImage2D(target,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
   const pot=im&&!(im.width&(im.width-1))&&!(im.height&(im.height-1));
   gl.texParameteri(target,gl.TEXTURE_WRAP_S,pot?(sampler.wrapS||gl.REPEAT):gl.CLAMP_TO_EDGE);
   gl.texParameteri(target,gl.TEXTURE_WRAP_T,pot?(sampler.wrapT||gl.REPEAT):gl.CLAMP_TO_EDGE);
   gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,sampler.magFilter||gl.LINEAR);
   const min=pot?(sampler.minFilter||gl.LINEAR):gl.LINEAR;
   gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,min);
   if(pot&&min>=9984)gl.generateMipmap(target);
   if(hd&&im&&af)gl.texParameterf(target,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
   return tex
  }
  function buffer(target,data,dynamic=false){
   const b=gl.createBuffer();if(!b)throw Error('Alokasi buffer karakter');
   drop.push(()=>gl.deleteBuffer(b));gl.bindBuffer(target,b);gl.bufferData(target,data,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return b
  }
  const ab=gl.ARRAY_BUFFER,eb=gl.ELEMENT_ARRAY_BUFFER,old=[gl.getParameter(gl.ARRAY_BUFFER_BINDING),gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING),gl.getParameter(gl.TEXTURE_BINDING_2D)];
  let plane;
  try{
   const quad=new Float32Array(80);
   for(const [i,x,y] of [[0,-1,-1],[1,1,-1],[2,-1,1],[3,1,1]]){quad[i*20]=x;quad[i*20+1]=y}
   plane=buffer(ab,quad);
   for(const mesh of g.meshes)for(const p of mesh.primitives){
    const m=g.materials[p.material],r=m.pbrMetallicRoughness||{},a=p.attributes;
    const count=g.accessors[a.POSITION].count,stream=new Float32Array(count*20);
    for(const [name,w,off] of [['POSITION',3,0],['NORMAL',3,3],['TEXCOORD_0',2,6],['TANGENT',4,8],['JOINTS_0',4,12],['WEIGHTS_0',4,16]]){
     if(a[name]==null)continue;
     const vals=floats(a[name],name==='JOINTS_0');
     for(let i=0;i<count;i++)for(let j=0;j<w;j++)stream[i*20+off+j]=vals[i*w+j];
    }
    for(let i=0;i<stream.length;i+=20){
     let total=0;
     for(let j=0;j<4;j++){
      if(stream[i+12+j]>=55)throw Error('Indeks joint');
      total+=stream[i+16+j];
     }
     if(!(total>0))throw Error('Bobot skin');
     for(let j=0;j<4;j++)stream[i+16+j]/=total;
    }
    const ix=read(p.indices),type=g.accessors[p.indices].componentType;
    if(type===gl.UNSIGNED_INT&&!gl.getExtension('OES_element_index_uint'))throw Error('Indeks 32 bit');
    const vb=buffer(ab,stream,cpu),ib=buffer(eb,ix);
    parts.push({name:mesh.name,vb,ib,count:ix.length,type,
     src:cpu?stream:null,dst:cpu?stream.slice():null,epoch:-1,
     tex:[texture(r.baseColorTexture),texture(m.normalTexture),texture(r.metallicRoughnessTexture)],
     color:r.baseColorFactor||[1,1,1,1],material:[r.roughnessFactor??1,r.metallicFactor??1,m.normalTexture&&a.TANGENT!=null?(m.normalTexture.scale??1):0,m.extensions?.KHR_materials_specular?.specularFactor??1],
     blend:m.alphaMode==='BLEND',double:m.doubleSided,cut:m.alphaMode==='MASK'?(m.alphaCutoff??.5):m.alphaMode==='BLEND'?-1:0});
   }
   parts.sort((a,b)=>Number(a.blend)-Number(b.blend));
   const err=gl.getError();if(err!==gl.NO_ERROR)throw Error('WebGL '+err);
  }finally{gl.bindBuffer(ab,old[0]);gl.bindBuffer(eb,old[1]);gl.bindTexture(gl.TEXTURE_2D,old[2])}


  const attrs=cpu?4:6,gp=k=>gl.getParameter(k);
  function bind(b){
   gl.bindBuffer(ab,b);
   for(let j=0;j<attrs;j++){
    gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,[3,3,2,4,4,4][j],gl.FLOAT,false,80,[0,12,24,32,48,64][j])
   }
  }
  function draw(rig,camera,light,shadow,hide){
   if(!shadow&&!camera)return;
   const before=gp(gl.CURRENT_PROGRAM),active=gp(gl.ACTIVE_TEXTURE),vbo=gp(gl.ARRAY_BUFFER_BINDING),ibo=gp(gl.ELEMENT_ARRAY_BUFFER_BINDING);
   const bound=vao&&gp(vao.VERTEX_ARRAY_BINDING_OES),saved=[],units=[],depth=gp(gl.DEPTH_WRITEMASK);
   const enabled=[gl.BLEND,gl.CULL_FACE,gl.DEPTH_TEST].map(k=>[k,gl.isEnabled(k)]);
   const blend=[gl.BLEND_SRC_RGB,gl.BLEND_DST_RGB,gl.BLEND_SRC_ALPHA,gl.BLEND_DST_ALPHA].map(gp);
   if(vao)vao.bindVertexArrayOES(own);
   else for(let j=0;j<attrs;j++){
    const att=k=>gl.getVertexAttrib(j,k);
    saved.push([att(gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),att(gl.VERTEX_ATTRIB_ARRAY_ENABLED),
     att(gl.VERTEX_ATTRIB_ARRAY_SIZE),att(gl.VERTEX_ATTRIB_ARRAY_TYPE),att(gl.VERTEX_ATTRIB_ARRAY_NORMALIZED),
     att(gl.VERTEX_ATTRIB_ARRAY_STRIDE),gl.getVertexAttribOffset(j,gl.VERTEX_ATTRIB_ARRAY_POINTER)]);
   }
   try{
    for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+i);units.push(gp(gl.TEXTURE_BINDING_2D))}
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);
    if(!cpu)gl.uniform4fv(u.bones,rig.palette);
    gl.uniform1i(u.fabric,0);gl.uniform1i(u.bumps,1);gl.uniform1i(u.mr,2);gl.uniform1i(u.depthTex,4);
    gl.uniform2fv(u.slope,light.slope);
    gl.uniform1i(u.shadows,!shadow&&light.shadows);
    gl.uniform1f(u.shadowStep,light.step);gl.uniform1i(u.hd,hd);
    gl.uniform3fv(u.sun,light.sun);gl.uniform3fv(u.ambient,light.base);gl.uniform3fv(u.zones,light.zone);
    if(!shadow){
     const {eye,yaw,pitch,lens,near,aspect}=camera;
     gl.uniform3fv(u.eye,eye);gl.uniform4f(u.rot,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
     gl.uniform4f(u.projection,lens/aspect,lens,(24+near)/(24-near),48*near/(24-near));
    }
    gl.uniform1i(u.pass,shadow?1:0);
    for(const m of parts){
     if(shadow?m.blend:hide(m.name))continue;
     if(m.double)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);
     if(m.blend){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
     gl.uniform4fv(u.color,m.color);gl.uniform4fv(u.material,m.material);gl.uniform1f(u.cutoff,m.cut);
     for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,m.tex[i])}
     bind(m.vb);
     if(cpu&&m.epoch!==rig.epoch){deform(m.src,m.dst,rig.palette);gl.bufferSubData(ab,0,m.dst);m.epoch=rig.epoch}
     gl.bindBuffer(eb,m.ib);gl.drawElements(gl.TRIANGLES,m.count,m.type,0);
    }
    if(!shadow){
     gl.enable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
     bind(plane);gl.uniform1i(u.pass,2);
     const hips=rig.socket('Hips');
     gl.uniform4f(u.foot,hips[0],hips[2],.52,.46);
     gl.uniform1f(u.shade,.17);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
     for(const side of ['L','R']){
      const p=rig.socket('Shoe_Socket_'+side);
      const track=Math.abs(p[0]+.45)<1.925&&Math.abs(p[2]-.45)<2.85;
      const lift=Math.max(0,p[1]-.094-(track?.024:0));
      gl.uniform4f(u.foot,p[0],p[2],.21+lift*.45,.21+lift*.45);
      gl.uniform1f(u.shade,.4/(1+lift*14));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
     }
    }
   }finally{
    for(let i=0;i<units.length;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,units[i])}
    gl.activeTexture(active);gl.useProgram(before);gl.depthMask(depth);gl.blendFuncSeparate(...blend);
    for(const [k,on] of enabled)on?gl.enable(k):gl.disable(k);
    if(vao)vao.bindVertexArrayOES(bound);
    else saved.forEach(([b,on,...args],i)=>{
     if(b){gl.bindBuffer(ab,b);gl.vertexAttribPointer(i,...args)}
     if(on)gl.enableVertexAttribArray(i);else gl.disableVertexAttribArray(i);
    });
    gl.bindBuffer(ab,vbo);gl.bindBuffer(eb,ibo);
   }
  }
  return {draw,dispose,cpu};
 }catch(e){dispose();throw e}
 finally{for(const im of images)im?.close()}
}
