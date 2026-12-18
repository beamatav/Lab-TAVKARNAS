async function tavJSON(url){
 const bin=url.replace('.json','.bin');
 TAVExperience.progress('Animasi '+url.split('/').pop(),url.includes('kingroon')?.04:.02);
 const [meta,buffer]=await Promise.all([TAVExperience.read(url,'json'),TAVExperience.read(bin)]);
 function unpack(x){if(x&&typeof x==='object'){if(x.float32)return new Float32Array(buffer,x.float32[0],x.float32[1]);if(Array.isArray(x))return x.map(unpack);for(const k of Object.keys(x))x[k]=unpack(x[k]);}return x;}return unpack(meta);}
(async()=>{
if(window.TAVBoot.error)return;
if(!window.TAVExperience?.read)throw Error('Periksa versi js/experience.js');
if(!window.TAVComputers?.v24)throw Error('Periksa versi js/tav-pc.js');

const regions={"white": [0.002, 0.002, 0.007, 0.007], "door": [0.25048828125, 0.00048828125, 0.49951171875, 0.24951171875], "screen": [0.00048828125, 0.25048828125, 0.24951171875, 0.49951171875], "keys": [0.25048828125, 0.25048828125, 0.49951171875, 0.49951171875], "wood": [0.50048828125, 0.25048828125, 0.74951171875, 0.49951171875], "ac": [0.00048828125, 0.50048828125, 0.24951171875, 0.74951171875], "clock": [0.25048828125, 0.50048828125, 0.49951171875, 0.74951171875], "board": [0.50048828125, 0.50048828125, 0.74951171875, 0.74951171875], "window": [0.75048828125, 0.50048828125, 0.99951171875, 0.74951171875], "track": [0.00048828125, 0.75048828125, 0.24951171875, 0.99951171875], "tile": [0.25048828125, 0.75048828125, 0.49951171875, 0.99951171875], "awardBoard": [0.50048828125, 0.00048828125, 0.74951171875, 0.24951171875], "redMedal": [0.75048828125, 0.25048828125, 0.99951171875, 0.49951171875], "certificate": [0.75048828125, 0.00048828125, 0.99951171875, 0.24951171875], "safetyGate": [0.50048828125, 0.75048828125, 0.74951171875, 0.99951171875], "robotOled": [0.75048828125, 0.75048828125, 0.99951171875, 0.99951171875], "kpTouch": [0.00830078125, 0.14208984375, 0.04833984375, 0.19677734375], "kpPanel": [0.01611328125, 0.00830078125, 0.24169921875, 0.06103515625], "kpBed": [0.10205078125, 0.07861328125, 0.24072265625, 0.21728515625], "enderBrand": [0.01513671875, 0.06787109375, 0.09716796875, 0.08984375], "enderTouch": [0.0546875, 0.14599609375, 0.09033203125, 0.19873046875], "enderBed": [0.017578125, 0.09326171875, 0.095703125, 0.13720703125], "keShroud": [0.00439453125, 0.20556640625, 0.04345703125, 0.24658203125], "keSide": [0.05615234375, 0.205078125, 0.09423828125, 0.24609375]}, atlas=new Image(), canvas=document.querySelector('canvas'),info=document.querySelector('#info'), gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true});
if(!gl){TAVExperience.fail('WebGL tidak tersedia. Aktifkan akselerasi grafis atau buka di Chrome.')}else{
if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)throw Error('WebGL memerlukan dukungan tekstur 4096 piksel untuk lab HD');
Object.assign(regions,{"greeLabel": [0.004150390625, 0.504150390625, 0.245849609375, 0.558349609375], "boardTitle": [0.004150390625, 0.578369140625, 0.245849609375, 0.603271484375], "karnasLogo": [0.254150390625, 0.504150390625, 0.495849609375, 0.745849609375], "blindPoster": [0.533447265625, 0.502685546875, 0.716552734375, 0.747314453125]});
 for(const r of Object.values(regions)){r[0]/=2;r[2]/=2;}
 regions.clockDial=[9/4096,1271/2048,263/4096,1525/2048];
 regions.frostGlass0=[0.7817382812,0.7578125000,0.8432617188,0.9667968750];
 regions.frostGlass1=[0.8442382812,0.7578125000,0.9057617188,0.9667968750];
 regions.frostGlass2=[0.9067382812,0.7578125000,0.9682617188,0.9667968750];


 regions.plaster=[0.1251220703125,0.000244140625,0.1873779296875,0.124755859375];
 regions.outerPlaster=[0.1876220703125,0.000244140625,0.2498779296875,0.124755859375];
 regions.ceiling=[0.1251220703125,0.125244140625,0.1873779296875,0.249755859375];
 regions.partition=[0.3751220703125,0.500244140625,0.4373779296875,0.624755859375];
 const data=[],obstacles=[];
regions.redPlaster=regions.outerPlaster;
const repeatingSurfaces=new Set(['plaster','outerPlaster','ceiling','partition','redPlaster']);
function face(points,tex,color,light){
 if(!repeatingSurfaces.has(tex)){rawFace(points,tex,color,light);return;}
 const [a,b,c,d]=points,dist=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));
 const repeatScale=tex==='partition'?1.25:.65; const nx=Math.max(1,Math.ceil(dist(a,b)/repeatScale)),ny=Math.max(1,Math.ceil(dist(a,d)/repeatScale));
 const at=(u,v)=>a.map((x,i)=>(1-v)*(x+(b[i]-x)*u)+v*(d[i]+(c[i]-d[i])*u));
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)rawFace([at(i/nx,j/ny),at((i+1)/nx,j/ny),at((i+1)/nx,(j+1)/ny),at(i/nx,(j+1)/ny)],tex,color,light);
}
function rawFace(points,tex,color,light){
 const [u,v,U,V]=regions[tex],uv=[[u,v],[U,v],[U,V],[u,V]],rgb=[0,2,4].map(i=>parseInt(color.slice(i,i+2),16)/255*light);
 for(const i of [0,1,2,0,2,3])data.push(...points[i],...uv[i],...rgb)
}
function box(x,y,z,w,h,d,c='ffffff',faces={},solid=false){
 const l=x-w/2,r=x+w/2,b=y,t=y+h,f=z+d/2,k=z-d/2;
 if(solid)obstacles.push([l,r,k,f]);
 const sides=[[[l,t,f],[r,t,f],[r,b,f],[l,b,f]],[[r,t,k],[l,t,k],[l,b,k],[r,b,k]],[[r,t,f],[r,t,k],[r,b,k],[r,b,f]],[[l,t,k],[l,t,f],[l,b,f],[l,b,k]],[[l,t,k],[r,t,k],[r,t,f],[l,t,f]],[[l,b,f],[r,b,f],[r,b,k],[l,b,k]]];
 sides.forEach((p,i)=>face(p,faces[i]||'white',faces[i]&&faces[i]!=='redPlaster'?'ffffff':c,[.94,.91,.84,.89,1,.79][i]))
}
for(let z=-5;z<7;z+=.5)for(let x=-4;x<4;x+=.5)face([[x,0,z],[x+.5,0,z],[x+.5,0,z+.5],[x,0,z+.5]],'tile',z<5?'ffffff':'d8dde1',1);
const floorVertexCount=data.length/8;
const insideFloor=floorVertexCount-16*4*6;
box(0,3.42,6,8,.12,2,'e4e2da',{5:'ceiling',4:'ceiling'});
const insideStart=data.length/8;
box(0,3.42,0,8,.12,10,'e4e2da',{5:'ceiling',4:'ceiling'});

box(-4,0,0,.09,3.45,10,'e9e6d8',{2:'plaster',3:'outerPlaster'});box(0,0,-5,8,3.45,.1,'eeeade',{0:'plaster',1:'outerPlaster'});
box(4,0,0,.08,1.52,10,'bcc8c1',{2:'partition',3:'partition'});box(6,0,0,.08,3.45,10,'e6e4d9',{2:'outerPlaster',3:'plaster'});box(5,3.42,0,2,.12,10,'e4e2da',{5:'ceiling',4:'ceiling'});box(5,0,0,2,.01,10,'dbd9d0',{4:'ceiling'});box(5,0,-4.98,2,3.43,.09,'e3e1d6',{0:'plaster',1:'outerPlaster'});box(5,0,4.98,2,3.43,.09,'e3e1d6',{0:'plaster',1:'outerPlaster'});for(let z=-5;z<=5;z+=1.25)box(3.92,0,z,.06,3.43,.045,'878e8b');
box(3.92,2.32,0,.06,.045,10,'838b87');
for(let z of [-3.4,.1,3.7])box(0,3.19,z,8,.24,.24,'e2e1d8');
const legacyLights=data.length/8;
for(let z of [-3.4,.1,3.7])for(let x of [-1.9,1.9])box(x,3.17,z,.26,.025,.26,'ffffff');
const facadeStart=data.length/8;
// V13 entrance: true openings, not wall-mounted photographs. World +Z is outside.
const entranceZ=5,windowX=-2.2,windowY=1.26;
// Split the left wall around the real window; collision still treats it as a wall.
const windowLeft=windowX-.65,windowRight=windowX+.65,doorHalf=.84;
box((-4+windowLeft)/2,0,5,windowLeft+4,3.45,.12,'e6dfd1',{0:'outerPlaster',1:'plaster'});
box((windowRight-doorHalf)/2,0,5,-doorHalf-windowRight,3.45,.12,'e6dfd1',{0:'outerPlaster',1:'plaster'});
box(windowX,0,5,1.30,windowY+.025,.12,'e6dfd1',{0:'outerPlaster',1:'plaster'});
box(windowX,windowY+1.59,5,1.30,3.45-windowY-1.59,.12,'e6dfd1',{0:'outerPlaster',1:'plaster'});
obstacles.push([-4,-doorHalf,4.94,5.06]);
box((4+doorHalf)/2,0,5,4-doorHalf,3.45,.12,'e6dfd1',{0:'outerPlaster',1:'plaster'},true);
box(0,2.64,5,2*doorHalf,.81,.12,'eeeade',{0:'outerPlaster',1:'plaster'});
for(let x of [-3.8,3.8])box(x,0,5.13,.26,3.45,.2,'b62b3c',{0:'redPlaster',1:'redPlaster',2:'redPlaster',3:'redPlaster'});
// Utility colliders are created from the V23 model bounds.
let utilities=null,utilityTime=0;
// Organizer beside each monitor. The bins project into the aisle.
function drawerCabinet(x,z,front){
 const bottom=.83, width=.375,depth=.265,height=.505;
 box(x,bottom,z,depth,height,width,'24282b');
 for(let row=0;row<7;row++){
  for(let col=0;col<4;col++){
   const y=bottom+.018+row*.068, cz=z+(col-1.5)*.088;
   const extension=row===4&&col===1?.069:0;
   const nose=x+front*(depth/2+.011+extension);
   box(nose-front*.05,y,cz,.10,.009,.080,'858d8c');
   for(const edge of [-1,1])box(nose-front*.05,y+.009,cz+edge*.037,.10,.043,.006,'717c7c');
   box(nose,y,cz,.012,.056,.080,'889092');
   box(nose+front*.009,y+.030,cz,.007,.017,.039,'e3e2d5');
   box(nose+front*.015,y+.013,cz,.016,.007,.050,'42494b');
  }
 }
}
function table(x,z,w,d){box(x,.74,z,w,.09,d,'a76a36',{4:'wood',0:'wood'},true);for(let a of [-1,1])for(let b of [-1,1])box(x+a*(w/2-.06),0,z+b*(d/2-.06),.07,.74,.07,'9f663c')}
function threeDrawerOrganizer(x,z,front){
 const base=.83, depth=.224, width=.175, height=.265;
 box(x-front*.103,base,z,.018,height,width,'deded9');
 for(const edge of [-1,1])box(x,base,z+edge*.083,depth,height,.009,'eeeeea');
 for(let level=0;level<=3;level++)box(x,base+level*.085,z,depth,.009,width,'f5f5ef');
 for(let row=0;row<3;row++){
  const bottom=base+.011+row*.085,slide=row===1?.016:0;
  const fx=x+front*(depth/2+slide);
  box(fx-front*.093,bottom,z,.186,.009,.153,'a4a8a3');
  for(const edge of [-1,1])box(fx-front*.093,bottom,z+edge*.073,.186,.061,.007,'929c97');
  box(fx,bottom,z,.008,.067,.150,'aeb3ab');
  for(const edge of [-1,1])box(fx+front*.008,bottom+.014,z+edge*.021,.012,.021,.005,'dcdfd4');
  box(fx+front*.012,bottom+.031,z,.014,.006,.046,'e4e7da');
 }
}
function keyboard(x,z,s){
 box(x,.831,z,.16,.016,.478,'25292b');
 // Rows and key groups are oriented to the seated user on either side of the room.
 for(let row=0;row<6;row++){
  const xx=x+s*(.061-row*.024);
  for(let col=0;col<21;col++){
   if(row===5&&col>2&&col<9)continue;
   const space=row===5&&col===2;
   const zz=z+s*(-.221+col*.021+(space?.063:0)+(col>13?.005:0));
   box(xx,.847,zz,.018,.005,space?.143:.016,'474c4e');
  }
 }
}
function wiredMouse(x,z,s){
 const shell=(angle,theta)=>[x+Math.cos(angle)*.056*Math.cos(theta),.836+.037*Math.sin(theta),z+Math.sin(angle)*.035*Math.cos(theta)];
 for(let ring=0;ring<4;ring++)for(let i=0;i<16;i++){
  const a=i*Math.PI/8,b=(i+1)*Math.PI/8,lo=ring*Math.PI/8,hi=(ring+1)*Math.PI/8;
  face([shell(a,hi),shell(b,hi),shell(b,lo),shell(a,lo)],'white','414749',.74+.24*Math.sin(hi));
 }
 box(x+s*.012,.869,z,.021,.006,.009,'1d2324');
 const path=[[0,0],[.062,0],[.095,.016],[.12,.054],[.16,.074],[.205,.066],[.245,.047],[.29,.04]];
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[c,d]=path[i],w=.0018,length=Math.hypot(c-a,d-b);
  const dx=-(d-b)/length*w,dz=(c-a)/length*w;
  const point=(u,v)=>[x+s*u,.835,z+s*v];
  face([point(a+dx,b+dz),point(c+dx,d+dz),point(c-dx,d-dz),point(a-dx,b-dz)],'white','272c2e',1);
 }
}
// V12: all workstations use the original GLBs, never the old baked geometry.
const desks=[],bench={id:4};
let stationId=0; // Leave the two entrance-end bays vacant.
for(const side of [-1,1])for(const z of [-2.95,-1.1,.75]){
 const x=side*3.52,monitorZ=z-side*.34;
 if(++stationId===bench.id){
   Object.assign(bench,{x,z,s:side,monitorZ,bounds:[x-.415,x+.415,z-.92,z+.92]});
   obstacles.push(bench.bounds);
   continue;
 }
 obstacles.push([x-.415,x+.415,z-.92,z+.92]);
 desks.push({id:stationId,s:side,x,z,monitorZ,first:data.length/8,count:0});
}
box(-.45,.012,.45,3.85,.012,5.7,'b23c3b',{4:'track'});
// Local dimensions in millimetres. Positive Z points toward the sensor bow.
function ultimate5Max(cx,cz,heading,size=1,tire='ed454a',wheels=[]){
 const start=data.length, dark='242629', rim='52565a', silver='b9bec2';
 const quad=(p,c,light=1)=>face(p,'white',c,light);
 function flatStrip(stations,low,high,color){
  for(let i=1;i<stations.length;i++){
   const [x0,z0,z1]=stations[i-1],[x1,z2,z3]=stations[i];
   const v=[[x0,high,z0],[x1,high,z2],[x1,high,z3],[x0,high,z1]];
   quad(v,color);
   for(const j of [0,1,2,3]){
    if(j===1&&i<stations.length-1||j===3&&i>1)continue;
    const a=v[j],b=v[(j+1)%4];quad([a,b,[b[0],low,b[2]],[a[0],low,a[2]]],color,.62);
   }
   quad(v.map(([x,y,z])=>[x,low,z]),color,.6);
  }
 }
 // Surface of revolution about the wheel axle, including recessed end caps.
 function wheel(side,profile,color){
  const n=28;
  for(let k=1;k<profile.length;k++)for(let i=0;i<n;i++){
   const p=(j,a)=>[side*profile[j][0],20+profile[j][1]*Math.sin(a),-58+profile[j][1]*Math.cos(a)];
   const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
   quad([p(k-1,a),p(k,a),p(k,b),p(k-1,b)],color,.73+.24*Math.sin(a+.32));
  }
 }
 // Contact shadows under each tire and the sensor skid.
 function contactShadow(x,z,rx,rz){
  for(let i=0;i<24;i++){
   const edge=a=>[x+rx*Math.cos(a),.05,z+rz*Math.sin(a)];
   quad([[x,.05,z],edge(i*Math.PI/12),edge((i+1)*Math.PI/12),[x,.05,z]],'aaa6a8');
  }
 }
 for(const side of [-1,1])contactShadow(side*78,-58,13,15);
 contactShadow(0,88,14,5);
 flatStrip([[-45,-70,-46],[-35,-82,-26],[-12,-81,5],[0,-78,12],[12,-81,5],[35,-82,-26],[45,-70,-46]],12,15,'303236');
 flatStrip([[-43,-39,-33],[-36,-46,-15],[-12,-41,13],[0,-40,15],[12,-41,13],[36,-46,-15],[43,-39,-33]],23,26,'373b3f');
 box(0,8,44,19,4,87,'32363a');
 box(0,12,46,5.4,1,66,'c9d4db');
 const bow=[[-57,28,30],[-53,54,61],[-40,68,84],[-22,72,93],[0,70,101],[22,72,93],[40,68,84],[53,54,61],[57,28,30]];
 flatStrip(bow,5,9,'44474b');
 box(0,9.1,94,5.4,1.1,5.4,'d9dde0');
 for(let i=0;i<14;i++){
  const x=(i-6.5)*7.2,z=81-.010*x*x;
  box(x,3,z,4,2.2,4.2,'181c22');box(x,9.05,z,1.4,.38,2.1,'a6acad');
 }
 for(let i=0;i<7;i++)for(const s of [-1,1])box(s*7,12.1,20+i*6,2.4,.4,2.9,'181a1c');
 for(const s of [-1,1]){
  const from=data.length-start;
  wheel(s,[[24,0],[24,11],[46,11],[49,12]],'393c40');
  wheel(s,[[48,12],[51,13],[65,13],[68,12]],silver);
  wheel(s,[[66,13],[67,18],[69,19.6],[77.5,20],[78,19],[78.7,20],[86,20],[88,18.4],[88,14]],tire);
  wheel(s,[[88,14],[89,13],[89,7],[90,6],[90,0]],'686c70');
  wheel(s,[[90,4],[90.4,3.8],[90.4,0]],'414345');
  for(let i=0;i<5;i++){
   const a=i*2*Math.PI/5;box(s*89.1,19+9*Math.sin(a),-58+9*Math.cos(a),.42,2,2,'373a3c');
  }
  wheels.push({side:s,from,to:data.length-start});
  for(const z of [-42,1]){box(s*(z<0?38:9),16,z,3.5,7,3.5,silver);box(s*(z<0?38:9),26,z,3.3,1.3,3.3,'c8cdd0')}
  for(let j=0;j<3;j++)box(s*(22+j*3),26,-16-j*6,5,3.1,5,'232426');
  box(s*17,26,-39,6,4,10,'f1eee4');
  for(let k=0;k<4;k++){
   const path=[[19,29,-35-k*1.6],[29,30,-35-k*2],[39+k,29-k*.5,-39-k],[41+k,26,-47-k],[36+k,23,-54-k],[26,25,-60-k*.9]];
   for(let i=1;i<path.length;i++){const pt=([x,y,z])=>[s*x,y,z];standTube(pt(path[i-1]),pt(path[i]),.56,['eec437','4d71d8','78a95b','e4b65a'][k]);}
  }
 }
 box(0,26,-18,35,4,30,'191d20');
 face([[-15,30.15,-4],[15,30.15,-4],[15,30.15,-29],[-15,30.15,-29]],'robotOled','ffffff',1);
 box(0,30,-3,11,1.8,2.7,'e2934e');box(0,26,-38,20,2.8,7,'44494a');
 for(let i=0;i<8;i++)box(-7+i*2,28.8,-38,1,1,4,'aab0b3');
 // Rear wing rises on two brackets and has upturned end plates.
 for(const s of [-1,1]){
  box(s*19,15,-76,3.4,23,5,'212327');
  quad([[0,42,-68],[s*21,40,-72],[s*21,41,-89],[0,46,-84]],dark);
  quad([[s*21,40,-72],[s*44,43,-74],[s*44,47,-91],[s*21,41,-89]],'343638');
  quad([[s*44,43,-74],[s*44,52,-77],[s*44,57,-91],[s*44,47,-91]],'222426');
 }
 const co=Math.cos(heading),si=Math.sin(heading);
 for(let j=start;j<data.length;j+=8){
  const x=data[j]*.001*size,z=data[j+2]*.001*size;
  data[j]=cx+co*x+si*z;data[j+1]=.0242+data[j+1]*.001*size;data[j+2]=cz-si*x+co*z;
 }
}
// Two marked start positions, mapped from the actual 512px track atlas.
// The top face maps texture +u to world +X and +v to world +Z.
function trackPoint(px,pz){return {x:-.45-3.85/2+3.85*(px-1)/510,z:.45-5.7/2+5.7*(pz-1)/510};}
const mainRobot={...trackPoint(65,455),heading:Math.PI,size:2};
const secondRobot={...trackPoint(285,455),heading:Math.PI,size:2};
const robotPaths=[[[65,455],[65,384],[131,384],[131,343],[85,343],[85,259],[160,259],[160,205],[80,205],[80,94],[250,94]],[[285,455],[285,372],[335,372],[335,294],[405,294],[405,220],[260,220],[260,104],[338,104],[338,166],[400,166],[400,68]]];
const robots=[mainRobot,secondRobot];
for(let i=0;i<2;i++){const r=robots[i];r.path=robotPaths[i].map(p=>trackPoint(...p));r.start=data.length;r.original={x:r.x,z:r.z,heading:r.heading};r.wheels=[];ultimate5Max(r.x,r.z,r.heading,r.size,i?'286ce0':'ed454a',r.wheels);r.base=new Float32Array(data.slice(r.start));r.v=new Float32Array(r.base.length);r.seg=0;r.running=false;}


