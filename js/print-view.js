// Single WebGL context. Only this program sees the local layer height.
window.TAVPrintView=function(gl,room,bind){
 const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
 const vs=`precision highp float;
 attribute vec3 pos,col;
 attribute vec2 uv;
 uniform mat4 model;
 uniform vec3 eye;
 uniform vec4 rot;
 uniform vec2 scale,depth;
 uniform float cap;
 varying ${precision} vec3 N,P,L;
 varying ${precision} vec2 U;
 void main(){
   vec3 local=pos;
   local.y=min(pos.y,cap);
   vec3 p=(model*vec4(local,1.)).xyz-eye;
   float f=p.x*rot.y-p.z*rot.x,d=f*rot.z+p.y*rot.w;
   gl_Position=vec4(dot(p.xz,rot.xy)*scale.x,(p.y*rot.z-f*rot.w)*scale.y,d*depth.x-depth.y,d);
   N=mat3(model)*col;P=p;U=uv;L=local;
 }`;
 const fs=`precision ${precision} float;
 uniform vec3 roomLight;
 varying vec3 N,P,L;
 varying vec2 U;
 uniform sampler2D baseMap,normalMap,finishMap;
 uniform vec3 color,finish;
 uniform float cap,activeLayer,accent,front;
 void main(){
   if(L.z>front)discard;
   vec3 n=N/max(length(N),.00001);
   vec3 detail=texture2D(normalMap,U).rgb*2.-1.;
   vec3 tx=abs(n.y)>.9?vec3(1,0,0):normalize(cross(n,vec3(0,1,0)));
   n=normalize(n+finish.z*(tx*detail.x+cross(n,tx)*detail.y));
   vec3 light=normalize(vec3(-.45,.84,.46)),v=normalize(-P);
   vec2 mr=texture2D(finishMap,U).bg*finish.xy;
   vec3 tint=color*pow(texture2D(baseMap,U).rgb,vec3(2.2));
   float spec=pow(max(0.,dot(n,normalize(v+light))),mix(66.,9.,mr.y));
   vec3 rgb=tint*(.46+.12*n.y+.55*max(dot(n,light),0.))+spec*mix(vec3(.048),tint,mr.x)*(.95-mr.y*.55);
   if(activeLayer>.5){
     float stripe=1.-smoothstep(.0001,.0025,abs(L.z-min(front,mod(cap*750.,.16)-.08)));
     rgb+=vec3(.10,.19,.18)*stripe*(1.-smoothstep(.00001,.00045,abs(L.y-cap)));
   }
   rgb+=accent*vec3(.025,.12,.1);
   gl_FragColor=vec4(pow(max(rgb*roomLight,vec3(0.)),vec3(1./2.2)),1.);
 }`;
 const program=gl.createProgram();
 for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh);
 }
 for(const k of ['pos','uv','col'])gl.bindAttribLocation(program,gl.getAttribLocation(room,k),k);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const u={};
 for(const k of 'eye rot scale depth cap front model color finish baseMap normalMap finishMap activeLayer accent'.split(' '))u[k]=gl.getUniformLocation(program,k);
 gl.useProgram(program);
 for(const [i,k] of ['baseMap','normalMap','finishMap'].entries())gl.uniform1i(u[k],i);
 gl.useProgram(room);
 function camera(eye,yaw,pitch,lens,aspect,near=.002,far=24){
   gl.useProgram(program);gl.uniform3fv(gl.getUniformLocation(program,'roomLight'),TAVModels.ambient||[1,1,1]);gl.uniform3fv(u.eye,eye);
   gl.uniform4f(u.rot,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
   gl.uniform2f(u.scale,lens/aspect,lens);
   gl.uniform2f(u.depth,(far+near)/(far-near),2*far*near/(far-near));
 }
 function finish(){
   gl.activeTexture(gl.TEXTURE0);gl.useProgram(room);
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
 }
 const matrix=new Float32Array(16);
 function draw(item,m,progress=1,accent=0){
   if(!item||progress<=0)return;
   const {asset,text,paint,ink}=item;
   const cap=progress>=1?100:asset.low[1]+(item.dims[1]/item.scale)*progress;
   gl.uniform1f(u.cap,cap);gl.uniform1f(u.accent,accent);
   bind(asset.buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,asset.ib);
   let last;
   for(const node of asset.draws){
     const b=node.world;
     for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)
       matrix[j+i]=m[i]*b[j]+m[i+4]*b[j+1]+m[i+8]*b[j+2]+m[i+12]*b[j+3];
     gl.uniformMatrix4fv(u.model,false,matrix);
     for(const r of node.ranges){
       if(r.lo>=cap)continue;
       const mat=r.material;
       if(mat!==last){
         gl.uniform3fv(u.color,paint?.get(mat)||mat.tint);gl.uniform3fv(u.finish,mat.finish);
         for(let k=0;k<3;k++){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,mat.maps[k]);}
         last=mat;
       }
       // Sweep each new relief band before adding the remaining height.
       const t=(cap-r.lo)/Math.min(.0008,Math.max(.00001,(r.hi-r.lo)*.63));
       gl.uniform1f(u.front,t>=1?100:asset.low[2]+t*asset.dim[2]);
       gl.uniform1f(u.activeLayer,r.hi>cap?1:0);
       gl.drawElements(gl.TRIANGLES,r.count,gl.UNSIGNED_SHORT,r.first*2);
     }
   }
   if(text&&cap>text.lo){
     bind(text.buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,text.ib);
     gl.uniformMatrix4fv(u.model,false,m);gl.uniform3fv(u.color,ink);
     gl.uniform1f(u.front,cap>text.lo+.00065?100:-.009+.018*(cap-text.lo)/.00065);gl.uniform3f(u.finish,0,.55,0);gl.uniform1f(u.activeLayer,cap<text.hi?1:0);
     gl.drawElements(gl.TRIANGLES,text.count,gl.UNSIGNED_SHORT,0);
   }
 }
 const origin=new Float32Array(16);
 function flat(item,x,y,z,yaw=0){
   const s=item.scale,c=Math.cos(yaw)*s,q=Math.sin(yaw)*s;
   origin[0]=origin[10]=c;origin[2]=-q;origin[8]=q;origin[5]=s;origin[15]=1;
   origin[12]=x;origin[13]=y-item.asset.low[1]*s;origin[14]=z;
   return origin;
 }
 function viewport(rect,clear){
   const ratio=gl.drawingBufferWidth/gl.canvas.clientWidth,h=gl.drawingBufferHeight;
   const a=[Math.round(rect.left*ratio),h-Math.round(rect.bottom*ratio),Math.max(1,Math.round(rect.width*ratio)),Math.max(1,Math.round(rect.height*ratio))];
   gl.viewport(...a);gl.enable(gl.SCISSOR_TEST);gl.scissor(...a);
   if(clear)gl.clearColor(.066,.125,.146,1);
   gl.clear(gl.DEPTH_BUFFER_BIT|(clear?gl.COLOR_BUFFER_BIT:0));
   gl.disable(gl.SCISSOR_TEST);
   return a[2]/a[3];
 }
 function preview(item,rect,orbit,progress=1,held=false){
   const aspect=viewport(rect,!held);
   if(item){
     const [w,h,d]=item.dims,{yaw,pitch,zoom}=orbit,lens=3.65;
     const fill=held?.64:rect.height<330?.85:rect.height<460?.79:.75;
     const dist=Math.max(w/aspect,d,h)*lens*fill;
     const cos=Math.cos(pitch);
     camera([-dist*Math.sin(yaw)*cos,-dist*Math.sin(pitch),dist*Math.cos(yaw)*cos],yaw,pitch,lens*zoom,aspect);
     draw(item,flat(item,0,-h/2,0),progress);
   }
   finish();
 }
 return {draw,camera,preview,flat,finish};
};
