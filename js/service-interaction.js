window.TAVPlay=(()=>{
 const C=TAVCamera,M=TAVMotion,P=TAVPower,G=TAVGame,A=TAVAudio;
 let active=false,selected=0,hover=-1,exit,canvas,hud,dirty=true,lastTime=0,toastTimer,lastHover=0;
 const pointers=new Map(),names=[],cameras=['Duduk','Atas','Makro PCB','Inspeksi','Fokus alat'];
 const $=s=>hud.querySelector(s);
 const F=TAVEffects,Q=TAVMissions;
 let phase='EXPLORATION',paused=false,fine=false,look=false,menu='',previous=-1;
 const running=()=>active&&!paused&&phase!=='STANDING';
 const paths={
   undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',
   tune:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8M7 4h4v4H7ZM14 10h4v4h-4ZM9 16h4v4H9Z',
   spool:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12q8 5 16 0M4 16q8 5 16 0',
   prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',close:'M5 5l14 14M5 19 19 5',
   flag:'M5 21V4l6-1 5 2 4-1v10l-4 1-5-2-6 1',
   eye:'M2 12q10-15 20 0-10 15-20 0M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',

   mark:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
   power:'M12 2v10M7 5a9 9 0 1 0 10 0',hand:'M8 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8q0 6-6 6h-2q-3 0-5-3l-4-6q0-3 3-1l2 2z',
   reset:'M3 4v6h6m-6 0a9 9 0 1 1 1 7', sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
   mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',exit:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
   full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
   zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6M7 10h6m-3-3v6',chip:'M6 6h12v12H6zM9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3M10 10h4v4h-4z',
   arrow:'m6 9 6 6 6-6',target:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
 };
 const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
 const btn=(id,title,img,label='',cls='')=>'<button type="button" class="'+cls+'" data-do="'+id+'" title="'+title+'" aria-label="'+title+'">'+(img?icon(img):'')+(label?'<span>'+label+'</span>':'')+'</button>';
 const option=(s,i)=>'<option value="'+i+'">'+s+'</option>';
 function init(gl,service,el){
   canvas=el;M.init(gl,service);C.prepare();
   for(const m of M.list.slice(0,9))names.push(m.title);
   hud=document.createElement('section');hud.id='serviceHUD';hud.hidden=true;
   const slider=(id,text,n,max=100)=>'<label>'+text+'<input type="range" id="'+id+'" min="'+(max===100?0:30)+'" max="'+max+'" value="'+n+'"><output>'+n+'%</output></label>';
   hud.innerHTML=`
    <div class="ss-top">
      <button class="panel ws-mode" data-do="modes" aria-label="Mode permainan dan tantangan">${icon('flag')}<span><small>WORKSHOP &nbsp; / &nbsp; 21</small><b></b></span>${icon('arrow')}</button>
      <div class="panel ws-stats">
       <button id="ssPower" data-do="terminal" title="Terminal virtual">${icon('power')}<b></b></button>
       <button id="wsStock" data-do="stock" title="Persediaan virtual">${icon('spool')}<b></b></button>
       <button id="wsScore" data-do="pcb" title="Akurasi dan progres PCB">${icon('target')}<b></b></button>
      </div>
      <div class="panel ws-utils">
       ${btn('undo','Undo','undo')}${btn('reset','Reset Workshop','reset')}${btn('sound','Pengaturan','tune')}${btn('fullscreen','Layar penuh','full')}${btn('exit','Berdiri','exit','Berdiri')}
      </div>
    </div>
    <div id="wsGoal" class="panel"><span></span><b></b><i></i></div>
    <div class="ss-toast" role="status" hidden></div><div id="ssTip" hidden></div>
    <div id="wsTarget" class="panel" hidden><small>TARGET</small><b></b><em></em>
      <div>${btn('prev','Sebelumnya','prev')}${btn('next','Berikutnya','next')}</div></div>
    <div id="wsTools" class="panel" hidden></div>
    <div class="ss-bottom">
      <label class="panel ss-pick">${icon('mark')}<span><small></small><b></b></span>${icon('arrow')}<select aria-label="Pilih objek" id="serviceTarget">${names.map(option).join('')}</select></label>
      <div class="panel" id="ssActions"></div>
      <div class="panel ss-cam"><div><label>${icon('camera')}<b></b>${icon('arrow')}<select aria-label="Mode kamera" id="serviceCamera">${cameras.map(option).join('')}</select></label>
      ${btn('center','Pusatkan kamera','reset')}</div>
      <label class="ss-scale"><input id="serviceZoom" aria-label="Zoom" type="range" min=".72" max="2.75" step=".01" value="1"><output>1.0×</output></label></div>
    </div>
    <div id="ssHint" aria-live="polite"></div>
    <div id="wsMenu" hidden>
     <section class="panel" role="dialog" aria-label="Pilihan workshop">
      <div><h2></h2>${btn('close','Tutup panel','close')}</div>
      <div id="ssSound">
       ${slider('master','Volume utama',43)}${slider('effects','Efek suara',83)}${slider('ambient','Suasana lab',26)}
       ${slider('sensitivity','Sensitivitas',100,180)}
       <label>Kualitas efek<select id="wsQuality"><option value="light">Ringan</option><option value="hd">HD</option></select></label>
       ${btn('mute','Bisukan suara','sound','Bisukan suara')}
      </div>
      <div id="wsModes">${Q.modes.map(([title,goal],i)=>'<button data-do="mission'+i+'"><small>0'+i+'</small><span><b>'+title+'</b><em>'+goal+'</em></span>'+icon('next')+'</button>').join('')}</div>
      <div id="wsReset"><p>Posisi alat, daya virtual, stok dan progres akan kembali ke awal.</p>${btn('confirm','Reset Workshop','reset','Reset Workshop','primary')}${btn('restart','Ulangi tantangan','flag','Ulangi tantangan')}${btn('boardReset','Reset PCB','chip','Reset PCB')}</div>
     </section>
    </div>`;
   document.body.append(hud);
   F.init(hud);Q.init(notice);G.init(notice,render);
   $('#serviceTarget').onchange=e=>{select(+e.target.value,true);e.target.value=selected;};
   $('#serviceCamera').onchange=e=>{G.enable(false);camera(+e.target.value);};
   $('#serviceZoom').oninput=e=>zoom(+e.target.value);
   const syncQuality=()=>{const q=TAVExperience.quality;$('#wsQuality').value=q;F.quality=q==='hd'?2:0;dirty=true;};
   $('#wsQuality').onchange=e=>TAVExperience.setQuality(e.target.value);
   addEventListener('tavquality',syncQuality);syncQuality();
   $('#ssSound').oninput=e=>{
     const input=e.target;if(input.tagName!=='INPUT')return;
     input.nextElementSibling.textContent=input.value+'%';
     if(input.id==='sensitivity')C.sensitivity=input.value/100;else mix(A.muted);
   };
   hud.onclick=e=>{
     const el=e.target.closest('button');
     if(e.target.id==='wsMenu'){panel('');return;}
     if(!el||!active||menu&&!el.closest('#wsMenu'))return;
     if(el.dataset.do)action(el.dataset.do);
     else if(el.dataset.token!=null)G.choose(+el.dataset.token);
   };
   hud.addEventListener('pointerdown',A.unlock);
   window.addEventListener('blur',()=>pointers.clear());
   window.addEventListener('resize',()=>{dirty=true;pauseCheck();});
   document.addEventListener('visibilitychange',pauseCheck);
   canvas.addEventListener('pointerdown',down);
   canvas.addEventListener('pointermove',move);
   canvas.addEventListener('pointerup',up);
   for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId));
   canvas.addEventListener('wheel',e=>{
     if(!running()||menu)return;e.preventDefault();zoom(C.zoom*Math.exp(-e.deltaY*.0012));
   },{passive:false});
   canvas.addEventListener('pointerleave',()=>setHover(-1));
 }
 function mix(mute){
   A.levels($('#master').value/100,$('#effects').value/100,$('#ambient').value/100,mute);
   $('[data-do=mute]').innerHTML=icon(mute?'mute':'sound')+(mute?'Aktifkan suara':'Bisukan suara');
 }
 function pauseCheck(){
   if(!active)return;
   const p=document.hidden||!TAVExperience.canPlay();
   if(p===paused)return;
   paused=p;pointers.clear();A.alive(running());dirty=true;
 }
 function panel(type){
   menu=type;pointers.clear();setHover(-1);hideToast();
   $('#wsMenu').hidden=!type;
   if(!type)return;
   $('#wsMenu h2').textContent={sound:'Pengaturan',modes:'Mode workshop',reset:'Atur ulang'}[type];
   $('#ssSound').hidden=type!=='sound';$('#wsModes').hidden=type!=='modes';$('#wsReset').hidden=type!=='reset';
   $('[data-do=restart]').hidden=!Q.id;
   for(let i=0;i<Q.modes.length;i++)$('[data-do=mission'+i+']').classList.toggle('chosen',Q.id===i);
 }
 function notice(text,win=false){
   const box=$('.ss-toast');clearTimeout(toastTimer);
   box.hidden=false;box.textContent=text;box.classList.toggle('won',win);
   box.animate([{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],{duration:190});
   toastTimer=setTimeout(()=>box.hidden=true,win?2200:2600);dirty=true;
 }
 function hideToast(){clearTimeout(toastTimer);$('.ss-toast').hidden=true;}
 function zoom(v){C.zoom=v;dirty=true;$('#serviceZoom').value=C.zoom;$('.ss-scale output').textContent=C.zoom.toFixed(1)+'×';}
 function camera(mode){
   hideToast();setHover(-1);C.set(mode,selected);look=false;A.play('view');render();
 }
 function select(id,inspect=false){
   if(id<0||id>=names.length||G.locked)return;
   if(M.held>=0&&M.held!==id){notice('Kembalikan alat yang dipegang dahulu');return;}
   G.enable(false);selected=id;hideToast();setHover(-1);A.play();
   if(inspect||C.mode===3)camera(3);else render();
 }
 function puzzle(){
   if(M.held>=0&&M.held!==3||G.carried>=0)return notice('Kembalikan objek dahulu');
   if(G.components.some(c=>c.id<4&&c.slot>=0))return notice('Kembalikan komponen dari alas atau pilih Reset PCB');
   selected=M.held===3?3:2;G.enable(true);camera(2);
 }
 function enter(eye,yaw,pitch,quick,close){
   active=true;paused=false;phase='SEATING';exit=close;selected=0;look=fine=false;
   hud.hidden=false;document.body.classList.add('in-service');
   C.start(canvas,eye,yaw,pitch,quick);A.unlock();A.alive(true);A.play('view');render();
 }
 function stop(){
   panel('');G.cancel();G.enable(false);F.clear();A.alive(false);hideToast();
   if(M.held>=0)M.pickup(M.held);
   M.cancelDrop();M.flags.closed=false;pointers.clear();setHover(-1);dirty=true;
 }
 function stand(){
   stop();phase='STANDING';hud.hidden=true;C.set(5,0);
 }
 function leave(){
   stop();active=paused=false;phase='EXPLORATION';hud.hidden=true;document.body.classList.remove('in-service');
 }
 function escape(){
   if(menu){panel('');return;}
   if(!running())return;
   if(G.puzzle||C.mode!==0){G.enable(false);camera(0);}else stand();
 }
 function reset(id=0){
   stop();phase='RESETTING';P.reset();M.reset();G.reset();Q.start(id);selected=0;look=fine=false;
   A.alive(true);camera(0);
   if(id===1)puzzle();
   else if(id===4){selected=2;camera(2);}
   else notice(id?Q.modes[id][1]:'Workshop kembali ke posisi awal',true);
 }
 function action(act){
   if(!running())return;
   const id=selected,j=id-5,f=M.flags;
   if(act.startsWith('mission')){
     const m=+act.slice(7);panel('');
     if(m&&M.held>=0&&m!==Q.id){notice('Kembalikan objek sebelum mengganti tantangan');return;}
     if(!m){Q.start(0);G.enable(false);render();}
     else if(m===Q.id){panel('reset');return;}
     else if(!G.locked){
       Q.start(m);
       if(m===1)puzzle();else if(m===4&&M.held<0){G.enable(false);selected=2;camera(2);}
       else G.enable(false);
       render();notice(Q.modes[m][1]);
     }
     return;
   }
   if(G.locked&&!['exit','reset','undo','confirm','restart','boardReset','close','sound','mute','fullscreen'].includes(act))return;
   switch(act){
     case 'exit':stand();return;
     case 'confirm':reset();return;
     case 'restart':reset(Q.id);return;
     case 'boardReset':
       panel('');if(M.held>=0)M.pickup(M.held);
       G.reset(true);F.clear();A.alive(false);A.alive(true);selected=2;camera(2);notice('PCB diatur ulang');return;
     case 'undo':A.alive(false);A.alive(true);G.undo();A.play();return;
     case 'fullscreen':document.querySelector('#fullscreen').click();return;
     case 'close':panel('');return;
     case 'sound':case 'reset':case 'modes':panel(act);A.play();return;
     case 'mute':mix(!A.muted);A.play();return;
     case 'inspect':camera(3);return;
     case 'center':camera(C.mode);return;
     case 'back':G.enable(false);camera(0);return;
     case 'focus':camera(4);return;
     case 'macro':camera(2);return;
     case 'pcb':if(M.held>=0)camera(2);else{selected=2;G.enable(false);camera(2);}return;
     case 'terminal':select(8,true);return;
     case 'stock':select(4,true);return;
     case 'plug':P.connect();A.play('plug');break;
     case 'ready':P.standby();A.play('switch');break;
     case 'power':
       if(!P.state.ready)return notice('Pilih terminal virtual dan aktifkan sakelar');
       P.toggle(id);A.play('switch');break;
     case 'dial':P.state.dial[j]++;A.play('dial');break;
     case 'hold':
       fine=false;
       if(!M.pickup(id))return notice('Tunggu sampai alat kembali');
       A.play(id===4?'light':'pick');
       if(id===3||id>=5){G.selectNext(1,true);camera(4);}
       else camera(3);
       return;
     case 'park':if(G.carried>=0)return notice('Letakkan komponen dahulu');G.checkpoint();M.park(id);A.play('place');camera(4);return;
     case 'put':
       G.cancel();G.enable(false);if(M.held>=0)M.pickup(M.held);
       A.play('place');camera(0);return;
     case 'pinch':if(G.carried<0){f.closed=!f.closed;A.play('metal');}break;
     case 'spin':G.spin();return;
     case 'task':puzzle();return;
     case 'bin':select(7,true);return;
     case 'fine':fine=!fine;look=false;A.play();break;
     case 'look':look=!look;A.play();break;
     case 'rotate':if(G.carried>=0)G.rotate();else M.rotate(24,0);A.play('metal');break;
     case 'prev':case 'next':G.selectNext(act==='next'?1:-1);A.play();return;
     case 'use':G.start();return;
     case 'read':G.study(G.focus);return;
     case 'home':G.start(G.carried,-1,82);return;
     case 'lid':
       if(M.falling)return;
       f.lid=!f.lid;A.play('lid');if(C.mode!==3)camera(3);break;
     case 'drop':
       if(!M.lidOpen||!f.lid)return notice('Tunggu sampai tutup terbuka penuh');
       if(!M.falling&&!G.recycled){G.checkpoint();M.discard();A.play('light');}break;
   }
   render();
 }
 function goal(){
   const {title,n,max,goal,won}=Q.check();
   $('.ws-mode b').textContent=title;
   const box=$('#wsGoal');box.querySelector('span').textContent=won?'Tantangan selesai':Q.id?goal:'Sambungan PCB';
   box.querySelector('b').textContent=n+' / '+max;box.style.setProperty('--done',100*n/max+'%');
   box.classList.toggle('won',won);
 }
 function target(){
   const c=G.components[G.focus],dest=G.carried>=0?(G.destination<0?'Dudukan PCB':'Slot '+(G.destination+1)):c.name;
   $('#wsTarget b').textContent=dest;
   $('#wsTarget em').textContent=G.carried>=0?c.name:c.status;
 }
 function render(){
   dirty=true;
   const id=selected,held=M.held,f=M.flags,mode=C.mode,status=P.status(),tool=held===3||held>=5;
   $('#ssPower b').textContent=status;$('#ssPower').dataset.state=status;
   $('#wsStock b').textContent=G.stock+'/8';$('#wsScore b').textContent=(G.accuracy??'–')+'%';
   $('#serviceTarget').value=id;$('.ss-pick b').textContent=held===5?'Gagang 936':held===6?'Gagang QUICK':names[id];
   $('.ss-pick small').textContent=held>=0?'DIPEGANG':'OBJEK';
   $('#serviceCamera').value=mode;$('.ss-cam b').textContent=cameras[mode];
   zoom(C.zoom);goal();
   let hint='Ketuk alat atau pilih dari daftar · Geser untuk menoleh';
   let html='',rail='';
   const add=(a,label,primary=false,img='',title=label)=>html+=btn(a,title,img,label,primary?'primary':'');
   const side=(a,label,img='',on=false)=>rail+=btn(a,label,img,label,on?'on':'');
   $('#wsTarget').hidden=G.puzzle||!(tool||mode===2);
   target();
   if(G.puzzle){
     for(const i of [2,0,3,1]){
       const c=G.components[i];
       html+='<button class="ss-token '+(G.token===i?'primary':'')+'" data-token="'+i+'" '+(G.done.has(i)?'disabled':'')+'>'+(G.done.has(i)?'✓ ':'')+['Resistor','LED','IC','Pin'][i]+'</button>';
     }
     hint=G.done.size===4?'Empat komponen cocok!':G.token<0?'Pilih nama komponen lalu ketuk nomornya':'Cari '+G.components[G.token].name+' di PCB';
     if(G.done.size===4&&!G.recycled&&held<0)add('bin','Pilah',true);
     add('back','Selesai');
   }else if(held>=0){
     hint=mode===3?'Geser untuk memutar · Cubit atau gulir untuk zoom':look?'Geser untuk menoleh · Ketuk Lihat untuk menggerakkan alat':'Seret untuk membidik · Ketuk sasaran atau Interaksi';
     side('look','Lihat','eye',look);
     if(tool)side('fine','Presisi','target',fine);
     if(tool){
       if(held>=5&&!P.state.ready){
         if(!P.state.plug)add('plug','Pasang steker',true);else add('ready','Sakelar',true);
         hint='Daya virtual nonaktif · Pasang steker dan aktifkan sakelar di HUD';
       }else if(held>=5&&!P.state.active[held-5])add('power','Aktifkan',true,'power');
       else add('use',G.job?'Proses…':G.carried>=0?'Letakkan':'Interaksi',true);
       add(mode===2?'focus':'macro',mode===2?'Alas':'Makro');
       if(held===3){
         if(G.carried>=0)add('home','Ke PCB');
         else add('pinch',f.closed?'Buka':'Jepit');
         if(G.carried<0)side('park',M.parking[3]?'Asal':'Tata','mark');
         if(G.carried>=0)hint=mode===2?'Pilih Alas untuk menyimpan atau Ke PCB untuk mengembalikan':'Geser atau ketuk slot kosong · Ke PCB untuk mengembalikan';
       }else add('dial','Kenop');
       side('rotate','Putar','reset');
     }else{
       if(held===4){
         add('spin','Putar + isi',true);
         add('park',M.parking[4]?'Posisi asal':'Tata alas');
       }
       add(mode===3?'focus':'inspect',mode===3?'Fokus alat':'Inspeksi');
     }
     if(fine&&!look&&tool)hint='Presisi · Seret perlahan untuk menggeser bidik, lalu pilih Interaksi';
     if(held===5&&!G.stock)hint='Stok habis · Kembalikan gagang dan pilih gulungan';
     add('put','Kembalikan');
   }else{
     if(mode===2){
       add('read','Amati',true);add('task','Cocokkan');add('back','Kembali');
       hint='Ketuk komponen atau gunakan panah target · Pilih alat dari daftar';
     }else if(id===8){
       add('plug',P.state.plug?'Lepas steker':'Pasang steker',true,'power');
       if(P.state.plug)add('ready',P.state.ready?'Matikan sakelar':'Aktifkan sakelar');
       hint=P.state.ready?'Pilih 936 atau QUICK dari daftar objek':'Daya virtual · Sakelar mengaktifkan fitur permainan';
     }else if(id===7){
       add('lid',f.lid?'Tutup':'Buka tutup',true);
       if(!G.recycled)add('drop','Buang token');
       hint=G.recycled?'Token anorganik terpilah':'Buka tutup lalu buang token virtual';
     }else if(id>=2&&id<=6){
       add('hold',id>=5?'Ambil gagang':'Ambil',true,'hand');
       if(id===2){add('macro','Makro');add('task','Cocokkan');}
       if(id===3){add('pinch',f.closed?'Buka':'Jepit');add('task','Cocokkan');}
       if(id===4){add('spin','Putar + isi');hint='Putar gulungan untuk memulihkan stok virtual';}
       if(id>=5){
         add('dial','Kenop');
         if(P.state.ready)add('power',P.state.active[id-5]?'Nonaktifkan':'Aktifkan');
         else add('terminal','Terminal');
         hint=id===5?'936 · Selesaikan titik puzzle di PCB':'QUICK · Buka kunci komponen berwarna amber';
       }
     }else{
       add('terminal','Terminal',true,'power');add('pcb','Makro PCB',false,'chip');
       if(id===1){add('focus','Slot alas');hint='Pilih pinset untuk memindahkan komponen';}
     }
     if(mode===3){add('back','Kembali');if(id<4)hint='Seret untuk melihat sisi lain · Cubit atau gulir untuk zoom';}
     else if(mode!==2)add('inspect','Inspeksi',false,'zoom');
   }
   $('#ssActions').innerHTML=html;$('#ssHint').textContent=hint;
   $('#wsTools').hidden=!rail;$('#wsTools').innerHTML=rail;
 }
 function setHover(id){
   if(hover!==id){hover=id;dirty=true;}
   if(hud)$('#ssTip').hidden=true;
 }
 function down(e){
   if(!running()||menu||e.button>0)return;
   A.unlock();canvas.setPointerCapture(e.pointerId);
   const moveTool=M.held>=0&&!look&&C.mode!==3&&!G.puzzle;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY,drag:false,moveTool});
   if(pointers.size>1)for(const p of pointers.values())p.drag=p.pinch=true;
   setHover(-1);
 }
 function move(e){
   if(!running()||menu)return;
   const p=pointers.get(e.pointerId),x=e.clientX,y=e.clientY;
   if(!p){
     if(e.pointerType!=='mouse'||e.timeStamp-lastHover<55||G.puzzle||C.moving||M.held>=0)return;
     lastHover=e.timeStamp;
     const hit=C.raycast(x,y);setHover(hit.id);
     if(hit.id>0){
       const tip=$('#ssTip');tip.hidden=false;tip.textContent=names[hit.id];
       tip.style.left=Math.min(x+12,innerWidth-190)+'px';tip.style.top=Math.max(48,y-36)+'px';
     }
     return;
   }
   if(pointers.size>1){
     for(const q of pointers.values())if(p!==q){
       const ratio=Math.hypot(x-q.x,y-q.y)/Math.max(8,Math.hypot(p.x-q.x,p.y-q.y));
       zoom(C.zoom*ratio);break;
     }
   }else if(!p.pinch&&(p.drag||Math.hypot(x-p.a,y-p.b)>4)){
     p.drag=true;
     if(p.moveTool&&M.held>=0){
       if(!G.locked&&!C.moving){
         const pt=C.plane(x,y,.807),prev=C.plane(p.x,p.y,.807),g=M.goals[M.held];
         if(pt&&prev){
           if(fine)G.drag(g[0]+(pt[0]-prev[0])*.28,g[2]+(pt[1]-prev[1])*.28);
           else G.drag(...pt);
           target();
         }
       }
     }else C.rotate(x-p.x,y-p.y,look);
     dirty=true;
   }
   p.x=x;p.y=y;
 }
 function up(e){
   const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);
   if(!running()||menu||!p||p.drag||C.moving||G.locked)return;
   const x=e.clientX,y=e.clientY,mark=F.hit(x,y);
   if(mark){
     if(G.puzzle)return G.match(mark.index);
     if(G.carried>=0)return G.start(G.carried,mark.index,mark.score);
     if(mark.slot){notice('Slot '+(mark.index+1)+' · Kosong');return;}
     if([3,5,6].includes(M.held))return G.start(mark.index,-1,mark.score);
     G.study(mark.index);return;
   }
   const hit=C.raycast(x,y);
   if(hit.id===2&&M.held<0&&(selected===2||C.mode===2)&&G.identify(hit.name))return;
   if(hit.id<0||G.puzzle||M.held>=0)return;
   if(selected===hit.id){
     if(/knob|temp_|air_/i.test(hit.name)){action('dial');return;}
     if(hit.id===8&&hit.name==='Strip_Switch'){action('ready');return;}
     if(/switch/i.test(hit.name)){action('power');return;}
     if(hit.id===7&&/Lid/.test(hit.name)){action('lid');return;}
   }
   select(hit.id);
 }
 function tick(t,inside){
   const dt=Math.min(.15,Math.max(0,(t-lastTime)/1000));lastTime=t;
   if(paused||!inside&&!dirty)return false;
   const moving=C.moving||C.turning,wasBusy=M.busy;
   const motion=M.animate(dt,dirty||G.locked);
   let draw=dirty||motion;
   if(!inside&&motion)G.tick(0);
   if(inside){
     if(phase==='STANDING'){
       if(motion)G.tick(0);
       C.update(dt);
       if(!C.moving)exit();
       return true;
     }
     if(motion||G.locked||dirty)G.tick(dt);
     if(wasBusy&&!M.busy)goal();
     C.update(dt);
     if(C.mode===0&&Math.floor(t/100)!==previous){draw=true;previous=Math.floor(t/100);}
     if(!C.moving)phase=G.locked?'TOOL_INTERACTION':C.mode===3?'INSPECTION':M.held>=0||selected>0?'TOOL_SELECTED':'SEATED';
     draw=draw||moving||dirty;
     if(draw||F.live||G.job)F.draw(dt);
   }
   dirty=false;return draw;
 }
 return {init,enter,leave,tick,escape,view:C.view,mark:i=>active&&(hover>0?i===hover:i===selected)&&i!==0&&i<9,
   get state(){return paused?'PAUSED':phase;},get mode(){return Q.id?'CHALLENGE':'FREE_WORKSHOP';},
   get active(){return active;},get running(){return running();},get selected(){return selected;}};
})();