// Same footprint, new GLB printer bench; preserve collisions.
obstacles.push([-2.625,-.175,-4.855,-4.065]);
// Teacher desk: solid reddish-brown front, sides and inset panel as in reference.
const tdX=.88,tdZ=-3.46;
// Use the existing wood region only for the teacher's joinery. Orient the
// grain along the longer edge and crop the UVs of the thin edge bands.
function teacherWood(x,y,z,w,h,d,c,faces,solid){
 const start=data.length;box(x,y,z,w,h,d,c,faces,solid);
 const [u,v,U,V]=regions.wood;
 for(let i=start;i<data.length;i+=8){
   const face=Math.floor((i-start)/48),wide=face<2?w:face<4?d:w,tall=face<4?h:d;
   const a=face<2?(data[i]-x)/w:face<4?(data[i+2]-z)/d:(data[i]-x)/w;
   const b=face<4?(y+.5*h-data[i+1])/h:(data[i+2]-z)/d;
   const run=wide>=tall?a:b,across=wide>=tall?b:a;
   data[i+3]=u+(U-u)*(.5+run*.992);
   data[i+4]=v+(V-v)*(.5+across*Math.min(.98,Math.min(wide,tall)*1.2));
   const shade=[.94,.91,.84,.89,1,.79][face]*(c==='714531'||c==='70452f'?.8:1);
   data[i+5]=shade*.88;data[i+6]=shade*.80;data[i+7]=shade*.84;
 }
}
teacherWood(tdX,.75,tdZ,1.40,.078,.82,'815039',{},true);
for(const side of [-1,1])teacherWood(tdX+side*.64,.045,tdZ,.065,.705,.73,'80503b');
teacherWood(tdX,.055,tdZ+.355,1.30,.695,.052,'80513c');
teacherWood(tdX,.085,tdZ+.385,1.18,.57,.015,'895941');
teacherWood(tdX,.055,tdZ+.39,1.29,.043,.035,'714531');
for(const side of [-1,1])teacherWood(tdX+side*.60,.07,tdZ+.39,.037,.65,.019,'70452f');
teacherWood(tdX,.72,tdZ-.30,1.25,.035,.10,'77503b');
// V14 teacher objects use original GLB assets; tabletop y=.828.
const remotePos=[.78,.829,-3.35];
box(.30,.83,-3.29,.33,.016,.24,'d6d8d4');for(const a of [-1,1]){box(.30+a*.158,.846,-3.29,.015,.10,.24,'d8d9d5');box(.30,.846,-3.29+a*.112,.33,.10,.015,'d8d9d5');}
// Simple teacher chair tucked behind desk.
const teacherStart=data.length/8;
box(.88,.43,-4.00,.43,.065,.40,'2d2f30');box(.88,.48,-4.18,.43,.46,.055,'333638');for(const a of [-1,1])for(const b of [-1,1])box(.88+a*.17,0,-4.00+b*.15,.035,.43,.035,'414445');
const teacherEnd=data.length/8;
// Local printer coordinates in metres, measured visually from the supplied photographs.
function kingroonKP3S(cx,cz,scale){
 const meshStart=data.length;
 const graphite='272a2d',black='181b1e',alloy='b9bdbf';
 const block=(x,y,z,w,h,d,color,faces={})=>box(cx+x,.83+y,cz+z,w,h,d,color,faces);
 const point=([x,y,z])=>[cx+x,.83+y,cz+z];
 const rod=(a,b,r,color)=>standTube(point(a),point(b),r,color);
 function disc(center,r,axis,color){
  const v=point(center);
  const ring=a=>axis==='z'?[v[0]+r*Math.cos(a),v[1]+r*Math.sin(a),v[2]]:[v[0]+r*Math.cos(a),v[1],v[2]+r*Math.sin(a)];
  for(let i=0;i<24;i++)face([v,ring(i*Math.PI/12),ring((i+1)*Math.PI/12),v],'white',color,1);
 }
 for(const dx of [-.094,.094])for(const dz of [-.109,.109])block(dx,0,dz,.024,.009,.025,black);
 block(0,.009,0,.226,.052,.267,graphite,{0:'kpPanel'});
 for(let i=0;i<12;i++)block(.1132,.022,-.093+i*.013,.001,.024,.004,'121519');
 block(-.065,.061,-.028,.04,.305,.041,'303438');
 for(const dx of [-.011,.010])block(-.065+dx,.062,-.007,.004,.302,.002,'15181a');
 block(-.065,.366,-.028,.041,.003,.042,black);
 // Y rail, bed carriage, four levelling knobs and gridded build surface.
 block(.049,.061,0,.016,.009,.24,alloy);
 block(.05,.075,.009,.16,.011,.155,black);
 for(const dx of [-.064,.064])for(const dz of [-.061,.061]){
  const x=.05+dx,z=.01+dz;
  rod([x,.072,z],[x,.080,z],.012,'e9b521');disc([x,.0803,z],.012,'y','f4c333');
  rod([x,.079,z],[x,.092,z],.003,alloy);
 }
 block(.05,.091,.010,.186,.004,.186,'aeb4b6');
 block(.05,.095,.010,.185,.002,.185,'35363a',{4:'kpBed'});
 block(-.078,.062,.082,.048,.002,.063,'1c2020',{4:'kpTouch'});
 // Single-sided X rail with stepper, belt and linear guide.
 block(-.067,.201,-.022,.059,.046,.050,'32373a');
 block(.029,.215,-.011,.235,.023,.023,graphite);
 block(.029,.220,.001,.226,.010,.002,alloy);
 block(.028,.241,-.013,.232,.002,.006,'202021');
 for(let i=0;i<11;i++)disc([-.079+i*.022,.225,.0023],.0016,'z','494c4e');
 block(-.103,.212,.003,.042,.044,.039,black);disc([-.103,.233,.0228],.005,'z',alloy);
 block(-.097,.198,.013,.022,.006,.018,'258e96');
 const head=.043;
 block(head,.207,.003,.042,.052,.036,alloy);
 block(head,.205,.025,.047,.075,.024,graphite);
 disc([head,.242,.0373],.0165,'z','131518');disc([head,.242,.0376],.0135,'z','3c4043');disc([head,.242,.0378],.0088,'z','292c30');
 for(let i=0;i<3;i++)for(const s of [-1,1])block(head+s*.018,.210+i*.004,.0374,.007,.0017,.0008,black);
 block(head,.199,.022,.026,.006,.019,'343a3a');
 rod([head,.196,.023],[head,.201,.023],.003,'c39c45');disc([head,.1959,.023],.0018,'y','ac8433');
 // Curved, segmented cable sleeve from the moving motor to the extruder.
 const knots=[[-.096,.063,-.014],[-.090,.109,-.012],[-.112,.185,-.010],[-.111,.248,-.009],[-.102,.305,-.008],[-.081,.349,-.007],[-.055,.374,-.005],[-.026,.382,-.002],[.001,.378,.001],[.025,.359,.004],[.039,.330,.009],[.043,.282,.019]];
 for(let i=1;i<knots.length;i++){
  const a=knots[i-1],b=knots[i];rod(a,b,.0036,'22262a');
  const mix=t=>a.map((n,j)=>n+(b[j]-n)*t);rod(mix(.44),mix(.52),.0039,'53575a');
 }
 // External silver power supply to the left of the main enclosure.
 block(-.172,.002,-.020,.09,.055,.201,'c6c9c9');
 for(let i=0;i<7;i++)block(-.172,.0571,.012+i*.003,.036-.004*Math.abs(3-i),.0006,.0015,'727779');
 block(-.172,.057,-.090,.021,.005,.011,black);block(-.169,.062,-.090,.010,.002,.007,'993e39');
 rod([-.129,.018,-.086],[-.106,.016,-.104],.0023,'292b2c');
 // Scale the complete assembly about its feet so that it stays on the tabletop.
 for(let i=meshStart;i<data.length;i+=8){
  data[i]=cx+(data[i]-cx)*scale;
  data[i+1]=.83+(data[i+1]-.83)*scale;
  data[i+2]=cz+(data[i+2]-cz)*scale;
 }
}
const leftPrinterStart=data.length;
kingroonKP3S(-2.03,-4.46,2.30);
let kingroonHeight=0;
for(let i=leftPrinterStart+1;i<data.length;i+=8)kingroonHeight=Math.max(kingroonHeight,data[i]-.83);
// Preserve original Creality scale datum, but remove only the obsolete Kingroon mesh.
data.length=leftPrinterStart;

