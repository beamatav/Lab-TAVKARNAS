// UI and camera bridge for V22. The room keeps ownership of navigation and rendering.
window.TAVPrinting=function(env){
 const {gl,room,bind,dirty,resetInput,canStart,bed}=env,C=TAVCatalog;
 const view=TAVPrintView(gl,room,bind);
 const paths={
  layers:'M2 7L12 2l10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  back:'M19 12H5m7-7-7 7 7 7',reset:'M3 10a9 9 0 1 1 2 8 M3 4v6h6',
  play:'M7 4l12 8-12 8Z',pause:'M8 5v14M16 5v14',box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10',
  focus:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 12h8m-4-4v8',
  minus:'M5 12h14',plus:'M5 12h14M12 5v14',cancel:'M6 6l12 12M6 18 18 6',
  shelf:'M3 3h18v18H3z M3 12h18M8 3v9m8 0v9',
  orbit:'M18 9c6 1 5 5 0 6-8 3-20 0-15-5 M5 7a8 8 0 1 1 0 10M4 13l1 4 4-1'
 };
 const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
 const button=(cmd,label,sty='',symbol='')=>'<button type="button" data-pr="'+cmd+'" class="'+sty+'">'+(symbol?icon(symbol):'')+label+'</button>';
 const row=(cmd,options)=>'<div class="pr-row">'+options.map((v,i)=>button(cmd+i,v)).join('')+'</div>';
 const root=document.createElement('div');root.id='printing';
 const quality=['Kecil','Sedang','Besar'];
 root.innerHTML=`
 <div id="prDock" hidden>
  ${button('open','Cetak 3D','primary','layers')}${button('show','Rak hasil 3D','primary','shelf')}
  <span id="prBrief"></span>
 </div>
 <div id="prCarry" hidden><div id="prMini"></div><button data-pr="hand"><span></span> · Lihat</button>${button('goto','Ke rak','','shelf')}</div>
 <div id="prModal" hidden>
   <div id="prBar">${button('back','Kembali','','back')}<div class="pr-title">${icon('layers')}<strong>KARNAS <b>Virtual Slicer</b></strong></div>
    <select id="prPrinter" aria-label="Printer"><option>Creality Ender 3 V3 SE</option><option>Kingroon KP3S</option></select>
   </div>
   <div id="prStage">
    <div class="pr-grid"></div>
    <div id="prCaption"><small></small><h2></h2><span></span></div>
    <div id="prZoom">${button('plus','<span>Perbesar</span>','','plus')}${button('reset','<span>Atur ulang</span>','','reset')}${button('minus','<span>Perkecil</span>','','minus')}</div>
    <div id="prLegend">${icon('orbit')} Seret untuk memutar · Cubit atau gulir untuk zoom</div>
    <label id="prLayers">${icon('layers')} Lapisan <input aria-label="Lapisan visual" type="range" min="0" max="100" value="100"><output>100%</output></label>
    <div id="prWait" hidden></div>
   </div>
   <div id="prPanel">
    <div id="prForm">
     <section class="pr-options">
      <div class="pr-line">Model <small>03 PILIHAN</small></div>
      ${row('model',C.specs.map(v=>v.title))}
      <div id="prNameFields" hidden>
       <label class="pr-line" for="prName">Nama <small id="prLength"></small></label>
       <input id="prName" maxlength="12" placeholder="Ketik nama" autocomplete="off" spellcheck="false">
       <div id="prError" role="status"></div>
       ${row('font',C.faces)}
      </div>
      <div class="pr-line">Ukuran <small id="prSize"></small></div>
      ${row('size',quality)}
      <div id="prOriginal">
       <div class="pr-line">Warna logo</div>
       ${row('paint',['Original','Custom'])}
      </div>
      <div class="pr-colors">
       <label id="prBase">Warna dasar<input type="color" aria-label="Warna dasar"></label>
       <label id="prInk">Tulisan<input type="color" aria-label="Warna tulisan"></label>
      </div>
      <div class="pr-line">Durasi game</div>
      ${row('time',['Cepat','Normal','Santai'])}
      <p>Pajang sebelum memuat ulang.</p>
     </section>
     <div id="prLaunch">${button('start','Mulai cetak','primary','play')}</div>
    </div>
    <div id="prControls" hidden></div>
   </div>
   <div id="prMarks" hidden></div>
   <div id="prConfirm" hidden><div role="alertdialog"><h3></h3><p></p><div class="pr-row">${button('no','Kembali')}${button('yes','Hapus','danger')}</div></div></div>
 </div>
 <div id="prToast" role="status" hidden></div>`;
 document.body.append(root);
 const $=sel=>root.querySelector(sel),cmd=k=>$('[data-pr="'+k+'"]'),show=(el,on)=>el.hidden=!on;
 const stage=$('#prStage'),modal=$('#prModal'),controls=$('#prControls'),printer=$('#prPrinter'),name=$('#prName');
 let toastUntil=0;
 function notify(message){
   const el=$('#prToast');el.textContent=message;el.hidden=false;toastUntil=performance.now()+3000;dirty();
 }
 const jobs=TAVPrintJobs(gl,notify),collection=TAVCollection(gl,notify,env.obstacles);
 const stateNames={IDLE:'Siap',PREVIEW:'Pratinjau',PRINTING:'Mencetak',PAUSED:'Dijeda',COMPLETED:'Selesai',CANCELLED:'Dibatalkan',ERROR:'Gagal dimuat'};
 const configs=C.specs.map((_,i)=>C.newConfig(i)),orbit={yaw:0,pitch:-1.18,zoom:1};
 const hands={yaw:-.19,pitch:-1.17,zoom:.94},pointers=new Map();
 let mode='',which=0,idx=0,rate=1,layer=100,preview=null,asset=null,request=0,slot=0,inspectFrom='',inspected=null;
 let confirm=null,near=false,atDesk=false,available=false,nearest=0,obscured=false,wasReady=false;
 let wide=false,cameraView=null,transition=null,lastFrame=null,rerender=true;
 const job=()=>jobs.list[which],conf=()=>configs[idx],duration=()=>Math.round(C.specs[idx].seconds*[.55,1,1.6][rate]*[.8,1,1.2][conf().size]);
 const marks=$('#prMarks');
 marks.innerHTML=collection.slots.map((s,i)=>button('slot'+i,'<span>'+(i+1)+'</span>')).join('');
 function refresh(){rerender=true;dirty();}
 function resetOrbit(){Object.assign(orbit,{yaw:0,pitch:-1.18,zoom:1});pointers.clear();refresh();}
 function resetLayer(){layer=100;$('#prLayers input').value=100;$('#prLayers output').textContent='100%';}
 function zoom(r){orbit.zoom=Math.max(.48,Math.min(4,orbit.zoom*r));refresh();}
 stage.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0014));};
 stage.onpointerdown=e=>{
   if(e.target.closest('input,button,label')||pointers.size>=2)return;
   stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
 };
 function distance(){const [a,b]=pointers.values();return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]));}
 stage.onpointermove=e=>{
   const p=pointers.get(e.pointerId);if(!p)return;
   const x=e.clientX,y=e.clientY;
   if(pointers.size===2){
     const d=distance();p[0]=x;p[1]=y;zoom(distance()/d);
   }else{
     orbit.yaw+=(x-p[0])*.011;orbit.pitch=Math.max(-1.571,Math.min(1.571,orbit.pitch+(y-p[1])*.011));
     p[0]=x;p[1]=y;refresh();
   }
 };
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>pointers.delete(e.pointerId);
 $('#prLayers input').oninput=e=>{layer=+e.target.value;$('#prLayers output').textContent=layer+'%';refresh();};
 function setCaption(item,sub){
   const c=item?.c||conf(),spec=C.specs.find(v=>v.id===c.model);
   $('#prCaption small').textContent=sub;
   $('#prCaption h2').textContent=item?C.label(item):spec.title;
   $('#prCaption span').textContent=spec.about;
 }
 function activate(prefix,n){
   root.querySelectorAll('[data-pr^="'+prefix+'"]').forEach(b=>{
     const on=b.dataset.pr===prefix+n;b.classList.toggle('chosen',on);b.setAttribute('aria-pressed',String(on));
   });
 }
 function wait(msg,retry=false){
   const el=$('#prWait');el.textContent=msg;show(el,!!msg);
   if(retry)el.insertAdjacentHTML('beforeend',button('retry','Coba lagi','','reset'));
 }
 function updateForm(){
   const c=conf(),tag=idx===2;
   activate('model',idx);activate('size',c.size);activate('font',C.faces.indexOf(c.font));activate('paint',+c.custom);activate('time',rate);
   show($('#prNameFields'),tag);show($('#prOriginal'),!tag);show($('#prBase'),tag||c.custom);show($('#prInk'),tag);
   $('#prBase input').value=c.base;$('#prInk input').value=c.ink;
   if(document.activeElement!==name)name.value=c.name;
   $('#prLength').textContent=name.value.length+' / 12';
   $('#prError').textContent=tag&&!C.validName(c.name)?'Gunakan 1–12 karakter A–Z, 0–9, spasi atau tanda hubung.':'';
   cmd('start').disabled=!preview||!asset||!C.valid(c)||jobs.busy(which)||!canStart(which);
   cmd('start').innerHTML=icon('play')+'Mulai cetak <b>· '+duration()+' dtk</b>';
   $('#prSize').textContent=preview?dimensions(preview):'';
   setCaption(preview,'PRATINJAU   /   0'+(idx+1));
   refresh();
 }
 function dimensions(item){const [x,y,z]=item.dims.map(v=>+(v*1000).toFixed(1));return [x,z,y].join(' × ')+' mm';}
 function release(){
   C.dispose(gl,preview);preview=null;asset=null;
   if(['PREVIEW','ERROR'].includes(job().state))jobs.stage(which,'IDLE');
   request++;
 }
 function rebuild(){
   C.dispose(gl,preview);preview=null;
   if(asset){
     if(C.valid(conf())){
       try{preview=C.make(gl,asset,conf());wait('');jobs.stage(which,'PREVIEW');}
       catch{wait('Pratinjau gagal dibuat',true);jobs.stage(which,'ERROR');}
     }else wait('Masukkan nama yang valid');
   }
   updateForm();
 }
 async function model(i){
   release();idx=i;resetLayer();resetOrbit();wait('Memuat model 3D…');jobs.stage(which,'PREVIEW');
   updateForm();const id=request;
   try{
     const result=await C.prepare(gl,i);
     if(request!==id||mode!=='slicer')return;
     asset=result;rebuild();
   }catch{
     if(request!==id)return;
     jobs.stage(which,'ERROR');wait('Model atau font gagal dimuat',true);updateForm();
   }
 }
 name.oninput=()=>{conf().name=/^[A-Za-z0-9 -]*$/.test(name.value)?name.value.trim().toUpperCase():'';rebuild();};
 name.onkeydown=e=>{if(e.key==='Enter')name.blur();};
 $('#prBase input').oninput=e=>{conf().base=e.target.value;rebuild();};
 $('#prInk input').oninput=e=>{conf().ink=e.target.value;rebuild();};
 function enter(next){
   resetInput();pointers.clear();
   mode=next;modal.dataset.mode=next;modal.hidden=!mode;
   document.body.classList.toggle('is-printing',!!mode);
   show($('#prDock'),false);show($('#prCarry'),false);
   show(stage,flat());show($('#prPanel'),mode!=='inspect');show($('#prForm'),mode==='slicer');show($('#prLayers'),mode==='slicer');
   show(controls,mode==='job'||mode==='display');show(marks,mode==='display');
   show(printer,mode==='job'||mode==='slicer');
   $('.pr-title strong').innerHTML=mode==='display'?'Koleksi <b>3D</b>':mode==='job'?'Cetak <b>3D</b>':mode==='inspect'?'Inspeksi <b>3D</b>':'KARNAS <b>Virtual Slicer</b>';
   confirm=null;$('#prConfirm').hidden=true;
   if(mode!=='display'&&mode!=='job'){cameraView=null;transition=null;}
   refresh();
 }
 function close(){
   release();inspected=null;inspectFrom='';enter('');lastFrame=null;
 }
 function back(){
   if(confirm){confirm=null;$('#prConfirm').hidden=true;return;}
   if(mode==='inspect'&&inspectFrom==='display'){display(slot);return;}
   if(mode==='inspect'&&inspectFrom==='job'){open(which);return;}
   close();
 }
 function flat(){return mode==='slicer'||mode==='inspect';}
 function focus(){
   const target=mode==='display'?collection.slots[4].at:bed(which);
   const display=mode==='display',wall=display&&collection.mounted,yaw=display?-Math.PI/2:0,pitch=wall?-.252:display?-1.08:wide?-.38:-.74;
   const r=wall?1:display?.62:wide?.92:.52;
   const v={eye:[target[0]-Math.sin(yaw)*r*Math.cos(pitch),target[1]-r*Math.sin(pitch),target[2]+Math.cos(yaw)*r*Math.cos(pitch)],yaw,pitch,lens:display?1.65:wide?1.92:2.55};
   // Shift the optical center into the unobstructed area to the left of the controls.
   if(!display&&wide)v.eye[1]+=.13;
   const panel=$('#prPanel').offsetWidth;
   if(wall){
     // Fit the top of a large TAV badge and the front edge of the lowest board.
     const bar=$('#prBar').offsetHeight;
     v.lens=Math.max(.25,Math.min(1.9,2*(innerHeight-bar-24)/(innerHeight*.89),
       2*(innerWidth-panel-38)/(innerHeight*.81)));
     v.eye[1]=(collection.slots[0].at[1]+.146+collection.slots[8].at[1]-.022)/2
       -r*Math.sin(pitch)+bar*r/(innerHeight*v.lens);
   }
   const dx=Math.min(wall?.45:Infinity,r*panel/(innerHeight*v.lens));
   v.eye[0]+=Math.cos(yaw)*dx;v.eye[2]+=Math.sin(yaw)*dx;
   const prior=cameraView||env.pose();
   const start={...v,eye:[...v.eye],lens:v.lens*.73};
   if(cameraView&&Math.hypot(...v.eye.map((q,i)=>prior.eye[i]-q))<.72)Object.assign(start,prior);
   else start.eye[1]+=.08;
   transition={start,v,time:0};cameraView=start;refresh();
 }
 function inspect(item){
   if(!item)return;
   inspectFrom=mode;inspected=item;enter('inspect');resetOrbit();wait('');
   setCaption(item,dimensions(item));
 }
 function open(i){
   if(!available&&!mode)return;
   release();which=i;printer.selectedIndex=i;wide=false;
   if(jobs.busy(i)){enter('job');showJob();focus();}
   else{
     enter('slicer');model(idx);$('.pr-options').scrollTop=0;
     if(!canStart(i))notify('Tunggu demo printer selesai');
   }
 }
 printer.onchange=()=>open(printer.selectedIndex);
 function showJob(){
   const j=job(),done=j.state==='COMPLETED',paused=j.state==='PAUSED';
   controls.innerHTML='<small>'+stateNames[j.state].toUpperCase()+'</small><h2></h2><p></p><progress max="1"></progress><div class="pr-line"><strong></strong><span></span></div>'+
     (done?button('take','Ambil hasil','primary','box')+button('inspect','Inspeksi','','focus'):
     button(paused?'resume':'pause',paused?'Lanjutkan':'Jeda','primary',paused?'play':'pause')+button('cancel','Batalkan cetak','','cancel'))+
     button('wide',wide?'Fokus cetakan':'Lihat printer','','focus')+
     '<p class="pr-note">'+(done?'Ambil dan pajang untuk menyimpan.':'Boleh kembali ke lab selama mencetak. Job berakhir saat halaman dimuat ulang.')+'</p>';
   controls.querySelector('h2').textContent=C.label(j.item);
   controls.querySelector('p').textContent=dimensions(j.item);
   status();
 }
 function status(){
   const j=job();
   if(!j.item)return;
   const a=controls.querySelector('progress');a.value=j.progress;
   controls.querySelector('strong').textContent=Math.floor(j.progress*100)+'%';
   controls.querySelector('span').textContent=j.progress>=1?'Siap diambil':Math.ceil(j.total-j.time)+' dtk lagi';
   if(cmd('take'))cmd('take').disabled=!!collection.held||collection.busy;
 }
 function display(n){
   const previous=mode;slot=n;enter('display');
   const {slots,held,count}=collection,item=slots[n].item;
   controls.innerHTML='<small>'+collection.title.toUpperCase()+' · '+count+' / '+slots.length+'</small><h2></h2><p></p>'+
     '<div class="pr-slots">'+slots.map((s,i)=>button('pick'+i,i+1,(i===n?'chosen ':'')+(s.item?'occupied':''))).join('')+'</div>'+
     (item?button('inspect','Inspeksi','','focus')+(held?'':button('lift','Ambil','primary','box'))+button('delete','Hapus benda','text-danger'):
       held?button('place','Letakkan di sini','primary','shelf'):'')+
     (held?button('discard','Hapus bawaan','text-danger'):'')+
     (count?button('clear','Reset koleksi','text-danger'):'')+
     '<p class="pr-note">'+(collection.unsaved?'Penyimpanan lokal tidak tersedia.':'Hanya benda yang dipajang tersimpan di peramban ini.')+'</p>';
   slots.forEach((s,i)=>{
     const label='Slot '+(i+1)+' · '+(s.item?C.label(s.item):'Kosong');
     for(const b of [marks.children[i],controls.querySelector('.pr-slots').children[i]]){
       b.setAttribute('aria-label',label);
       b.setAttribute('aria-pressed',String(i===n));
     }
   });
   controls.querySelector('h2').textContent=item?C.label(item):'Slot '+(n+1)+' kosong';
   controls.querySelector('p').textContent=collection.busy?'Memulihkan koleksi…':held?(count===slots.length?'Penuh · Hapus satu benda untuk memberi ruang.':'Dibawa · '+C.label(held)):item?dimensions(item):'Ambil hasil dari printer untuk dipajang.';
   if(previous!=='display')focus();refresh();
 }
 function ask(title,message,fn,verb='Hapus'){
   confirm=fn;$('#prConfirm h3').textContent=title;$('#prConfirm p').textContent=message;
   cmd('yes').textContent=verb;$('#prConfirm').hidden=false;
 }
 function dispatch(k){
   if(k==='no'){back();return;}
   if(k==='yes'){const fn=confirm;back();fn?.();return;}
   if(confirm)return;
   if(k==='back'){back();return;}
   if(k==='open'){open(nearest);return;}
   if(k==='hand'){inspect(collection.held);return;}
   if(k==='goto'){env.go();display(Math.max(0,collection.slots.findIndex(v=>!v.item)));return;}
   if(k==='show'){display(slot);return;}
   if(k==='plus'||k==='minus'){zoom(k==='plus'?1.19:1/1.19);return;}
   if(k==='reset'){resetOrbit();resetLayer();return;}
   const n=Number(k.slice(-1));
   if(mode==='slicer'){
     const c=conf();
     if(k==='retry'||k.startsWith('model')){model(k==='retry'?idx:n);return;}
     if(k.startsWith('size'))c.size=n;
     if(k.startsWith('time'))rate=n;
     if(k.startsWith('font'))c.font=C.faces[n];
     if(k.startsWith('paint'))c.custom=!!n;
     if(k==='start'){
       if(!preview||!canStart(which)||!jobs.start(which,asset,c,duration()))return;
       TAVAudio.play('switch');open(which);return;
     }
     rebuild();return;
   }
   if(mode==='job'){
     if(k==='wide'){wide=!wide;focus();}
     if(k==='pause')jobs.pause(which);
     if(k==='resume')jobs.resume(which);
     if(k==='cancel'){ask('Batalkan cetak?','Benda yang belum selesai akan dibersihkan.',()=>{jobs.cancel(which);env.rewind(which);close();notify('Cetakan dibatalkan');},'Batalkan cetak');return;}
     if(k==='inspect'){inspect(job().item);return;}
     if(k==='take'){
       if(jobs.take(which,collection)){TAVAudio.play('pickup');close();notify('Hasil dibawa · Pilih '+cmd('goto').textContent);}
       else notify('Pajang dahulu benda di tangan');
       return;
     }
     showJob();refresh();return;
   }
   if(mode==='display'){
     if(k.startsWith('slot')||k.startsWith('pick')){display(n);return;}
     if(k==='inspect'){inspect(collection.slots[slot].item);return;}
     if(k==='lift'&&collection.take(slot))TAVAudio.play('pickup');
     if(k==='place'&&collection.place(slot))TAVAudio.play('place');
     if(['clear','delete','discard'].includes(k)){
       const all=k==='clear',target=all?'all':k==='delete'?slot:'held';
       ask(all?'Reset koleksi?':'Hapus benda?',all?'Semua pajangan dan benda yang dibawa akan dihapus. Printer dan workshop tetap berjalan.':'Benda ini akan dihapus dari koleksi.',()=>{collection.remove(target);display(slot);});return;
     }
     display(slot);
   }
 }
 root.onclick=e=>{
   const b=e.target.closest('[data-pr]');if(!b||b.disabled)return;
   TAVAudio.unlock();TAVAudio.play();dispatch(b.dataset.pr);
 };
 addEventListener('resize',()=>{if(cameraView)focus();refresh();});
 let brief='',prevState='',lastStamp='';
 function updateHud(){
   const stamp=jobs.list[0].state+Math.floor(jobs.list[0].progress*100)+jobs.list[1].state+Math.floor(jobs.list[1].progress*100);
   if(stamp!==lastStamp){
   lastStamp=stamp;
   const briefText=jobs.list.map((j,i)=>j.item?(i?'KP3S ':'Ender ')+(j.state==='COMPLETED'?'siap':(j.state==='PAUSED'?'Ⅱ ':'')+Math.floor(j.progress*100)+'%'):'').filter(Boolean).join(' · ');
   if(briefText!==brief){brief=briefText;$('#prBrief').textContent=brief;show($('#prBrief'),!!brief);}
   }
   const key=Number(near)+2*atDesk+4*available+8*obscured+16*!!collection.held+32*!!mode+64*!!brief;
   if(prevState===key)return;
   prevState=key;
   show($('#prDock'),!mode&&!obscured&&((available&&(near||atDesk))||!!brief));
   show(cmd('open'),available&&near);show(cmd('show'),available&&atDesk);
   show($('#prCarry'),!mode&&!obscured&&!!collection.held);
   if(collection.held)$('#prCarry span').textContent=C.label(collection.held);
 }
 function tick(t,x,z,inspect,robot,service,remote){
   const dt=lastFrame==null?0:Math.max(0,(t-lastFrame)*.001);lastFrame=t;
   const d=Math.hypot(x+1.4,z+4.45);
   near=inspect>=0||d<2.24;
   const point=collection.interaction||collection.slots[4].at;
   atDesk=inspect<0&&Math.hypot(x-point[0],z-point[2])<1.52;
   if(atDesk)near=false;
   const single=jobs.busy(0)!==jobs.busy(1);
   nearest=inspect>=0?inspect:single?Number(jobs.busy(1)):x< -1.47?1:0;
   obscured=service||remote||robot;available=!obscured;
   const prev=job().state;
   const changed=jobs.tick(t,near&&!obscured);
   if(mode==='job'){
     if(prev!==job().state)showJob();
     else if(changed)status();
   }
   if(mode==='slicer'&&wasReady!==canStart(which)){wasReady=canStart(which);updateForm();}
   if(transition){
     transition.time+=dt;const a=Math.min(1,transition.time/.38),f=a*a*(3-2*a),{start,v}=transition;
     cameraView={yaw:start.yaw+(v.yaw-start.yaw)*f,pitch:start.pitch+(v.pitch-start.pitch)*f,lens:start.lens+(v.lens-start.lens)*f,eye:v.eye.map((q,i)=>start.eye[i]+(q-start.eye[i])*f)};
     if(a===1)transition=null;dirty();
   }
   if((obscured||t>toastUntil)&&!$('#prToast').hidden)$('#prToast').hidden=true;
   updateHud();
   return changed&&(near||mode==='job');
 }
 function world(visible,eye,yaw,pitch,lens,aspect,nearZ,far){
   view.camera(eye,yaw,pitch,lens,aspect,nearZ,far);
   for(const j of jobs.list){
     if(!j.item||!j.progress)continue;
     const at=bed(j.id);
     if(visible(...at,.12))view.draw(j.item,view.flat(j.item,...at),j.progress);
   }
   collection.render(view,visible,mode==='display'?slot:-1,atDesk&&!obscured&&!mode);
   view.finish();
 }
 function overlay(project){
   if(mode==='display'){
     collection.slots.forEach(({at,item},i)=>{
       const point=collection.mounted?[at[0],at[1]+(item?Math.max(item.dims[2]/2,.038):.065),at[2]]:at;
       const p=project(point),el=marks.children[i];show(el,!!p);
       if(item&&p){
         const edge=project([point[0],point[1],point[2]-(collection.mounted?item.dims[0]/2+.038:.088)]);
         el.style.setProperty('--label-x',Math.max(25,Math.round((edge?.[0]||p[0])-p[0]))+'px');
       }
       if(!p)return;
       el.style.transform='translate(-50%,-50%) translate('+p[0]+'px,'+p[1]+'px)';
       el.className=(i===slot?'chosen ':'')+(item?'filled':'');
     });
   }
   if(!mode&&collection.held&&!obscured)view.preview(collection.held,$('#prMini').getBoundingClientRect(),hands,1,true);
 }
 function renderPreview(){
   if(!rerender)return;
   view.preview(mode==='inspect'?inspected:preview,stage.getBoundingClientRect(),orbit,mode==='inspect'?1:layer/100);
   rerender=false;
 }
 collection.restore().then(()=>{
   if(mode==='display'){display(slot);focus();}
   if(mode==='job')status();
   if(!collection.mounted){
     cmd('show').textContent='Pajangan PC pojok';
     cmd('goto').textContent='Ke pajangan';
     document.querySelector('#spot option[value="display"]').textContent='Pajangan PC pojok';
   }
   dirty();
 });
 function shelfTargets(add){
   if(!atDesk||obscured||mode||!collection.mounted||collection.busy)return;
   collection.slots.forEach(({at,item},i)=>{
     add([at[0],at[1]+(item?item.dims[2]/2:.055),at[2]],.097,()=>display(i),15);
   });
 }
 return {jobs,collection,tick,world,overlay,shelfTargets,open,display,back,flat,renderPreview,refresh,notify,
   get active(){return !!mode;},get camera(){return cameraView;},get mode(){return mode;},get selected(){return which;}};
};
