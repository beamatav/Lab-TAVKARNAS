// V23. Local material pass. The lab keeps its original WebGL context and projection.
window.TAVEnvironmentView=function(gl,room,bind){
 const inst=gl.getExtension('ANGLE_instanced_arrays');
 const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
 const vs=`precision highp float;
 attribute vec3 pos,col,offset;
 attribute vec2 uv;
 uniform mat4 world;
 uniform vec4 rot;
 uniform vec2 scale,depth;
 uniform vec3 eye;
 varying ${precision} vec3 P,N;
 varying ${precision} vec2 U;
 void main(){
   vec3 p=(world*vec4(pos,1.)).xyz+offset-eye;
   float f=p.x*rot.y-p.z*rot.x,d=f*rot.z+p.y*rot.w;
   gl_Position=vec4(dot(p.xz,rot.xy)*scale.x,(p.y*rot.z-f*rot.w)*scale.y,d*depth.x-depth.y,d);
   // Axes stay orthogonal. Compensate for the separate width and height of the rack.
   mat3 axes=mat3(world);
   vec3 sq=vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
   P=p;N=axes*(col/max(sq,vec3(1.e-9)));U=uv;
 }`;
 const fs=`precision ${precision} float;
 uniform vec3 roomLight;
 varying vec3 P,N;
 varying vec2 U;
 uniform sampler2D baseMap,normalMap,finishMap;
 uniform vec3 tint,finish;
 uniform float cutoff,specular,kind,ior,transmit,level,phase;
 void main(){
   if(kind==9.){
     vec2 d=abs(U);
     float falloff=1.-smoothstep(.54,1.,pow(pow(d.x,4.)+pow(d.y,4.),.25));
     gl_FragColor=vec4(.105,.093,.072,.22*falloff);
     return;
   }
   if(kind==2. && P.y>level)discard;
   vec3 n=N/max(.00001,length(N)),v=normalize(-P);
   vec3 l=normalize(vec3(.48,.8,.38));
   if(kind>=10.){
     vec3 albedo=kind==10.?vec3(.21,.4,.46):kind==11.?vec3(.04,.63,.52):kind==12.?vec3(.97,.42,.08):kind==13.?vec3(.10,.16,.21):vec3(.92,.94,.87);
     vec3 color=albedo*(.65+.43*max(0.,dot(n,l)))+.21*pow(max(0.,dot(n,normalize(l+v))),44.);
     gl_FragColor=vec4(color*sqrt(roomLight),1.);return;
   }
   if(kind>0.){
     // Approximate transmission locally with two-sided Fresnel and absorption.
     float edge=pow(1.-clamp(abs(dot(v,n)),0.,1.),3.);
     float f0=(ior-1.)/(ior+1.);
     float fres=f0*f0+(1.-f0*f0)*edge;
     vec3 r=reflect(-v,n);
     float strip=pow(max(0.,1.-abs(r.x-.44)),26.)*.55+pow(max(0.,1.-abs(r.z+.61)),42.)*.38;
     vec3 c=mix(vec3(.29,.73,.94),tint,.25);
     float alpha=.16+fres*.46+strip*.32;
     if(kind==1.){
       c=pow(tint,vec3(.45455))*(.69+.26*max(0.,dot(n,l)));
       alpha=1.-transmit+.135+.39*fres+.36*strip;
     }else if(kind==2.){
       float meniscus=1.-smoothstep(.0,.004,level-P.y);
       c=mix(vec3(.085,.49,.76),vec3(.68,.94,1.),meniscus);
       alpha=.28+fres*.35+meniscus*.42;
     }else if(kind==3.){c=vec3(.58,.89,1.);alpha=.52;}
     else if(kind==4.){c=vec3(.76,.94,.99);alpha=.19+edge*.54+strip*.39;}
     else if(kind==5.){c=vec3(.55,.9,1.);alpha=.7+.16*sin(phase*25.+P.y*210.);}
     else if(kind==6.){c=vec3(.91,.99,1.);alpha=.42+.5*edge;}
     else if(kind==7.){c=vec3(.19,.68,.9);alpha=.68;}
     else if(kind==8.){c=vec3(.86,.97,1.);alpha=.85;}
     gl_FragColor=vec4(mix(c,vec3(1.),clamp(strip*.78+fres*.28,0.,1.)),min(1.,alpha));
     return;
   }
   vec4 base=texture2D(baseMap,U);
   if(base.a<cutoff)discard;
   vec3 tx=abs(n.y)>.94?vec3(1,0,0):normalize(cross(n,vec3(0,1,0)));
   vec2 detail=texture2D(normalMap,U).xy*2.-1.;
   n=normalize(n+finish.z*(tx*detail.x+cross(n,tx)*detail.y));
   vec2 mr=texture2D(finishMap,U).bg*finish.xy;
   vec3 albedo=tint*pow(base.rgb,vec3(2.2));
   float gloss=pow(max(dot(n,normalize(l+v)),0.),mix(82.,9.,mr.y));
   vec3 lit=albedo*(.54+.13*n.y+.42*max(dot(n,l),0.));
   lit+=gloss*mix(vec3(.046*specular),albedo,mr.x)*(.98-.58*mr.y);
   gl_FragColor=vec4(pow(max(lit*roomLight,vec3(0.)),vec3(.45455)),1.);
 }`;
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh);
 }
 for(const k of ['pos','uv','col'])gl.bindAttribLocation(program,gl.getAttribLocation(room,k),k);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const offset=gl.getAttribLocation(program,'offset'),u={};
 for(const k of 'world eye rot scale depth tint finish cutoff specular kind ior transmit level phase baseMap normalMap finishMap'.split(' '))u[k]=gl.getUniformLocation(program,k);
 gl.useProgram(program);
 for(const [i,key] of ['baseMap','normalMap','finishMap'].entries())gl.uniform1i(u[key],i);
 gl.useProgram(room);
 const identity=TAVService.translate(0,0,0);
 const matrix=new Float32Array(16);
 let last=null,bound=null,eyeY=0;
 function buffer(target,array){
   const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,array,gl.STATIC_DRAW);return b;
 }
 function instances(offsets,dynamic=false){
   const coords=new Float32Array(offsets.flat());
   const batch={offsets,buffer:inst?buffer(gl.ARRAY_BUFFER,coords):null};
   if(dynamic){
     batch.all=offsets;batch.offsets=offsets.slice();batch.coords=coords;
     batch.mask=(1<<offsets.length)-1;
   }
   return batch;
 }
 // Keep one buffer for all eight stools. Only update it on visibility changes.
 function cull(batch,visible,y,radius){
   let mask=0;
   for(let i=0;i<batch.all.length;i++){
     const p=batch.all[i];
     if(visible(p[0],p[1]+y,p[2],radius))mask|=1<<i;
   }
   if(mask===batch.mask)return mask!==0;
   batch.mask=mask;
   let count=0;
   for(let i=0;i<batch.all.length;i++)if(mask&(1<<i)){
     const p=batch.all[i];
     batch.coords.set(p,count*3);batch.offsets[count++]=p;
   }
   batch.offsets.length=count;
   if(inst&&count){
     gl.bindBuffer(gl.ARRAY_BUFFER,batch.buffer);
     gl.bufferSubData(gl.ARRAY_BUFFER,0,batch.coords);
   }
   return count>0;
 }
 function begin(eye,yaw,pitch,lens,aspect,near,far,phase){
   last=null;bound=null;eyeY=eye[1];gl.useProgram(program);gl.uniform3fv(gl.getUniformLocation(program,'roomLight'),TAVModels.ambient||[1,1,1]);
   gl.uniform3fv(u.eye,eye);gl.uniform4f(u.rot,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
   gl.uniform2f(u.scale,lens/aspect,lens);gl.uniform2f(u.depth,(far+near)/(far-near),2*far*near/(far-near));
   gl.uniform1f(u.phase,phase);gl.vertexAttrib3f(offset,0,0,0);
 }
 function material(mat){
   if(last===mat)return;
   last=mat;
   gl.uniform3fv(u.tint,mat.tint);gl.uniform3fv(u.finish,mat.finish);
   gl.uniform1f(u.cutoff,mat.cutoff);gl.uniform1f(u.specular,mat.specular);
   gl.uniform1f(u.ior,mat.ior);gl.uniform1f(u.transmit,mat.transmission);
   for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,mat.maps[i]);}
 }
 function draw(asset,pose,group=null,kind=0,copies=null){
   if(bound!==asset){
     bind(asset.buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,asset.ib);bound=asset;
   }
   gl.uniform1f(u.kind,kind);
   if(copies&&inst){
     gl.bindBuffer(gl.ARRAY_BUFFER,copies.buffer);gl.enableVertexAttribArray(offset);
     gl.vertexAttribPointer(offset,3,gl.FLOAT,false,12,0);inst.vertexAttribDivisorANGLE(offset,1);
   }
   for(const node of group||asset.draws){
     const m=node.world;
     for(let j=0;j<16;j+=4)for(let r=0;r<4;r++)
       matrix[j+r]=pose[r]*m[j]+pose[r+4]*m[j+1]+pose[r+8]*m[j+2]+pose[r+12]*m[j+3];
     gl.uniformMatrix4fv(u.world,false,matrix);
     for(const range of node.ranges){
       material(range.material);
       if(!copies)gl.drawElements(gl.TRIANGLES,range.count,gl.UNSIGNED_SHORT,range.first*2);
       else if(inst)inst.drawElementsInstancedANGLE(gl.TRIANGLES,range.count,gl.UNSIGNED_SHORT,range.first*2,copies.offsets.length);
       else for(const d of copies.offsets){
         gl.vertexAttrib3fv(offset,d);gl.drawElements(gl.TRIANGLES,range.count,gl.UNSIGNED_SHORT,range.first*2);
       }
     }
   }
   if(copies){
     if(inst){inst.vertexAttribDivisorANGLE(offset,0);gl.disableVertexAttribArray(offset);}
     gl.vertexAttrib3f(offset,0,0,0);
   }
 }
 function glass(height){
   gl.uniform1f(u.level,height-eyeY);
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 }
 function faces(side){
   if(side){gl.enable(gl.CULL_FACE);gl.cullFace(side);}else gl.disable(gl.CULL_FACE);
 }
 // One batch of soft contact patches for the new floor props. No changes to
 // the room's light sources, shadow maps, floor texture or material uniforms.
 function contacts(patches,mat){
   const v=[],idx=[];
   for(const [x,z,w,d] of patches){
     const i=v.length/8;
     for(const [u,r] of [[-1,-1],[1,-1],[1,1],[-1,1]])
       v.push(x+w*u,.00045,z+d*r,u,r,0,1,0);
     idx.push(i,i+2,i+1,i,i+3,i+2);
   }
   const asset={buffer:buffer(gl.ARRAY_BUFFER,new Float32Array(v)),ib:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx)),
     draws:[{world:identity,ranges:[{first:0,count:idx.length,material:mat}]}]};
   const render=()=>{
     glass(0);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-1);
     draw(asset,identity,null,9);
     gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);
   };
   render.update=()=>{
     for(let i=0;i<patches.length;i++){
       const [x,z,w,d]=patches[i];
       for(let j=0;j<4;j++){
         const k=i*32+j*8;v[k]=x+w*v[k+3];v[k+2]=z+d*v[k+4];
       }
     }
     const old=gl.getParameter(gl.ARRAY_BUFFER_BINDING);
     gl.bindBuffer(gl.ARRAY_BUFFER,asset.buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(v));gl.bindBuffer(gl.ARRAY_BUFFER,old);
   };
   return render;
 }
 function end(){
   gl.disable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.depthMask(true);gl.disable(gl.BLEND);
   gl.activeTexture(gl.TEXTURE0);gl.useProgram(room);
 }
 // A separate virtual tumbler and reusable effects, never a replacement GLB.
 function lathe(profile,mat,segments=32){
   const v=[],idx=[];
   for(let i=0;i<profile.length;i++){
     const [r,y]=profile[i],a=profile[Math.max(0,i-1)],b=profile[Math.min(profile.length-1,i+1)];
     const dr=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dr,dy)||1;
     for(let j=0;j<segments;j++){
       const rad=j/segments*2*Math.PI,x=Math.cos(rad),z=Math.sin(rad);
       v.push(r*x,y,r*z,0,0,x*dy/length,-dr/length,z*dy/length);
       if(!i)continue;
       const k=i*segments+j,next=i*segments+(j+1)%segments;
       idx.push(k-segments,k,next,next,next-segments,k-segments);
     }
   }
   return {buffer:buffer(gl.ARRAY_BUFFER,new Float32Array(v)),ib:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx)),
     draws:[{world:identity,ranges:[{first:0,count:idx.length,material:mat}]}]};
 }
 return {begin,draw,instances,cull,contacts,glass,faces,end,lathe,instanced:!!inst};
};