// Wall-mounted horizontal three-outlet strip behind the left printer.
function printerPowerStrip(x,y,z,serviceStrip=false){
 const extra=serviceStrip?.084:0;
 box(x,y-.037,z+.012,.292+extra,.074,.024,'c7c6b9');
 box(x,y-.034,z+.028,.284+extra,.068,.016,'f4f1e3');
 function socketRing(cx,cy,inner,outer,depth1,depth2,color){
  const at=(r,angle,d)=>[cx+r*Math.cos(angle),cy+r*Math.sin(angle),z+d];
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
   face([at(inner,a,depth1),at(outer,a,depth2),at(outer,b,depth2),at(inner,b,depth1)],'white',color,1);
  }
 }
 for(const offset of serviceStrip?[-.126,-.042,.042,.126]:[-.084,0,.084]){
  const cx=x+offset;
  socketRing(cx,y,.027,.031,.040,.037,'babbb0');
  socketRing(cx,y,.023,.027,.037,.040,'929489');
  socketRing(cx,y,0,.023,.037,.037,'dcdcd0');
  for(const pin of [-.010,.010]){
   socketRing(cx+pin,y,0,.0035,.0374,.0374,'323634');
  }
  for(const top of [-1,1])box(cx,y+top*.021-.001,z+.038,.009,.003,.002,'a1a299');
 }
 for(const end of [-1,1])socketRing(x+end*(.132+extra/2),y,0,.0019,.037,.037,'989b91');
}
// The strip sits low against the wall, just above the rear edge of the bench.
printerPowerStrip(-1.53,.907,-4.95);
function printerMainsLead(){
 const wall=-4.95, x=-1.17, y=1.16;
 // Plug body and strain relief project from the wall plate.
 box(x,y-.047,wall+.012,.091,.094,.024,'dfded6');
 box(x,y-.028,wall+.028,.057,.056,.018,'aeada5');
 box(x,y-.020,wall+.045,.044,.042,.038,'292a29');
 standTube([x,y+.001,wall+.061],[x,y-.039,wall+.075],.008,'262728');
 // A slack black lead links the plug to the right end of the strip.
 const points=[[-1.39,.907,.022],[-1.368,.907,.027],[-1.343,.899,.034],
 [-1.314,.884,.040],[-1.287,.881,.044],[-1.261,.889,.048],
 [-1.239,.914,.055],[-1.219,.957,.060],[-1.199,1.025,.065],
 [-1.182,1.081,.070],[x,y-.039,.075]];
 const world=([px,py,pz])=>[px,py,wall+pz];
 for(let i=1;i<points.length;i++)standTube(world(points[i-1]),world(points[i]),.0046,'252526');
 standTube(world(points[0]),world(points[1]),.0066,'303031');
}
printerMainsLead();
// Reuse the printer strip, keeping its vertices out of the static room batch.
TAVCables.build({data,printerPowerStrip,v10Cord,box,standTube});
// Matching terminal behind the Creality so both printers have visible power connections.
printerPowerStrip(-.36,.907,-4.95);
// Local units follow the proportions of the reference, including the empty spool holder.
function ender3V3KE(cx,cz,height){
 const begin=data.length,black='202225',frame='383a3c',rail='585b60';
 const part=(x,y,z,w,h,d,c,faces={})=>box(x,y,z,w,h,d,c,faces);
 const tube=standTube;
 const quad=(a,b,c,d,color,shade=1)=>face([a,b,c,d],'white',color,shade);
 function disk(x,y,z,r,color){
  for(let i=0;i<24;i++){
   const edge=k=>[x+r*Math.cos(k*Math.PI/12),y+r*Math.sin(k*Math.PI/12),z];
   quad([x,y,z],edge(i),edge(i+1),[x,y,z],color);
  }
 }
 function panel(points,color,tex='white'){face(points,tex,color,1)}
 // Rounded enclosure sections, with bevels and a raised front lip.
 function roundedSection(x,z,w,d,r){
  const corners=[[1,1,0],[-1,1,Math.PI/2],[-1,-1,Math.PI],[1,-1,3*Math.PI/2]];
  return corners.flatMap(([sx,sz,start])=>Array.from({length:5},(_,i)=>{
   const t=start+i*Math.PI/8;
   return [x+sx*(w/2-r)+r*Math.cos(t),z+sz*(d/2-r)+r*Math.sin(t)];
  }));
 }
 function casing(x,z,levels,color){
  let prev;
  for(const [y,w,d,r] of levels){
   const loop=roundedSection(x,z,w,d,r).map(([px,pz])=>[px,y,pz]);
   if(prev)for(let i=0;i<loop.length;i++){
    const j=(i+1)%loop.length,dx=loop[j][0]-loop[i][0],dz=loop[j][2]-loop[i][2];
    const light=.88+.13*(dx+dz*.6)/Math.max(.001,Math.hypot(dx,dz));
    quad(prev[i],prev[j],loop[j],loop[i],color,light);
   }
   prev=loop;
  }
  for(let i=0;i<prev.length;i++)quad([x,prev[i][1],z],prev[i],prev[(i+1)%prev.length],[x,prev[i][1],z],color,1.12);
 }
 casing(0,0,[[7,351,325,18],[12,367,341,19],[47,367,341,19],[52,361,336,18]],'35373b');
 for(const x of [-150,150])for(const z of [-133,134])part(x,0,z,32,8,32,black);
 const lip=[[-84,46,170.6],[-72,61,166],[69,61,166],[80,46,170.6]];
 quad(...lip,'3e4043');
 quad([-72,61,166],[-72,61,148],[69,61,148],[69,61,166],'484a4e');
 panel([[-64,44,171.1],[66,44,171.1],[66,14,171.1],[-64,14,171.1]],'ffffff','enderBrand');
 part(0,52,-4,45,5,265,'222428');
 for(const x of [-73,73]){
  tube([x,61,-131],[x,61,123],3.2,'acb0b0');
  for(const z of [-117,111])part(x,52,z,13,12,13,black);
 }
 part(0,66,12,245,7,217,black);
 for(const x of [-103,103])for(const z of [-85,100]){
  part(x,73,z,9,9,9,'878a8b');part(x,75,z,18,4,18,'414448');
 }
 casing(0,15,[[81,261,241,7],[83,270,247,8]],'27292d');
 part(0,83,14,277,2.7,258,'bfc1c2');
 part(0,85.7,14,275,1.2,256,'54565a',{4:'enderBed'});
 for(const sign of [-1,1]){
  part(sign*120,85.7,144,29,1.3,7,'b9babc');
  part(sign*120,84,147,16,2,2,'676b70');
 }
 // Left-side status switch and the yellow hot-bed warning triangle.
 part(-183.8,17,72,1.8,17,10,'202023');part(-184.9,22,72,1.4,9,5,'c64739');
 panel([[96,52.2,129],[101,52.2,140],[91,52.2,140],[91,52.2,140]],'e4bd46');
 // Gantry, X carriage and belt.
 for(const x of [-146,146]){
  casing(x,-69,[[51,44,49,4],[62,40,46,4],[422,40,46,4],[428,39,45,4]],'34373a');
  part(x-14,64,-45.7,1.2,355,.8,'52555a');
  tube([x,63,-99],[x,422,-99],3,'93989c');
  casing(x,-67,[[263,45,57,4],[268,49,61,4],[291,49,61,4],[296,44,55,4]],'34373a');
  for(const yy of [258,296]){disk(x+Math.sign(x)*16,yy,-44,7.3,'202224');disk(x+Math.sign(x)*16,yy,-43.8,3,'727679');}
 }
 casing(0,-69,[[424,327,44,5],[427,334,46,6],[440,334,46,6],[444,328,42,5]],'414347');
 part(0,269,-48,354,24,24,'26292b');part(0,274,-35.2,341,3,2.5,'787b7e');
 part(0,282,-35.5,341,2,2.5,'45494d');part(0,294,-49,335,2.4,8,'222427');
 part(-105,292,-66,46,29,42,'2c2e31');part(-105,319,-66,46,4,42,'838689');
 quad([-112,308,-44.8],[-106,317,-44.8],[-100,308,-44.8],[-100,308,-44.8],'e4c350');
 const hx=-9;
 casing(hx,-34,[[231,44,43,5],[237,56,46,5],[303,56,49,6],[317,50,46,4]],'282a2d');
 casing(hx+2,-10,[[226,44,30,4],[233,57,36,5],[306,57,36,5],[314,49,32,5]],'46484b');
 panel([[hx-22,307,8.1],[hx+23,307,8.1],[hx+23,233,8.1],[hx-22,233,8.1]],'ffffff','keShroud');
 panel([[hx+30.55,304,1],[hx+30.55,304,-22],[hx+30.55,236,-22],[hx+30.55,236,1]],'ffffff','keSide');
 quad([hx-23,310,6],[hx-18,315,-7],[hx+21,315,-7],[hx+25,310,6],'696f74');
 const front=8.3;
 for(let i=0;i<6;i++)part(hx-16+i*6.6,285,front,3.1,19.5,1.2,'17191b');
 for(const side of [-1,1])for(let i=0;i<3;i++)part(hx+2+side*28.5,280+i*7,-9,1,2.6,14,'161819');
 disk(hx+2,257,front+1.1,15.6,'25272a');disk(hx+2,257,front+1.3,14.2,'818588');disk(hx+2,257,front+1.5,12.0,'15171a');
 for(let i=0;i<3;i++){
  const a=.5*Math.PI+i*2*Math.PI/3;
  tube([hx+2,257,front+2.4],[hx+2+12*Math.cos(a),257+12*Math.sin(a),front+2.4],1.6,'63666a');
 }
 disk(hx+2,257,front+3.7,3.3,'3f4143');
 for(let i=0;i<4;i++)part(hx-7+i*5,233,front,2,6,1,'242629');
 part(hx,317,-32,35,12,24,'282b2e');part(hx-4,329,-32,27,4,20,'5a5e60');
 part(hx,222,-6,26,6,20,'222427');tube([hx,219,-6],[hx,224,-6],2,'be9d64');
 // Open slots in the top spool bracket and hollow horizontal spindle.
 part(-17,443,-72,40,17,10,frame);
 for(let j=0;j<4;j++)part(-34+j*11.4,460,-72,4.5,67,10,frame);
 casing(-17,-72,[[527,40,10,1.5],[585,40,10,1.5]],frame);
 tube([-17,577,-68],[-17,577,22],12,frame);
 tube([-17,577,20],[-17,577,26],14,'525559');
 disk(-17,577,26.1,10.1,'17191b');
 part(12,444,-73,22,27,16,'272a2b');
 // Side-mounted portrait touchscreen, tilted toward the visitor.
 // Side terminal with a tapered pedestal, layered rim and recessed glass.
 part(184,15,100,39,16,36,'252629');
 casing(210,96,[[8,69,109,5],[14,77,114,7],[22,77,108,6]],'2f3134');
 const screenPoint=(u,v,lift)=>[211+u,25+66*v+lift,152-90*v+lift*.73];
 const bezel=(w,v0,v1,lift)=>[screenPoint(-w/2,v1,lift),screenPoint(w/2,v1,lift),screenPoint(w/2,v0,lift),screenPoint(-w/2,v0,lift)];
 const display=bezel(76,0,1,0),back=bezel(73,0,1,-8);
 for(let i=0;i<4;i++)quad(display[i],display[(i+1)%4],back[(i+1)%4],back[i],'282b2e');
 panel(display,'5a5e62');panel(bezel(70,.026,.976,.35),'222529');
 panel(bezel(62,.102,.918,.7),'ffffff','enderTouch');
 const loom=[[-152,270,-62],[-180,251,-64],[-207,202,-70],[-220,147,-63],[-217,110,-45],[-195,82,-13],[-166,58,11]];
 const bedLead=[[0,82,-113],[0,107,-134],[3,124,-145],[8,125,-154],[16,105,-157],[18,66,-147],[16,52,-135]];
 for(let i=1;i<bedLead.length;i++)tube(bedLead[i-1],bedLead[i],2.5,'37383a');
 const ribbon=[[hx,331,-49],[hx+3,345,-56],[hx+12,355,-69],[hx+25,353,-80],[hx+39,341,-88],[hx+50,317,-94],[hx+52,300,-94],[hx+47,291,-89]];
 for(let i=1;i<loom.length;i++)tube(loom[i-1],loom[i],2.5,'24272a');
 for(let i=1;i<ribbon.length;i++){
  const a=ribbon[i-1],b=ribbon[i],offset=p=>[p[0]+14,p[1],p[2]];
  quad(a,offset(a),offset(b),b,'25282c');
 }
 // Normalize height to the actual left-hand mesh, with the same tabletop datum.
 let top=0;for(let i=begin+1;i<data.length;i+=8)top=Math.max(top,data[i]);
 const scale=height/top;
 for(let i=begin;i<data.length;i+=8){
  data[i]=cx+data[i]*scale;data[i+1]=.83+data[i+1]*scale;data[i+2]=cz+data[i+2]*scale;
 }
}
const printerModel=await tavJSON("./assets/runtime/creality-animation.json");
const decodeFloats=b=>b instanceof Float32Array?b:(()=>{const a=atob(b),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return new Float32Array(u.buffer)})();
const crealityScale=1.14, printerS=crealityScale*kingroonHeight/(printerModel.maxy-printerModel.miny), printerOrigin=[-.90,.83-printerModel.miny*printerS,-4.46];
function printerWorld(a,b,c){return [printerOrigin[0]+a*printerS,printerOrigin[1]+b*printerS,printerOrigin[2]+c*printerS]}
const printerGroups=printerModel.groups.map(o=>{const base=decodeFloats(o.v),v=new Float32Array(base.length),m=o.m?decodeFloats(o.m):null,weights=o.weights?decodeFloats(o.weights):null,d=(o.d||[]).map(decodeFloats);return {base,v,m,weights,d,start:data.length}});
// Each batch keeps the original GLB vertices, texture UVs and source animation channels.
function posePrinter(g,f){const k=Math.min(288,Math.floor(f)),k2=Math.min(288,k+1),a=f-k, M=g.m, q=M?Array.from({length:12},(_,i)=>M[k*12+i]*(1-a)+M[k2*12+i]*a):[1,0,0,0,0,1,0,0,0,0,1,0],w=g.d.map((_,i)=>g.weights[k*g.d.length+i]*(1-a)+g.weights[k2*g.d.length+i]*a);for(let j=0;j<g.base.length;j+=8){let x=g.base[j],y=g.base[j+1],z=g.base[j+2];for(let h=0;h<g.d.length;h++){const d=g.d[h],p=j/8*3;x+=d[p]*w[h];y+=d[p+1]*w[h];z+=d[p+2]*w[h]}g.v[j]=printerOrigin[0]+(q[0]*x+q[1]*y+q[2]*z+q[3])*printerS;g.v[j+1]=printerOrigin[1]+(q[4]*x+q[5]*y+q[6]*z+q[7])*printerS;g.v[j+2]=printerOrigin[2]+(q[8]*x+q[9]*y+q[10]*z+q[11])*printerS;for(let h=3;h<8;h++)g.v[j+h]=g.base[j+h]}}
for(const g of printerGroups){g.start=data.length;g.rigid=!!g.m&&!g.d.length;if(!g.rigid)posePrinter(g,0);const src=g.rigid?g.base:g.v;for(let j=0;j<src.length;j++)data.push(src[j]);}
const rigidGroups=printerGroups.filter(g=>g.rigid);
const knobWorld=printerWorld(...printerModel.knob);
// V10: fixed inlet-aligned mains cords, routed around the rear of each printer.
// The Kingroon port is on the top of its external PSU. These values are the
// original GLB node bounds (psu_socket / PSU_socket_inset / PSU_rocker_top).
const kpPowerOrigin=[-2.03,.83,-4.433599995672703],kpPowerScale=2.2;
const kpPowerWorld=(x,y,z)=>[kpPowerOrigin[0]+x*kpPowerScale,kpPowerOrigin[1]+y*kpPowerScale,kpPowerOrigin[2]+z*kpPowerScale];
function v10Cord(points,r=.0046,color='202123'){
 const samples=[]; const n=8;
 for(let i=0;i<points.length-1;i++){
  const A=points[Math.max(0,i-1)],B=points[i],C=points[i+1],D=points[Math.min(points.length-1,i+2)];
  for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t; samples.push(B.map((v,k)=>.5*((2*v)+(-A[k]+C[k])*t+(2*A[k]-5*v+4*C[k]-D[k])*t2+(-A[k]+3*v-3*C[k]+D[k])*t3)));}
 }
 samples.push(points[points.length-1]);
 const rings=samples.map((p,i)=>{
  const a=samples[Math.max(0,i-1)],b=samples[Math.min(samples.length-1,i+1)];
  const d=b.map((v,k)=>v-a[k]),l=Math.hypot(...d)||1,t=d.map(v=>v/l);
  const u0=[t[2],0,-t[0]],ul=Math.hypot(...u0),u=ul>.00001?u0.map(v=>v/ul):[1,0,0];
  const v=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
  return Array.from({length:12},(_,j)=>{const q=j*Math.PI/6;return p.map((x,k)=>x+r*(u[k]*Math.cos(q)+v[k]*Math.sin(q)));});
 });
 for(let i=1;i<rings.length;i++)for(let j=0;j<12;j++)face([rings[i-1][j],rings[i-1][(j+1)%12],rings[i][(j+1)%12],rings[i][j]],'white',color,.80+.18*Math.cos(j*Math.PI/6));
}
function v10WallPlug(x){
 // Seated directly on the socket face (wall -4.95 + .040).
 box(x,.887,-4.899,.045,.040,.027,'252628');
 box(x,.890,-4.881,.035,.034,.012,'303134');
 // One continuous downward strain relief, with no stray branches.
 standTube([x,.891,-4.881],[x,.875,-4.877],.007,'242527');
 return [x,.875,-4.877];
}
const kpInlet=kpPowerWorld(-.212,.05474,-.071),kpSocket=v10WallPlug(-1.614);
// Right-angle plug seated over the top-facing PSU inlet; cable exits toward the rear.
box(kpInlet[0],kpInlet[1]-.001,kpInlet[2],.045,.023,.026,'202123');
box(kpInlet[0],kpInlet[1]+.015,kpInlet[2]-.011,.033,.013,.028,'292a2c');
const kpTail=[kpInlet[0],kpInlet[1]+.021,kpInlet[2]-.026];
standTube([kpInlet[0],kpInlet[1]+.021,kpInlet[2]-.018],kpTail,.007,'222325');
v10Cord([kpTail,[kpTail[0],.966,-4.65],[kpTail[0]+.015,.921,-4.70],[kpTail[0]+.06,.862,-4.77],[-2.30,.841,-4.812],[-2.08,.841,-4.825],[-1.85,.843,-4.83],[-1.66,.847,-4.84],[-1.614,.858,-4.86],kpSocket]);
// Creality side-facing IEC port, next to the red rocker. The plug and cord
// follow printerWorld so scaling the model also moves the inlet attachment.
const crInlet=printerWorld(-.1765,.029,.070),crSocket=v10WallPlug(-.444);
box(crInlet[0]-.013,crInlet[1]-.015,crInlet[2],.029,.030,.040,'202123');
box(crInlet[0]-.030,crInlet[1]-.011,crInlet[2],.013,.022,.027,'2c2d2e');
const crTail=[crInlet[0]-.041,crInlet[1],crInlet[2]];
standTube([crInlet[0]-.034,crInlet[1],crInlet[2]],crTail,.007,'232426');
v10Cord([crTail,[crTail[0]-.023,crTail[1]-.007,crTail[2]-.025],[crTail[0]-.04,.848,-4.43],[crTail[0]-.04,.842,-4.57],[crTail[0]-.028,.841,-4.72],[-1.19,.842,-4.82],[-.99,.841,-4.835],[-.76,.842,-4.835],[-.53,.846,-4.84],[-.457,.855,-4.86],crSocket],.0047);
// Bright red rocker faces, rendered as small illuminated insets (not room lights).
const kpRed=kpPowerWorld(-.180,.05494,-.071);
box(kpRed[0],kpRed[1],kpRed[2],.023,.0018,.019,'f72b31');
box(kpRed[0],kpRed[1]+.0019,kpRed[2]-.002,.015,.0004,.006,'ff7670');
const crRed=printerWorld(-.17745,.029,.104);
box(crRed[0]-.001,crRed[1]-.0047*printerS,crRed[2],.002,.0094*printerS,.0094*printerS,'ff3036');
box(crRed[0]-.0022,crRed[1]+.001*printerS,crRed[2],.0006,.0024*printerS,.006*printerS,'ff7770');
// End V10 printer-only patch.



// Freestanding display beside the rear workbench. Dimensions are estimated from the photo.
function standTube(start,end,radius,color){
 const delta=end.map((v,i)=>v-start[i]),length=Math.hypot(...delta);
 const axis=delta.map(v=>v/length);
 const transverse=Math.hypot(axis[0],axis[1]);
 const u=transverse>1e-6?[axis[1]/transverse,-axis[0]/transverse,0]:[1,0,0];
 const v=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]];
 function ring(p,angle){return p.map((n,i)=>n+radius*(Math.cos(angle)*u[i]+Math.sin(angle)*v[i]))}
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
  face([ring(start,a),ring(start,b),ring(end,b),ring(end,a)],'white',color,.77+.2*Math.cos(a));
 }
}
const tvX=1.98,tvZ=-4.49;
function tvPoint(x,y,z){return [tvX+x,y,tvZ+z]}
box(tvX,1.035,tvZ,1.50,.85,.072,'23282b');
box(tvX,1.057,tvZ+.041,1.454,.804,.005,'111417',{0:'safetyGate'});
box(tvX,1.18,tvZ-.065,.46,.46,.064,'292e31');
box(tvX,.054,tvZ,1.07,.085,.12,'282c2d');
box(tvX,.13,tvZ,.20,.106,.13,'30353a');
for(const sign of [-1,1]){
 box(tvX+sign*.51,.025,tvZ,.074,.065,.46,'252a2c');
 standTube(tvPoint(sign*.073,.204,-.04),tvPoint(sign*.073,1.43,-.04),.022,'363c40');
 standTube(tvPoint(sign*.07,.275,-.04),tvPoint(sign*.34,.102,.01),.027,'303538');
}
box(tvX,.61,tvZ-.052,.27,.057,.07,'353b3d');
obstacles.push([tvX-.55,tvX+.55,tvZ-.23,tvZ+.23]);
const tvCables=[
 ['304b65',[[-.22,1.06,-.061],[-.21,.91,-.07],[-.15,.82,-.07],[.12,.66,-.074],[.182,.54,-.077],[.16,.29,-.066],[.19,.12,.012],[.27,.017,.19],[.44,.014,.20]]],
 ['2e3030',[[.57,1.045,-.042],[.56,.96,-.07],[.47,.83,-.10],[.28,.72,-.14],[-.10,.61,-.17],[-.20,.53,-.22],[-.35,.45,-.30],[-.44,.39,-.39]]]
];
for(const [color,path] of tvCables)for(let i=1;i<path.length;i++)
 standTube(tvPoint(...path[i-1]),tvPoint(...path[i]),.004,color);

