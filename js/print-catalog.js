// V22 • GLB resources are shared. Colors, letters and job progress belong to one print.
window.TAVCatalog=(()=>{
 const specs=[
  {id:'tav',title:'Logo TAV',file:'Logo_TAV_Print_V1',about:'Relief Teknik Audio Video',seconds:18},
  {id:'karnas',title:'Logo KARNAS',file:'Logo_KARNAS_Print_V1',about:'Perisai SMK Karya Nasional',seconds:22},
  {id:'name',title:'Ganci Nama',file:'Ganci_Nama_Custom_V1',about:'Huruf timbul 1,5 mm',seconds:14}
 ];
 const faces=['Bold','Rounded','Gaming','Pixel'],sizes=[.8,1,1.12];
 const resources=new Map(),glyphs=new Map();
 const load=(id,fn)=>{
   if(!resources.has(id))resources.set(id,fn().catch(err=>{resources.delete(id);throw err;}));
   return resources.get(id);
 };
 const newConfig=i=>({model:specs[i].id,size:1,custom:false,base:i===2?'#1963ce':'#049e98',ink:'#fff3cb',name:'BRAMA',font:'Bold'});
 const validName=s=>typeof s==='string'&&/^[A-Z0-9][A-Z0-9 -]{0,11}$/.test(s)&&s.trim()===s;
 const valid=c=>c&&specs.some(v=>v.id===c.model)&&Number.isInteger(c.size)&&sizes[c.size]&&typeof c.custom==='boolean'
   &&[c.base,c.ink].every(s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s))&&faces.includes(c.font)&&validName(c.name);
 const linear=s=>[1,3,5].map(i=>Math.pow(parseInt(s.slice(i,i+2),16)/255,2.2));
 function loadAsset(gl,spec){
   return load(spec.file,async()=>{
     const asset=await TAVService.loadPrint(gl,spec.file);
     if(!asset.draws.length||asset.low.some(v=>!Number.isFinite(v)))throw Error(spec.file);
     asset.dim=asset.high.map((v,i)=>v-asset.low[i]);
     for(const n of asset.draws)for(const range of n.ranges){
       let lo=Infinity,hi=-Infinity;
       for(let i=range.base;i<range.base+range.vertices;i++){
         const y=asset.vertices[i*8+1];lo=Math.min(lo,y);hi=Math.max(hi,y);
       }
       range.lo=lo;range.hi=hi;
     }
     return asset;
   });
 }
 const fontData=()=>load('fonts',async()=>{
   const response=await fetch('./assets/models/printing/relief.json');
   if(!response.ok)throw Error('Font relief');
   const f=await response.json();
   if(!faces.every(key=>f[key]?.A))throw Error('Font relief');
   return f;
 });
 // Each local glyph contains ordered contour points, ring lengths and triangulated caps.
 function extrude(gl,asset,name,style){
   const key=style+'|'+name;
   if(glyphs.has(key))return glyphs.get(key);
   const anchor=asset.nodes.find(n=>n.name==='Text_Anchor'),a=anchor.world;
   const {textAreaWidthM:w,textAreaDepthM:d,reliefHeightM:h}=anchor.extras;
   const outlines=[];let x=0,minY=Infinity,maxY=-Infinity;
   for(const ch of name){
     if(ch===' '){x+=360;continue;}
     const [points,rings,indices]=asset.fonts[style][ch];
     let advance=0;
     for(let i=0;i<points.length;i+=2){
       minY=Math.min(minY,points[i+1]);maxY=Math.max(maxY,points[i+1]);advance=Math.max(advance,points[i]);
     }
     outlines.push({points,rings,indices,x});x+=advance+74;
   }
   const width=x-74,unit=.975*Math.min(w/width,d/(maxY-minY));
   const top=a[13]+h,bottom=a[13],v=[],idx=[];
   for(const outline of outlines){
     const {points,rings,indices}=outline;
     const base=v.length/8,at=i=>[a[12]+(outline.x+points[2*i]-width/2)*unit,a[14]+((minY+maxY)/2-points[2*i+1])*unit];
     for(let i=0;i<points.length/2;i++){const [x,z]=at(i);v.push(x,top,z,0,0,0,1,0);}
     for(const i of indices)idx.push(base+i);
     let offset=0;
     for(const length of rings){
       for(let i=0;i<length;i++){
         const [x,z]=at(offset+i),[X,Z]=at(offset+(i+1)%length),l=Math.hypot(X-x,Z-z)||1;
         const N=[(Z-z)/l,0,(x-X)/l],k=v.length/8;
         for(const [u,y,t] of [[x,top,z],[X,top,Z],[X,bottom,Z],[x,bottom,z]])v.push(u,y,t,0,0,...N);
         idx.push(k,k+1,k+2,k,k+2,k+3);
       }
       offset+=length;
     }
   }
   if(v.length/8>=65536)throw Error('Teks terlalu rumit');
   const buffer=gl.createBuffer(),ib=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
   const text={key,refs:0,buffer,ib,count:idx.length,lo:bottom,hi:top,width:width*unit,depth:(maxY-minY)*unit};
   glyphs.set(key,text);return text;
 }
 async function prepare(gl,i){
   const spec=specs[i];
   const [asset,font]=await Promise.all([loadAsset(gl,spec),i===2?fontData():null]);
   if(font)asset.fonts=font;
   return asset;
 }
 function make(gl,asset,c){
   if(!valid(c))throw Error('Pilihan tidak valid');
   const scale=sizes[c.size],dims=asset.dim.map(v=>v*scale);
   if(dims[0]>.16||dims[2]>.146)throw Error('Ukuran tidak muat');
   const text=c.model==='name'?extrude(gl,asset,c.name,c.font):null;
   if(text){text.refs++;dims[1]=text.hi*scale;}
   const item={asset,c:{...c},scale,dims,text,ink:linear(c.ink),paint:new Map()};
   const tint=linear(c.base);
   for(const n of asset.draws)for(const r of n.ranges){
     const m=r.material;
     let color=m.tint;
     if(text)color=tint;
     else if(c.custom&&m.name===(c.model==='tav'?'PLA_Red':'PLA_Blue'))color=tint;
     item.paint.set(m,color);
   }
   return item;
 }
 function dispose(gl,item){
   const t=item?.text;
   if(t&&--t.refs===0){glyphs.delete(t.key);gl.deleteBuffer(t.buffer);gl.deleteBuffer(t.ib);}
 }
 function label(item){const c=item.c;return c.model==='name'?'Ganci · '+c.name:specs.find(s=>s.id===c.model).title;}
 return {specs,sizes,faces,validName,valid,newConfig,prepare,make,dispose,loadAsset,label};
})();
