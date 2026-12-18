// One input owner and one world clock. Loaded only after the full V27 environment.
const query=new URL(import.meta.url).search;
const [{read,save,clamp,camera,gestures,floor},{screens},{organizers},{storage}]=await Promise.all(
 ['interaction-core','station-screens','desk-drawers','cold-storage'].map(file=>import('./'+file+'.js'+query)));
const pi=Math.PI;
export function create(o){
 const {gl,canvas,desks,bench,util,env,pc,printer,dirty,clear,robots,player,benchAPI}=o;
 const events=new AbortController(),signal=events.signal,body=document.body;
 const exit=document.createElement('button'),note=document.createElement('div');
 exit.type='button';exit.id='realExit';exit.hidden=true;note.id='realHint';note.setAttribute('role','status');note.hidden=true;
 const menu=document.querySelector('#spot'),options=[];
 let view=null,until=0,last=0,stamp=0,power=env.state.s.mains,eyeCamera=o.current(),chairRev=0;
 const bag={id:null,part:null,origin:null},key='tav.v28.seats',teachers=[1.02,0,-4.23];
 const seats=desks.map((d,i)=>({id:'pc'+d.id,d,p:util.chairs[i]}));
 seats.push({id:'service',p:util.chairs[5]},{id:'electronics',p:util.chairs[6],d:bench},{id:'guru',p:teachers});
 const st=seats.filter(s=>s.id.startsWith('pc')||s.id==='guru');
 for(const s of st){
  const d=s.d;
  if(d){
   s.angle=-d.s*pi/2;s.screen=[d.x+d.s*(.1-.014*1.23),1.17194,d.monitorZ];s.w=.6479;s.h=.35424;
   s.button=[d.x+d.s*.076,.974,d.monitorZ+d.s*.295];
  }else{
   s.angle=pi;s.screen=[1.05,1.2568,-3.503];s.w=.6372;s.h=.3588;s.button=[.749,1.052,-3.508];
  }
 }
 function hint(msg){
  note.textContent=msg;note.hidden=false;until=performance.now()+3200;
 }
 function mode(){return view?.mode||'walk'}
 let degraded=false;
 function leave(force=false){
  if(!view||o.hero()?.locked)return;
  if(o.extras?.()?.leave(force===true))return;
  o.hero()?.stand();cold.stop();view=null;exit.hidden=true;note.hidden=true;
  delete body.dataset.pov;lcd.reset();clear();dirty();canvas.focus({preventScroll:true});
 }
 function enter(name,eye,aim,lens,id=name){
  clear();const cam=camera(eye,aim,lens);
  view={...cam,mode:name,id,baseYaw:cam.yaw,basePitch:cam.pitch};
  lcd.reset();exit.hidden=false;exit.textContent=['pc','electronics'].includes(name)?'Berdiri':'Kembali';
  body.dataset.pov=name;dirty();
 }
 function sit(s,after){
  if(view||printer.collection.held)return;
  const enter=()=>{openSeat(s);after?.()};
  const hero=o.hero();
  if(hero?.ready)hero.sit(s,enter);else enter();
 }
 function openSeat(s){
  if(s.id==='service'){o.service(false);return}
  const [x,,z]=s.p;
  if(s.id==='electronics'){
   enter('electronics',[x,1.227,z],[bench.x-.075,1.032,bench.z],1.21,s.id);
   hint('Ketuk instrumen, papan, atau kabinet');
  }else{
   enter('pc',[x,s.d?1.232:1.208,z],[s.screen[0],s.d?1.075:1.109,s.screen[2]],1.73,s.id);
   pc.seat(s.id);hint('Ketuk layar untuk membuka TAV OS');
  }
  TAVAudio.play('place');
 }
 const lcd=screens(gl,pc,st,o.bind,dirty);
 const drawers=organizers({...o,hint,enter,bag,pose:()=>view||{mode:'walk'}});
 const cold=storage({util,bag,printer,hint,enter,mode,dirty,gl,hero:o.hero});
 function home(s){return s.id==='guru'?[1.02,-4.23]:s.id==='service'?[-.62,-2.834]:
   s.id==='electronics'?[2.68,bench.z]:[s.d.x-s.d.s*.72,s.d.monitorZ]}
 function valid(s,x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))return false;
  const [u,v]=home(s);
  if(o.extras?.()?.packBlocks?.(x,z,.46))return false;
  if(s.d){
   if(Math.abs(x)>2.846||Math.abs(x)<2.38||x*s.d.s<0||Math.abs(v-z)>.44)return false;
  }else if(s.id==='guru'){
   if(x<.53||x>1.33||z> -4.12||z< -4.58)return false;
  }else if(x< -1.03||x>-.24||z< -2.896||z> -2.51)return false;
  // Keep the full stool footprint outside the printed 3.85 m × 5.70 m course.
  if(x> -2.623&&x<1.723&&z> -2.648&&z<3.548)return false;
  if(Math.hypot(player()[0]-x,player()[1]-z)<.425)return false;
  if(o.obstacles.some(([l,r,f,b])=>x>l-.247&&x<r+.247&&z>f-.247&&z<b+.247))return false;
  return seats.every(other=>other===s||Math.hypot(other.p[0]-x,other.p[2]-z)>.52);
 }
 function set(s,x,z){
  if(!valid(s,x,z))return false;
  s.p[0]=x;s.p[2]=z;util.updateSeats();chairRev++;dirty();return true;
 }
 const saved=read(key).positions;
 for(const s of seats){
  const p=saved?.[s.id];if(Array.isArray(p)&&p.length===2)set(s,p[0],p[1]);
 }
 function drag(s,r){
  const x=s.p[0],z=s.p[2],y=s.id==='guru'?.49:.54,at=floor(r,y);
  let played=false;
  return current=>{
   const now=floor(current,y);if(!now||!at)return;
   const nx=x+now[0]-at[0],nz=z+now[1]-at[1];
   if(set(s,nx,nz)||set(s,nx,s.p[2])||set(s,s.p[0],nz)){
    if(!played){played=true;TAVAudio.play('place')}
    save(key,{positions:Object.fromEntries(seats.map(a=>[a.id,[a.p[0],a.p[2]]]))});
   }
  }
 }
 function powerKey(s){
  if(!power)return hint('Daya lingkungan padam');
  pc.toggle(s.id);pc.seat(s.id);lcd.reset();TAVAudio.play('switch');dirty();
 }
 function stations(box,r){
  for(const s of seats){
   const [x,,z]=s.p;
   if(!view){
    const seat=()=>sit(s),move=a=>drag(s,a);
    box(s.id+'/seat',[x,s.id==='guru'?.461:.514,z],[.217,.042,.215],seat,2.28,0,3,move);
    if(s.id==='guru')box(s.id+'/back',[x,.706,z-.18],[.22,.235,.031],seat,2.2,0,3,move);
    for(const side of [-1,1])for(const f of [-1,1])
     box(s.id+'/leg',[x+side*.151,.24,z+f*.15],[.038,.24,.038],seat,2.2,0,2,move);
   }
   if(!s.screen)continue;
   const front=Math.sin(s.angle)*(r.eye[0]-s.screen[0])+Math.cos(s.angle)*(r.eye[2]-s.screen[2])>0;
   const display=()=>{
    if(!power)return hint('Daya lingkungan padam');
    if(!view)return sit(s);
    if(view.id!==s.id)return;
    if(!pc.preview(s.id))return powerKey(s);
    pc.full(s.id);
   };
   box(s.id+'/power',s.button,[.024,.019,.008],()=>powerKey(s),2.05,s.angle,6);
   if(s.d)box(s.id+'/rear',[s.d.x+s.d.s*.156,1.062,s.d.monitorZ+s.d.s*.129],[.012,.012,.005],()=>powerKey(s),2.05,s.angle,6);
   box(s.id+'/lcd',s.screen,[s.w/2,.5*s.h,.004],front?display:null,2.05,s.angle,4);
   const body=[s.screen[0]-.043*Math.sin(s.angle),s.screen[1]-.013,s.screen[2]-.043*Math.cos(s.angle)];
   box(s.id+'/shell',body,[s.w/2+.007,s.h/2+.019,.038],null,3,s.angle);
  }
  for(const d of desks)box('table'+d.id,[d.x,.795,d.z],[.414,.035,.921],null,3);
  box('teacher-table',[.88,.789,-3.46],[.7,.04,.41],null,3);
  drawers.register(box,r.eye);
 }
 function electronic(box){
  const api=benchAPI(),open=n=>{
   if(printer.collection.held)return hint('Letakkan hasil cetak terlebih dahulu');
   if(bag.part&&api){
    api.selectStock(bag.part);bag.id=bag.part=bag.origin=null;bag.persist?.();n=4;
   }
   if(!view)return sit(seats.find(s=>s.id==='electronics'),()=>o.electronics(n));
   o.electronics(n);
  };
  if(api)api.targets(box,open);
  box('bench',[bench.x,.8,bench.z],[.40,.05,.84],()=>open(8),2);
 }
 function world(box,r){
  const {s,fx}=env.state;
  function apply(data){env.state.update(data);TAVAudio.play('switch')}
  if(r.eye[2]<4.956){
   if(!o.extras()?.switches)for(let i=0;i<3;i++){
    const id='zone'+i;
    box(id,[1.174-i*.024,1.35,4.923],[.01195,.029,.004],()=>{
     apply({autoLights:false,zones:s.zones.map((a,j)=>i===j?!a:a)});
     hint(['Depan','Tengah','Belakang'][i]+(s.zones[i]?' · menyala':' · mati'));
    },1.9,0,8);
   }
   const top=2.9,bottom=1.265+fx.lift*.01341;
   box('blinds',[-2.2,(top+bottom)/2,4.845],[.70,(top-bottom)/2,.05],()=>{
    apply({blindLift:s.blindLift>0?0:100});
   },2.25);
   box('rotor',[1.65,2.45,4.86],[.157,.157,.07],()=>{
    const speeds=['off','low','medium','high','auto'];apply({fan:speeds[(speeds.indexOf(s.fan)+1)%5]});hint('Kipas · '+s.fan)
   },2.35);
   box('test',[-.084,2.945,4.870],[.015,.011,.007],()=>{env.state.button('test');hint('Uji lampu · 3 detik')},2.44);
   for(const i of [0,1])box('lamp'+i,[i?-.082:.082,3.11,4.89],[.048,.049,.03],()=>{
    const h=env.ui.heads[i];h[0]=h[0]===0?30:h[0]===30?-30:0;h[1]=h[0]===0?15:28;TAVAudio.play('switch');
   },2.5);
  }
  const window=util.sash;
  box('window',window.center(),[.296,.601,.04],()=>window.toggle(),mode()==='blind'?2.92:2.15,-window.amount*1.32);
  box('handle',window.handle(),[.058,.092,.079],()=>window.toggle(),mode()==='blind'?2.92:2.15,-window.amount*1.32,8);
  for(const [i,k] of ['mode','unit','memory'].entries())
   box(k,[3.33,.873,-3.296+.026*i],[.007,.006,.0125],()=>env.state.button(k),1.65,0,5);
  box('thermometer',[3.35,.896,-3.27],[.022,.04,.056],()=>device('thermo'),1.75);
  o.doors(box);
  box('wall-left',[-3.425,1.72,5],[.575,1.72,.035],null,3);
  box('window-base',[-2.2,.63,5],[.65,.63,.035],null,3);
  box('window-wall',[-1.195,1.72,5],[.355,1.72,.035],null,3);
  box('window-top',[-2.2,3.17,5],[.65,.27,.035],null,3);
  box('wall-right',[2.43,1.6,5],[1.56,1.60,.035],null,3);
  // The facade is an occluder even when the user points at a small control from outside.
 }
 const devices={
  switch:[[1.15,1.357,4.722],[1.15,1.35,4.93],2.9,'Ketuk salah satu dari tiga sakelar'],
  fan:[[1.65,2.45,4.20],[1.65,2.45,4.93],2.65,'Ketuk kipas untuk mengatur putaran'],
  blind:[[-2.2,2.08,2.78],[-2.2,2.08,4.845],1.77,'Ketuk kisi untuk naik atau turun'],
  thermo:[[3.12,.967,-3.27],[3.34,.891,-3.27],3.15,'Jam · satuan · memori'],
  emergency:[[0,3.044,4.32],[0,3.011,4.90],2.95,'Ketuk tombol merah untuk menguji atau kepala lampu untuk memutar']
 };
 function device(k){
  const [eye,to,lens,text]=devices[k];enter(k,eye,to,lens);hint(text);
 }
 function register(box,r){
  const origin=!view&&o.hero()?.origin;
  if(origin){r.origin=origin;r={...r,eye:origin}}
  if(o.extras()?.register(box,r))return;
  if(cold.register(box,r,eyeCamera))return;
  if(!view||devices[mode()]||mode()==='electronics')world(box,r);
  if(!view||['drawer','pc','electronics','thermo'].includes(mode()))stations(box,r);
  if(!view||mode()==='electronics')electronic(box);
  if(view)return;
  box('remote',[.78,.847,-3.35],[.038,.022,.101],o.remote,1.98,0,8);
  box('service',[-.56,.856,-3.46],[.603,.07,.29],()=>o.service(true));
  for(const [i,r] of robots.entries())box('robot'+i,[r.x,.091,r.z],[.158,.094,.165],()=>o.robot(r),2.36,r.heading);
  for(const [i,x] of [-.9,-1.93].entries())box('printer'+i,[x,1.205,-4.46],[i?.35:.38,.375,.34],()=>o.print(i),2.5);
  printer.shelfTargets((p,r,fn)=>box('shelf'+p.join(),p,[r,r,r],fn,2));
  const shelf=printer.collection.interaction||printer.collection.slots[4].at;
  if(shelf)box('collection',shelf,[.28,.27,.11],()=>printer.display(4),1.74);
 }
 function turn(dx,dy){
  if(o.extras()?.turn(dx,dy))return;
  if(!view)return o.turn(dx,dy);
  view.yaw=clamp(view.yaw+dx,view.baseYaw-1.14,view.baseYaw+1.14);
  view.pitch=clamp(view.pitch+dy,Math.max(-1.54,view.basePitch-.9),Math.min(1.4,view.basePitch+.82));dirty();
 }
 const input=gestures(canvas,()=>eyeCamera,register,o.available,turn,()=>{clear();cold.stop()},dirty,signal);
 function choose(k){
  if(o.hero()?.seated||o.hero()?.locked)return true;
  if(view)leave(true);
  if(o.extras()?.choose(k))return true;
  if(devices[k]){device(k);return true}
  if(k==='cooler'){cold.zoom();return true}
  if(k==='freezer'){cold.fridge();return true}
  return false;
 }
 function option(title,k){const opt=new Option(title,k);menu.add(opt);options.push(opt)}
 option('Kursi guru','teacher-seat');option('Bagian dalam freezer','freezer');
 function tick(t){
  if(document.hidden){last=0;return}
  const dt=last?Math.min(.5,(t-last)/1000):0;last=t;
  if(t>until&&!note.hidden)note.hidden=true;
  if(power!==env.state.s.mains){power=env.state.s.mains;pc.supply(power);lcd.reset();dirty()}
  if(!degraded&&env.gfx.stats.shadow==='Kontak · GPU'){
   degraded=true;hint('HD · bayangan kontak saja. Pilih Ringan lalu HD untuk mencoba lagi.');
  }else if(env.gfx.stats.shadow!=='Kontak · GPU')degraded=false;
  drawers.tick(dt);cold.tick(dt);
 }
 // Reuse the opaque GLB index buffers in the directional light pass.
 function cast(uniforms){
  const {chairPose,stoolPose,tapPose,lid,freezerPose}=util.parts;
  const {stool,dispenser,freezer}=util.assets;
  function draw(asset,pose,list=asset.draws){
   o.bind(asset.buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,asset.ib);
   for(const n of list){
    const m=TAVService.compose(pose,n.world);
    for(let i=0;i<3;i++)gl.uniform4f(uniforms[i],m[i],m[i+4],m[i+8],m[i+12]);
    for(const r of n.ranges)gl.drawElements(gl.TRIANGLES,r.count,gl.UNSIGNED_SHORT,r.first*2);
   }
  }
  for(const [x,y,z] of util.chairs)draw(stool,TAVService.compose(TAVService.translate(x,y,z),chairPose));
  draw(stool,stoolPose);draw(dispenser,tapPose);draw(freezer,freezerPose,lid.rest);
  const a=util.state.lift;
  draw(freezer,TAVService.compose(freezerPose,lid.rotate(-1.48*a*a*(3-2*a))),lid.part);
 }
 function dispose(){
  events.abort();input.cancel();lcd.dispose();cold.dispose();leave();pc.interactive(false);TAVCamera.seat=null;
  body.classList.remove('direct');exit.remove();note.remove();for(const opt of options)opt.remove();
  canvas.style.cursor='';
 }
 exit.onclick=leave;
 body.append(exit,note);canvas.tabIndex=0;body.classList.add('direct');
 pc.interactive(true);pc.supply(power);TAVCamera.seat=util.chairs[5];
 addEventListener('tavquality',()=>{lcd.reset();dirty()},{signal});
 document.addEventListener('visibilitychange',()=>{last=0;input.cancel()},{signal});
 document.addEventListener('tavseatreturn',dirty,{signal});
 hint('Ketuk benda untuk berinteraksi · geser kursi untuk memindahkannya');
 return {tick,cast,dispose,choose,leave,mode,enter,cold,drawers,hand:bag,cancelInput:input.cancel,lcd,teacher:teachers,use:input.use,
  get hover(){return input.hover},get camera(){return view},get occupied(){return !!view},
  get stamp(){return [chairRev,drawers.stamp,util.state.lift].join('/')},
  record(eye,yaw,pitch,lens){eyeCamera={eye:[...eye],yaw,pitch,lens}},
  blocked(x,z){return Math.abs(x-teachers[0])<.386&&Math.abs(z-teachers[2])<.37},
  seat(s){sit(seats.find(v=>v.id===s))},
  hint};
}