// V14: original GREE indoor unit + original three-panel vent.
const acPosition=[.04,2.73,-4.947],acScale=1.22,acAim=[.04,2.90,-4.72];
const ventPosition=[-.15,2.13,-4.904];
// Full clock housing, integrated printed dial, separate hands and transparent cover.
const wallClock={x:-.79,y:2.875,z:-4.930,r:.205};
function diskZ(x,y,z,r,c){for(let i=0;i<64;i++){const a=i*Math.PI/32,b=(i+1)*Math.PI/32;face([[x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*Math.cos(b),y+r*Math.sin(b),z],[x,y,z]],'white',c,1)}}
function ringZ(x,y,z,r,R,c){for(let i=0;i<64;i++){const a=i*Math.PI/32,b=(i+1)*Math.PI/32;face([[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+R*Math.cos(a),y+R*Math.sin(a),z],[x+R*Math.cos(b),y+R*Math.sin(b),z],[x+r*Math.cos(b),y+r*Math.sin(b),z]],'white',c,1)}}
const wc=wallClock;
// Slim clock housing, 33 mm deep, with a rounded black edge.
for(let i=0;i<96;i++){const a=i*Math.PI/48,b=(i+1)*Math.PI/48;const P=(r,t,z)=>[wc.x+r*Math.cos(t),wc.y+r*Math.sin(t),wc.z+z];for(const [r,R,z,Z,c] of [[.200,.205,-.018,-.013,'25282a'],[.205,.205,-.013,.009,'25282a'],[.205,.201,.009,.014,'303336']])face([P(r,a,z),P(r,b,z),P(R,b,Z),P(R,a,Z)],'white',c,.88+.10*Math.cos(a));}
diskZ(wc.x,wc.y,wc.z-.018,.200,'25282a');
const [du,dv,dU,dV]=regions.clockDial;
function dialVertex(dx,dy){data.push(wc.x+dx,wc.y+dy,wc.z-.009,du+(dU-du)*(.5+dx/.37),dv+(dV-dv)*(.5-dy/.37),1,1,1)}
for(let i=0;i<96;i++){let a=i*Math.PI/48,b=(i+1)*Math.PI/48;dialVertex(0,0);dialVertex(.185*Math.cos(a),.185*Math.sin(a));dialVertex(.185*Math.cos(b),.185*Math.sin(b));}
ringZ(wc.x,wc.y,wc.z+.014,.185,.201,'25282a');ringZ(wc.x,wc.y,wc.z+.0145,.181,.186,'b39a66');
for(let i=0;i<60;i++){const a=i*Math.PI/30,major=i%5===0,r0=major?.155:.173,r1=.18,w=major?.004:.0015;const q=(r,o)=>[wc.x+Math.sin(a)*r+Math.cos(a)*o,wc.y+Math.cos(a)*r-Math.sin(a)*o,wc.z-.007];face([q(r0,-w),q(r1,-w),q(r1,w),q(r0,w)],'white','363b3b',1)}
const clockHands=[];
for(const [len,width,col,depth] of [[.103,.008,'202427',-.004],[.149,.005,'202427',.001],[.168,.002,'a93339',.006]]){let start=data.length;box(wc.x,wc.y-.017,wc.z+depth,width,len+.017,.002,col);clockHands.push({start,end:data.length,base:new Float32Array(data.slice(start)),v:new Float32Array(data.length-start)})}
diskZ(wc.x,wc.y,wc.z+.009,.009,'292c2c');
// Board in black frame; straight title and poster inset.
box(-2.8,1.29,-4.91,.92,.79,.055,'202426');
box(-2.8,1.318,-4.875,.86,.733,.012,'f8f8f1');
box(-2.8,1.938,-4.865,.79,.084,.003,'ffffff',{0:'boardTitle'});
box(-2.8,1.353,-4.86,.394,.528,.003,'ffffff',{0:'blindPoster'});


// Slim aluminum display cabinet. Its broad face looks into the room.
const cx=3.48,cz=2.13,metal='aab3b1';
box(cx,.02,cz,.47,.095,.86,metal,{},true);
for(const dx of [-.22,.22])for(const dz of [-.414,.414])
 box(cx+dx,.11,cz+dz,.023,1.86,.023,metal);
for(const level of [.55,.97,1.945]){
 box(cx,level,cz,.46,.015,.84,'a0bdb7');
 for(const edge of [-1,1])box(cx+edge*.222,level-.011,cz,.018,.026,.85,metal);
}
box(cx+.195,1.15,cz,.013,.73,.61,'e2dfd5',{3:'awardBoard'});
function turnedMetal(x,y,z,profile){
 for(let j=1;j<profile.length;j++){
  const [lo,r]=profile[j-1],[hi,R]=profile[j];
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
   const vertex=(angle,h,rad)=>[x+rad*Math.cos(angle),y+h,z+rad*Math.sin(angle)];
   face([vertex(a,hi,R),vertex(b,hi,R),vertex(b,lo,r),vertex(a,lo,r)],'white','edbd52',.70+.30*Math.cos(a+2)**2);
  }
 }
}
const oldAwardsStart=data.length/8;
const tx=cx-.075,tz=cz-.25;
box(tx,.985,tz,.125,.041,.135,'362e28');
turnedMetal(tx,1.026,tz,[[0,.057],[.024,.065],[.038,.036],[.10,.020],[.13,.043],[.16,.023],[.25,.020],[.28,.052],[.30,.049],[.32,.030],[.39,.033],[.46,.066],[.49,.073],[.50,.060],[.46,.049]]);
// Slender ornamental wings beside the central cup.
for(const side of [-1,1]){
 const y=1.41;face([[tx,y+.23,tz+side*.082],[tx,y+.21,tz+side*.096],[tx,y,tz+side*.043],[tx,y-.024,tz+side*.026]],'white','ddad46',.97);
}
box(cx-.076,.988,cz-.075,.083,.21,.142,'bd9e63',{3:'certificate'});
box(cx-.082,.986,cz+.106,.105,.23,.159,'8e2133',{3:'redMedal'});
box(cx-.07,.986,cz+.279,.094,.25,.093,'304655');
box(cx,.57,cz+.19,.16,.13,.20,'a2ccbe');box(cx,.70,cz+.19,.18,.045,.22,'cd8385');
box(cx,.57,cz-.15,.22,.032,.29,'343d43');box(cx,.602,cz-.16,.064,.078,.065,'999f9c');
const oldAwardsEnd=data.length/8;
box(cx,.12,cz-.20,.19,.16,.18,'bd9a74');box(cx,.12,cz+.18,.20,.12,.23,'394040');
// Skirting, electrical trunking and outlets along the left workbench.
box(-3.941,.012,0,.025,.087,9.91,'bab8ae');
box(-3.94,.90,0,.021,.043,8.5,'dedbd1');
// Identical three-socket strips at the six computer workstations, without mains leads.
// Rotate only the new strip vertices to face into the room; existing printer wiring is untouched.
for(const {s:side,z:deskZ} of desks){
 const start=data.length, wallX=side*3.95, outletZ=deskZ+side*.13;
 printerPowerStrip(0,.907,0);
 for(let j=start;j<data.length;j+=8){
  const u=data[j],v=data[j+2];
  data[j]=wallX-side*v;data[j+2]=outletZ+side*u;
 }
}
const solidVertices=data.length/8;
for(const edge of [-1,1]){
 const zz=cz+edge*.407;
 face([[cx-.208,1.94,zz],[cx+.208,1.94,zz],[cx+.208,.115,zz],[cx-.208,.115,zz]],'white','adcfc9',1);
}
const oldGlass=data.length/8;
face([[cx-.219,1.94,cz+.403],[cx-.219,1.94,cz-.403],[cx-.219,.115,cz-.403],[cx-.219,.115,cz+.403]],'white','d2edea',1);
const clockGlassStart=data.length/8;diskZ(wc.x,wc.y,wc.z+.015,.181,'e7f3f5');
const clockGlintStart=data.length/8;for(let i=0;i<16;i++){let a=1.75+i*.038,b=a+.038;const P=(r,t)=>[wc.x+r*Math.cos(t),wc.y+r*Math.sin(t),wc.z+.0155];face([P(.165,a),P(.169,a),P(.169,b),P(.165,b)],'white','ffffff',1);}
const partitionStart=data.length/8;
for(let zz=-5;zz<5;zz+=1.25)face([[3.965,3.42,zz+.025],[3.965,3.42,zz+1.225],[3.965,1.52,zz+1.225],[3.965,1.52,zz+.025]],'partition','ffffff',1);
const shaderPrecision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision>0?'highp':'mediump';
const vertex='precision highp float;attribute vec3 pos,col;attribute vec2 uv;varying mediump vec3 C;varying '+shaderPrecision+' vec2 T;varying '+shaderPrecision+' vec3 W;uniform '+shaderPrecision+' vec3 eye;uniform vec4 rot;uniform vec2 scale;uniform vec4 p0,p1,p2;uniform vec2 clipDepth;void main(){vec4 aPos=vec4(pos,1.0);highp vec3 worldPos=vec3(dot(p0,aPos),dot(p1,aPos),dot(p2,aPos));W=worldPos;highp vec3 p=worldPos-eye;float a=p.x*rot.x+p.z*rot.y,b=p.x*rot.y-p.z*rot.x;float depth=b*rot.z+p.y*rot.w;gl_Position=vec4(a*scale.x,(p.y*rot.z-b*rot.w)*scale.y,depth*clipDepth.x-clipDepth.y,depth);C=col;T=uv;}';
const frag='precision '+shaderPrecision+' float;varying mediump vec3 C;varying '+shaderPrecision+' vec2 T;varying '+shaderPrecision+' vec3 W;uniform sampler2D tex;uniform float opacity;uniform float floorGloss;uniform '+shaderPrecision+' vec3 eye;void main(){vec4 sampleColor=texture2D(tex,T);if(sampleColor.a<.35)discard;vec3 rgb=sampleColor.rgb*C;if(floorGloss>.5 && W.z<5.0){vec2 refl=W.xz+(W.xz-eye.xz)*(3.17/max(eye.y,.1));float light=0.0;for(int i=0;i<3;i++){float zz=i==0?-3.4:(i==1?.1:3.7);for(int j=0;j<2;j++){float xx=j==0?-1.9:1.9;vec2 d=(refl-vec2(xx,zz))/vec2(.62,.45);light=max(light,exp(-dot(d,d)*1.4));}}rgb=mix(rgb,vec3(1.0),light*.65);}gl_FragColor=vec4(rgb,opacity);}';
let program=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('Shader WebGL · '+gl.getShaderInfoLog(sh));gl.attachShader(program,sh)}gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Program WebGL · '+gl.getProgramInfoLog(program));gl.useProgram(program);const sceneBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sceneBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);for(const [name,n,offset] of [['pos',3,0],['uv',2,12],['col',3,20]]){let i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,offset)}
const legacyProgram=program,uniform=n=>gl.getUniformLocation(program,n);let collection=null,player=null,interaction=null,env=null,casting=false,opacity=uniform('opacity'),eye=uniform('eye'),rot=uniform('rot'),scale=uniform('scale'),floorGloss=uniform('floorGloss'),clipDepth=uniform('clipDepth');let x=0,z=6.55,yaw=0,pitch=-.08,jx=0,jy=0,dirty=true,old=0;
let p0=uniform('p0'),p1=uniform('p1'),p2=uniform('p2');function identityPose(){gl.uniform4f(p0,1,0,0,0);gl.uniform4f(p1,0,1,0,0);gl.uniform4f(p2,0,0,1,0)}

// V8 Kingroon KP3S: exact source GLB geometry, original animation channels baked to 60 Hz.
const kpModel=await tavJSON("./assets/runtime/kingroon-animation.json");
const kpBase=decodeFloats(kpModel.vertices),kpParts=kpModel.parts.map(o=>({...o,m:o.m?decodeFloats(o.m):null,w:o.w?decodeFloats(o.w):null,d:o.d?o.d.map(decodeFloats):null}));
const kpBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,kpBuffer);gl.bufferData(gl.ARRAY_BUFFER,kpBase,gl.DYNAMIC_DRAW);
const kpTex=gl.createTexture(),kpImage=new Image();let kpReady=false,labTexture=null,kpStart=null,kpQueued=false,kpFrame=0,kpLast=-1;
function selectProgram(next){
 program=next;gl.useProgram(program);
 [opacity,eye,rot,scale,floorGloss,clipDepth,p0,p1,p2]=['opacity','eye','rot','scale','floorGloss','clipDepth','p0','p1','p2'].map(uniform);
}
function setSceneAttrib(buffer){
 if(env){
   const surface=TAVModels.surfaces.get(buffer);
   if(surface){gl.bindBuffer(gl.ARRAY_BUFFER,surface);gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,4,gl.BYTE,true,4,0)}
   else{gl.disableVertexAttribArray(7);gl.vertexAttrib4f(7,0,0,0,0)}
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,n,offset] of [['pos',3,0],['uv',2,12],['col',3,20]]){const i=gl.getAttribLocation(program,name);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,offset);}}
setSceneAttrib(sceneBuffer);
const kingroonReady=new Promise((resolve,reject)=>{
kpImage.onerror=()=>reject(Error('Tekstur assets/textures/kingroon.jpg gagal dibuka'));
kpImage.onload=()=>{const prev=gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,kpTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,kpImage);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);TAVModels.sharpen(gl);gl.bindTexture(gl.TEXTURE_2D,prev);kpReady=true;dirty=true;resolve();};kpImage.src='./assets/textures/kingroon.jpg';
});
kingroonReady.catch(e=>TAVExperience.fail(e.message));
const kpButton=document.querySelector('#kingroonPlay');
function startKingroon(){if(printing?.jobs.busy(1)){printing.open(1);return;}if(!kpReady||kpStart!==null||kpQueued)return;kpQueued=true;kpButton.disabled=true;info.textContent='Demo Kingroon KP3S · 10 detik';dirty=true;}
kpButton.onclick=startKingroon;
function kpMorph(f){const k=Math.min(600,Math.floor(f)),j=Math.min(600,k+1),a=f-k;gl.bindBuffer(gl.ARRAY_BUFFER,kpBuffer);for(const p of kpParts){if(!p.d)continue;const n=p.d.length,v=p.motionBuffer??=new Float32Array(p.count*8);v.set(kpBase.subarray(p.first*8,(p.first+p.count)*8));for(let h=0;h<n;h++){const w=p.w[k*n+h]*(1-a)+p.w[j*n+h]*a;if(!w)continue;const d=p.d[h];for(let i=0;i<p.count;i++){v[i*8]+=d[i*3]*w;v[i*8+1]+=d[i*3+1]*w;v[i*8+2]+=d[i*3+2]*w;}}gl.bufferSubData(gl.ARRAY_BUFFER,p.first*32,v);}gl.bindBuffer(gl.ARRAY_BUFFER,sceneBuffer);}
function updateKingroon(t){if(kpQueued){kpQueued=false;kpStart=t;kpLast=-1;kpFrame=0;}if(kpStart===null)return;kpFrame=Math.min(600,(t-kpStart)*.06);if(kpFrame-kpLast>=2||kpFrame===600){kpMorph(kpFrame);kpLast=kpFrame;}dirty=true;if(kpFrame>=600){kpStart=null;kpButton.disabled=false;info.textContent='Demo Kingroon selesai · Ketuk LCD untuk mengulang';}}
function drawKingroon(){if(!kpReady)return;setSceneAttrib(kpBuffer);gl.bindTexture(gl.TEXTURE_2D,kpTex);const k=Math.min(600,Math.floor(kpFrame)),j=Math.min(600,k+1),a=kpFrame-k,S=kpModel.scale,O=kpModel.origin;for(const p of kpParts){for(let r=0;r<3;r++){const n=r*4,M=p.m,at=i=>M?(M[k*12+n+i]*(1-a)+M[j*12+n+i]*a)*S:(i===r?S:0);gl.uniform4f([p0,p1,p2][r],at(0),at(1),at(2),O[r]+at(3));}gl.drawArrays(gl.TRIANGLES,p.first,p.count);}identityPose();setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);}
// End V8 Kingroon integration.

