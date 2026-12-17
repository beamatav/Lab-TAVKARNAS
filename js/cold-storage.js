// One hand, one persistent ID per item. No inventory is implied by the POV.
export function storage({gl,util,bag,printer,hint,enter,mode,dirty,hero}){
 const {translate}=TAVService;
 const {view,mat,tapScale,glassPose,nozzle,glass,rim,fill,flowPose,stream,freezerPose:f,coldScale:k,tapPose:t}=util.parts;
 const key='tav.v28.cold',stock=['cup','mint','citrus'],labels=['Gelas','Botol mint','Botol jeruk'];
 const sites=['slot0','slot1','slot2'],pockets=['tray','dock1','dock2'],items=pockets.slice();
 let drink=0,phase=0,prev=0,changed=false;
 try{
  const d=JSON.parse(localStorage.getItem(key));
  if(d?.version===1&&Array.isArray(d.items)&&d.items.length===3&&new Set(d.items).size===3&&
   d.items.every((s,i)=>s===pockets[i]||s==='hand'||sites.includes(s))&&Number.isFinite(d.water)&&d.water>=0&&d.water<=1){
    items.splice(0,3,...d.items);bag.id=stock[items.indexOf('hand')]||null;util.water(d.water,items[0]==='hand');
  }
 }catch{}
 function persist(){
  changed=false;
  try{localStorage.setItem(key,JSON.stringify({version:1,items,water:util.state.amount}))}catch{hint('Penyimpanan penuh · hanya sesi ini')}
 }
 function stop(){util.stop();persist()}
 const fixed=(x,y,z)=>[f[12]+z*k,f[13]+y*k,f[14]-x*k];
 const slots=[fixed(-.136,.553,.099),fixed(-.136,.553,-.099),fixed(.111,.51,-.03)];
 const docks=[[glassPose[12],glassPose[13],glassPose[14]],fixed(-.359,.585,.122),fixed(-.359,.585,-.09)];
 const jarScale=1.18;
 const extra=[];
 const lathe=(p,n=36)=>{const m=view.lathe(p,mat,n);extra.push(m);return m};
 const body=lathe([[0,0],[.040,0],[.046,.006],[.046,.032],[.044,.038],[.044,.14],[.046,.146],[.046,.16],[.041,.172],[.022,.188],[.022,.202],[0,.202]]);
 const lid=lathe([[0,.193],[.026,.193],[.026,.216],[.022,.219],[0,.219]]);
 const band=lathe([[.044,.056],[.045,.057],[.045,.113],[.044,.114]]);
 const ring=lathe([[0,-.012],[.092,-.012],[.096,-.006],[.096,.01],[.091,.014],[.087,.009],[.087,0],[0,0]]);
 const stem=lathe([[0,0],[.051,0],[.051,1],[0,1]]);
 const line=lathe([[.045,.073],[.0457,.074],[.0457,.079],[.045,.08]]);
 function zoom(){
  enter('water',[t[12]+.821,t[13]+.374,t[14]+.064],[t[12]+.115,t[13]+.243,t[14]-.031],1.77);
  hint(items[0]==='tray'?'Ketuk gelas, lalu tuas hijau':items[0]==='hand'?'Ketuk tuas hijau untuk mengisi · gelas untuk meletakkan':'Gelas berada di freezer');
 }
 function fridge(){
  enter('freezer',[f[12]+.735,1.941,f[14]+.09],[f[12],1.048,f[14]+.064],1.55);
  hint('Ketuk tutup, botol, atau tempat kosong');
 }
 function reach(fn,after){
  const h=hero();if(h?.ready)h.reach(fn,'cup',after);
  else{fn();after?.()}
 }
 function hand(i,after){
  if(i<0)return;
  if(bag.id||printer.collection.held)return hint('Letakkan benda yang sedang dibawa dahulu');
  reach(()=>{
   items[i]='hand';bag.id=stock[i];util.water(util.state.amount,i===0);
  TAVAudio.play('pick');hint(labels[i]+(i===0?' · Ketuk tuas hijau atau minum saat dibawa':' · Ketuk dudukan kosong'));
   persist();dirty();
  },after);
 }
 function put(site){
  const i=stock.indexOf(bag.id);
  if(i<0)return hint(bag.id||printer.collection.held?'Benda ini tidak cocok':'Ambil gelas atau botol lebih dahulu');
  if(items.includes(site))return hint('Tempat terisi');
  if(!sites.includes(site)&&site!==pockets[i])return hint('Pilih dudukan semula');
  stop();reach(()=>{
   items[i]=site;bag.id=null;util.water(util.state.amount,false);
  hint(labels[i]+' diletakkan');TAVAudio.play('place');persist();dirty();
  });
 }
 function sip(){
  if(drink>0)return;
  if(util.state.amount<=0)return hint('Gelas kosong · kembalikan ke dispenser');
  stop();drink=.6;util.water(Math.max(0,util.state.amount-.34),true);persist();
  hint('Air tersisa '+Math.round(util.state.amount*100)+'%');TAVAudio.play('light');dirty();
 }
 function tap(){
  if(mode()!=='water')zoom();
  if(items[0]!=='hand')return hint('Ambil gelas dahulu');
  if(util.state.amount>=1)return hint('Gelas penuh · kembali untuk minum');
  util.pour();hint(util.state.pouring?'Mengisi · ketuk lagi untuk berhenti':'Aliran dihentikan');
 }
 const held=(eye,yaw,pitch,lens,aspect)=>{
  const m=Math.sin(drink/.6*Math.PI),f=.45-.17*m;
  const socket=mode()==='walk'&&hero()?.hold('cup',m);
  if(socket)return socket;
  const u=(.49-.43*m)*aspect/lens*f,v=(-.58+.48*m)*f/lens;
  const z=f*Math.cos(pitch)-v*Math.sin(pitch);
  return [eye[0]+Math.cos(yaw)*u+Math.sin(yaw)*z,eye[1]+Math.sin(pitch)*f+v*Math.cos(pitch)-.047,eye[2]+Math.sin(yaw)*u-Math.cos(yaw)*z];
 };
 function register(box,r,camera){
  const id=stock.indexOf(bag.id),m=mode(),water=m==='water',fridgePOV=m==='freezer';
  if(id!==-1&&!(water&&id===0)){
   const p=held(camera.eye,camera.yaw,camera.pitch,camera.lens,innerWidth/innerHeight);
   p[1]+=id?.066:.05;
   box('hand',p,id?[.046,.069,.046]:[.04,.061,.04],()=>id?hint('Letakkan di dudukan atau freezer'):sip(),1,0,10);
  }
  if(water||m==='walk'){
   const [x,y,z]=docks[0];
   if(items[0]==='tray'||water&&items[0]==='hand')
    box('cup',[x,y+.054,z],[.036,.056,.036],()=>{
     if(items[0]==='tray'){hand(0,()=>{if(!water&&items[0]==='hand')zoom()})}
     else put('tray');
    },1.97,0,4);
   else box('tray',[x,y,z],[.046,.025,.053],()=>put('tray'),1.95);
   box('cool-tap',[nozzle[0],nozzle[1]+.05,nozzle[2]],[.037,.056,.031],tap,2.25,0,4);
   box('dispenser',[t[12]-.026,t[13]+.532,t[14]],[.161,.54,.199],zoom,2.45);
  }
  if(fridgePOV||m==='walk'){
   const state=util.state,h=state.lift,angle=-1.48*h*h*(3-2*h),c=Math.cos(angle),s=Math.sin(angle);
   const toggle=()=>{util.lid();if(!fridgePOV)fridge()};
   const center=fixed(0,.794+.016*c-.277*s,-.279+.016*s+.277*c);
   // +X is the front. Rotation around world Z is equivalent to local X after the quarter turn.
   const off=r.eye.map((v,i)=>v-center[i]);
   const local=[off[0]*c-off[1]*s,off[0]*s+off[1]*c,off[2]];
   const d=[r.dir[0]*c-r.dir[1]*s,r.dir[0]*s+r.dir[1]*c,r.dir[2]];
   for(const a of [-.023,.023]){
    const dist=(a*k-local[1])/d[1];
    if(dist>.01&&dist<2.3&&Math.abs(local[0]+dist*d[0])<.286*k&&Math.abs(local[2]+dist*d[2])<.294*k)
     box('lid',r.eye.map((v,i)=>v+r.dir[i]*dist),[.003,.003,.003],toggle,2.3,0,8);
   }
   box('freezer-front',fixed(0,.392,.264),[.029*k,.39*k,.29*k],fridge,2.25);
   if(h>.96&&state.lidOpen&&fridgePOV){
    for(const [j,p] of slots.entries()){
     const i=items.indexOf(sites[j]);
     box('slot'+j,[p[0],p[1]+(i<0?0:i?.124:.054),p[2]],[.102,i<0?.035:i?.13:.061,.105],
      ()=>i<0?put(sites[j]):bag.id?hint('Tempat terisi'):hand(i),2.15,0,4);
    }
    box('liner',fixed(0,.51,0),[.33,.013,.335],()=>hint(sites.every(id=>items.includes(id))?'Freezer penuh':'Ketuk dudukan bundar'),2.2);
   }
   for(const i of [1,2]){
    const p=docks[i],present=items[i]===pockets[i];
    box('dock'+i,[p[0],p[1]+(present?.127:0),p[2]],[.091,present?.133:.031,.09],()=>{
      if(!fridgePOV)fridge();if(present)hand(i);else put(pockets[i]);
    },2.35);
   }
  }
  return water||fridgePOV;
 }
 function tick(dt){
  phase+=dt;
  if(drink>0){drink=Math.max(0,drink-dt);dirty()}
  if(util.state.amount!==prev){prev=util.state.amount;changed=true}
  if(changed&&!util.state.pouring)persist();
  if(util.state.pouring&&mode()!=='water')stop();
 }
 function draw(eye,yaw,pitch,lens,aspect,fridgeVisible,waterVisible){
  const tr=(p,size=1,h=size)=>{let m=translate(...p);m[0]=m[10]=size;m[5]=h;return m};
  const draw=(model,m,kind)=>view.draw(model,m,null,kind);
  const scale=items[0]==='hand'&&mode()!=='water'?1.24:tapScale;
  view.faces(null);gl.disable(gl.BLEND);gl.depthMask(true);
  if(fridgeVisible){
   for(const d of docks.slice(1)){
    draw(stem,tr([d[0],0,d[2]],.65,d[1]-.006),13);draw(ring,tr(d,1.085),10);
   }
   const p=slots[2];draw(stem,tr([p[0],.096,p[2]],1,p[1]-.096),13);
   for(const p of slots)draw(ring,tr(p),10);
  }
  for(const i of [1,2,0]){
   const site=items[i],carried=site==='hand'&&(i>0||mode()!=='water');
   if(!carried&&!(waterVisible&&(site==='tray'||site==='hand')||fridgeVisible&&site!=='hand'&&site!=='tray'))continue;
   const p=carried?held(eye,yaw,pitch,lens,aspect):site.startsWith('slot')?slots[sites.indexOf(site)]:docks[i];
   if(i){
    const m=tr(p,carried?.61:jarScale);
    draw(body,m,i===1?11:12);draw(lid,m,13);draw(band,m,14);draw(line,m,i===1?11:12);
   }else{
    const m=tr(p,scale),level=util.state.amount*.067*scale,top=p[1]+.0052*scale+level;
    if(drink>0){
     const tilt=-.75*Math.sin(drink/.6*Math.PI);
     m[4]=Math.sin(tilt)*Math.sin(yaw)*scale;m[5]=Math.cos(tilt)*scale;m[6]=-Math.sin(tilt)*Math.cos(yaw)*scale;
    }
    view.glass(top);view.faces(gl.FRONT);draw(glass,m,4);view.faces(gl.BACK);
    if(level>0){
     const liquid=tr([p[0],p[1]+.0052*scale,p[2]],scale,level);
     const wave=TAVExperience.quality==='hd'?.0018*Math.sin(6*phase):0;
     liquid[4]=m[4]*level/scale+wave;liquid[6]=m[6]*level/scale;liquid[5]*=m[5]/scale;
     draw(fill,liquid,7);
    }
    if(util.state.pouring){
     const flow=tr([nozzle[0],top,nozzle[2]],scale,nozzle[1]-top);draw(stream,flow,5);
    }
    draw(glass,m,4);draw(rim,m,8);view.faces(null);gl.depthMask(true);gl.disable(gl.BLEND);
   }
  }
 }
 const api={zoom,fridge,register,tick,stop,draw,mode,get held(){return stock.includes(bag.id)},
  dispose(){stop();util.link(null);for(const m of extra){gl.deleteBuffer(m.buffer);gl.deleteBuffer(m.ib)}}};
 util.link(api);return api;
}
