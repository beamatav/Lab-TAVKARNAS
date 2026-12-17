/* V12: shared indexed GLB buffers, HD textures, baked directional lighting. */
window.TAVModels=(()=>{
 const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 const mul=(a,b)=>Array.from({length:16},(_,i)=>{const r=i%4,c=i>>2;return a[r]*b[c*4]+a[r+4]*b[c*4+1]+a[r+8]*b[c*4+2]+a[r+12]*b[c*4+3]});
 function matrix(n){if(n.matrix)return n.matrix;const [x,y,z,w]=n.rotation||[0,0,0,1],s=n.scale||[1,1,1],t=n.translation||[0,0,0];return [(1-2*y*y-2*z*z)*s[0],(2*x*y+2*z*w)*s[0],(2*x*z-2*y*w)*s[0],0,(2*x*y-2*z*w)*s[1],(1-2*x*x-2*z*z)*s[1],(2*y*z+2*x*w)*s[1],0,(2*x*z+2*y*w)*s[2],(2*y*z-2*x*w)*s[2],(1-2*x*x-2*y*y)*s[2],0,...t,1]}
 const sizes={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};const types={5120:[1,'getInt8'],5121:[1,'getUint8'],5122:[2,'getInt16'],5123:[2,'getUint16'],5125:[4,'getUint32'],5126:[4,'getFloat32']};
 function accessor(g,bin,i){const a=g.accessors[i];if(a.sparse)throw Error('Sparse accessor unsupported');const v=g.bufferViews[a.bufferView],n=sizes[a.type],[bytes,read]=types[a.componentType],off=(v.byteOffset||0)+(a.byteOffset||0),stride=v.byteStride||bytes*n;return {count:a.count,get:(k,c=0)=>{let x=bin[read](off+k*stride+c*bytes,true);if(a.normalized){if(a.componentType===5120)x=Math.max(-1,x/127);if(a.componentType===5121)x/=255;if(a.componentType===5122)x=Math.max(-1,x/32767);if(a.componentType===5123)x/=65535;}return x}}}
 const clamp=x=>Math.max(0,Math.min(1,x));
 function color(v){return v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055}
 const pow2=(x,limit)=>Math.min(limit,2**Math.ceil(Math.log2(Math.max(1,x))));
 // One packed normal + material attribute per vertex, independent of the legacy stride.
 const surfaces=new WeakMap(),filtered=new Set();let filterBudget=2;
 const budgets=new WeakMap();
 function budget(gl){
   if(budgets.has(gl))return budgets.get(gl);
   const dbg=gl.getExtension('WEBGL_debug_renderer_info'),name=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'';
   const edge=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),...gl.getParameter(gl.MAX_VIEWPORT_DIMS));
   const high=edge>=8192&&navigator.deviceMemory>=8&&!/SwiftShader|llvmpipe|software|Adreno|Mali|PowerVR/i.test(name)&&name;
   const cap={edge,shadow:high?4096:2048,pixels:high?3686400:2073600};budgets.set(gl,cap);return cap;
 }
 function quality(gl){
   filterBudget=TAVExperience.quality==="hd"?budget(gl).shadow===4096?16:8:1;
   const prev=gl.getParameter(gl.TEXTURE_BINDING_2D);
   for(const t of filtered)if(gl.isTexture(t)){gl.bindTexture(gl.TEXTURE_2D,t);sharpen(gl)}else filtered.delete(t);
   gl.bindTexture(gl.TEXTURE_2D,prev);
 }
 function sharpen(gl){filtered.add(gl.getParameter(gl.TEXTURE_BINDING_2D));const ext=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(filterBudget,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||1));}
 function white(gl){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t;}
 async function load(gl,url,options={}){const ab=await TAVExperience.read(url),dv=new DataView(ab);if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2)throw Error('Invalid GLB '+url);let g,bin;for(let o=12;o+8<=ab.byteLength;){const l=dv.getUint32(o,true),t=dv.getUint32(o+4,true);if(t===0x4e4f534a)g=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,o+8,l)).replace(/\0+$/,''));if(t===0x004e4942)bin=new DataView(ab,o+8,l);o+=8+l;}if(!g||!bin)throw Error('Incomplete GLB '+url);
  let buckets=new Map();const indexed=!!gl.getExtension('OES_element_index_uint');
  function visit(id,parent,group="fixed"){const node=g.nodes[id],m=mul(parent,matrix(node));if(options.hinges&&["Door_Leaf_Left","Door_Leaf_Right"].includes(node.name))group=node.name;if(options.namedGroups?.includes(node.name)){
     group=node.name;
     if(options.pivots)options.pivots[group]=m.slice(12,15);
   }if(node.mesh!==undefined)for(const p of g.meshes[node.mesh].primitives){if(p.mode!==undefined&&p.mode!==4)continue;const a=accessor(g,bin,p.attributes.POSITION),normal=p.attributes.NORMAL===undefined?null:accessor(g,bin,p.attributes.NORMAL),uv=p.attributes.TEXCOORD_0===undefined?null:accessor(g,bin,p.attributes.TEXCOORD_0),indices=p.indices===undefined?null:accessor(g,bin,p.indices);const mat=(g.materials||[])[p.material]||{},pbr=mat.pbrMetallicRoughness||{},raw=pbr.baseColorFactor||[1,1,1,1],fac=options.byteWhite&&pbr.baseColorTexture&&raw.every(v=>Math.abs(v-1/255)<1e-7)?[1,1,1,1]:raw,tex=options.frosted&&mat.name==='glass'?-2:(pbr.baseColorTexture?.index??-1);const glass=!!options.glass&&mat.alphaMode==='BLEND';const glassAlpha=glass?fac[3]:1;const decal=!!options.doorDecals&&mat.name==='Door_Sign_Lab';const part=options.part?.(node.name,group,mat.name,mat)||group;const key=part+":"+tex+":"+(glass?glassAlpha:1)+":"+decal;let bucket=buckets.get(key);if(!bucket){bucket={tex,group:part,surfaces:[],decal,alpha:glass?glassAlpha:1,chunks:[],length:0,indices:[],indexCount:0};buckets.set(key,bucket)}
   // For small mobile GPUs, all translucent plastics are rendered as frosted opaque material.
   const dynamic=options.displays?.includes(group);const alpha=mat.alphaMode==='BLEND'&&!glass?fac[3]:1,paint=dynamic?[1,1,1]:fac.slice(0,3).map(v=>color(clamp(v))*alpha+(1-alpha)*.70);const count=indexed?a.count:(indices?indices.count:a.count),v=new Float32Array(count*8);
   const surface=new Int8Array(count*4);
   const material=Math.round(15*(pbr.roughnessFactor??.73))+16*Math.round(7*(pbr.metallicFactor??0));
   const cross=(i,j)=>[m[i+1]*m[j+2]-m[i+2]*m[j+1],m[i+2]*m[j]-m[i]*m[j+2],m[i]*m[j+1]-m[i+1]*m[j]];
   const X=cross(4,8),Y=cross(8,0),Z=cross(0,4);
   const sign=Math.sign(m[0]*X[0]+m[1]*X[1]+m[2]*X[2])||1;
   if(indexed){const n=indices?indices.count:a.count,ii=new Uint32Array(n),base=bucket.length/8;for(let i=0;i<n;i++)ii[i]=base+(indices?indices.get(i):i);bucket.indices.push(ii);bucket.indexCount+=n;}
   for(let k=0;k<count;k++){const j=indexed?k:(indices?indices.get(k):k),x=a.get(j,0),y=a.get(j,1),z=a.get(j,2),o=k*8;v[o]=m[0]*x+m[4]*y+m[8]*z+m[12];v[o+1]=m[1]*x+m[5]*y+m[9]*z+m[13];v[o+2]=m[2]*x+m[6]*y+m[10]*z+m[14]+(decal?.004:0);v[o+3]=tex===-2?(v[o]+1.02)/.67:uv?uv.get(j,0):0;v[o+4]=tex===-2?1-v[o+1]/.40:uv?uv.get(j,1):0;let nx=0,ny=1,nz=0;if(normal){const a=normal.get(j,0),b=normal.get(j,1),c=normal.get(j,2);nx=sign*(X[0]*a+Y[0]*b+Z[0]*c);ny=sign*(X[1]*a+Y[1]*b+Z[1]*c);nz=sign*(X[2]*a+Y[2]*b+Z[2]*c);const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;}const h=k*4;if(normal){surface[h]=Math.round(nx*127);surface[h+1]=Math.round(ny*127);surface[h+2]=Math.round(nz*127);}surface[h+3]=material;
   const light=dynamic||options.unlit?1:.62+.38*Math.max(0,ny*.81+nx*.34+nz*.47);v[o+5]=paint[0]*light;v[o+6]=paint[1]*light;v[o+7]=paint[2]*light;}
   bucket.surfaces.push(surface);bucket.chunks.push(v);bucket.length+=v.length;
  }for(const c of node.children||[])visit(c,m,group)}
  for(const id of (g.scenes[g.scene??0].nodes||[]))visit(id,I);
  // Keep opaque organizer parts with matching texture next to one another in
  // the original vertex/index streams. No duplicate buffers or lower-detail meshes.
  if(options.batchClosed)buckets=new Map([...buckets].sort((a,b)=>a[1].tex-b[1].tex));
  const total=Array.from(buckets.values()).reduce((s,b)=>s+b.length,0),data=new Float32Array(total),ranges=[],textures=new Map(),indexData=indexed?new Uint32Array(Array.from(buckets.values()).reduce((n,b)=>n+b.indexCount,0)):null;let offset=0,indexOffset=0;
  // Decode textures first; GL state changes only in synchronous sections to avoid conflicting with live animation.
  for(const b of buckets.values()){let texture=textures.get(b.tex);if(!texture){let image=null,sampler={};if(b.tex===-2){image=await createImageBitmap(await TAVExperience.read('./assets/textures/frost.png','blob'));}else if(b.tex>=0){const t=g.textures[b.tex],im=g.images[t.source],v=g.bufferViews[im.bufferView];sampler=(g.samplers||[])[t.sampler]||{};const blob=new Blob([new Uint8Array(bin.buffer,bin.byteOffset+(v.byteOffset||0),v.byteLength)],{type:im.mimeType||'image/png'});image=await createImageBitmap(blob);}
   const prev=gl.getParameter(gl.TEXTURE_BINDING_2D);if(!image)texture=white(gl);else{texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);const canvas=document.createElement('canvas');const limit=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE)||2048);canvas.width=pow2(image.width,limit);canvas.height=pow2(image.height,limit);canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);image.close();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,sampler.wrapS||gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,sampler.wrapT||gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);sharpen(gl);}gl.bindTexture(gl.TEXTURE_2D,prev);textures.set(b.tex,texture);}
   const first=offset/8;for(const chunk of b.chunks){data.set(chunk,offset);offset+=chunk.length;}if(indexed){const firstIndex=indexOffset;for(const chunk of b.indices){for(let j=0;j<chunk.length;j++)indexData[indexOffset+j]=chunk[j]+first;indexOffset+=chunk.length;}ranges.push({first:firstIndex,count:b.indexCount,texture,group:b.group,alpha:b.alpha,decal:b.decal});b.indices.length=0;}else ranges.push({first,count:b.length/8,texture,group:b.group,alpha:b.alpha,decal:b.decal});b.chunks.length=0;
  }
  const old=gl.getParameter(gl.ARRAY_BUFFER_BINDING),buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const meta=gl.createBuffer(),packed=new Int8Array(total/2);let at=0;
  for(const b of buckets.values())for(const block of b.surfaces){packed.set(block,at);at+=block.length}
  gl.bindBuffer(gl.ARRAY_BUFFER,meta);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);surfaces.set(buffer,meta);
  gl.bindBuffer(gl.ARRAY_BUFFER,old);let ib=null;if(indexed){const prev=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indexData,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,prev);}const triangles=indexed?indexData.length/3:total/24;console.info('GLB ready',url,triangles,'triangles',ranges.length,'batches');return {buffer,ib,ranges,triangles};
 }
 function draw(gl,model,setAttrib,opacity,group=null,transparent=false,pose=null,ranges=model.ranges){const wasCull=transparent&&gl.isEnabled(gl.CULL_FACE);if(transparent){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);}setAttrib(model.buffer);if(model.ib)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model.ib);for(const r of ranges){if(group!==null&&r.group!==group)continue;if((r.alpha<1)!==transparent)continue;const override=pose?.(r);gl.uniform1f(opacity,r.alpha);gl.bindTexture(gl.TEXTURE_2D,override||r.texture);if(r.decal){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);}if(model.ib)gl.drawElements(gl.TRIANGLES,r.count,gl.UNSIGNED_INT,r.first*4);else gl.drawArrays(gl.TRIANGLES,r.first,r.count);if(r.decal)gl.disable(gl.POLYGON_OFFSET_FILL);}if(transparent&&!wasCull)gl.disable(gl.CULL_FACE); }
 function dispose(gl,m){
   if(!m)return;
   gl.deleteBuffer(surfaces.get(m.buffer));gl.deleteBuffer(m.buffer);if(m.ib)gl.deleteBuffer(m.ib);
   for(const t of new Set(m.ranges.map(r=>r.texture))){filtered.delete(t);gl.deleteTexture(t)}
 }
 return {load,draw,budget,sharpen,quality,surfaces,dispose};
})();