let printerFrame=0;
function rigidPose(g){const k=Math.min(288,Math.floor(printerFrame)),j=Math.min(288,k+1),a=printerFrame-k;const M=g.m;for(let r=0;r<3;r++){const n=r*4,at=i=>(M[k*12+n+i]*(1-a)+M[j*12+n+i]*a)*printerS;gl.uniform4f([p0,p1,p2][r],at(0),at(1),at(2),printerOrigin[r]+at(3));}}
function drawSolid(){let cursor=desks[desks.length-1].first+desks[desks.length-1].count;identityPose();if(!casting){
 gl.uniform1f(floorGloss,1);gl.drawArrays(gl.TRIANGLES,0,env?insideFloor:floorVertexCount);gl.uniform1f(floorGloss,0);
 }
 if(!env)gl.drawArrays(gl.TRIANGLES,floorVertexCount,desks[0].first-floorVertexCount);
 else{
   if(!casting)gl.drawArrays(gl.TRIANGLES,insideStart,legacyLights-insideStart);
   gl.drawArrays(gl.TRIANGLES,facadeStart,desks[0].first-facadeStart);
 }
 if(interaction){
  gl.drawArrays(gl.TRIANGLES,cursor,teacherStart-cursor);
  const p=interaction.teacher;
  gl.uniform4f(p0,1,0,0,p[0]-.88);gl.uniform4f(p2,0,0,1,p[2]+4);
  gl.drawArrays(gl.TRIANGLES,teacherStart,teacherEnd-teacherStart);
  identityPose();cursor=teacherEnd;
 }
 for(const g of rigidGroups){const first=g.start/8;if(first>cursor)gl.drawArrays(gl.TRIANGLES,cursor,first-cursor);rigidPose(g);gl.drawArrays(gl.TRIANGLES,first,g.base.length/8);identityPose();cursor=first+g.base.length/8;}if(collection?.collection){
  gl.drawArrays(gl.TRIANGLES,cursor,oldAwardsStart-cursor);
  cursor=oldAwardsEnd;
 }
 if(solidVertices>cursor)gl.drawArrays(gl.TRIANGLES,cursor,solidVertices-cursor);
}
// V12: one shared indexed GPU model per asset, fixed detail at all distances.
const workstationModels={};let workstationsReady=false;
async function loadWorkstations(){
 const defs={meja:'meja.glb',monitor:'monitor.glb',keyboard:'keyboard.glb',mouse:'mouse.glb',kenmaster:'kenmaster.glb',kimplast:'kimplast.glb'};
 let completed=0;
 for(const [key,file] of Object.entries(defs)){
  window.TAVExperience.progress('Memuat model '+file+' · '+completed+'/27',Math.max(.07,completed/27));
  const namedGroups=key==='kimplast'?['Drawer1','Drawer2','Drawer3']:key==='kenmaster'?
    Array.from({length:50},(_,i)=>'Drawer_u'+Math.floor(i/25)+'_r'+(Math.floor(i/5)%5)+'_c'+i%5):undefined;
  workstationModels[key]=await TAVModels.load(gl,'./assets/models/'+file,{namedGroups,batchClosed:!!namedGroups});
  completed++;
 }
 for(const [key,file,opts] of [['door','door.glb',{hinges:true,glass:true,doorDecals:true}],['window','window.glb',{glass:true,namedGroups:['Static_handle','Static_glass','Static_alu','Static_gasket','Static_edge']}],['dell','dell.glb',{}],['mug','mug.glb',{}],['remote','remote.glb',{namedGroups:['Remote_LCD_Texture']}],['gree','gree.glb',{namedGroups:['DisplayTemp','LouverBlade']}],['ventilation','ventilation.glb',{glass:true}]]){
  window.TAVExperience.progress('Memuat model '+file+' · '+completed+'/27',Math.max(.07,completed/27));
  workstationModels[key]=await TAVModels.load(gl,'./assets/models/'+file,opts);completed++;
 }
 TAVRemote.bindDesk(gl,workstationModels.remote);
 workstationsReady=true;dirty=true;
}
// Conservative camera-frustum test. This never swaps a model with a simpler one.
function visibleDesk(X,Y,Z,R){
 if(casting)return true;
 const dx=X-viewEye[0],dy=Y-viewEye[1],dz=Z-viewEye[2];
 const h=dx*Math.cos(yaw)+dz*Math.sin(yaw),b=dx*Math.sin(yaw)-dz*Math.cos(yaw);
 const d=b*Math.cos(pitch)+dy*Math.sin(pitch),v=dy*Math.cos(pitch)-b*Math.sin(pitch);
 const ty=1/viewLens,tx=canvas.clientWidth/canvas.clientHeight/viewLens;
 return d+R>.04&&Math.abs(h)<=d*tx+R*Math.hypot(1,tx)&&Math.abs(v)<=d*ty+R*Math.hypot(1,ty);
}
function drawDesks(){
 if(!workstationsReady)return;
 const place=(key,X,Y,Z,theta=0,sx=1,sy=sx,sz=sx)=>{
  const m=workstationModels[key],c=Math.cos(theta),q=Math.sin(theta);
  gl.uniform4f(p0,c*sx,0,q*sz,X);gl.uniform4f(p1,0,sy,0,Y);gl.uniform4f(p2,-q*sx,0,c*sz,Z);
  if(env&&key==='monitor')env.gfx.mat([.006,.009,.012]);
  TAVModels.draw(gl,m,setSceneAttrib,opacity);
  if(env&&key==='monitor')env.gfx.mat();
 };
 for(const d of (electronics?desks:[...desks,bench])){const {x,z,s,monitorZ}=d,theta=-s*Math.PI/2;
  if(!visibleDesk(x,.70,z,1.42))continue;
  place('meja',x,0,z,theta,1.84/1.4,.83/.76,.83/.7);
  place('monitor',x+s*.10,.83,monitorZ,theta,1.23);
  place('keyboard',x-s*.235,.83,monitorZ,theta,1.20);
  place('mouse',x-s*.245,.83,monitorZ+s*.345,theta,1.25);
  // Widths from exact source bounds: .16 m and .3014 m; 45% enlargement.
  if(interaction&&env){
   const ctx={p0,p1,p2,bind:setSceneAttrib,opacity,gfx:env.gfx,hover:interaction.hover};
   interaction.drawers.draw(d,'kimplast',ctx);
   interaction.drawers.draw(d,'kenmaster',ctx);
   continue;
  }
  const drawerScale=1.45,edge=.115;
  const slimWidth=.16*drawerScale,wideWidth=.3014*drawerScale;
  // Face fronts aligned, side panels touch within 1 mm.
  place('kimplast',x+s*.205,.83,z+s*(edge+slimWidth/2),theta,drawerScale);
  place('kenmaster',x+s*.243,.83,z+s*(edge+slimWidth+wideWidth/2-.001),theta,drawerScale);
 }
 drawElectronics(false);
 // V14 teacher desk. Dell front faces the teacher (-Z), CCTV faces the room (+Z).
 if(visibleDesk(.88,1.1,-3.46,1.0)){
  place('dell',1.05,.826,-3.47,Math.PI,1.20);
  place('keyboard',1.02,.829,-3.72,Math.PI,1.20);
  place('mouse',.69,.829,-3.71,Math.PI,1.25);
  place('mug',.61,.8285,-3.21,0,1.12);
 }
 if(!remoteOpen){
  const grip=player?.remoteHand;
  place('remote',...(grip||remotePos),grip?-player.bodyYaw:0,1.10);
 }
 if(interaction&&env&&!casting){
  identityPose();gl.uniform1f(opacity,1);interaction.lcd.draw(env.gfx,visibleDesk,labTexture);
 }
 if(visibleDesk(ventPosition[0],2.35,ventPosition[2],1.18))place('ventilation',...ventPosition,0,2.10/2.04,.43/.40,.72);
 // One continuous new wood bench, exactly the original 2.45 x .79 m footprint.
 if(visibleDesk(-1.4,.42,-4.46,1.5))place('meja',-1.4,0,-4.46,0,2.45/1.4,.83/.76,.79/.7);
 identityPose();gl.uniform1f(opacity,1);setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);
}
function drawVentGlass(){
 if(!workstationsReady||!visibleDesk(ventPosition[0],2.35,ventPosition[2],1.18))return;
 const [X,Y,Z]=ventPosition;gl.uniform4f(p0,2.10/2.04,0,0,X);gl.uniform4f(p1,0,.43/.40,0,Y);gl.uniform4f(p2,0,0,.72,Z);
 TAVModels.draw(gl,workstationModels.ventilation,setSceneAttrib,opacity,null,true);
 identityPose();gl.uniform1f(opacity,1);setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);
}
// V14 interactive AC. Source artwork for fixed 25° is replaced by a live temperature display.
let acOn=false,acTemp=25,acBlade=0,remoteOpen=false,lastACDisplay='';
const acDisplayCanvas=document.createElement('canvas');acDisplayCanvas.width=128;acDisplayCanvas.height=64;
const acDisplayTex=gl.createTexture(),acDisplayBuffer=gl.createBuffer();
{
 const [X,Y,Z]=acPosition,S=acScale,x=X+.253*S,y=Y+.181*S,z=Z+.1852*S,w=.043*S,h=.029*S;
 const points=[[x,y+h,z,0,0,1,1,1],[x+w,y+h,z,1,0,1,1,1],[x+w,y,z,1,1,1,1,1],[x,y,z,0,1,1,1,1]];
 gl.bindBuffer(gl.ARRAY_BUFFER,acDisplayBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,1,2,0,2,3].flatMap(i=>points[i])),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,sceneBuffer);
}
function updateACDisplay(){const text=String(acTemp);if(text===lastACDisplay)return;lastACDisplay=text;
 const c=acDisplayCanvas.getContext('2d');c.clearRect(0,0,128,64);c.fillStyle='#e6f9fc';c.font='bold 48px monospace';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#b4f3ff';c.shadowBlur=4;c.fillText(text,57,32);c.font='bold 20px sans-serif';c.fillText('°',105,14);c.shadowBlur=0;
 const old=gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,acDisplayTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,acDisplayCanvas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindTexture(gl.TEXTURE_2D,old);
}
function drawAC(){if(!workstationsReady||!visibleDesk(...acAim,.72))return;const m=workstationModels.gree,S=acScale,[X,Y,Z]=acPosition;
 gl.uniform4f(p0,S,0,0,X);gl.uniform4f(p1,0,S,0,Y);gl.uniform4f(p2,0,0,S,Z);TAVModels.draw(gl,m,setSceneAttrib,opacity,'fixed');
 const a=acBlade*.65,c=Math.cos(a),q=Math.sin(a),py=.018,pz=.149;
 gl.uniform4f(p1,0,S*c,-S*q,Y+S*(py-c*py+q*pz));gl.uniform4f(p2,0,S*q,S*c,Z+S*(pz-q*py-c*pz));TAVModels.draw(gl,m,setSceneAttrib,opacity,'LouverBlade');
 identityPose();if(acOn){updateACDisplay();setSceneAttrib(acDisplayBuffer);gl.bindTexture(gl.TEXTURE_2D,acDisplayTex);gl.uniform1f(opacity,1);if(env)env.gfx.mat(undefined,true);gl.drawArrays(gl.TRIANGLES,0,6);if(env)env.gfx.mat();}
 identityPose();gl.uniform1f(opacity,1);setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);
}
function acAligned(){if(inspecting||z>=4.90||z< -4.85)return false;const dx=acAim[0]-x,dy=acAim[1]-1.54,dz=acAim[2]-z,d=Math.hypot(dx,dy,dz);return d>.20&&d<10.5&&(dx*Math.sin(yaw)*Math.cos(pitch)+dy*Math.sin(pitch)-dz*Math.cos(yaw)*Math.cos(pitch))/d>=Math.cos(18*Math.PI/180);}
function nearRemote(){return !printing?.collection.held&&!printing?.active&&!remoteOpen&&!inspecting&&Math.hypot(x-remotePos[0],z-remotePos[2])<1.85;}
const remoteButton=document.querySelector('#remotePickup'),remotePanel=document.querySelector('#remotePanel');
function syncRemote(){const aligned=acAligned();window.TAVRemote.sync({open:remoteOpen,on:acOn,temp:acTemp,aligned});remoteButton.hidden=remoteOpen||!nearRemote();}
function openRemote(){
 if(!nearRemote()||player?.locked||player?.seated)return;
 if(player?.ready)player.takeRemote(showRemote);else showRemote();
}
function showRemote(){clearMotion();remoteOpen=true;window.TAVRemote.show();syncRemote();info.textContent='Arahkan kamera ke AC GREE, lalu tekan tombol remote';dirty=true;}
function sendAC(command){if(!remoteOpen)return;if(!acAligned()){window.TAVRemote.feedback('Sinyal gagal · arahkan kamera ke AC');return;}
 if(command==='power')acOn=!acOn;else if(!acOn){window.TAVRemote.feedback('Nyalakan AC terlebih dahulu');return;}else acTemp=Math.max(16,Math.min(30,acTemp+(command==='plus'?1:-1)));
 if(env){
   env.state.update({ac:acOn,setpoint:acTemp});
   if(!env.state.s.mains){window.TAVRemote.feedback('Daya virtual padam');return;}
 }
 window.TAVRemote.feedback(acOn?'Sinyal diterima · '+acTemp+'°C':'Sinyal diterima · AC mati',true);info.textContent=acOn?'AC GREE menyala · '+acTemp+'°C':'AC GREE dimatikan';syncRemote();dirty=true;}
remoteButton.onclick=openRemote;window.TAVRemote.connect(sendAC,()=>{remoteOpen=false;player?.returnRemote();syncRemote();dirty=true;});
function updateAC(dt){const target=acOn?1:0;if(acBlade!==target){const step=dt*1.7;acBlade=target>acBlade?Math.min(target,acBlade+step):Math.max(target,acBlade-step);dirty=true;}syncRemote();}
// V13: original door geometry in world-local coords, transformed about exported hinge pivots.
const doorLeaves=[{name:'Door_Leaf_Left',px:-.778,pz:.037,center:.387,sign:1},{name:'Door_Leaf_Right',px:.778,pz:.037,center:-.387,sign:-1}];
let doorAmount=0,doorTarget=0,doorFrom=0,doorElapsed=0;
const doorButton=document.querySelector('#doorToggle');
function doorNearby(){return !inspecting&&Math.abs(x)<1.9&&Math.abs(z-entranceZ)<1.9;}
function doorLabel(){const hide=!doorNearby(),label=doorTarget?'Tutup pintu':'Buka pintu';if(doorButton.hidden!==hide)doorButton.hidden=hide;if(doorButton.textContent!==label){doorButton.textContent=label;doorButton.setAttribute('aria-expanded',doorTarget?'true':'false');}}
function toggleDoor(){if(!doorNearby())return;doorFrom=doorAmount;doorTarget=doorTarget?0:1;doorElapsed=0;doorLabel();dirty=true;}
doorButton.onclick=toggleDoor;
function doorHits(a,b,amount){for(const l of doorLeaves){const angle=l.sign*1.45*amount,c=Math.cos(angle),q=Math.sin(angle),dx=a-l.px,dz=b-entranceZ-l.pz;
 const localX=c*dx-q*dz-l.center,localZ=q*dx+c*dz+.037;
 const ex=Math.max(0,Math.abs(localX)-.805/2),ez=Math.max(0,Math.abs(localZ)-.10/2);
 if(ex*ex+ez*ez<.19*.19)return true;}return false;}
function updateDoor(dt){doorLabel();if(doorAmount===doorTarget)return;doorElapsed+=dt;const t=Math.min(1,doorElapsed/1.05),e=t*t*(3-2*t),next=doorFrom+(doorTarget-doorFrom)*e;
 // Pause a closing/opening leaf before it intersects the player; reopening is available.
 if(!inspecting&&doorHits(x,z,next)){doorElapsed=Math.max(0,doorElapsed-dt);return;}
 doorAmount=next;dirty=true;}
function doorPoint(l,px,py,pz){const a=l.sign*1.45*doorAmount,c=Math.cos(a),q=Math.sin(a);return [l.px+c*(px-l.px)+q*(pz-l.pz),py,entranceZ+l.pz-q*(px-l.px)+c*(pz-l.pz)];}
function drawEntrance(transparent){if(!workstationsReady)return;
 const d=workstationModels.door;
 const pose=(X,Y,Z,s=1)=>{gl.uniform4f(p0,s,0,0,X);gl.uniform4f(p1,0,s,0,Y);gl.uniform4f(p2,0,0,s,Z);};
 if(visibleDesk(0,1.32,entranceZ,1.7)){
  pose(0,0,entranceZ);TAVModels.draw(gl,d,setSceneAttrib,opacity,'fixed',transparent);
  // Draw nearer/farther glass in a consistent back-to-front order.
  const leaves=transparent?doorLeaves.slice().sort((a,b)=>Math.hypot(...doorPoint(b,b.px+b.center,1,0).map((v,i)=>v-viewEye[i]))-Math.hypot(...doorPoint(a,a.px+a.center,1,0).map((v,i)=>v-viewEye[i]))):doorLeaves;
  for(const l of leaves){const a=l.sign*1.45*doorAmount,c=Math.cos(a),q=Math.sin(a);
   gl.uniform4f(p0,c,0,q,l.px-c*l.px-q*l.pz);gl.uniform4f(p1,0,1,0,0);gl.uniform4f(p2,-q,0,c,entranceZ+l.pz+q*l.px-c*l.pz);
   TAVModels.draw(gl,d,setSceneAttrib,opacity,l.name,transparent);}
 }
 if(visibleDesk(windowX,windowY+.81,entranceZ,1.28))utilities.sash.draw(gl,setSceneAttrib,opacity,p0,p1,p2,transparent);
 identityPose();gl.uniform1f(opacity,1);setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);
}
const service=window.TAVService;
obstacles.push(...service.obstacles);
const serviceOpen=document.querySelector('#serviceOpen');
const quickLook=document.querySelector('#quickLook'),play=window.TAVPlay;
let serviceClose=false,printing=null,computers=null;
const spots=[[0,6.55,0,-.08],[-.45,4.35,0,-.52],[0,-2.84,-.8,-.32],[2.12,cz+.28,1.37,-.30],[-1.57,desks.find(d=>d.id===3).monitorZ,-Math.PI/2,-.49],[0,6.49,0,0],[1.96,-2.38,0,-.23],[-.79,-2.345,0,.48],[-2.8,-3.35,0,.04],[.02,-2.85,0,.48],[.88,-2.45,0,-.38],service.spot];
let inspecting=false,printerClose=false,enderClose=false,activeRobot=mainRobot;
let printerStart=null,printerLast=-1,printerQueued=false,viewEye=[0,1.54,4.62],viewLens=1.35;
function uploadPart(start,v){gl.bindBuffer(gl.ARRAY_BUFFER,sceneBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,start*4,v)}
function updatePrinter(t){if(printerQueued){printerQueued=false;printerStart=t;printerLast=-1;printerFrame=0;}if(printerStart===null)return;const f=Math.min(288,(t-printerStart)*.024);printerFrame=f;if(f-printerLast>=.33||f===288){printerLast=f;for(const g of printerGroups){if(!g.rigid&&(g.m||g.d.length)){posePrinter(g,f);uploadPart(g.start,g.v)}}}dirty=true;if(f>=288){printerStart=null;info.textContent='Demo printer selesai · Ketuk kenop untuk mengulang';}}
function updateRobots(dt){for(const r of robots){if(!r.running)continue;let remaining=dt*1.7;while(remaining>0&&r.seg<r.path.length-1){const p=r.path[r.seg+1],dx=p.x-r.x,dz=p.z-r.z,d=Math.hypot(dx,dz);if(d<1e-6){r.seg++;continue;}r.heading=Math.atan2(dx,dz);const step=Math.min(d,remaining);r.x+=dx/d*step;r.z+=dz/d*step;remaining-=step;if(step>=d-1e-7)r.seg++;}if(r.seg>=r.path.length-1){r.running=false;info.textContent='Robot '+(r===mainRobot?'merah':'biru')+' sampai FINISH · Ketuk untuk mengulang';}const angle=r.heading-r.original.heading,c=Math.cos(angle),q=Math.sin(angle);r.v.set(r.base);for(let j=0;j<r.v.length;j+=8){const a=r.base[j]-r.original.x,b=r.base[j+2]-r.original.z;r.v[j]=r.x+c*a+q*b;r.v[j+2]=r.z-q*a+c*b;}uploadPart(r.start,r.v);dirty=true;}}
function startRobot(r){if(robotics){if(!remoteOpen&&!printing?.collection.held)robotics.open(r.id,"inspect");return;}if(r.running)return;r.seg=0;r.x=r.path[0].x;r.z=r.path[0].z;r.running=true;info.textContent='Robot '+(r===mainRobot?'merah':'biru')+' berjalan menuju FINISH';dirty=true;}
function projected(p){const dx=p[0]-viewEye[0],dy=p[1]-viewEye[1],dz=p[2]-viewEye[2],a=dx*Math.cos(yaw)+dz*Math.sin(yaw),b=dx*Math.sin(yaw)-dz*Math.cos(yaw),depth=b*Math.cos(pitch)+dy*Math.sin(pitch);if(depth<=.045)return null;return [(1+a*viewLens*canvas.clientHeight/canvas.clientWidth/depth)*canvas.clientWidth/2,(1-(dy*Math.cos(pitch)-b*Math.sin(pitch))*viewLens/depth)*canvas.clientHeight/2,depth]}
function tapScene(e){if(elActive||computers.active||serviceClose||printing?.active)return;const bounds=canvas.getBoundingClientRect(),px=e.clientX-bounds.left,py=e.clientY-bounds.top;const candidates=[];const add=(pos,radius,fn,min)=>{const p=projected(pos);if(!p)return;const r=Math.max(min,radius*viewLens*canvas.clientHeight/(2*p[2]));if(Math.hypot(px-p[0],py-p[1])<=r)candidates.push({depth:p[2],fn})};if(!inspecting&&!remoteOpen){
   env?.ui.targets(add,x,z);
   printing?.shelfTargets(add);utilities.targets(add);
   if(!elEnter.hidden)add([bench.x,1.05,bench.z],.52,openElectronics,48);
 }if(nearRemote()&&elEnter.hidden)add([remotePos[0],remotePos[1]+.017,remotePos[2]],.085,openRemote,24);if(doorNearby())for(const side of [-1,1])add(doorPoint(doorLeaves[1],.098,1.123,side*.063),.12,toggleDoor,24);if(!inspecting||(printerClose&&!enderClose))add(kpModel.lcd,.055,startKingroon,22);if(!inspecting||enderClose)add(knobWorld,.025,()=>{if(printing?.jobs.busy(0)){printing.open(0);return;}if(printerStart===null&&!printerQueued){printerQueued=true;info.textContent='Demo Creality · 12 detik';dirty=true}},14);if(!printerClose||!inspecting)for(const r of robots)add([r.x,.10,r.z],.20,()=>startRobot(r),20);candidates.sort((a,b)=>a.depth-b.depth);if(candidates.length)candidates[0].fn();
 else if(interaction&&inspecting&&printerClose){
  const p=projected(enderClose?[-.90,1.20,-4.46]:[-1.93,1.21,-4.46]);
  const half=p&&.35*viewLens*canvas.clientHeight/(2*p[2]);
  if(p&&Math.abs(px-p[0])<half&&Math.abs(py-p[1])<half*1.14)printing.open(enderClose?0:1);
 }
}

