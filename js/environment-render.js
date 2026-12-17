// WebGL 1. Reuse the room vertex convention, texture atlas, and eight-float stream.
// Pass 1 writes a directional depth map. 2 and 3 draw sky and exterior rain.
const vs=`precision highp float;
attribute vec3 pos,col;attribute vec2 uv;attribute vec4 surface;
uniform vec3 eye;uniform vec4 rot,p0,p1,p2;uniform vec2 scale,clipDepth,slope;
uniform mediump int pass;uniform float seconds,wind;
varying vec3 W,N;varying mediump vec3 C;varying vec2 T,R;
void main(){
 vec4 P=vec4(pos,1.);
 W=vec3(dot(p0,P),dot(p1,P),dot(p2,P));C=col;T=uv;N=vec3(0.);R=vec2(.76,0.);
 if(pass==2){
   gl_Position=vec4(pos.xy,.99999,1.);
   vec2 v=pos.xy/scale;
   float z=rot.z-v.y*rot.w;
   W=vec3(v.x*rot.x+z*rot.y,rot.w+v.y*rot.z,v.x*rot.y-z*rot.x);
   return;
 }
 if(pass==3){
   W=vec3(pos.x+sin(seconds+pos.z)*.18+uv.x*.035,mod(pos.y-seconds*6.7,5.5)+uv.x*.24,pos.z);
 }else if(wind>.0){
   W.x+=wind*sin(seconds*1.8+W.y*.7+W.z*.4)*clamp(W.y*.35,.04,1.);
 }
 if(pass==1){
   vec2 st=(W.xz-W.y*slope-vec2(0.,1.45))/vec2(13.,15.);
   gl_Position=vec4(st*2.,1.-2.*(W.y+.65)/6.,1.);return;
 }
 if(dot(surface.xyz,surface.xyz)>.1){
   // Cofactor transform is the inverse transpose up to scale.
   vec3 n=surface.xyz;
   N=normalize(vec3(dot(cross(p1.xyz,p2.xyz),n),dot(cross(p2.xyz,p0.xyz),n),dot(cross(p0.xyz,p1.xyz),n)));
   float m=floor(surface.w*127.+.5);R=vec2(mod(m,16.)/15.,floor(m/16.)/7.);
 }
 vec3 p=W-eye;float a=p.x*rot.x+p.z*rot.y,b=p.x*rot.y-p.z*rot.x,depth=b*rot.z+p.y*rot.w;
 gl_Position=vec4(a*scale.x,(p.y*rot.z-b*rot.w)*scale.y,depth*clipDepth.x-clipDepth.y,depth);
}`;
const fs=`#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 W,N;varying mediump vec3 C;varying vec2 T,R;
uniform sampler2D tex,depthTex;
uniform vec3 eye,sun,sky,baseLight,glow,zones;
uniform vec4 weather;
uniform vec2 slope;
uniform mediump int pass;
uniform bool hd,shadows,screen,wetSurface;
uniform float shadowStep,seconds,opacity,floorGloss,corridor,rescue,day,glassRain;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 skyColor(vec3 d){
 // Lower hemisphere of the sky shader. Only untouched background pixels are drawn.
 // A horizon and distant ground avoid projecting cloud noise below the corridor.
 float h=clamp(d.y,0.,1.);
 vec3 horizon=mix(sky*1.26+vec3(.048,.038,.034),vec3(.12+.73*day),min(1.,weather.z*.82));
 if(d.y<0.){
   float distanceToGround=max(.05,eye.y)/max(-d.y,.006);
   vec2 p=eye.xz+d.xz*distanceToGround;
   float grain=.89+.16*noise(p*.62)+.055*noise(p*9.);
   vec3 gravel=(baseLight+sun*.48)*vec3(.46,.44,.405)*grain;
   float haze=1.-exp(-max(0.,distanceToGround-5.)*(.032+weather.z*.1));
   return mix(sqrt(gravel),horizon,haze);
 }
 vec3 air=mix(sky*1.3+vec3(.07,.056,.045),sky*vec3(.45,.68,.99),sqrt(h));
 vec2 uv=d.xz/(.12+h)*1.55+seconds*.009;
 float cloud=noise(uv)*.73+noise(uv*2.85)*.27;
 if(hd)cloud+=.1*noise(uv*7.);
 air=mix(air,vec3(.14+.74*day),smoothstep(.81-weather.x*.61,.99-weather.x*.61,cloud)*.8);
 float disc=max(0.,dot(normalize(vec3(slope.x,1.,slope.y)),d));
 return mix(horizon,air,smoothstep(0.,.16,h))+sun*(pow(disc,350.)*.8+pow(disc,10.)*.12);
}
float visibility(vec3 p,float nl){
 vec2 q=(p.xz-p.y*slope-vec2(0.,1.45))/vec2(13.,15.)+.5;
 if(min(q.x,q.y)<.002||max(q.x,q.y)>.998)return 1.;
 float z=1.-(p.y+.65)/6.-.00067-(1.-nl)*.0018;
 // Continuous tent kernel in shadow texel space. The grid is world anchored.
 vec2 cell=q/shadowStep-.5,root=floor(cell),f=fract(cell);
 float lit=0.;
 for(int a=-1;a<=2;a++)for(int b=-1;b<=2;b++){
   vec2 d=vec2(float(a),float(b)),weight=2.-abs(d-f);
   lit+=weight.x*weight.y*step(z,texture2D(depthTex,(root+d+.5)*shadowStep).r);
 }
 return .085+.915*lit/16.;
}
float pool(vec3 p,vec3 n,float z){
 vec3 d=vec3(1.9-abs(p.x),3.15-p.y,z-p.z);d.x*=sign(p.x);
 float l2=dot(d,d)+.08;
 return (.33+.67*max(0.,dot(n,d)*inversesqrt(l2)))/(1.+l2*.22);
}
float contact(vec2 p){
 vec2 d=abs(p);
 float desk=max(abs(d.x-3.52)-.34,abs(p.y+1.10)-2.69);
 float press=max(abs(p.x+1.40)-1.16,abs(p.y+4.46)-.32);
 float teacher=max(abs(p.x-.88)-.72,abs(p.y+3.46)-.34);
 float edge=min(desk,min(press,teacher));
 float wall=min(3.96-d.x,p.y+4.95);
 return (.62+.38*smoothstep(-.17,.24,edge))*(.66+.34*smoothstep(0.,.22,wall));
}
void main(){
 if(pass==2){gl_FragColor=vec4(skyColor(normalize(W)),1.);return;}
 if(pass==3){if(W.y<.01)discard;gl_FragColor=vec4(.69,.81,.9,.35);return;}
 vec4 sampleColor=texture2D(tex,T);
 if(sampleColor.a<.35)discard;
 if(pass==1){gl_FragColor=vec4(1.);return;}
 vec3 albedo=sampleColor.rgb*C;
 // TV front face uses the Safety Gate / Presentation tile of the original atlas.
 bool tv=abs(W.z+4.4465)<.0003&&abs(W.x-1.98)<.728&&T.x>.25&&T.x<.375&&T.y>.75;
 if(screen||tv){gl_FragColor=vec4(albedo,opacity);return;}
 vec3 V=normalize(eye-W);
 vec3 n=dot(N,N)>.01?normalize(N):normalize(cross(dFdx(W),dFdy(W)));
 if(dot(n,V)<0.)n=-n;
 vec3 L=normalize(vec3(slope.x,1.,slope.y));
 float nl=max(dot(n,L),0.);
 float ext=smoothstep(4.85,7.2,W.z);
 float direct=1.;
 if(shadows&&nl>.0)direct=visibility(W+n*.005,nl);
 vec3 light=baseLight*(.91+.09*n.y)+sun*(.13+nl)*direct*(.64+.53*ext);
 float room=1.-smoothstep(4.85,5.15,W.z);
 float local=dot(zones,vec3(.25));
 if(hd){
   // Diffuse sky bounce, cool zenith, warm floor and daylight through the facade.
   float boundary=min(3.96-abs(W.x),4.95-abs(W.z));
   float edge=mix(.70,1.,smoothstep(.0,.35,boundary+.27*(1.-abs(n.y))));
   float baseboard=.70+.30*smoothstep(.0,.27,W.y+abs(n.y)*.25);
   vec3 bounce=mix(vec3(.78,.70,.65),vec3(1.,1.04,1.10),.5+.5*n.y);
   float inlet=exp(-.42*abs(W.z-4.9))*max(0.,n.z+.22);
   light=baseLight*mix(vec3(1.),bounce*edge*baseboard,room)+sun*(.035+.10*inlet+nl*direct)*(.51+.49*ext);
   local=dot(zones,vec3(pool(W,n,-3.4),pool(W,n,.1),pool(W,n,3.7)))*(.86+.19*max(0.,n.y));
   // Fine material detail only on varnished desk surfaces and plaster. Fade above Nyquist.
   if(abs(W.y-.83)<.004&&n.y>.95&&albedo.r>1.22*albedo.g){
     vec2 p=abs(W.x)>3.?W.xz:W.zx;
     float u=p.x*212.+2.3*sin(p.y*5.+p.x*13.)+.86*sin(p.y*13.);
     float grain=(sin(u)+.36*sin(2.8*u))*(1.-smoothstep(.6,3.,fwidth(u)));
     albedo*=1.+.061*grain+.035*(noise(p*vec2(71.,4.))-.5);
   }else if(abs(n.y)<.05&&(abs(W.x+3.955)<.003||abs(W.z+4.955)<.003||abs(W.z-4.94)<.003)){
     vec2 p=vec2(W.x+W.z,W.y)*275.;
     albedo*=1.+.058*(noise(p)-.5)*(1.-smoothstep(.4,1.5,length(fwidth(p))));
   }
 }else{
   local=.51*dot(zones,clamp(1.-abs(vec3(W.z)-vec3(-3.4,.1,3.7))*.215,0.,1.));
 }
 vec3 delta=W-vec3(0.,2.98,4.92);
 light+=vec3(.94,.974,1.)*local*room+vec3(1.,.92,.73)*corridor*(1.-room)*(1.-ext*.94)*.72;
 light+=vec3(1.,.75,.38)*rescue*2.6/(1.+.27*dot(delta,delta));
 if(floorGloss>.5)light*=contact(W.xz);
 vec3 lin=albedo*albedo*light;
 if(hd){
   float wet=wetSurface?weather.w:0.;
   float rough=clamp(R.x-wet*.47,.12,1.);
   bool tile=floorGloss>.5;
   if(tile)rough=.33;
   else if(abs(W.y-.83)<.004&&n.y>.95&&albedo.r>1.22*albedo.g)rough=.43;
   vec3 H=normalize(L+V),ref=reflect(-V,n);
   float grazing=pow(1.-max(0.,min(1.,dot(n,V))),5.);
   vec3 f0=mix(vec3(.042),albedo*albedo,R.y);
   vec3 f=f0+(1.-f0)*grazing*(1.-rough);
   float spec=pow(max(0.,dot(n,H)),mix(180.,9.,rough*rough))*(1.-rough)*direct;
   lin=lin*(1.-.31*R.y)+sun*f*spec*2.3;
   vec3 probe=mix(baseLight*vec3(.46,.40,.36),baseLight+local*.45,.5+.5*ref.y);
   lin+=f*probe*(.88-.78*rough)*(.24+.76*R.y+.5*grazing);
   vec3 fixture=vec3(1.9*sign(W.x),3.15,clamp(floor((W.z+1.65)/3.55),-1.,1.)*3.55+.1);
   float beam=pow(max(0.,dot(n,normalize(V+normalize(fixture-W)))),mix(152.,12.,rough*rough));
   lin+=f*beam*room*local*(1.-rough)*1.35;
   if(wet>.01){lin=mix(lin,lin*.64+sky*.10,wet);}
   if(floorGloss>.5&&room>.5){
    vec2 refl=W.xz+(W.xz-eye.xz)*(3.15/max(eye.y,.1));
    vec3 dist=vec3(refl.y)-vec3(-3.4,.1,3.7);
    float dx=abs(refl.x)-1.9;
    vec3 lamps=exp(-dist*dist*3.2-dx*dx*2.);
    vec2 tileUV=abs(fract(W.xz*2.+.5)-.5);
    float glaze=smoothstep(.003,.011,min(tileUV.x,tileUV.y));
    float portal=abs(eye.z-W.z)>.01?(4.94-W.z)/(W.z-eye.z):-1.;
    vec2 win=vec2(W.x+(W.x-eye.x)*portal,eye.y*portal);
    vec2 e=abs(win-vec2(-2.2,2.06))-vec2(.55,.71);
    float windowLight=1.-smoothstep(-.22,.35,max(e.x,e.y));
    lin*=.925+.075*glaze;
    lin+=glaze*(vec3(.18,.205,.24)*dot(zones,lamps)+vec3(.19,.21,.23)*dot(zones,lamps*lamps*lamps*lamps)
       +sky*(.16+.21*grazing)*windowLight*step(.0,portal)*day);
   }
   if(glassRain>.01){
     vec2 p=vec2(W.x+W.z,W.y+seconds*.055)*vec2(68.,35.);
     float bead=length(fract(p)-.5);
     lin+=glassRain*.31*(1.-smoothstep(.04,.2,bead))*step(.67,hash(floor(p)));
   }
 }
 lin+=glow;
 // Soft highlight roll-off. Atlas and GLB colours are already encoded.
 vec3 excess=max(vec3(0.),lin-.61);
 vec3 rgb=sqrt(max(vec3(.0001),min(lin,vec3(.61))+excess/(1.+excess*2.57)));
 if(W.z>7.08)rgb=mix(rgb,sky+.09,(1.-exp(-weather.z*max(0.,W.z-7.08)*.43))*.92);
 gl_FragColor=vec4(rgb,opacity);
}`;
function compile(gl,room){
 if(!gl.getExtension('OES_standard_derivatives')||!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision)
   throw Error('GPU memerlukan renderer V26');
 const p=gl.createProgram();
 try{
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const why=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(why)}
   gl.attachShader(p,sh);gl.deleteShader(sh);
  }
  for(const key of ['pos','col','uv'])gl.bindAttribLocation(p,gl.getAttribLocation(room,key),key);
  gl.bindAttribLocation(p,7,'surface');gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p;
 }catch(e){gl.deleteProgram(p);throw e}
}
function target(gl,n){
 if(!gl.getExtension('WEBGL_depth_texture')||gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)<n||gl.getParameter(gl.MAX_TEXTURE_SIZE)<n)return null;
 const fb=gl.createFramebuffer(),depth=gl.createTexture(),color=gl.createRenderbuffer();
 const prev=[gl.getParameter(gl.FRAMEBUFFER_BINDING),gl.getParameter(gl.TEXTURE_BINDING_2D),gl.getParameter(gl.RENDERBUFFER_BINDING)];
 const dispose=()=>{gl.deleteFramebuffer(fb);gl.deleteTexture(depth);gl.deleteRenderbuffer(color)};
 try{
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindTexture(gl.TEXTURE_2D,depth);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT,n,n,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,color);gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA4,n,n);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,color);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE||gl.getError()!==gl.NO_ERROR)throw Error('Framebuffer depth '+n);
  return {fb,depth,n,dispose};
 }catch(e){dispose();console.warn('Shadow',e);return null}
 finally{gl.bindFramebuffer(gl.FRAMEBUFFER,prev[0]);gl.bindTexture(gl.TEXTURE_2D,prev[1]);gl.bindRenderbuffer(gl.RENDERBUFFER,prev[2])}
}
export function renderer(gl,room,state,bind,atlas){
 const program=compile(gl,room),u={};
 for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
  const {name}=gl.getActiveUniform(program,i);u[name]=gl.getUniformLocation(program,name);
 }
 const old=gl.getParameter(gl.ARRAY_BUFFER_BINDING),fxBuffer=gl.createBuffer(),points=[];
 for(const [x,y] of [[-1,-1],[3,-1],[-1,3]])points.push(x,y,0,0,0,1,1,1);
 let seed=31415;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let i=0;i<800;i++){
   const x=rnd()*12-6,y=rnd()*5.5,z=7.11+rnd()*9;
   for(const d of [0,1])points.push(x,y,z,d,0,1,1,1);
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,fxBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,old);
 let map,stamp='',hd=false,wasHD=null,previousDepth=null;
 const light={};
 const stats={shadow:'Kontak',maps:0,rain:0,triangles:0,frames:0};
 function mat(rgb=[0,0,0],screen=false,wet=false,wind=0){
   gl.uniform3fv(u.glow,rgb);gl.uniform1i(u.screen,screen);gl.uniform1i(u.wetSurface,wet);gl.uniform1f(u.wind,wind);
 }
 function begin(key,casters,skyVisible){
   const {s,fx}=state;
   hd=TAVExperience.quality==='hd';
   if(wasHD!==hd){
     TAVModels.quality(gl);wasHD=hd;
     if(!hd){map?.dispose();map=undefined;stamp=''}
   }
   if(hd&&map===undefined){
     const n=TAVModels.budget?.(gl).shadow||2048;
     map=target(gl,n);if(!map&&n>2048)map=target(gl,2048);
   }
   gl.uniform1f(u.shadowStep,1/(map?.n||2048));
   const hour=(s.minutes-360)*Math.PI/720,alt=Math.sin(hour),day=Math.max(0,Math.min(1,(alt+.15)*1.88));
   const gold=day*Math.max(0,1-Math.abs(alt-.12)*1.78),sun=day*(1-fx.cloud*.92);
   const snap=x=>Math.round(x*128)/128,sx=snap(Math.cos(hour)*1.3+.34),sz=snap(.64+1.22*(1-Math.max(0,alt)));
   const zone=s.zones.map(v=>Number(v&&s.mains)*s.lightLevel*.01);
   const transmission=1-(1-fx.lift/100)*(.26+.74*Math.min(1,Math.abs(fx.tilt)/85));
   const ambient=.142+day*(.205+.069*transmission-fx.cloud*.11)+fx.flash;
   const base=[ambient*(.75+day*.27+gold*.23),ambient*(.86+day*.16),ambient*(1.28-day*.21-gold*.28)];
   const spill=.21*zone.reduce((a,b)=>a+b,0)+sun*.32+Number(fx.emergency)*.09;
   TAVModels.ambient=base.map(v=>Math.max(.37,v+spill));
   gl.uniform3fv(u.baseLight,base);gl.uniform3fv(u.zones,zone);
   gl.uniform3f(u.sky,.043+day*.44+gold*.43,.088+day*.61-gold*.035,.19+day*.72-gold*.53);
   gl.uniform3f(u.sun,sun*(.89+gold*.33),sun*(.84-gold*.31),sun*(.73-gold*.48));
   gl.uniform1f(u.day,day);gl.uniform1f(u.seconds,fx.time%3000);
   gl.uniform4f(u.weather,fx.cloud,fx.rain,fx.fog,fx.wet);
   gl.uniform1f(u.rescue,+fx.emergency);gl.uniform1f(u.corridor,+(s.corridor&&s.mains));
   gl.uniform1i(u.hd,hd);gl.uniform2f(u.slope,sx,sz);
   gl.uniform1i(u.depthTex,4);gl.activeTexture(gl.TEXTURE4);previousDepth=gl.getParameter(gl.TEXTURE_BINDING_2D);
   gl.bindTexture(gl.TEXTURE_2D,atlas);gl.activeTexture(gl.TEXTURE0);
   gl.uniform1i(u.shadows,0);mat();
   Object.assign(light,{slope:[sx,sz],base,zone,step:1/(map?.n||2048),shadows:!!map&&sun>.03,
    sun:[sun*(.89+gold*.33),sun*(.84-gold*.31),sun*(.73-gold*.48)]});
   const next=[sx,sz,key,fx.tilt,fx.lift].join('/');
   if(map&&sun>.03&&next!==stamp){
     const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),ib=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
     const po=gl.isEnabled(gl.POLYGON_OFFSET_FILL),factor=gl.getParameter(gl.POLYGON_OFFSET_FACTOR),units=gl.getParameter(gl.POLYGON_OFFSET_UNITS);
     const flags=[gl.BLEND,gl.CULL_FACE,gl.SCISSOR_TEST].map(k=>[k,gl.isEnabled(k)]);
     const mask=gl.getParameter(gl.DEPTH_WRITEMASK),df=gl.getParameter(gl.DEPTH_FUNC);
     try{
       for(const [k] of flags)gl.disable(k);
       gl.depthMask(true);gl.depthFunc(gl.LESS);
       gl.bindFramebuffer(gl.FRAMEBUFFER,map.fb);gl.viewport(0,0,map.n,map.n);
       gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1i(u.pass,1);
       gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);
       casters();stamp=next;stats.maps++;
       if(gl.getError()!==gl.NO_ERROR)throw Error('Depth draw');
     }catch(e){console.warn('Shadow fallback',e);map.dispose();map=null}
     finally{
       if(!po)gl.disable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(factor,units);
       for(const [k,on] of flags)on?gl.enable(k):gl.disable(k);
       gl.depthMask(mask);gl.depthFunc(df);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(...vp);
       gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bindTexture(gl.TEXTURE_2D,atlas);
       gl.uniform1i(u.pass,0);gl.uniform1f(u.opacity,1);mat();
     }
   }
   stats.shadow=map?(sun>.03?'PCF '+map.n:'Kontak · malam'):hd?'Kontak · GPU':'Kontak';
   if(map&&sun>.03){
     gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,map.depth);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u.shadows,1);
   }
   if(skyVisible){
     bind(fxBuffer);gl.uniform1i(u.pass,2);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.uniform1i(u.pass,0);
   }
   stats.frames++;
 }
 function rain(visible){
   stats.rain=visible?Math.floor(state.fx.rain*(hd?800:150)):0;
   if(!stats.rain)return;
   gl.uniform1i(u.pass,3);bind(fxBuffer);gl.drawArrays(gl.LINES,3,stats.rain*2);gl.uniform1i(u.pass,0);
 }
 function end(){
   gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,previousDepth);gl.activeTexture(gl.TEXTURE0);
 }
 function dispose(){gl.deleteBuffer(fxBuffer);map?.dispose();gl.deleteProgram(program);TAVModels.ambient=null}
 return {program,u,mat,begin,rain,end,stats,light,dispose};
}

