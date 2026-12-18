// Five independent sets. GLB local +Z is the front on both sides of the lab.
const stock=['Resistor_220','LED_Red','Diode_Axial','Transistor_TO92','Capacitor_Ceramic','LED_Green','IC_DIP8','Push_Button','LED_Blue'];
export function organizers({desks,gl,models,benchAPI,dirty,hint,enter,bag,pose}){
 const cases=[],moving=new Set(),batches=new Map();
 function closed(model){
  if(batches.has(model))return batches.get(model);
  const ranges=[];
  for(const r of model.ranges){
   const last=ranges[ranges.length-1];
   if(last&&last.texture===r.texture&&last.alpha===r.alpha&&last.decal===r.decal&&last.first+last.count===r.first)last.count+=r.count;
   else ranges.push({...r,group:'fixed'});
  }
  batches.set(model,ranges);return ranges;
 }
 for(const d of desks)for(const key of ['kimplast','kenmaster']){
  const white=key==='kimplast',x=d.x+d.s*(white?.205:.243);
  const z=d.z+d.s*(white?.231:.564515),id='pc'+d.id+'/'+key;
  const a=-d.s*Math.PI/2;
  const point=(u,v,w)=>[x-w*d.s*1.45,.83+v*1.45,z+u*d.s*1.45];
  const drawers=new Map();
  for(let i=0;i<(white?3:50);i++){
   const row=Math.floor(i/5),name=white?'Drawer'+(i+1):'Drawer_u'+Math.floor(row/5)+'_r'+(row%5)+'_c'+i%5;
   if(!models[key].ranges.some(r=>r.group===name))throw Error(key+'.glb · '+name);
   const u=white?0:(i%5-2)*.058,v=white?.036+i*.062:.027+(row%5)*.0402+Math.floor(row/5)*.215;
   const type=stock[(i+(white?4:0))%stock.length];
   // Each five-row GLB unit numbers its labels from top to bottom.
   const label=white?'Kimplast '+(i+1):'Kenmaster '+String.fromCharCode(65+5*Math.floor(row/5)+4-row%5)+'0'+(1+i%5);
   drawers.set(name,{label,id:id+'/'+name,name,u,v,type,progress:0,target:0,offset:0,dist:white?.112:.077});
  }
  cases.push({d,id,key,x,z,point,drawers,all:[...drawers.values()],white,a,front:white?.082:.058});
 }
 const byId=new Map(cases.flatMap(b=>b.all.map(r=>[r.id,r])));
 let stamp=0;
 function prepare(r){
  const e=benchAPI();
  if(e&&!r.model&&!r.loading){
   r.loading=true;
   return e.stock(r.type).then(m=>{r.model=m;dirty()}).catch(err=>hint('Komponen · '+err.message)).finally(()=>r.loading=false);
  }
 }
 function change(b,r){
  r.start=r.progress;r.target=1-r.target;r.t=0;
  moving.add(r);TAVAudio.play('place');dirty();
  prepare(r);
  if(r.target&&pose().mode!=='drawer'){
   const eye=b.point(r.u,r.v+(b.white?.253:.204),b.white?.39:.286);
   const aim=b.point(r.u,r.v-.005,b.white?.119:.091);
   enter('drawer',eye,aim,b.white?2.33:2.69,b.id);
  }
  hint(r.label+'  ·  '+(bag.stowed?.has(r.id)?'Ada di tas':r.type.replaceAll('_',' ')));
 }
 function tick(dt){
  if(!moving.size)return;
  for(const r of moving){
   const t=r.t=Math.min(1,r.t+dt/(.34*Math.max(.28,Math.abs(r.start-r.target))));
   r.progress=r.start+(r.target-r.start)*t*t*(3-2*t);r.offset=r.dist*r.progress;
   if(t===1)moving.delete(r);
  }
  stamp++;dirty();
 }
 function part(b,r){return b.point(r.u,r.v-(b.white?.005:.003),r.offset+(b.white?.019:.018))}
 function take(b,r){
  if(bag.stowed?.has(r.id))return hint('Komponen ini ada di tas');
  if(!bag.id){bag.id=r.id;bag.part=r.type;bag.origin=r;hint(r.type.replaceAll('_',' ')+' · Simpan di tas atau bawa ke breadboard')}
  else if(bag.id===r.id){bag.id=bag.part=bag.origin=null;hint('Komponen dikembalikan')}
  else{hint('Tangan masih membawa benda lain');return}
  bag.persist?.();TAVAudio.play('pickup');dirty();
 }
 function register(box,eye){
  for(const b of cases){
   if(Math.hypot(b.x-eye[0],b.z-eye[2])>2.45)continue;
   const {point,front,white}=b;
   const focus=()=>enter('drawer',point(0,.33,.49),point(0,white?.125:.215,.055),white?2.26:1.68,b.id);
   box(b.id,point(0,white?.135:.215,-.005),[white?.116:.2185,white?.19575:.312,(front-.009)*1.45],focus,2.1,b.a);
   for(const r of b.drawers.values()){
    const w=white?.107:.041,dh=white?.04:.027;
    box(r.id,point(r.u,r.v,front+r.offset-.002),[w,dh,.008],()=>change(b,r),2.05,b.a,5);
    if(r.offset>.001){
     box(r.id+'/base',point(r.u,r.v-(white?.026:.017),r.offset),[w,.002,front*1.36],()=>change(b,r),2.05,b.a);
     for(const k of [-1,1])box(r.id+'/side',point(r.u+k*(w-.003)/1.45,r.v,r.offset),[.002,dh,front*1.34],()=>change(b,r),2.05,b.a);
     if(r.model&&!bag.stowed?.has(r.id)&&r.progress>.45)box(r.id+'/stock',part(b,r),[white?.045:.025,.016,.021],()=>take(b,r),2.05,b.a,7);
    }
   }
  }
 }
 function draw(d,key,ctx,standard){
   const b=cases.find(b=>b.d===d&&b.key===key);
   if(!b)return false;
   const {p0,p1,p2,bind,opacity,gfx,hover}=ctx;
   const set=(p,size)=>{gl.uniform4f(p0,0,0,-d.s*size,p[0]);gl.uniform4f(p1,0,size,0,p[1]);gl.uniform4f(p2,d.s*size,0,0,p[2])};
   // Once the organizer is shut there is one pose for all its groups.
   if(!hover.startsWith(b.id+'/')&&!b.all.some(r=>r.offset>0)){
    set(b.point(0,0,0),1.45);gfx.mat();
    TAVModels.draw(gl,models[key],bind,opacity,null,false,null,closed(models[key]));
    return true;
   }
   let last=null;
   TAVModels.draw(gl,models[key],bind,opacity,null,false,range=>{
    const r=b.drawers.get(range.group);
    if(last===r)return;
    last=r;
    set(b.point(0,0,r?.offset||0),1.45);
    gfx.mat(r&&hover===r.id?[.045,.105,.10]:undefined);
   });
   gfx.mat();
   for(const r of b.drawers.values()){
    if(!r.model||r.progress<.12||bag.id===r.id||bag.stowed?.has(r.id))continue;
    const p=part(b,r);
    const size=b.white?2.2:1.66;
    for(const k of [-1,0,1]){
     set([p[0],p[1],p[2]+k*(b.white?.037:.021)],size);
     TAVModels.draw(gl,r.model,bind,opacity);
    }
   }
   return true;
 }
 return {register,tick,draw,prepare,find:id=>byId.get(id),get stamp(){return stamp}};
}