function serviceNearby(){
 return !printing?.collection.held&&!printing?.active&&!inspecting&&!remoteOpen&&Math.hypot(x+.65,z+3.46)<1.79&&x<-.06&&z> -3.95&&pitch<.35;
}
function enterService(quick,direct=false){
 if(!direct&&!serviceNearby())return;
 inspecting=serviceClose=true;
 printerClose=enderClose=false;
 kpButton.hidden=true;
 serviceOpen.hidden=quickLook.hidden=true;
 look=tapDown=joyId=null;jx=jy=0;keys.clear();nub.style.transform='none';
 const beforeService=[x,z,yaw,pitch];
 play.enter([x,1.54,z],yaw,pitch,quick,()=>{
   exitInspection();[x,z,yaw,pitch]=beforeService;player?.stand();dirty=true;
 });
 dirty=true;
}
serviceOpen.onclick=()=>enterService(false);
quickLook.onclick=()=>enterService(true);
function exitInspection(){
 if(serviceClose){play.leave();info.textContent='Pilih Duduk / Mulai servis atau Inspeksi meja';}
 serviceClose=false;
 inspecting=false;kpButton.hidden=true;document.querySelector('#inspectExit').hidden=true;
}
// These two optional camera presets end on the first walking input.
let utilityView='';
const utilitySpots={
 utilities:[-1.86,2.705,-Math.PI/2,-.399],
 get cooler(){return utilities.tapSpot;},
 // Keep the player radius clear of the new outer parapet at Z 6.78.
 get 'entrance-window'(){return [-1.957,env?6.49:6.79,-.161,-.20]}
};
const actions=document.querySelector('#actions'),elEnter=document.querySelector('#elEnter');
const elDialog=document.createElement('dialog');
elDialog.id='elDialog';
elDialog.innerHTML='<div class="elBar"><strong>Electronics Lab</strong><button id="elClose">Keluar</button></div><div id="elContent"></div>';
const elContent=elDialog.lastChild;
document.body.append(elDialog);
let electronics=null,elActive=false,elLoading=false,elError='';
function setupHUD(){
 actions.prepend(document.querySelector('#pcDock'),document.querySelector('#utilityPanel'));
 actions.append(robotAlert);
 robotAlert.id='robotAlert';
 elDialog.setAttribute('aria-label','Electronics Lab');
 window.addEventListener('pagehide',()=>{if(elActive)closeElectronics();clearMotion();});
 elDialog.addEventListener('pointercancel',clearMotion);
 addEventListener('resize',()=>{
   if(elActive&&innerHeight>innerWidth&&matchMedia('(pointer:coarse)').matches)closeElectronics();
 });
 elDialog.onclick=e=>{if(e.target===elDialog)electronics?.pick(e.clientX,e.clientY);};
 const edit='input,textarea,select,option,[contenteditable],.CodeMirror,.monaco-editor,[data-selectable],pre,code';
 for(const type of ['selectstart','contextmenu'])document.addEventListener(type,e=>{
   const path=e.composedPath();
   if(!path.some(n=>n.matches?.(edit))&&path.some(n=>n.matches?.('canvas,button,header,footer,section,#pad,#info,#printing,#utilityPanel,#topControls,#serviceHUD,#elDialog,.rb')))e.preventDefault();
 });
 elEnter.onclick=openElectronics;
 elDialog.querySelector('#elClose').onclick=closeElectronics;
 elDialog.oncancel=e=>{e.preventDefault();closeElectronics();};
}
function openElectronics(){
 if(elActive||computers.active||serviceClose||remoteOpen||printing.active||robotics?.active||printing.collection.held)return;
 clearMotion();utilities.stop();elActive=true;
 elDialog.showModal();showElectronics();
}
function closeElectronics(){
 if(!elActive)return;
 electronics?.release();elActive=false;elDialog.close();clearMotion();spot.focus({preventScroll:true});spot.blur();
}
function showElectronics(){
 if(!elActive)return;
 if(electronics){try{electronics.open();}catch(e){elFailure(e);}return;}
 elContent.textContent=elError||'Memuat modul virtual…';
 if(elError){
   const retry=document.createElement('button');retry.textContent='Coba lagi';retry.onclick=loadElectronics;elContent.append(retry);
 }
}
function elFailure(e){
 delete elEnter.dataset.ready;
 elDialog.classList.remove('inspect');
 electronics?.dispose();
 bench.bounds.splice(0,4,bench.x-.415,bench.x+.415,bench.z-.92,bench.z+.92);
 dirty=true;
 electronics=null;elError='Electronics Lab tidak tersedia · '+e.message+' ';
 elEnter.textContent='Electronics · Coba lagi';showElectronics();
}
let elAttempt=0,elSheet;
async function loadElectronics(){
 if(elLoading||electronics)return;
 elLoading=true;elError='';showElectronics();
 const suffix='?v=28p1&attempt='+(++elAttempt);
 let timer;
 try{
   elSheet?.remove();
   const style=elSheet=document.createElement('link');style.rel='stylesheet';style.href='./css/electronics.css'+suffix;
   const css=new Promise((resolve,reject)=>{
     style.onload=resolve;style.onerror=()=>{style.remove();reject(Error('electronics.css'));};
     document.head.append(style);
   });
   const [module]=await Promise.race([Promise.all([import('./electronics.js'+suffix),css]),
     new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Waktu muat habis')),20000);})]);
   clearTimeout(timer);
   electronics=await module.createLab({gl,getUniforms:()=>({p0,p1,p2,opacity,screenFlag:env?.gfx.u.screen}),setSceneAttrib,bench,root:elContent,
     colorIndex:gl.getAttribLocation(program,'col'),refresh:()=>dirty=true});
   bench.bounds.splice(0,4,bench.x-.40,bench.x+.40,bench.z-.84,bench.z+.84);
   elEnter.dataset.ready='1';elEnter.textContent='Electronics Lab';dirty=true;showElectronics();
 }catch(e){elFailure(e);}finally{elLoading=false;clearTimeout(timer);}
}
function drawElectronics(glass){
 if(!electronics||!visibleDesk(bench.x,.84,bench.z,1.48))return;
 try{electronics.draw(glass,viewEye);}catch(e){elFailure(e);}
 finally{identityPose();gl.uniform1f(opacity,1);setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);}
}

spot.onchange=()=>{
 spot.blur();
 if(player?.locked||player?.seated){spot.selectedIndex=0;return}
 if(elActive)closeElectronics();
 if(computers?.active||robotics?.active||printing?.active){spot.selectedIndex=0;return;}
 if(interaction){
  if(interaction.choose(spot.value)){spot.selectedIndex=0;exitInspection();if(remoteOpen)document.querySelector('#remoteClose').click();return}
  if(spot.value==='teacher-seat'){
   exitInspection();[x,z,yaw,pitch]=[2.10,-3.76,-1.16,-.635];spot.selectedIndex=0;dirty=true;return;
  }
 }
 if(env?.ui.has(spot.value)){
   const k=spot.value;spot.selectedIndex=0;
   if(remoteOpen)document.querySelector('#remoteClose').click();
   exitInspection();utilities.stop();utilityView='';clearMotion();
   if(k==='garden'){[x,z,yaw,pitch]=[0,5.87,Math.PI,-.08];dirty=true;return}
   env.ui.open(k);return;
 }
 if(spot.value==='electronics'){
   spot.selectedIndex=0;
   if(remoteOpen)document.querySelector('#remoteClose').click();
   exitInspection();utilities.stop();utilityView='';
   x=2.14;z=bench.z;yaw=Math.PI/2;pitch=-.39;clearMotion();
   info.textContent='Electronics Lab · Buka meja untuk mulai';
   return;
 }
 const index=spot.selectedIndex-1;if(index<0)return;
 utilities.stop();utilityView='';
 if(spot.value==='robotics'){
   if(remoteOpen)document.querySelector('#remoteClose').click();
   exitInspection();[x,z,yaw,pitch]=spots[1];
   if(robotics)robotics.open(0,'top');
   else if(robotLoading)info.textContent='Menyiapkan Robotics Lab…';
   else robotAlert.hidden=false;
   dirty=true;spot.selectedIndex=0;return;
 }
 if(/^pc[1-6]$/.test(spot.value)){
   if(remoteOpen)document.querySelector('#remoteClose').click();
   exitInspection();
   const d=desks.find(d=>d.id===Number(spot.value.slice(2)));if(!d){spot.selectedIndex=0;return;}
   const position=[1.53,1.76,1.93,2.1].map(n=>d.x-d.s*n).find(px=>free(px,d.monitorZ));
   if(position!==undefined){x=position;z=d.monitorZ;yaw=d.s*Math.PI/2;pitch=-.4;}
   info.textContent=position===undefined?'Akses meja terhalang':'Pilih Duduk untuk membuka TAV OS';
   spot.selectedIndex=0;dirty=true;return;
 }
 if(Object.prototype.hasOwnProperty.call(utilitySpots,spot.value)){
   if(remoteOpen)document.querySelector('#remoteClose').click();
   exitInspection();
   utilityView=spot.value;
   [x,z,yaw,pitch]=utilitySpots[utilityView];
   info.textContent='Pilih objek · Geser untuk memutar kamera';
   dirty=true;spot.selectedIndex=0;return;
 }
 if(spot.value==='display'){
   if(remoteOpen)document.querySelector('#remoteClose').click();
   visitDisplay();spot.selectedIndex=0;return;
 }
 if(serviceClose)exitInspection();
 if(index===spots.length-1){
  if(remoteOpen)document.querySelector('#remoteClose').click();
  info.textContent='Pilih Duduk / Mulai servis atau Inspeksi meja';
 }
 if(index>=spots.length){
  printerClose=index===spots.length+1||index===spots.length+2;enderClose=index===spots.length+2;activeRobot=index===spots.length+3?secondRobot:mainRobot;
  inspecting=true;info.textContent=enderClose?'Ketuk kenop bulat untuk demo 12 detik':printerClose?'Ketuk LCD Kingroon atau tombol demo 10 detik':robotics?'Ketuk robot untuk membuka kontrol':'Ketuk robot untuk mulai ke FINISH';yaw=enderClose?0:printerClose?-.34:-.63;pitch=enderClose?-.115:printerClose?-.26:-.55;
  document.querySelector("#inspectExit").textContent=printerClose?"Kembali ke meja printer":"Kembali ke lintasan";
  document.querySelector('#inspectExit').hidden=false;kpButton.hidden=!(printerClose&&!enderClose);
 }else{
  if(inspecting||info.textContent.startsWith('Ketuk rak')||info.textContent.startsWith('Pilih Pajangan'))info.textContent='Pilih objek · Geser untuk memutar kamera';
  exitInspection();[x,z,yaw,pitch]=spots[index];
 }
 dirty=true;spot.selectedIndex=0;
};
document.querySelector('#inspectExit').onclick=()=>{
 const back=serviceClose?service.spot:spots[printerClose?2:1];
 exitInspection();[x,z,yaw,pitch]=back;dirty=true;
};
const keys=new Set();onkeydown=e=>{
 if(collection?.packOpen||env?.ui.active||player?.locked)return;
 if(e.key!=='Escape'&&e.target.matches?.('input,textarea,[contenteditable=true]'))return;if(elActive){if(e.key==='Escape'&&!e.defaultPrevented)closeElectronics();return;}if(remoteOpen&&e.key==='Escape'){document.querySelector('#remoteClose').click();return;}if(robotics?.active)return;if(computers?.active){if(e.key==="Escape")computers.leave();return;}if(printing?.active){if(e.key==='Escape'&&!e.repeat){e.preventDefault();printing.back();}return;}if(serviceClose){if(e.key==='Escape')play.escape();return;}if(interaction&&!e.repeat&&!e.target.matches?.('select,input,textarea,button')){
 if(e.key==='Escape'&&interaction.occupied){interaction.leave();return}
 if((e.key.toLowerCase()==='e'||e.key==='Enter')&&interaction.use())return;
}
if(e.key==='Escape'&&interaction?.occupied){interaction.leave();return}
if(e.key==='Escape'&&inspecting){document.getElementById('inspectExit').click();return}
if(!interaction&&e.key.toLowerCase()==='e'&&!e.repeat&&doorNearby()){toggleDoor();return;}if(document.activeElement===spot&&e.key.startsWith('Arrow'))return;keys.add(e.key.toLowerCase());if(e.key.startsWith('Arrow'))e.preventDefault()};onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>{clearMotion();if(elActive&&document.activeElement?.type!=='file')closeElectronics()};let look=null,tapDown=null;
canvas.onpointerdown=e=>{if(interaction&&!inspecting&&!remoteOpen)return;if(elActive||computers?.active||robotics?.active||serviceClose||printing?.active)return;if(look)return;look=[e.pointerId,e.clientX,e.clientY];tapDown=[e.clientX,e.clientY,performance.now()];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(serviceClose)return;if(look&&look[0]===e.pointerId){yaw+=(e.clientX-look[1])*.005;pitch=Math.max(-1.3,Math.min(1.2,pitch-(e.clientY-look[2])*.005));look=[e.pointerId,e.clientX,e.clientY];dirty=true}};
function endLook(e){if(serviceClose)return;if(look&&look[0]===e.pointerId){if(e.type==='pointerup'&&tapDown&&performance.now()-tapDown[2]<500&&Math.hypot(e.clientX-tapDown[0],e.clientY-tapDown[1])<9)tapScene(e);look=null;tapDown=null}}canvas.onpointerup=endLook;canvas.onpointercancel=endLook;canvas.onlostpointercapture=endLook;
function joy(e){let r=pad.getBoundingClientRect(),a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2,k=Math.max(32,Math.hypot(a,b));jx=a/k;jy=-b/k;nub.style.transform='translate('+jx*32+'px,'+(-jy*32)+'px)'}
let joyId=null;pad.onpointerdown=e=>{if(collection?.packOpen||player?.locked||interaction?.occupied||env?.ui.active||elActive||computers?.active||serviceClose||printing?.active||robotics?.active||joyId!==null)return;joyId=e.pointerId;pad.setPointerCapture(e.pointerId);joy(e)};pad.onpointermove=e=>{if(e.pointerId===joyId)joy(e)};
function endJoy(e){if(e.pointerId!==joyId)return;joyId=null;jx=jy=0;nub.style.transform='none'}pad.onpointerup=endJoy;pad.onpointercancel=endJoy;pad.onlostpointercapture=endJoy;
function free(a,b){
 // If a drawer opens beside the player, always permit walking back into the aisle.
 if(electronics?.drawerHit(a,b)&&!(a<x&&electronics.drawerHit(x,z)))return false;
 return Math.abs(a)<3.8&&b> -4.79&&b<6.82&&!collection?.hit(a,b)&&!interaction?.blocked(a,b)&&!env?.hit(a,b)&&!utilities?.sash.hit(a,b)&&!utilities?.seatHits(a,b)&&!doorHits(a,b,doorAmount)&&!obstacles.some(([l,r,k,f])=>a>l-.16&&a<r+.16&&b>k-.16&&b<f+.16)}
 // Local bed coordinates measured on the visible top faces in the V21 runtime.
 // Track the very same interpolated transform used by each printer draw call.
 const anchors=[
   {m:printerGroups[1].m,local:[0,.0912,.004],origin:printerOrigin,scale:printerS,end:288},
   {m:kpParts[51].m,local:[.029,.0953,-.009],origin:kpModel.origin,scale:kpModel.scale,end:600}
 ];
 const bedPositions=[new Float32Array(3),new Float32Array(3)];
 function printBed(i){
   const {m,local,origin,scale,end}=anchors[i],f=i?kpFrame:printerFrame;
   const k=Math.floor(f),j=Math.min(k+1,end),a=f-k,out=bedPositions[i];
   for(let row=0;row<3;row++){
     let value=0;
     for(let col=0;col<4;col++){
       const n=row*4+col;
       value+=(col===3?1:local[col])*(m[k*12+n]*(1-a)+m[j*12+n]*a);
     }
     out[row]=origin[row]+value*scale+(row===1?.00012:0);
   }
   return out;
 }
 function printFrame(i,f){
   if(i){
     if(kpLast!==f){kpFrame=kpLast=f;kpMorph(f);}
   }else if(printerLast!==f){
     printerFrame=printerLast=f;
     for(const g of printerGroups)if(!g.rigid&&(g.m||g.d.length)){
       posePrinter(g,f);uploadPart(g.start,g.v);
     }
   }
   dirty=true;
 }
 function visitDisplay(){
   if(!printing){info.textContent='Koleksi 3D belum tersedia';return;}
   exitInspection();
   info.textContent=printing.collection.mounted||printing.collection.busy?'Ketuk rak atau pilih Rak hasil 3D':'Pilih Pajangan PC pojok';[x,z,yaw,pitch]=printing.collection.desk;dirty=true;
 }
 function initPrinting(){
   printing=TAVPrinting({gl,room:program,obstacles,bind:setSceneAttrib,dirty:()=>dirty=true,go:visitDisplay,
     resetInput(){jx=jy=0;keys.clear();look=tapDown=joyId=null;nub.style.transform='none';},
     canStart:i=>i?kpReady&&!kpQueued&&kpStart===null:!printerQueued&&printerStart===null,
     pose:()=>({eye:viewEye,yaw,pitch,lens:viewLens}),bed:printBed,rewind:i=>printFrame(i,0)
   });
 }
 // While the first scene is idle, leave its first frame on screen. This
 // prevents a software GPU queue from blocking optional asset uploads.
 // Any input resumes live rendering immediately, including during recovery.
 let firstIdle=true;
 const wake=()=>{firstIdle=false;dirty=true};
 for(const type of ['keydown','pointerdown','wheel','change','resize'])
  addEventListener(type,wake,{once:true,passive:true,capture:true});
 const playerRecovery=document.querySelector('#playerRetry');
 let clockSecond=-1;
 function updateClock(){const now=env?Math.floor(env.state.s.minutes*60000)+new Date().getTimezoneOffset()*60000:Date.now(),tick=Math.floor(now/100);if(tick===clockSecond)return;clockSecond=tick;const d=new Date(now),sec=d.getSeconds()+d.getMilliseconds()/1000;const angles=[(d.getHours()%12+d.getMinutes()/60+sec/3600)*Math.PI/6,(d.getMinutes()+sec/60)*Math.PI/30,sec*Math.PI/30];clockHands.forEach((h,i)=>{const a=angles[i],c=Math.cos(a),q=Math.sin(a),v=h.v;v.set(h.base);for(let j=0;j<v.length;j+=8){const dx=h.base[j]-wc.x,dy=h.base[j+1]-wc.y;v[j]=wc.x+dx*c+dy*q;v[j+1]=wc.y-dx*q+dy*c}uploadPart(h.start,v)});dirty=true}

 function draw(t){
   try{frame(t)}
   catch(e){
     if(interaction){interactionFail(e);requestAnimationFrame(draw);return}
     if(!env)throw e;
     environmentFail(e);requestAnimationFrame(draw);
   }
 }
 function frame(t){if(document.hidden||!window.TAVExperience.canPlay()){player?.pause();env?.state.pause();robotics?.suspend();utilities?.stop();old=t;jx=jy=0;keys.clear();printing?.jobs.suspend();requestAnimationFrame(draw);return;}
 if(firstIdle&&lastEnvironmentFrame){
   if(envBusy||busy28||(interaction&&!player?.ready&&playerRecovery.hidden)){
    old=t;requestAnimationFrame(draw);return;
   }
   firstIdle=false;dirty=true;
 }
 // The rack faces away from the clock. Avoid refreshing a static collection
 // ten times per second. Clock hands catch up to wall time on return.
 if(env){
   env.state.tick(t,x,z,yaw,doorAmount);env.ui.tick(t);
   const {s,fx}=env.state;
   if(s.autoTime||fx.rpm>1||fx.rain>.003||fx.button||s.autoWeather||env.ui.active||z>4||yaw>1.6||yaw< -1.6||t-lastEnvironmentFrame>175)dirty=true;
 }
 interaction?.tick(t);
 if(collection)try{collection.tick(t)}catch(e){collectionFail(e)}
 if(!envBusy&&printing?.mode!=='display'&&!elActive)updateClock();
 const strideDt=Math.max(0,Math.min(.12,(t-old)/1000));let dt=Math.min(.05,strideDt);old=t;if(play.tick(t,serviceClose))dirty=true;updatePrinter(t);updateKingroon(t);
 if(printing){
   if(printing.tick(t,x,z,inspecting&&printerClose?(enderClose?0:1):-1,inspecting&&!printerClose&&!serviceClose,serviceClose,remoteOpen))dirty=true;
   if(!printing.flat()&&(printing.active||printerClose&&inspecting||z<-.8))for(const job of printing.jobs.list){
     if(!job.item)continue;
     const i=job.id,f=Math.round(job.progress*anchors[i].end*2)/2;
     if((i?kpFrame:printerFrame)!==f)printFrame(i,f);
   }
 }
 if(robotics)robotStep(t);else updateRobots(dt);
 updateDoor(dt);updateAC(dt);let f=(+keys.has('w'))-keys.has('s')+jy+(+keys.has('arrowup'))-keys.has('arrowdown'),a=(+keys.has('d'))-keys.has('a')+jx,turn=(+keys.has('arrowright'))-keys.has('arrowleft');
 if(collection?.packOpen||player?.locked||interaction?.occupied||env?.ui.active||elActive||serviceClose||printing?.active||computers.active||robotics?.active)f=a=turn=0;
 if(player?.ready&&remoteOpen)f=a=0;
 if(player?.ready&&utilityView&&(a||f)){utilityView='';player.snap()}
 if(turn){yaw+=turn*dt*1.6;dirty=true}if(inspecting&&(a||f)){yaw+=a*dt*1.65;pitch=Math.max(-1.45,Math.min(-.14,pitch-f*dt));dirty=true}else if(player?.ready){
  [x,z]=player.advance(x,z,yaw,a,f,keys.has('shift'),!!(jx||jy),strideDt);
 }else if(a||f){let v=2.2*dt/Math.max(1,Math.hypot(a,f)),nx=x+(a*Math.cos(yaw)+f*Math.sin(yaw))*v,nz=z+(a*Math.sin(yaw)-f*Math.cos(yaw))*v;if(free(nx,z))x=nx;if(free(x,nz))z=nz;dirty=true}
 player?.tick(t);
 if(collection)try{collection.afterPose(t)}catch(e){collectionFail(e)}
 const cw=Math.max(1,canvas.clientWidth),ch=Math.max(1,canvas.clientHeight),cap=TAVModels.budget?.(gl)||{edge:4096,pixels:2073600},ratio=Math.min(cap.edge/Math.max(cw,ch),devicePixelRatio||1,window.TAVExperience.quality==='hd'?3:1.12,Math.sqrt((window.TAVExperience.quality==='hd'?cap.pixels:620000)/(cw*ch))),w=Math.max(1,Math.round(cw*ratio)),h=Math.max(1,Math.round(ch*ratio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;dirty=true;printing?.refresh()}
 if(utilityView&&(a||f||inspecting||serviceClose||remoteOpen||printing?.active))utilityView='';
 const available=!interaction?.occupied&&!env?.ui.active&&!elActive&&!robotics?.active&&!inspecting&&!serviceClose&&!remoteOpen&&!printing?.active&&!printing?.collection.held;
 const atBench=available&&!computers.active&&x>1.65&&x<3.2&&Math.abs(z-bench.z)<.91;
 if(elEnter.hidden===atBench)elEnter.hidden=!atBench;
 if(atBench&&info.textContent.startsWith('Pilih Duduk'))info.textContent='Electronics Lab · Ketuk meja untuk mulai';
 if(!atBench&&!elActive&&info.textContent.startsWith('Electronics Lab ·'))info.textContent='Pilih objek · Geser untuk memutar kamera';
 if(electronics)try{if(electronics.tick(dt,t,elActive))dirty=true;}catch(e){elFailure(e);}
 computers.nearby(x,z,available&&!atBench);
 if(utilities.tick(Math.max(0,Math.min(interaction?.occupied ? .45 : .1,(t-utilityTime)*.001)),x,z,yaw,available&&!computers.active))dirty=true;
 utilityTime=t;
 // Keep jobs and original robot demos running under the opaque desktop.
 if(computers.active){computers.tick(t);requestAnimationFrame(draw);return;}
 if(printing?.flat()){
   printing.renderPreview();gl.useProgram(program);setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);
   dirty=true;requestAnimationFrame(draw);return;
 }
 if(dirty){
 collection?.previewPack?.(t);
 // A camera exposure is rendered before the normal view in the same loop.
 // No HUD, phone or previous camera frame can enter the resulting bitmap.
 const exposure=collection?.capture;
 for(const capture of exposure?[exposure,null]:[null]){
 lastEnvironmentFrame=t;gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.viewport(0,0,w,h);gl.clearColor(.75,.83,.84,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const hideService=!serviceNearby();
 if(hideService&&!serviceClose&&info.textContent.startsWith('Pilih Duduk / Mulai servis'))info.textContent=matchMedia('(pointer:coarse)').matches?'Joystick untuk jalan · Geser layar untuk melihat':'WASD untuk jalan · Seret mouse untuk melihat';
 if(serviceOpen.hidden!==hideService)serviceOpen.hidden=quickLook.hidden=hideService;
 const robotCamera=robotics?.active?robotics.camera:null;
 const oldYaw=yaw,oldPitch=pitch,focus=capture||env?.ui.camera||(elActive&&electronics?.camera)||robotCamera||printing?.camera||interaction?.camera||player?.camera;
 let serviceView;
 if(focus){
  viewEye=focus.eye;yaw=focus.yaw;pitch=focus.pitch;gl.uniform3f(eye,...viewEye);
 }else if(serviceClose){
  serviceView=play.view;
  yaw=serviceView.yaw;pitch=serviceView.pitch;
  viewEye=serviceView.eye;
  gl.uniform3f(eye,...viewEye);
 }else if(inspecting){
  pitch=Math.max(-1.45,Math.min(enderClose?-.035:-.14,pitch));
  if(printerClose)yaw=Math.max(-1.15,Math.min(1.15,yaw));
  const radius=(enderClose?1.58:printerClose?.94:.225*activeRobot.size)*Math.max(1,h/w*.84);
  viewEye=[(enderClose?-.9:printerClose?-1.88:activeRobot.x)-radius*Math.sin(yaw)*Math.cos(pitch),(printerClose?1.25:.0242+.0238*activeRobot.size)-radius*Math.sin(pitch),(printerClose?-4.49:activeRobot.z)+radius*Math.cos(yaw)*Math.cos(pitch)];gl.uniform3f(eye,...viewEye);
 }else{viewEye=[x,utilityView==='cooler'?utilities.tapEye:1.54,z];gl.uniform3f(eye,...viewEye);}gl.uniform4f(rot,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));const lens=focus?focus.lens:serviceClose?serviceView.lens:inspecting&&enderClose?2.82:utilityView==='cooler'?1.92:utilityView==='entrance-window'?1.04:1.35;viewLens=lens;if(!capture)interaction?.record(viewEye,yaw,pitch,lens);gl.uniform2f(scale,lens*h/w,lens);const near=focus?.near??(focus?.012:serviceClose?.014:inspecting&&!printerClose?.025:.14),far=24;gl.uniform2f(clipDepth,(far+near)/(far-near),2*far*near/(far-near));gl.uniform1f(opacity,1);
 const tableOnly=serviceClose&&TAVCamera.tabletopOnly();
 if(env&&!tableOnly){
   interaction?.lcd.update(t,viewEye,visibleDesk);
   try{
     const key=[player?.stamp,interaction?.stamp,doorAmount,utilities.sash.amount,printerFrame,kpFrame,electronics?.shadowKey,...robots.flatMap(r=>[r.x,r.z,r.heading])].join(':');
     identityPose();gl.bindTexture(gl.TEXTURE_2D,labTexture);
     env.gfx.begin(key,()=>{
       casting=true;
       try{setSceneAttrib(sceneBuffer);drawSolid();drawKingroon();drawDesks();drawEntrance(false);env.draw(false,true);gl.bindTexture(gl.TEXTURE_2D,labTexture);interaction?.cast([p0,p1,p2]);player?.draw(null,env.gfx.light,true)}
       finally{casting=false;identityPose();setSceneAttrib(sceneBuffer)}
     },env.yardVisible()||visibleDesk(0,2,6,4));
     setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);
   }catch(e){environmentFail(e);requestAnimationFrame(draw);return}
 }
 if(!tableOnly){drawSolid();if(!focus||visibleDesk(-1.97,1.26,-4.45,.78))drawKingroon();drawDesks();drawAC();drawEntrance(false);env?.draw();identityPose();utilities.draw(visibleDesk,viewEye,yaw,pitch,lens,w/h,near,far);printing?.world(visibleDesk,viewEye,yaw,pitch,lens,w/h,near,far);}
 // The printer close-up looks toward -Z. The workshop is entirely behind this view.
 if(!focus||printing.mode!=='job')service.draw(gl,program,setSceneAttrib,visibleDesk,viewEye,yaw,pitch,lens,w/h,near,far);
 const lensPose={eye:viewEye,yaw,pitch,lens,near,aspect:w/h};
 if(env&&!tableOnly){
  player?.draw(lensPose,env.gfx.light,false,capture?.pass||(interaction?.mode()==='phone'?'phone':''));
  if(collection)try{collection.draw(lensPose,false,capture)}catch(e){collectionFail(e)}
 }
 gl.useProgram(program);setSceneAttrib(sceneBuffer);identityPose();
 gl.bindTexture(gl.TEXTURE_2D,labTexture);
 if(!tableOnly){
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 if(env){
   env.gfx.rain(env.yardVisible());env.draw(true);identityPose();setSceneAttrib(sceneBuffer);
   gl.uniform1f(env.gfx.u.glassRain,env.state.fx.rain);
 }
 drawEntrance(true);
 if(env)gl.uniform1f(env.gfx.u.glassRain,0);
 drawElectronics(true);drawVentGlass();gl.uniform1f(opacity,.125);
 gl.drawArrays(gl.TRIANGLES,solidVertices,(collection?.collection?oldGlass:clockGlassStart)-solidVertices);
 gl.uniform1f(opacity,.055);gl.drawArrays(gl.TRIANGLES,clockGlassStart,clockGlintStart-clockGlassStart);gl.uniform1f(opacity,.26);gl.drawArrays(gl.TRIANGLES,clockGlintStart,partitionStart-clockGlintStart);gl.uniform1f(opacity,.28);gl.drawArrays(gl.TRIANGLES,partitionStart,data.length/8-partitionStart);
 if(collection)try{collection.draw(lensPose,true,capture)}catch(e){collectionFail(e)}
 gl.depthMask(true);gl.disable(gl.BLEND);env?.gfx.end();}
 if(printing){
   if(capture){
    try{collection?.captureFrame()}catch(e){collectionFail(e)}
   }else printing.overlay(projected);
   setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);
   if(focus){yaw=oldYaw;pitch=oldPitch;}
 }
 }
 dirty=false}requestAnimationFrame(draw)}
