// V21 • All targets are game coordinates. No physical process is modelled.
window.TAVGame=(()=>{
 const M=TAVMotion,C=TAVCamera,A=TAVAudio,P=TAVPower,{deskX:X,deskZ:Z}=TAVService;
 const components=[
  ['Resistor_02','Resistor B','Pita warnanya membedakan kedua resistor.','▰','Pad_C_06',4.65],
  ['LED_Red','LED merah','LED adalah dioda yang memancarkan cahaya.','●','Pad_E_04',4.75],
  ['IC_DIP8','IC DIP-8','DIP-8 memiliki delapan kaki dalam dua baris.','▦','Pad_B_12',4.8],
  ['Connector_01','Konektor','Deretan pin menjadi penghubung antarmodul.','▥','Pad_B_04',5.3],
  ['Resistor_01','Resistor A','Komponen ini memiliki pita warna yang berbeda.','▰','Pad_F_08',4.65],
  ['LED_Green','LED hijau','Bahan semikonduktor memengaruhi warna cahaya LED.','●','Pad_C_10',4.75],
  ['Capacitor_01','Kapasitor','Kapasitor dapat menyimpan muatan sesaat.','▮','Pad_F_14',4.7],
  ['IC_SMD','IC SMD','Badan IC ini memiliki profil yang rendah.','▪','Pad_B_08',6.63]
 ].map(([key,name,info,icon,pad,base],id)=>({id,key,name,info,icon,pad,base:.8+base/1000}));
 // Slot centres and floor heights sampled from the ONGLAI mesh (mm).
 const slots=[];
 function slot(x,z,h){slots.push([X+x/1000,.80008+h/1000,Z+z/1000]);}
 slot(-477,-11,2.3);slot(-438,-11,2.3);slot(-388,-11,2.5);slot(-235,-1,2.3);
 slot(-133,-10,4.4);slot(-507,31,2.9);slot(-432,31,2.9);slot(-345,31,2.7);
 for(const z of [49,100,130,157,188,234])slot(-133,z,2.6);
 for(const x of [-278,-249,-231,-213,-195,-173])slot(x,41,3.4);
 slot(-310,-9,3.8);slot(-515,-9,6.65);
 // Each micro-groove has an address. Wide parts straddle the moulded ribs.
 const microStart=slots.length;
 for(let k=0;k<42;k++)slot(-547,-19.3+6.59*k,7);
 function occupied(i){
   const at=slots[i];
   for(const c of components){
     if(c.id===carried||c.slot<0)continue;
     const p=slots[c.slot];
     if(Math.hypot(p[0]-at[0],p[2]-at[2])<.014)return true;
   }
   return false;
 }
 const done=new Set(),seen=new Set(),history=[];
 let recycled=false,focus=0,carried=-1,token=-1,puzzle=false,stock=4,total=0,tries=0,last=0;
 let job=null,snap=null,manual=false,notify,refresh,board,slotIndex=-1,coil;
 const pos=n=>Array.from(n.rest.slice(12,15));
 const locked=i=>[1,2,5,6].includes(i);
 function init(message,redraw){
   notify=message;refresh=redraw;board=M.list[2];coil=M.list[4].nodes.find(n=>n.name==='Metal_Coil');
   for(const c of components){
     c.node=board.nodes.find(n=>n.name===c.key);
     c.home=pos(c.node);c.padNode=board.nodes.find(n=>n.name===c.pad);c.padPoint=pos(c.padNode);
     c.parts=[c.node,...c.node.children.map(k=>board.nodes[k])];
     c.group={parts:c.parts,pivot:c.home};
     c.now=c.home.slice();
   }
   reset();
 }
 function highlight(){
   for(const c of components)for(const n of c.parts){
     n.emphasis=(c.id===focus||c.id===carried)&&!puzzle;
     n.glow=c.status==='COMPLETED'?.032:0;
   }
 }
 function checkpoint(){
   if(history.length>=64)history.shift();
   history.push({parts:components.map(c=>[c.status,c.slot,c.angle,c.replaced,c.precise]),stock,recycled,total,tries,last,
     seen:[...seen],done:[...done],focus,parking:{...M.parking}});
 }
 function cancel(){
   if(carried>=0){
     const c=components[carried];c.status=c.before;c.angle=c.oldAngle;
     carried=-1;M.flags.closed=false;
   }
   job=snap=null;slotIndex=-1;manual=false;
 }
 function undo(){
   if(job||carried>=0){cancel();feedback('Gerakan dibatalkan');return;}
   if(M.falling)return notify('Tunggu token masuk');
   const h=history.pop();if(!h)return notify('Belum ada aksi untuk dibatalkan');
   cancel();
   components.forEach((c,i)=>{[c.status,c.slot,c.angle,c.replaced,c.precise]=h.parts[i];});
   ({stock,recycled,total,tries,last,focus}=h);
   for(const i of [3,4])M.parking[i]=h.parking[i];
   seen.clear();done.clear();h.seen.forEach(i=>seen.add(i));h.done.forEach(i=>done.add(i));
   token=-1;M.flags.closed=false;TAVEffects.clear();feedback('Aksi dibatalkan');
 }
 function reset(pcbOnly=false){
   cancel();history.length=0;done.clear();seen.clear();
   if(!pcbOnly)recycled=false;
   total=tries=last=focus=0;stock=4;token=-1;puzzle=false;
   for(const c of components){
     c.status=locked(c.id)?'LOCKED':'AVAILABLE';c.slot=-1;c.angle=0;c.replaced=c.precise=false;
   }
   highlight();
 }
 function feedback(text,win=false){
   highlight();if(text)notify(text,win);refresh();
 }
 function score(value){last=Math.round(Math.min(100,Math.max(0,value)));total+=last;tries++;}
 function study(i){
   if(i<0)return;
   if(puzzle)return match(i);
   if(!seen.has(i)){checkpoint();seen.add(i);if(TAVMissions.id===4)score(100);}
   focus=i;const c=components[i];
   A.play('light');feedback(c.name+' · '+c.info);
 }
 function identify(name){
   const c=components.find(c=>name.startsWith(c.key));
   if(!c)return false;
   study(c.id);return true;
 }
 function enable(value){
   puzzle=value;token=-1;highlight();
   if(!value&&carried<0)M.flags.closed=false;
 }
 function choose(i){
   if(!puzzle||done.has(i))return;
   token=i;A.play('light');if(M.held===3)M.flags.closed=true;refresh();
 }
 function match(i){
   if(!puzzle||C.moving||i<0||i>=4)return;
   const c=components[i];
   if(done.has(i)||token<0){notify(done.has(i)?c.name+' · '+c.info:'Pilih nama komponen di bawah');return;}
   checkpoint();
   if(token!==i){score(0);A.play('click');feedback('Belum cocok · Amati bentuk dan warna');return;}
   score(100);done.add(i);token=-1;M.flags.closed=false;
   TAVEffects.burst(c.now,'snap');A.play('win');feedback(c.name+' · '+c.info,true);
 }
 function allowed(c,i=M.held){
   if(i===6)return c.status==='LOCKED';
   if(i===5)return c.slot<0&&['AVAILABLE','PLACED'].includes(c.status);
   return i===3&&['AVAILABLE','PLACED'].includes(c.status);
 }
 function point(c){
   if(carried!==-1)return slotIndex<0?c.home:slots[slotIndex];
   return M.held===5?c.padPoint:c.slot<0?c.home:c.now;
 }
 function guide(){
   const p=point(components[focus]);
   manual=false;M.aim(p[0],p[2]);
 }
 function selectNext(dir=1,keep=false){
   if(carried>=0){
     slotIndex=((slotIndex+1+dir+slots.length+1)%(slots.length+1))-1;
   }else{
     const start=focus+(keep?0:dir);
     for(let k=0;k<components.length;k++){
       const i=(start+dir*k+16)%8;
       if(allowed(components[i])||![3,5,6].includes(M.held)){focus=i;break;}
     }
   }
   if([3,5,6].includes(M.held))guide();
   feedback();
 }
 function drag(x,z){
   M.aim(x,z);manual=true;
   if(![3,5,6].includes(M.held))return;
   let best=Infinity;
   const find=(p,i)=>{
     const d=Math.hypot(x-p[0],z-p[2]);
     if(d<best){best=d;if(carried===-1)focus=i;else slotIndex=i;}
   };
   if(carried>=0){find(components[carried].home,-1);slots.forEach(find);}
   else for(const c of components)if(allowed(c))find(point(c),c.id);
   highlight();
 }
 function start(i=focus,destination=slotIndex,accuracy=null){
   const tool=M.held;
   if(job||snap||M.busy||![3,5,6].includes(tool))return;
   if(tool>=5&&!P.state.active[tool-5])return notify('Aktifkan daya virtual alat dahulu');
   if(tool===5&&!stock)return notify('Persediaan kosong · Putar gulungan');
   const carrying=carried>=0;
   if(carrying){
     i=carried;
     if(destination>=0&&occupied(destination))return notify('Slot sudah terisi atau berdekatan');
     slotIndex=destination;
   }
   const c=components[i];
   if(!c)return;
   if(!carrying&&!components.some(o=>allowed(o,tool)))return notify(tool===6?'Semua komponen sudah terbuka':tool===5?'Tidak ada titik tersedia · Periksa kunci atau slot alas':'Tidak ada komponen yang dapat diangkat');
   if(!carrying&&!allowed(c))return notify(c.status==='LOCKED'?'Target terkunci · Gunakan QUICK':tool===6?'Tidak ada kunci di sini':'Pilih komponen tersedia di PCB');
   focus=i;
   const p=point(c),goal=M.goals[tool],d=Math.hypot(goal[0]-p[0],goal[2]-p[2]);
   if(accuracy==null&&manual&&d>(carrying?.024:.009))return notify('Geser bidik lebih dekat ke lingkaran');
   const grade=accuracy??(manual?100-d*4500:82);
   M.aim(p[0],p[2],tool===3?.822:tool===5?.822:.841);
   job={tool,c,p,t:0,duration:tool===6?1.06:tool===5?.78:.42,grade,carrying};
   if(tool!==3){P.state.dial[tool-5]++;A.play(tool===6?'motor':'pulse');}
   else A.play('metal');
   manual=false;feedback();
 }
 function complete(){
   const {c,p,tool,grade,carrying}=job;job=null;
   if(tool===3&&!carrying){
     c.before=c.status;c.oldAngle=c.angle;c.status='SELECTED';carried=c.id;
     M.flags.closed=true;slotIndex=-1;
     snap={c,from:c.now.slice(),t:0,lifting:true};
     M.aim(p[0],p[2],.841);A.play('pickup');
     feedback('Terjepit · Ketuk slot alas atau dudukan PCB');return;
   }
   if(carrying){
     const angle=c.angle;c.status=c.before;c.angle=c.oldAngle;
     checkpoint();c.angle=slotIndex<0?0:angle;
     c.replaced=c.replaced||(c.slot>=0&&slotIndex<0);
     c.slot=slotIndex;c.status='PLACED';carried=-1;
     snap={c,from:c.now.slice(),t:0,lifting:false};
     M.flags.closed=false;slotIndex=-1;A.play('snap');
   }else{
     checkpoint();
     if(tool===5){stock--;c.status='COMPLETED';c.precise=grade>=90;A.play('join');}
     else{c.status='AVAILABLE';A.play('win');}
   }
   score(grade);
   TAVEffects.burst(p,tool===5?'smoke':tool===6?'energy':'snap');
   M.aim(p[0]+.014,p[2]+.009);
   feedback((carrying?(c.slot<0?'Kembali ke PCB':'Slot '+(1+c.slot)):tool===5?'Titik tersambung':'Kunci terbuka')+' · '+c.name+' · '+last+'%',true);
   if(!carrying)selectNext(1);
 }
 function tick(dt){
   const changed=!!(job||snap||carried>=0);
   if(job){
     if(job.tool>=5&&!P.state.active[job.tool-5]){job=null;refresh();}
     else if(M.axes[job.tool]===1){
       job.t+=dt;
       if(job.t>=job.duration)complete();
     }
   }
   if(snap){
     snap.t=Math.min(1,snap.t+dt/.29);
     if(snap.t===1){if(snap.lifting)snap.c.status='REMOVED';snap=null;refresh();}
   }
   // The base pose was applied by Motion, including any board inspection rotation.
   for(const c of components){
     const n=c.node,at=c.now;
     if(c.id===carried){
       const p=M.tip(3)||c.home;
       at[0]=p[0];at[1]=p[1]-.003;at[2]=p[2];
     }else if(c.slot>=0){
       const p=slots[c.slot];
       at[0]=p[0];at[1]=p[1]+c.home[1]-c.base;at[2]=p[2];
     }else{
       at[0]=n.world[12];at[1]=n.world[13];at[2]=n.world[14];
     }
     if(snap?.c===c){
       const k=snap.t*snap.t*(3-2*snap.t);
       for(let j=0;j<3;j++)at[j]=snap.from[j]*(1-k)+at[j]*k;
       at[1]+=.004*Math.sin(Math.PI*k);
     }
     if(c.id===carried||c.slot>=0||snap?.c===c)
       M.pose(c.group,at[0]-c.home[0],at[1]-c.home[1],at[2]-c.home[2],0,c.angle);
   }
   const scale=.53+.47*stock/8;
   for(let k=0;k<3;k++){coil.world[k]*=scale;coil.world[8+k]*=scale;}
   return changed;
 }
 function spin(){checkpoint();stock=8;M.flags.spin+=Math.PI*2;A.play('spool');feedback('Gulungan diputar · Stok 8/8',true);}
 function finishDrop(){recycled=true;A.play('plastic');TAVEffects.burst([X-.839,.49,Z+.132],'snap');feedback('Token anorganik terpilah',true);}
 return {init,tick,reset,undo,checkpoint,cancel,enable,choose,match,study,identify,drag,selectNext,allowed,point,start,spin,finishDrop,
   components,slots,microStart,done,seen,rotate(){if(carried>=0)components[carried].angle+=Math.PI/4;},
   get locked(){return !!(job||snap);},get job(){return job;},get focus(){return focus;},get carried(){return carried;},get destination(){return slotIndex;},
   get puzzle(){return puzzle;},get token(){return token;},get recycled(){return recycled;},get stock(){return stock;},
   get accuracy(){return tries?Math.round(total/tries):null;},get count(){return done.size+Number(recycled);}};
})();
