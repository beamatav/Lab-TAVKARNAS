// Screen texels and input share one coordinate system on the GLB's Screen mesh.
const W=540,H=1168,ink='#092c36',paper='#f6f9f3',mint='#84efca',orange='#ff994c';
const apps=['camera','gallery','notes','calculator','calendar','wallpaper'];
const labels=['Kamera','Galeri','Catatan','Kalkulator','Kalender','Wallpaper'];
const palettes=[
 ['#062132','#055260','#0d9186','#8df2c8','#ff9145'],
 ['#311639','#713752','#e8634d','#ffba65','#91ffda'],
 ['#0d153e','#284690','#1685c0','#83eeff','#ffd565']
];
const iconPaths=[
 'M4 15H14L19 9H31L36 15H46V40H4ZM34 27A9 9 0 1 1 16 27A9 9 0 1 1 34 27',
 'M5 6H45V44H5ZM6 36L18 24L26 31L35 22L45 33M21 16A4 4 0 1 1 13 16A4 4 0 1 1 21 16',
 'M40 27V44H7V10H24M16 35L19 26L39 6L45 12L25 32ZM35 10L41 16',
 'M5 14H21M13 6V22M30 14H46M7 31L19 43M19 31L7 43M30 33H46M30 41H46',
 'M5 10H45V44H5ZM5 20H45M15 5V15M35 5V15M14 28H16M24 28H26M34 28H36M14 36H16M24 36H26',
 'M7 43L3 12L24 9M17 6H45V37H17ZM17 33L28 22L35 29L39 25L45 32M26 15H27'
].map(p=>new Path2D(p));
const two=n=>String(n).padStart(2,'0');
function openVault(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('tav.v30.gallery',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('photos',{autoIncrement:true});
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();resolve(db)};
  req.onerror=()=>reject(req.error||Error('Galeri gagal dibuka'));
  req.onblocked=()=>{req.onsuccess=()=>req.result.close();reject(Error('Galeri sibuk'))};
 });
}
export function phoneUI({canvas,dirty,storage,signal,close:exit}){
 const make=()=>document.createElement('canvas'),screen=make(),frame=make();
 screen.width=W;screen.height=H;
 const g=screen.getContext('2d',{alpha:false}),preview=frame.getContext('2d',{alpha:false});
 const input=document.createElement('textarea');
 input.id='studentNotes';input.placeholder='Tulis catatan di sini…';input.hidden=true;
 input.maxLength=10000;input.setAttribute('aria-label','Catatan HP murid');document.body.append(input);
 const read=key=>{try{return storage?.getItem('tav.v30.'+key)}catch{}};
 let rev=0,app='',touch=null,palette=Number(read('paper'))||0,clock='',notice='',until=0,alive=true;
 if(!palettes[palette])palette=0;
 let now=new Date(),month=new Date(now.getFullYear(),now.getMonth(),1);
 let expression='',number='0',op='',lhs=0,fresh=false;
 let exposure=null,selfie=false,ready=false,shutter=false,busy=false,last=-Infinity;
 let db,keys=[],index=0,photo=null,blob=null,token=0,confirm=false;
 const taps=[];
 input.value=read('notes')||'';
 function save(k,v){
  try{if(!storage)throw Error();storage.setItem('tav.v30.'+k,v);return true}
  catch{message('Tersimpan selama sesi ini');return false}
 }
 input.addEventListener('input',()=>save('notes',input.value),{signal});
 input.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();exit()}},{signal});
 function position(){
  const b=canvas.getBoundingClientRect(),k=b.height*3.40/(2*(.314-.00486));
  const w=k*.073,h=k*.158;
  Object.assign(input.style,{left:b.left+(b.width-w)/2+w*.055+'px',top:b.top+(b.height-h)/2+h*.201+'px',
   width:w*.89+'px',height:h*.645+'px'});
 }
 addEventListener('resize',position,{signal});
 function message(text){
  if(!alive||!app)return;
  notice=text;until=performance.now()+2350;paint();
 }
 async function store(action,write=false){
  // A transient failure must not permanently disable gallery access.
  const vault=await(db??=openVault().catch(e=>{db=null;throw e}));
  return new Promise((resolve,reject)=>{
   const tr=vault.transaction('photos',write?'readwrite':'readonly'),req=action(tr.objectStore('photos'));
   tr.oncomplete=()=>resolve(req.result);tr.onabort=()=>reject(tr.error||req.error);
  });
 }
 function release(){photo?.close();photo=blob=null;confirm=false;token++}
 async function gallery(pos){
  release();const n=token;
  try{
   const list=await store(s=>s.getAllKeys());
   if(n!==token)return;
   keys=list;index=pos===undefined?keys.length-1:Math.min(keys.length-1,Math.max(0,pos));
   if(keys.length){
    const data=await store(s=>s.get(keys[index]));
    const bitmap=await createImageBitmap(data);
    if(n!==token){bitmap.close();return}
    blob=data;photo=bitmap;
   }
   paint();
  }catch{if(n===token)message('Galeri tidak tersedia')}
 }
 async function erase(){
  if(!confirm){confirm=true;paint();return}
  const id=keys[index],n=token;confirm=false;
  try{await store(s=>s.delete(id),true);if(n===token)await gallery(index)}
  catch{message('Gagal menghapus foto')}
 }
 function download(){
  if(!blob)return;
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='LAB-TAV-'+keys[index]+'.jpg';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),15000);
 }
 function saveShot(){
  busy=true;
  frame.toBlob(async data=>{
   try{
    if(!data)throw Error();
    await store(s=>s.add(data),true);
    message('Foto tersimpan di Galeri');
   }catch(e){message(e?.name==='QuotaExceededError'?'Ruang galeri penuh':'Foto gagal disimpan')}
   finally{busy=false}
  },'image/jpeg',.95);
 }
 function change(next){
  release();exposure=null;ready=shutter=false;last=-Infinity;
  app=next;notice='';input.hidden=next!=='notes';
  if(!input.hidden)position();else input.blur();
  if(next==='gallery'){keys=[];gallery()}
  if(app)paint();
 }
 function hit(x,y,w,h,fn){taps.push({x,y,w,h,fn})}
 function box(x,y,w,h,col,r=0){
  g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
 }
 function circle(x,y,r,col){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
 function text(str,x,y,size=30,col='#fff',weight=600,align='center',max=500){
  g.fillStyle=col;g.font=weight+' '+size+'px system-ui,sans-serif';g.textAlign=align;
  g.textBaseline='middle';g.fillText(String(str),x,y,max);
 }
 function button(str,x,y,w,h,fn,bg=ink,fg=paper,size=31){
  box(x,y,w,h,bg,22);text(str,x+w/2,y+h/2-1,size,fg);hit(x,y,w,h,fn);
 }
 function wallpaper(p){
  const grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,p[0]);grad.addColorStop(1,p[1]);
  box(0,0,W,H,grad);
  g.save();g.translate(437,460);g.rotate(-.64);
  for(let i=0;i<5;i++){
   g.strokeStyle=[p[2],p[3],p[2],p[4],p[1]][i];g.lineWidth=[120,3,4,28,110][i];
   g.beginPath();g.roundRect(-336-i*42,-125-i*42,1090+i*84,250+i*84,120+i*42);g.stroke();
  }
  g.restore();
 }
 function home(){
  const p=palettes[palette];wallpaper(p);
  text('TAV   /   KARNAS',44,134,25,p[3],800,'left');
  text(clock,34,231,123,paper,630,'left');
  text(now.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'}),43,324,32,paper,500,'left',460);
  box(24,424,492,633,'#031721dc',40);
  apps.forEach((id,i)=>{
   const x=149+(i%2)*242,y=514+Math.floor(i/2)*199;
   box(x-53,y-53,106,106,[p[4],p[3],'#f9dc94','#9ec9ff','#ffb6b6','#9de6cf'][i],31);
   g.save();g.translate(x-32,y-32);g.scale(1.28,1.28);g.strokeStyle=ink;
   g.lineWidth=3.5;g.lineCap=g.lineJoin='round';g.stroke(iconPaths[i]);g.restore();
   text(labels[i],x,y+91,31,paper);
   hit(x-116,y-82,232,193,()=>change(id));
  });
 }
 function compute(k){
  if(k==='C'||number==='Galat'){number='0';op=expression='';lhs=0;fresh=false;return}
  if(k==='⌫'){number=fresh||number.length<2?'0':number.slice(0,-1);fresh=false;return}
  if(k==='±'){if(Number(number))number=String(-Number(number));return}
  if(k==='%'){number=String(Number(number)/100);return}
  if('0123456789.'.includes(k)){
   if(fresh){number='0';fresh=false;if(!op)expression=''}
   if(number.length<12&&!(k==='.'&&number.includes('.')))number=number==='0'&&k!=='.'?k:number+k;
   return;
  }
  if(op&&!fresh){
   const n=Number(number),result={'+':lhs+n,'−':lhs-n,'×':lhs*n,'÷':lhs/n}[op];
   expression=lhs+' '+op+' '+number+' =';
   if(!Number.isFinite(result)){number='Galat';op='';return}
   number=String(Number(result.toPrecision(12)));
  }
  lhs=Number(number);op=k==='='?'':k;fresh=true;
  if(op)expression=number+' '+op;
 }
 function calculator(){
  text(expression,491,268,33,'#407575',530,'right',450);text(number,497,360,76,ink,650,'right',460);
  ['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','⌫','0','.','='].forEach((k,i)=>{
   button(k,26+i%4*124,442+Math.floor(i/4)*122,116,113,()=>{compute(k);paint()},
    i%4===3?orange:i<3?mint:'#e0eae6',ink,44);
  });
 }
 function calendar(){
  function shift(delta){month=new Date(month.getFullYear(),month.getMonth()+delta,1);paint()}
  button('‹',23,248,83,90,()=>shift(-1));button('›',434,248,83,90,()=>shift(1));
  text(month.toLocaleDateString('id-ID',{month:'long',year:'numeric'}),270,292,33,ink,700,'center',304);
  ['Sn','Sl','Rb','Km','Jm','Sb','Mg'].forEach((d,i)=>text(d,62+i*69,417,27,'#527675'));
  const count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  for(let n=1;n<=count;n++){
   const i=n-1+(month.getDay()+6)%7,x=62+(i%7)*69,y=500+Math.floor(i/7)*79;
   if(month.getFullYear()===now.getFullYear()&&month.getMonth()===now.getMonth()&&n===now.getDate())circle(x,y,32,mint);
   text(n,x,y,31,i%7===6?'#b5481a':ink);
  }
  button('Hari ini',161,957,218,84,()=>{month=new Date(now.getFullYear(),now.getMonth(),1);paint()});
 }
 function image(source,crop){
  const w=source.width,h=source.height;
  const scale=(crop?Math.max:Math.min)(W/w,666/h);
  g.save();g.beginPath();g.rect(0,210,W,666);g.clip();
  g.drawImage(source,(W-w*scale)/2,543-h*scale/2,w*scale,h*scale);g.restore();
 }
 function paint(){
  if(!app||!alive)return;
  taps.length=0;
  const dark=app==='camera'||app==='gallery';
  box(0,0,W,H,dark?'#081e26':paper);
  if(app==='home')home();
  else{
   const fg=dark?paper:ink;
   text(labels[apps.indexOf(app)],34,153,48,fg,740,'left');
   if(app==='wallpaper')palettes.forEach((p,i)=>{
    const y=238+i*260;
    box(25,y,490,235,p[0],28);
    p.slice(1).forEach((c,j)=>circle(319+j*48,y+96,52,c));
    text(['Pesisir','Senja','Langit'][i],55,y+71,42,paper,680,'left');
    text(i===palette?'Dipakai':'Pilih',55,y+165,32,p[3],600,'left');
    hit(25,y,490,235,()=>{palette=i;save('paper',i);paint()});
   });
   if(app==='calendar')calendar();
   if(app==='calculator')calculator();
   if(app==='notes')text('Catatan pribadi  ·  perangkat ini',270,1034,26,ink);
   if(app==='camera'){
    button(selfie?'Depan  ↻':'Belakang  ↻',276,108,240,91,()=>{selfie=!selfie;ready=false;last=-Infinity;paint()},mint,ink);
    if(ready)image(frame,true);else text('Menyiapkan kamera…',270,560,31);
    circle(270,967,74,paper);circle(270,967,66,ink);circle(270,967,58,busy?orange:paper);
    hit(180,877,180,185,()=>{if(!busy){shutter=true;dirty()}});
    button('Galeri',19,923,145,89,()=>change('gallery'),'#193941');
   }
   if(app==='gallery'){
    text(keys.length?index+1+' / '+keys.length:'',497,154,30,mint,600,'right');
    if(photo){
     image(photo,false);
     button('‹',20,767,90,92,()=>gallery((index+keys.length-1)%keys.length),'#25464f');
     button('›',430,767,90,92,()=>gallery((index+1)%keys.length),'#25464f');
     button('Unduh',29,916,231,103,download,mint,ink);
     button(confirm?'Hapus foto?':'Hapus',280,916,231,103,erase,confirm?'#ffb292':'#3c3133',confirm?ink:'#ffb292');
    }else text(keys.length?'Memuat…':'Belum ada jepretan',270,500,35);
    button('Kamera',147,767,246,92,()=>change('camera'),'#25464f');
   }
  }
  const fg=dark||app==='home'?paper:ink;
  text(app==='home'?'LAB':clock,87,59,27,fg,720);
  for(let i=0;i<4;i++)box(405+i*12,71-i*6,8,7+i*6,fg,3);
  box(462,52,38,24,fg,6);box(467,57,28,14,'#12896f',3);
  if(app!=='home')text('Beranda',270,1090,29,fg);
  box(178,1130,184,9,fg,6);hit(0,1060,W,108,()=>app==='home'?exit():change('home'));
  if(notice){box(14,100,512,96,'#10272c',24);text(notice,270,149,31,mint,650,'center',482)}
  rev++;dirty();
 }
 function tick(t,pose,rig){
  exposure=null;
  now=new Date();const time=two(now.getHours())+':'+two(now.getMinutes());
  if(time!==clock||notice&&performance.now()>until){clock=time;notice='';paint()}
  if(app!=='camera'||document.hidden||(!shutter&&t-last<(TAVExperience.quality==='hd'?84:144)))return;
  const {body,chest,eyes,safe}=rig;
  let eye,yaw=body,pitch=-.08,lens=1.34;
  if(selfie){
   let dist=0;
   for(const off of [0,.46,-.46,.86,-.86,1.24,-1.24,1.52,-1.52]){
    const a=body+off,target=[chest[0]+Math.sin(a)*1.64,chest[1]+.07,chest[2]-Math.cos(a)*1.64];
    const p=safe(chest,target),d=Math.hypot(p[0]-chest[0],p[2]-chest[2]);
    if(d>=dist){eye=p;dist=d}
    if(dist>1.5)break;
   }
   yaw=Math.atan2(chest[0]-eye[0],eye[2]-chest[2]);
   pitch=Math.atan2(chest[1]-.34-eye[1],dist);
   lens=Math.max(.69,Math.min(1.54,dist*.92));
  }else{
   const sensor=[pose[3],pose[7]+.056,pose[11]];
   eye=safe(eyes,sensor);
  }
  exposure={eye,yaw,pitch,lens,near:.017,pass:selfie?'selfie':'rear'};
  last=t;dirty();
 }
 function captureFrame(){
  if(!exposure||app!=='camera')return;
  exposure=null;
  try{
   if(frame.width!==canvas.width||frame.height!==canvas.height){frame.width=canvas.width;frame.height=canvas.height}
   preview.drawImage(canvas,0,0);ready=true;
   if(shutter){shutter=false;saveShot()}
   paint();
  }catch{shutter=false;message('Kamera tidak tersedia')}
 }
 function pointer(e,u,v){
  const x=u*W,y=v*H;
  if(e.type==='pointerdown'){
   if(e.button||touch)return;
   canvas.setPointerCapture(e.pointerId);touch={id:e.pointerId,x,y};
  }else if(e.pointerId===touch?.id){
   if(e.type==='pointercancel'||Math.hypot(x-touch.x,y-touch.y)>45){touch=null;return}
   if(e.type==='pointerup'){
    touch=null;
    taps.find(t=>x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h)?.fn();
   }
  }
 }
 addEventListener('blur',()=>{touch=null},{signal});
 function close(){touch=null;change('')}
 return {canvas:screen,tick,pointer,captureFrame,open(){selfie=false;change('home')},close,
  get app(){return app},get capture(){return exposure},get rev(){return rev},
  dispose(){alive=false;close();input.remove();db?.then(v=>v.close(),()=>{})}};
}