// Optional robotics is mounted only after the V24 core has finished booting.
let robotics=null,robotLoading=false,robotAttempt=0,robotSheet=null;
const robotAlert=document.createElement('aside');
robotAlert.hidden=true;
robotAlert.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:76px;z-index:16;background:#12272deF;border:1px solid #ffc46b;border-radius:10px;padding:8px;font:13px system-ui;max-width:80vw';
robotAlert.innerHTML='<span></span> <button type="button">Coba lagi</button> <button aria-label="Tutup">×</button>';
document.body.append(robotAlert);
robotAlert.children[1].onclick=loadRobotics;
robotAlert.lastChild.onclick=()=>robotAlert.hidden=true;
function robotFailure(error){
 console.warn('Robotics Lab',error);
 const before=robotics;robotics=null;
 try{before?.dispose();}catch{}
 for(const r of robots){
   Object.assign(r,r.original);r.running=false;r.seg=0;
   uploadPart(r.start,r.base);
 }
 dirty=true;
 robotAlert.firstChild.textContent='Robot 3D belum aktif · '+String(error.message||error).slice(0,140);
 robotAlert.hidden=false;
}
async function loadRobotics(){
 if(robotLoading||robotics||TAVBoot.error)return;
 robotAlert.hidden=true;robotLoading=true;
 let timer;
 const build='25p1',suffix='?v=26p1'+(robotAttempt++?'&retry='+Date.now():'');
 try{
   const css=new Promise((resolve,reject)=>{
     robotSheet?.remove();
     const sheet=robotSheet=document.createElement('link');
     sheet.rel='stylesheet';sheet.href='./css/robotics.css'+suffix;
     sheet.onload=resolve;sheet.onerror=()=>reject(Error('css/robotics.css gagal dimuat'));
     document.head.append(sheet);
   });
   const load=async(name,key)=>{
     try{
       const component=(await import('./'+name+'.js'+suffix)).default;
       if(!component||component.release!==build)throw Error('Versi tidak cocok');
       return component;
     }catch(e){throw Error('js/'+name+'.js · '+e.message);}
   };
   const [drive,panel,create]=await Promise.race([
     Promise.all([load('robot-drive'),load('robot-panel'),load('robot-lab'),css]),
     new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Pemuatan modul robot melebihi 25 detik')),25000);})
   ]);
   if(TAVBoot.error)return;
   if(typeof computers.attachRobots!=='function')throw Error('Periksa versi js/tav-pc.js');
   const crop=document.createElement('canvas');crop.width=crop.height=512;
   const ctx=crop.getContext('2d');ctx.drawImage(atlas,0,1536,512,512,0,0,512,512);
   const pixels=ctx.getImageData(0,0,512,512).data;
   robotics=create(robots,canvas,computers,clearMotion,drive,panel,pixels);
   actions.append(document.getElementById('rbQuick'),document.getElementById('rbEntry'));
   dirty=true;
 }catch(e){robotFailure(e);}
 finally{clearTimeout(timer);robotLoading=false;}
}
function uploadRobot(r){
 const angle=r.heading-r.original.heading,c=Math.cos(angle),q=Math.sin(angle);
 const v=r.v,base=r.base;
 v.set(base);
 // Roll the original wheel profiles and cap details about their model axle.
 for(const wheel of r.wheels){
   const phase=wheel.side>0?r.phaseL:r.phaseR,cos=Math.cos(phase),sin=Math.sin(phase);
   const y=.0242+.020*r.size,z=r.original.z+.058*r.size;
   for(let j=wheel.from;j<wheel.to;j+=8){
     const dy=base[j+1]-y,dz=z-base[j+2];
     v[j+1]=y+cos*dy-sin*dz;v[j+2]=z-sin*dy-cos*dz;
   }
 }
 for(let j=0;j<v.length;j+=8){
   const x0=v[j]-r.original.x,z0=v[j+2]-r.original.z;
   v[j]=r.x+c*x0+q*z0;v[j+2]=r.z-q*x0+c*z0;
 }
 uploadPart(r.start,v);r.poseDirty=false;
}
function robotStep(t){
 try{
   const inspect=inspecting&&!printerClose&&!serviceClose?activeRobot:null;
   const allowed=!interaction?.occupied&&!elActive&&!serviceClose&&!remoteOpen&&!computers.active&&!printing?.active&&!printing?.collection.held&&(!inspecting||inspect!==null);
   if(robotics.tick(t,x,z,allowed&&!env?.ui.active,inspect,viewEye,canvas.clientWidth/Math.max(1,canvas.clientHeight)))dirty=true;
   if(!computers.active&&!printing?.flat())for(const r of robots)if(r.poseDirty){uploadRobot(r);dirty=true;}
 }catch(error){robotFailure(error);}
}

