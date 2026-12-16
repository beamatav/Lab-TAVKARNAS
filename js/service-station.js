// V20. Dimensions in metres. +Z faces the track. All models use their native scale.
window.TAVService = (() => {
  const deskX = -.56, deskZ = -3.46, top = .80;
  // Asset, location relative to the desk, yaw, inspection target and orbit.
  const layout = [
    ['Meja servis', 'Meja_Servis_TAV_V1', [0,0,0], 0, [0,.58,0], 1.49, -.48],
    ['Alas ONGLAI FIX', 'Alas_Servis_ONGLAI_FIX_V1', [-.335,top,.115], 0, [0,.004,0], .465, -1.23],
    ['PCB latihan', 'PCB_Latihan_TAV_V1', [-.375,top+.00465+.00065,.1555], -.56, [0,.003,0], .121, -1.05],
    ['Pinset ESD-15', 'Pinset_ESD15_TAV_V1', [-.499,top+.0048,.15], 1.45, [0,.005,0], .155, -.58, .65],
    ['Gulungan timah', 'Gulungan_Timah_Solder_TAV_V2', [-.445,top,-.104], .24, [.009,.014,0], .112, -.88],
    ['Solder Station 936', 'Solder_Station_936_TAV_V2', [-.022,top,-.057], 0, [.044,.046,.013], .437, -.72],
    ['Blower QUICK 857D', 'QUICK_857D_Blower_TAV_V2', [.322,top,.008], 0, [.03,.081,.049], .538, -.52, -.19],
    ['Tempat sampah KARNAS', 'Tempat_Sampah_Anorganik_KARNAS_V2', [-.839,0,.132], 0, [0,.26,0], .815, -.33]
  ];
  const obstacles = [[deskX-.6,deskX+.6,deskZ-.3,deskZ+.3],
    [deskX-.839-.1925,deskX-.839+.1925,deskZ+.132-.1625,deskZ+.132+.1625]];
  const spot = [-.765,-2.03,0,-.565];
  const models = new Map();
  function compose(a,b){
    const m = new Float32Array(16);
    for(let c=0;c<16;c+=4)for(let r=0;r<4;r++)
      m[c+r]=a[r]*b[c]+a[r+4]*b[c+1]+a[r+8]*b[c+2]+a[r+12]*b[c+3];
    return m;
  }
  function translate(x,y,z,yaw=0){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    return [c,0,-s,0,0,1,0,0,s,0,c,0,x,y,z,1];
  }

  // Use the room projection and depth mapping. This pass adds material support
  // only for the service assets, in the same WebGL context and depth buffer.
  function materialProgram(gl,room){
    const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
    const derivatives=!!gl.getExtension('OES_standard_derivatives');
    const vertex=`precision highp float;
      attribute vec3 pos,col;
      attribute vec2 uv;
      uniform mat4 model;
      uniform vec3 bend;
      uniform float arch;
      uniform float edge;
      uniform vec2 pixel;
      uniform vec3 eye;
      uniform vec4 rot;
      uniform vec2 scale,clipDepth;
      varying ${precision} vec3 N,P;
      varying ${precision} vec2 T;
      void main(){
        vec3 p=(model*vec4(pos+bend*uv.xyx,1.)).xyz-eye;
        if(arch>0.){
          float a=4.*uv.x*(1.-uv.x)*arch;
          p.y+=a;
          p.z+=.35*a;
        }
        float a=p.x*rot.x+p.z*rot.y,b=p.x*rot.y-p.z*rot.x;
        float d=b*rot.z+p.y*rot.w;
        gl_Position=vec4(a*scale.x,(p.y*rot.z-b*rot.w)*scale.y,d*clipDepth.x-clipDepth.y,d);
        P=p;N=mat3(model)*col;T=uv;
        if(edge>0.){
          vec2 normal=vec2(dot(N.xz,rot.xy),N.y*rot.z-(N.x*rot.y-N.z*rot.x)*rot.w);
          gl_Position.xy+=normal/max(.3,length(normal))*pixel*d;
          gl_Position.z+=.00018*d;
        }
      }`;
    // Soft contact shading on the two horizontal supports. Footprints are
    // derived from the same positions as the models, without decal geometry.
    const f=x=>x.toFixed(6);
    function localXZ(i){
      const [,,[x,,z],angle]=layout[i],c=f(Math.cos(angle)),s=f(Math.sin(angle));
      return `mat2(${c},${s},${f(-Math.sin(angle))},${c})*(xz-vec2(${f(x)},${f(z)}))`;
    }
    const frag=`${derivatives?'#extension GL_OES_standard_derivatives : enable':''}
      precision ${precision} float;
 uniform vec3 roomLight;
      varying vec3 N,P;
      varying vec2 T;
      uniform sampler2D baseMap,normalMap,surfaceMap;
      uniform vec3 tint;
      uniform vec2 deskEye;
      uniform vec3 eye,lamp;
      uniform float energy;
      uniform int support;
      uniform float edge,accent,light;
      uniform vec3 lifted;
      uniform vec4 focus;
      uniform vec3 shadow;
      float shade(vec2 p, vec2 halfSize, float blur){
        float d=length(max(abs(p)-halfSize,vec2(0.)));
        return 1.-smoothstep(0.,blur,d);
      }
      uniform vec3 finish;
      void main(){
        if(edge>0.){if(dot(N,P)<0.)discard;gl_FragColor=vec4(.32,.86,.85,1.);return;}
        if(support==3){gl_FragColor=vec4(mix(N,vec3(.24,.94,.94),accent*.12),1.);return;}
        vec3 n=N/max(length(N),.0001);
        ${derivatives?`
        if(finish.z>0.){
          vec3 dp1=dFdx(P),dp2=dFdy(P);
          vec2 du=dFdx(T),dv=dFdy(T);
          vec3 t=cross(dp2,n)*du.x+cross(n,dp1)*dv.x;
          vec3 b=cross(dp2,n)*du.y+cross(n,dp1)*dv.y;
          float strength=max(length(t),length(b));
          vec3 detail=texture2D(normalMap,T).xyz*2.-1.;
          if(strength>0.0000001) n=normalize(n*detail.z+(t*detail.x+b*detail.y)*finish.z/strength);
        }`:''}
        vec3 V=normalize(-P),L=normalize(vec3(-.34,.83,.46));
        vec2 mr=texture2D(surfaceMap,T).bg*finish.xy;
        vec3 albedo=pow(texture2D(baseMap,T).rgb,vec3(2.2))*tint;
        float diffuse=.46+.15*n.y+.50*max(dot(n,L),0.);
        float shine=pow(max(dot(n,normalize(L+V)),0.),mix(100.,7.,mr.y));
        vec3 spec=mix(vec3(.045),albedo,mr.x)*shine*(1.-.75*mr.y);
        vec3 color=albedo*diffuse+spec;
        if(focus.w>0.){
          vec3 delta=P+eye-focus.xyz;
          float pool=1.-smoothstep(.12,.54,length(delta));
          float bounce=pow(max(dot(n,normalize(vec3(-.5,.48,-.45)+V)),0.),16.);
          color+=pool*(albedo*.085+vec3(.095,.104,.118)*mr.x*bounce);
          if(support>0&&n.y>.6)color*=1.-shadow.z*(1.-smoothstep(.002,.023,length(P.xz+eye.xz-shadow.xy)));
        }
        if(support!=0 && n.y>.65){
          vec2 xz=P.xz+deskEye;
          float contact;
          if(support==1){
            vec2 iron=${localXZ(5)};
            contact=.26*shade(${localXZ(1)},vec2(.224,.149),.007)
              +.35*shade(${localXZ(6)},vec2(.050,.113),.032)
              +.30*shade(iron,vec2(.057,.080),.024)
              +.26*shade(iron-vec2(.125,-.008),vec2(.042,.078),.010)
              +.27*(1.-lifted.z)*(1.-smoothstep(.025,.036,length(${localXZ(4)})));
          }else{
            contact=.36*(1.-lifted.x)*shade(${localXZ(2)},vec2(.0248,.0348),.0035)
              +.26*(1.-lifted.y)*shade(${localXZ(3)},vec2(.058,.004),.006);
          }
          color*=1.-contact;
        }
        float rim=pow(1.-clamp(abs(dot(n,V)),0.,1.),3.);
        color+=accent*vec3(.005,.15,.165)*(.19+rim);
        if(energy!=0.){
          vec3 delta=P+eye-lamp;
          vec3 glow=energy>0.?vec3(.05,.93,.73):vec3(.94,.39,.035);
          color+=glow*.34*(1.-smoothstep(.001,.020,length(delta)));
          if(light>0.&&light<1.){
            // A stylized game gauge on the existing QUICK display.
            vec2 pos=abs(delta.xy);
            float bars=step(pos.x,.016)*step(pos.y,.0055)*step(.23,fract((delta.x+.016)*156.25));
            color=mix(color*.18+vec3(.005,.045,.046),glow,bars);
          }
        }
        if(light>=1.)color+=vec3(.02,.85,.62)*light;
        if(light<0.)color+=vec3(.85,.31,.025)*(-light);
        gl_FragColor=vec4(pow(max(color*roomLight,vec3(0.)),vec3(1./2.2)),1.);
      }`;
    const program=gl.createProgram();
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
      const sh=gl.createShader(kind);
      gl.shaderSource(sh,source);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    for(const key of ['pos','col','uv'])gl.bindAttribLocation(program,gl.getAttribLocation(room,key),key);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    const u={};
    for(const name of ['arch','shadow','focus','model','lamp','energy','bend','edge','pixel','accent','light','lifted','eye','rot','scale','clipDepth','deskEye','support','tint','finish','baseMap','normalMap','surfaceMap'])
      u[name]=gl.getUniformLocation(program,name);
    gl.useProgram(program);
    gl.uniform1i(u.baseMap,0);gl.uniform1i(u.normalMap,1);gl.uniform1i(u.surfaceMap,2);
    gl.useProgram(room);
    return {program,u};
  }

  // Fallback for the unlit-indexed parts exported without NORMAL accessors.
  function normalsFor(pos,indices){
    const result=new Float32Array(pos.length);
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
      const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2];
      const X=pos[c]-pos[a],Y=pos[c+1]-pos[a+1],Z=pos[c+2]-pos[a+2];
      for(const j of [a,b,c]){
        result[j]+=y*Z-z*Y;result[j+1]+=z*X-x*Z;result[j+2]+=x*Y-y*X;
      }
    }
    for(let j=0;j<result.length;j+=3){
      const len=Math.hypot(result[j],result[j+1],result[j+2])||1;
      result[j]/=len;result[j+1]/=len;result[j+2]/=len;
    }
    return result;
  }

  async function uploadImage(gl,blob,sampler,limit){
    const image=await createImageBitmap(blob,{colorSpaceConversion:'none'});
    const size=x=>Math.min(limit,2**Math.ceil(Math.log2(x)));
    const w=size(image.width),h=size(image.height);
    let source=image;
    if(image.width!==w||image.height!==h){
      source=document.createElement('canvas');
      source.width=w;source.height=h;
      const ctx=source.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(image,0,0,w,h);
    }
    const tex=gl.createTexture(),target=gl.TEXTURE_2D,previous=gl.getParameter(gl.TEXTURE_BINDING_2D);
    gl.bindTexture(target,tex);
    gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    image.close();
    if(source!==image)source.width=source.height=1;
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,sampler.wrapS||gl.REPEAT);
    gl.texParameteri(target,gl.TEXTURE_WRAP_T,sampler.wrapT||gl.REPEAT);
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.generateMipmap(target);
    TAVModels.sharpen(gl);gl.bindTexture(target,previous);
    return tex;
  }

  async function loadModel(gl,entry,white,printing=false,folder=printing?'printing':'service'){
    const [title,file,[x,y,z],yaw]=entry;
    const bytes=await TAVExperience.read('./assets/models/'+folder+'/'+file+'.glb');
    const header=new DataView(bytes);
    if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2)throw Error(file);
    const length=header.getUint32(12,true),bin=28+length;
    const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));
    function read(index){
      const a=gltf.accessors[index],v=gltf.bufferViews[a.bufferView];
      const Type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
      if(!Type||v.byteStride||a.sparse)throw Error('Accessor '+index+' in '+file);
      return new Type(bytes,bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3}[a.type]));
    }
    // One texture per glTF texture index. Retain HD print maps and bound the
    // memory for microdetail maps, independently of camera distance.
    const textures=[];
    const limit=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    for(const [i,t] of (gltf.textures||[]).entries()){
      const im=gltf.images[t.source],v=gltf.bufferViews[im.bufferView];
      const blob=new Blob([new Uint8Array(bytes,bin+(v.byteOffset||0),v.byteLength)],{type:im.mimeType});
      const color=gltf.materials.find(m=>m.pbrMetallicRoughness.baseColorTexture?.index===i);
      const detail=color?(/HDPE|sponge|coating #|stainless|winding/i.test(color.name)?1024:2048):512;
      const texture=await uploadImage(gl,blob,gltf.samplers?.[t.sampler]||{},printing?limit:Math.min(limit,detail));
      textures.push(texture);
    }
    const map=ref=>ref?textures[ref.index]:white;
    const materials=gltf.materials.map(m=>{
      const p=m.pbrMetallicRoughness;
      return {name:m.name,transmission:m.extensions?.KHR_materials_transmission?.transmissionFactor||0,
        ior:m.extensions?.KHR_materials_ior?.ior||1.5,specular:m.extensions?.KHR_materials_specular?.specularFactor??1,
        cutoff:m.alphaMode==='MASK'?(m.alphaCutoff??.5):0,tint:(p.baseColorFactor||[1,1,1]).slice(0,3),
        support:m.name==="Natural honey wood satin"?1:m.name==="ONGLAI FIX molded blue silicone"?2:0,
        maps:[map(p.baseColorTexture),map(m.normalTexture),map(p.metallicRoughnessTexture)],
        finish:[p.metallicFactor??1,p.roughnessFactor??1,m.normalTexture?(m.normalTexture.scale??1):0]};
    });
    // All eight source assets fit 16-bit indices per primitive. Mesh instances
    // reuse vertex ranges; nodes, attachment points and their pivots stay separate.
    const primitives=gltf.meshes.flatMap(m=>m.primitives);
    const vertexCount=primitives.reduce((n,p)=>n+gltf.accessors[p.attributes.POSITION].count,0);
    const indexCount=primitives.reduce((n,p)=>n+gltf.accessors[p.indices].count,0);
    if(vertexCount>65535)throw Error('Index range exceeded for '+file);
    const vertices=new Float32Array(vertexCount*8),indices=new Uint16Array(indexCount);
    let first=0,base=0;
    const meshes=gltf.meshes.map(mesh=>mesh.primitives.map(p=>{
      const a=p.attributes,pos=read(a.POSITION),ii=read(p.indices);
      const normal=a.NORMAL===undefined?normalsFor(pos,ii):read(a.NORMAL);
      const uv=a.TEXCOORD_0===undefined?null:read(a.TEXCOORD_0);
      for(let j=0;j<pos.length/3;j++){
        const offset=(base+j)*8;
        for(let k=0;k<3;k++){
          vertices[offset+k]=pos[j*3+k];
          vertices[offset+5+k]=normal[j*3+k];
        }
        if(uv){vertices[offset+3]=uv[j*2];vertices[offset+4]=uv[j*2+1];}
      }
      const range={first,base,vertices:pos.length/3,count:ii.length,material:materials[p.material]};
      for(let k=0;k<ii.length;k++)indices[first+k]=base+ii[k];
      first+=ii.length;base+=pos.length/3;
      return range;
    }));
    function upload(target,array){
      const buffer=gl.createBuffer();
      gl.bindBuffer(target,buffer);gl.bufferData(target,array,gl.STATIC_DRAW);
      return buffer;
    }
    const buffer=upload(gl.ARRAY_BUFFER,vertices),ib=upload(gl.ELEMENT_ARRAY_BUFFER,indices);
    const root=printing?translate(0,0,0):translate(deskX+x,y,deskZ+z,yaw);
    function pose(n){
      if(n.matrix)return n.matrix;
      const t=translate(...(n.translation||[0,0,0]));
      if(!printing||(!n.scale&&!n.rotation))return t;
      const [x,y,z,w]=n.rotation||[0,0,0,1];
      const rot=[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y),2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x),2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)];
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)t[i*4+j]=rot[i*3+j]*(n.scale?.[i]??1);
      return t;
    }
    const nodes=gltf.nodes.map(n=>({
      ...n,local:new Float32Array(pose(n)),
      ranges:meshes[n.mesh]||[]
    }));
    const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
    function visit(i,parent){
      const node=nodes[i],world=compose(parent,node.local);
      node.world=world;
      for(const range of node.ranges){
        for(let k=range.first;k<range.first+range.count;k++){
          const j=indices[k]*8;
          for(let r=0;r<3;r++){
            const val=vertices[j]*world[r]+vertices[j+1]*world[r+4]+vertices[j+2]*world[r+8]+world[r+12];
            low[r]=Math.min(low[r],val);high[r]=Math.max(high[r],val);
          }
        }
      }
      for(const child of node.children||[])visit(child,world);
    }
    const roots=gltf.scenes[gltf.scene||0].nodes;
    for(const i of roots)visit(i,root);
    const center=low.map((v,i)=>(v+high[i])*.5);
    const radius=Math.hypot(...low.map((v,i)=>center[i]-v));
    const draws=nodes.filter(n=>n.world&&n.ranges.length);
    const result={id:models.size,vertices,indices,title,buffer,ib,root,roots,nodes,draws,low,high,sphere:[...center,radius]};
    if(printing)return result; // Never register prints as workshop tools.
    models.set(file,result);
  }

  let pass,neutralMap;
  async function init(gl,room){
    pass=materialProgram(gl,room);
    const white=neutralMap=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,white);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    for(const [i,item] of layout.entries()){
      TAVExperience.progress('Meja servis · '+item[0],(13+i)/27);
      await loadModel(gl,item,white);
    }
    TAVCables.install(gl,models,white);
  }
  function draw(gl,room,bind,visible,eye,yaw,pitch,lens,aspect,near,far){
    if(!visible(deskX-.12,.6,deskZ-.46,1.68))return;
    const {program,u}=pass;
    gl.useProgram(program);gl.uniform3fv(gl.getUniformLocation(program,'roomLight'),TAVModels.ambient||[1,1,1]);
    gl.uniform3fv(u.eye,eye);
    gl.uniform2f(u.deskEye,eye[0]-deskX,eye[2]-deskZ);
    gl.uniform4f(u.rot,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
    gl.uniform2f(u.scale,lens/aspect,lens);
    gl.uniform2f(u.clipDepth,(far+near)/(far-near),2*near*far/(far-near));
    const game=TAVPlay;
    gl.uniform2f(u.pixel,2.6/gl.canvas.clientWidth,2.6/gl.canvas.clientHeight);
    gl.uniform3fv(u.lifted,TAVMotion.lifted);
    gl.uniform1f(u.edge,0);
    const tool=TAVMotion.tip(TAVMotion.held);
    gl.uniform4f(u.focus,deskX-.31,.811,deskZ+.11,game.active?1:0);
    gl.uniform3f(u.shadow,tool?.[0]||0,tool?.[2]||0,tool?.[1]<.86?.27:0);
    const close=game.active&&TAVCamera.mode>=2;
    let current;
    for(const model of models.values()){
      if(model.hidden||!visible(...model.sphere))continue;
      const marked=game.mark(model.id);
      if(model.id===5||model.id===6){
        const blower=model.id===6;
        gl.uniform3f(u.lamp,model.root[12]+(blower?0:-.039),model.root[13]+(blower?.105:.054),model.root[14]+(blower?.123:.088));
        gl.uniform1f(u.energy,model.byName.get(blower?'display_lens':'led_lens').glow||0);
      }else gl.uniform1f(u.energy,0);
      gl.uniform1f(u.accent,marked?(TAVCamera.mode<2?.36:.04):0);
      bind(model.buffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model.ib);
      for(const node of model.draws){
        if(close&&!node.bend){
          const a=node.world,v=node.centre;
          if(!visible(a[0]*v[0]+a[4]*v[1]+a[8]*v[2]+a[12],
                      a[1]*v[0]+a[5]*v[1]+a[9]*v[2]+a[13],
                      a[2]*v[0]+a[6]*v[1]+a[10]*v[2]+a[14],node.radius))continue;
        }
        gl.uniformMatrix4fv(u.model,false,node.world);
        gl.uniform3fv(u.bend,node.bend||zero);gl.uniform1f(u.arch,node.arch||0);
        gl.uniform1f(u.light,node.glow||0);
        if(model.id===2)gl.uniform1f(u.accent,node.emphasis?2:marked&&TAVCamera.mode<2?.28:0);
        const decal=/KARNAS_Label|Printed_Face|Copper_Pads/.test(node.name);
        if(decal){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-1);}
        for(const {first,count,material} of node.ranges){
          if(current!==material){
            current=material;
            gl.uniform1i(u.support,material.support);
            gl.uniform3fv(u.tint,material.tint);gl.uniform3fv(u.finish,material.finish);
            for(let i=0;i<3;i++){
              gl.activeTexture(gl.TEXTURE0+i);
              gl.bindTexture(gl.TEXTURE_2D,material.maps[i]);
            }
          }
          gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,first*2);
        }
        if(decal)gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      if(marked&&TAVCamera.mode<2&&model.id>0&&model.id<8){
        gl.uniform1f(u.arch,0);gl.uniform1f(u.edge,1);gl.uniform3fv(u.bend,zero);
        gl.depthMask(false);
        for(const node of model.draws){
          if(node.bend||node.name==='power_plug')continue;
          gl.uniformMatrix4fv(u.model,false,node.world);
          for(const range of node.ranges)gl.drawElements(gl.TRIANGLES,range.count,gl.UNSIGNED_SHORT,range.first*2);
        }
        gl.depthMask(true);gl.uniform1f(u.edge,0);
      }
    }
    gl.activeTexture(gl.TEXTURE0);gl.useProgram(room);
  }
  const zero=new Float32Array(3);
  return {loadEnvironment:(gl,file)=>loadModel(gl,[file,file,[0,0,0],0],neutralMap,true,'environment'),
    loadPrint:(gl,file)=>loadModel(gl,[file,file,[0,0,0],0],neutralMap,true),init,draw,models,layout,spot,obstacles,deskX,deskZ,compose,translate};
})();