function clearMotion(){
 keys.clear();joyId=look=tapDown=null;jx=jy=0;nub.style.transform='none';dirty=true;
}
let tvRevision=0;
async function changeTV(src){
 const rev=++tvRevision;
 const patch=document.createElement('canvas');patch.width=patch.height=512;
 const ctx=patch.getContext('2d');
 if(!src)ctx.drawImage(atlas,1024,1536,512,512,0,0,512,512);
 else{
   const slide=new Image();slide.src=src;await slide.decode();
   if(rev!==tvRevision)return false;
   ctx.drawImage(slide,0,0,512,512);
 }
 const unit=gl.getParameter(gl.ACTIVE_TEXTURE);
 gl.activeTexture(gl.TEXTURE0);
 const prev=gl.getParameter(gl.TEXTURE_BINDING_2D);
 try{
   gl.bindTexture(gl.TEXTURE_2D,labTexture);
   gl.texSubImage2D(gl.TEXTURE_2D,0,1024,1536,gl.RGB,gl.UNSIGNED_BYTE,patch);
   gl.generateMipmap(gl.TEXTURE_2D);dirty=true;
   return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR;
 }finally{gl.bindTexture(gl.TEXTURE_2D,prev);gl.activeTexture(unit);}
}
// The room's existing printer jobs own the virtual beds and finished objects.
function stationPrinters(){
 const jobs=printing.jobs, C=TAVCatalog;
 const names=['creality','kingroon'],models=['tav','karnas','key'],loading=[false,false];
 function list(){
   return jobs.list.map(j=>j.item?{
     id:j.item.id,model:j.item.c.model==='name'?'key':j.item.c.model,name:j.item.c.name,
     status:j.state==='COMPLETED'?'done':j.state==='PAUSED'?'paused':'running',
     elapsed:j.time,duration:j.total
   }:null);
 }
 async function perform(action,k,value,stillHere){
   const i=names.indexOf(k);
   if(i<0)throw Error('Printer tidak dikenal');
   const j=jobs.list[i];
   const busy=()=>jobs.busy(i)||(i?kpStart!==null||kpQueued||!kpReady:printerStart!==null||printerQueued);
   if(action==='send'){
     if(busy()||loading[i])throw Error('Printer sedang dipakai atau hasil belum diambil');
     const model=models.indexOf(value?.model);
     const size=[80,100,112].indexOf(value?.scale);
     if(model<0||size<0||value.printer!==k)throw Error('Pilihan model atau ukuran tidak sesuai');
     const c=C.newConfig(model);
     Object.assign(c,{size,custom:model===2||value.palette==='custom',base:value.base,ink:value.textColor});
     if(model===2){
       c.name=String(value.name||'').trim().toUpperCase();
       c.font=C.faces.find(f=>f.toLowerCase()===value.font);
     }
     if(!C.valid(c))throw Error('Cek warna dan nama. Gunakan 1–12 huruf, angka, spasi atau tanda hubung.');
     loading[i]=true;
     try{
       const asset=await C.prepare(gl,model);
       if(!stillHere())return;
       if(busy()||!jobs.start(i,asset,c,Math.round(C.specs[model].seconds*[.8,1,1.2][size])))throw Error('Printer sedang dipakai');
       dirty=true;return 'Diterima · '+j.title;
     }finally{loading[i]=false;}
   }
   if(!j.item||j.item.id!==value)throw Error('Antrean telah berubah');
   if(action==='pause'&&j.state==='PRINTING')jobs.pause(i);
   else if(action==='resume'&&j.state==='PAUSED')jobs.resume(i);
   else if(action==='cancel'&&['PRINTING','PAUSED'].includes(j.state)){jobs.cancel(i);printFrame(i,0);}
   else throw Error('Cek status printer');
   dirty=true;
   return 'Antrean diperbarui';
 }
 return {list,perform};
}


let lastEnvironmentFrame=0,envBusy=false,envAttempt=0,envSheet;
const envLoad=document.createElement('button');envLoad.id='envLoad';envLoad.hidden=true;
envLoad.onclick=loadEnvironment;actions.append(envLoad);
function environmentFail(error){
 detachPlayer();
 if(interaction){interaction.dispose();interaction=null}
 console.warn('V27',error);const old=env;env=null;computers.attachEnvironment(null);
 if(old){
   casting=false;try{old.dispose()}catch{}
   gl.disableVertexAttribArray(7);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   gl.depthMask(true);gl.disable(gl.BLEND);
   selectProgram(legacyProgram);setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);
 }
 envLoad.title=String(error.message||error);
 envLoad.textContent='Coba lagi V27 · '+envLoad.title.replace(location.origin,'').slice(0,145);
 envLoad.hidden=false;envLoad.disabled=false;dirty=true;
}
async function loadEnvironment(){
 if(env||envBusy||TAVBoot.error)return;
 envBusy=true;envLoad.hidden=false;envLoad.disabled=true;envLoad.textContent='Memuat lingkungan V27…';
 let timer;const control=new AbortController(),suffix='?v=31p1'+(envAttempt++?'&retry='+Date.now():'');
 // A slow GPU may spend longer than one network timeout uploading the
 // complete set. Keep the stall guard while each dependency makes progress.
 let stale;
 const timeout=new Promise((_,reject)=>{stale=reject});
 function progress(){
  if(control.signal.aborted)return;
  clearTimeout(timer);
  timer=setTimeout(()=>{control.abort();stale(Error('Waktu muat V27 habis'))},55000);
 }
 try{
   progress();
   envSheet?.remove();envSheet=document.createElement('link');envSheet.rel='stylesheet';
   const style=new Promise((resolve,reject)=>{
     envSheet.onload=resolve;envSheet.onerror=()=>reject(Error('environment.css'));
     envSheet.href='./css/environment.css'+suffix;document.head.append(envSheet);
   });
   const init=async()=>{
    const [mod]=await Promise.all([import('./environment-world.js'+suffix),style]);
    if(control.signal.aborted)throw Error('Waktu habis');
    progress();
    return mod.create({gl,room:legacyProgram,bind:setSceneAttrib,atlas:labTexture,visible:visibleDesk,progress,
     signal:control.signal,sash:utilities.sash,clear:clearMotion,refresh:()=>dirty=true,
     ac:()=>({ac:acOn,setpoint:acTemp}),applyAC:(on,temp)=>{acOn=on;acTemp=temp;syncRemote()}})
   };
   env=await Promise.race([init(),timeout]);
   selectProgram(env.gfx.program);computers.attachEnvironment(env.state);
   if(env.hit(x,z))z=6.49;
   envLoad.hidden=true;envLoad.title='';dirty=true;loadInteraction();
 }catch(e){environmentFail(e)}
 finally{clearTimeout(timer);envBusy=false}
}
let versionSheet,busy28=false,attempt28=0;
const retry28=document.createElement('button');retry28.id='interactionRetry';retry28.hidden=true;
retry28.onclick=loadInteraction;actions.append(retry28);
function interactionFail(e){
 detachPlayer();
 console.warn('V28',e);const old=interaction;interaction=null;
 if(old)try{old.dispose()}catch{}
 const msg=String(e.message||e).replace(location.origin,'');
 retry28.hidden=false;retry28.textContent='Coba lagi V28 · '+msg.slice(0,156);retry28.title=msg;
 gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);dirty=true;
}
async function loadInteraction(){
 if(!env||busy28||interaction||TAVBoot.error)return;
 busy28=true;retry28.hidden=true;let timer;
 const owner=env,suffix='?v=31p1'+(attempt28++?'&retry='+Date.now():'');
 try{
  const style=new Promise((resolve,reject)=>{
   versionSheet?.remove();const sheet=versionSheet=document.createElement('link');
   sheet.rel='stylesheet';sheet.onload=resolve;sheet.onerror=()=>reject(Error('css/interaction.css'));
   sheet.href='./css/interaction.css'+suffix;document.head.append(sheet);
  });
  const [api]=await Promise.race([Promise.all([import('./interaction-world.js'+suffix),style]),
    new Promise((resolve,reject)=>timer=setTimeout(()=>reject(Error('js/interaction-world.js · waktu habis')),45000))]);
  if(owner!==env||gl.isContextLost())return;
  for(const [file,ok] of Object.entries({
    'interaction-world':api.create,'tav-pc':computers.preview,'environment-utilities':utilities.parts,
    'models':TAVModels.budget,'environment-view':utilities.parts?.view?.contacts,
    'environment-render':env.gfx.u.shadowStep,'electronics':!electronics||electronics.targets
   }))if(!ok)throw Error('Versi tidak cocok · js/'+file+'.js?v=31p1');
  retry28.title=retry28.textContent="";interaction=api.create({
   gl,canvas,desks,bench,util:utilities,env,pc:computers,printer:printing,robots,obstacles,models:workstationModels,
   extras:()=>collection,hero:()=>player,clear:clearMotion,dirty:()=>dirty=true,player:()=>[x,z],visible:visibleDesk,bind:setSceneAttrib,
   current:()=>({eye:viewEye,yaw,pitch,lens:viewLens}),
   available:()=>!collection?.packOpen&&!player?.locked&&!serviceClose&&!document.hidden&&TAVExperience.canPlay()&&!elActive&&!computers.active&&!robotics?.active&&!inspecting&&!remoteOpen&&!printing.active&&!env.ui.active,
   turn(a,b){yaw+=a;pitch=Math.max(-1.3,Math.min(1.2,pitch+b));dirty=true},
   benchAPI:()=>electronics,electronics(i){openElectronics();if(elActive)electronics?.focusTool(i)},
   service:quick=>enterService(quick,true),remote:openRemote,robot:startRobot,print:i=>printing.open(i),
   doors:registerDoors
  });
  attachPlayer();attachCollection();dirty=true;
 }catch(e){interactionFail(e)}
 finally{clearTimeout(timer);busy28=false}
}
function registerDoors(box){
 for(const d of doorLeaves)box(d.name,doorPoint(d,d.px+d.center,1.275,0),[.403,1.275,.05],toggleDoor,2.24,d.sign*1.45*doorAmount);
}
const retry30=document.querySelector('#retry30'),phoneButton=document.querySelector('#studentPhone');
let attempt30=0;
function collectionFail(e){
 console.warn('V30',e);const old=collection;collection=null;
 if(['inspect','awards','locker','phone'].includes(interaction?.mode()))interaction.leave(true);
 old?.dispose();retry30.hidden=false;retry30.onclick=attachCollection;retry30.title=String(e.message||e);
 retry30.textContent='Coba lagi · koleksi V30';dirty=true;
}
async function attachCollection(){
 const owner=interaction;if(!owner||collection)return;
 const suffix='?v=31p1'+(attempt30++?'&retry='+Date.now():'');
 retry30.hidden=true;
 let timer;
 try{
  const [api]=await Promise.race([
   Promise.all([import('./collection-world.js'+suffix),window.TAV30||import('./tav30.js'+suffix)]),
   new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('Waktu muat koleksi habis')),30000))
  ]);
  if(owner!==interaction||collection)return;
  collection=api.create({gl,canvas,interaction,env,dirty:()=>dirty=true,hero:()=>player,
   free,clear:clearMotion,
   visitPack(p){exitInspection();utilities.stop();utilityView='';clearMotion();[x,z,yaw,pitch]=p;player?.snap();dirty=true},
   doors:registerDoors,button:phoneButton,retry:retry30,visible:visibleDesk,position:()=>({x,z,yaw,pitch}),
   carrying:()=>!!printing?.collection.held,freeUI:()=>!serviceClose&&!document.hidden&&TAVExperience.canPlay()&&
    !env.ui.active&&!elActive&&!computers.active&&!robotics?.active&&!inspecting&&!remoteOpen&&!printing?.active&&!utilityView});
 }catch(e){if(owner===interaction)collectionFail(e)}
 finally{clearTimeout(timer)}
}
function detachPlayer(){collection?.dispose();collection=null;player?.dispose();player=null}
let playerAttempt=0;
async function attachPlayer(){
 const owner=interaction,retry=document.querySelector('#playerRetry');
 if(!owner||player||new URLSearchParams(location.search).get('brama')==='off')return;
 retry.hidden=true;
 const suffix='?v=31p1'+(playerAttempt++?'&retry='+Date.now():'');
 let timer;
 try{
  const api=await Promise.race([import('./brama-player.js'+suffix),
   new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('Waktu muat modul Brama habis')),30000))]);
  if(owner!==interaction||player||gl.isContextLost())return;
  player=api.create({gl,canvas,button:document.querySelector('#bramaCamera'),retry,
   extras:()=>collection,desks,obstacles,util:utilities,interaction,doors:registerDoors,
   clear:clearMotion,dirty:()=>dirty=true,free,state:()=>({x,z,yaw,pitch}),
   restore(p){({x,z,yaw,pitch}=p);dirty=true},
   available:()=>!interaction.occupied&&!env.ui.active&&!elActive&&!serviceClose&&!printing?.active&&
     !computers.active&&!robotics?.active&&!remoteOpen&&!utilityView&&!inspecting
  });
 }catch(e){
  if(owner!==interaction)return;
  retry.hidden=false;retry.onclick=attachPlayer;retry.title=String(e.message||e);
  interaction.hint('Modul Brama belum siap · eksplorasi tetap aktif');console.warn('Brama V29',e);
 }finally{clearTimeout(timer)}
}
addEventListener('pagehide',e=>{if(!e.persisted){detachPlayer();interaction?.dispose();env?.dispose()}});


TAVExperience.progress('Tekstur assets/textures/lab.png',.06);
atlas.onload=async()=>{try{
 await kingroonReady;
 if(TAVBoot.error)return;
 if(atlas.naturalWidth!==4096||atlas.naturalHeight!==2048)throw Error('Ukuran assets/textures/lab.png tidak sesuai');
 labTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,labTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,atlas);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);TAVModels.sharpen(gl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);info.textContent=matchMedia('(pointer:coarse)').matches?'Joystick untuk jalan · Geser layar untuk melihat':'WASD untuk jalan · Seret mouse atau tekan ← → untuk melihat';await loadWorkstations();await service.init(gl,program);
 utilities=await TAVUtilities(gl,program,setSceneAttrib,obstacles,()=>dirty=true,workstationModels.window,desks);
 TAVExperience.progress('Menyiapkan printer dan TAV OS',.99);
 play.init(gl,service,canvas);
 initPrinting();
 computers=TAVComputers(desks,[tdX,tdZ+.35],clearMotion,changeTV,stationPrinters(),openElectronics);
 if(gl.isContextLost())throw Error('WebGL terputus ketika memuat aset');
 const problem=gl.getError();
 if(problem!==gl.NO_ERROR)throw Error('WebGL gagal menyiapkan lab · '+problem);
 setSceneAttrib(sceneBuffer);gl.bindTexture(gl.TEXTURE_2D,labTexture);window.TAVRemote.init().catch(console.warn);window.TAVExperience.ready();dirty=true;requestAnimationFrame(draw);loadRobotics();setupHUD();loadElectronics();loadEnvironment()}catch(e){console.error(e);window.TAVExperience.fail(e.message||'Inisialisasi aset gagal')}};atlas.onerror=()=>{info.textContent='Tekstur assets/textures/lab.png gagal dimuat';window.TAVExperience.fail(info.textContent)};atlas.src='./assets/textures/lab.png?v=18';
}
})().catch(e=>{console.error(e);window.TAVBoot.fail(e.message||'Inisialisasi lab gagal');});
