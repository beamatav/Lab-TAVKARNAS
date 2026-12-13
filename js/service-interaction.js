window.TAVPlay=(()=>{
 const C=TAVCamera,M=TAVMotion,P=TAVPower,G=TAVGame,A=TAVAudio;
 let active=false,selected=0,hover=-1,exit,canvas,hud,dirty=true,lastTime=0,toastTimer,lastHover=0;
 const pointers=new Map(),names=[],cameras=['First Person View','Top View','Close-Up View','Object Inspection View'];
 const $=s=>hud.querySelector(s);
 const paths={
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
   hud.innerHTML=`
   <div class="ss-top">
    <div class="ss-group ss-brand">${icon('mark')}<div><b>SERVICE STATION</b><small>LAB TAV &nbsp; / &nbsp; KARNAS</small></div></div>
    <button class="ss-group" id="ssPower" data-do="terminal" title="Lihat terminal virtual">${icon('power')}<span></span></button>
    <div class="ss-group ss-hand">${icon('hand')}<span></span></div>
    <button class="ss-group" id="ssTask" data-do="task" title="Misi token PCB dan daur ulang">${icon('chip')}<div><b></b><i></i></div></button>
    <div class="ss-group ss-utils">
      ${btn('reset','Reset Service Station','reset')}${btn('sound','Pengaturan suara','sound')}${btn('fullscreen','Layar penuh','full')}${btn('exit','Keluar dari servis','exit','Keluar')}
    </div>
   </div>
   <div id="ssSound" class="ss-group" hidden>${btn('mute','Bisukan suara','sound')}<input type="range" aria-label="Volume suara" min="0" max="100" value="43"><output>43%</output></div>
   <div class="ss-toast" role="status" hidden></div><div id="ssSlots"></div>
   <div id="ssTip" hidden></div>
   <div class="ss-bottom">
     <label class="ss-group ss-pick">${icon('target')}<span><small>OBJEK TERPILIH</small><b></b></span>${icon('arrow')}<select aria-label="Pilih objek" id="serviceTarget">${names.map(option).join('')}</select></label>
     <div class="ss-group" id="ssActions"></div>
     <div class="ss-group ss-cam"><label>${icon('camera')}<b></b>${icon('arrow')}<select aria-label="Mode kamera" id="serviceCamera">${cameras.map(option).join('')}</select></label>
     <label class="ss-scale">${icon('zoom')}<input id="serviceZoom" aria-label="Zoom" type="range" min=".78" max="2.35" step=".01" value="1"><output>1.0×</output></label></div>
   </div><div id="ssHint" aria-live="polite"></div>`;
   document.body.append(hud);
   G.init($('#ssSlots'),notice,render);
   window.addEventListener('resize',()=>{dirty=true;});
   $('#serviceTarget').onchange=e=>select(+e.target.value,true);
   $('#serviceCamera').onchange=e=>{G.enable(false);camera(+e.target.value);};
   $('#serviceZoom').oninput=e=>zoom(+e.target.value);
   $('#ssSound input').oninput=e=>{A.mix(+e.target.value/100,false);soundUI();};
   hud.onclick=e=>{
     const el=e.target.closest('button');
     if(!el)return;
     if(el.dataset.do)action(el.dataset.do);
     if(el.dataset.token!=null)G.choose(+el.dataset.token);
   };
   hud.addEventListener('pointerdown',A.unlock);
   window.addEventListener('blur',()=>pointers.clear());
   canvas.addEventListener('pointerdown',down);
   canvas.addEventListener('pointermove',move);
   canvas.addEventListener('pointerup',up);
   for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId));
   canvas.addEventListener('wheel',e=>{
     if(!active)return;e.preventDefault();zoom(C.zoom*Math.exp(-e.deltaY*.0012));
   },{passive:false});
   canvas.addEventListener('pointerleave',()=>setHover(-1));
 }
 function soundUI(){
   const v=$('#ssSound input').value;
   $('#ssSound output').textContent=A.muted?'Off':v+'%';
   for(const el of hud.querySelectorAll('[data-do=sound],[data-do=mute]'))el.innerHTML=icon(A.muted||+v===0?'mute':'sound');
 }
 function notice(text,win=false){
   const box=$('.ss-toast');clearTimeout(toastTimer);
   box.hidden=false;box.textContent=text;box.classList.toggle('won',win);
   box.animate([{opacity:0,transform:'translate(-50%, -6px)'},{opacity:1,transform:'translate(-50%, 0px)'}],{duration:210});
   toastTimer=setTimeout(()=>box.hidden=true,win?2800:2400);dirty=true;
 }
 function hideToast(){clearTimeout(toastTimer);$('.ss-toast').hidden=true;}
 function zoom(v){C.zoom=v;dirty=true;$('#serviceZoom').value=C.zoom;$('.ss-scale output').textContent=C.zoom.toFixed(1)+'×';}
 function camera(mode){
   hideToast();setHover(-1);C.set(mode,selected);A.play('view');render();
 }
 function select(id,inspect=false){
   if(id<0||id>=names.length)return;
   G.enable(false);selected=id;hideToast();setHover(-1);A.play();
   if(inspect||C.mode>=2)camera(inspect?3:C.mode);else render();
 }
 function puzzle(){
   if(M.held!==-1&&M.held!==3){notice('Kembalikan objek yang dipegang dahulu');return;}
   selected=2;G.enable(true);camera(3);
 }
 function enter(eye,yaw,pitch,quick,close){
   active=true;exit=close;selected=0;
   hud.hidden=false;document.body.classList.add('in-service');
   C.start(canvas,eye,yaw,pitch,quick);A.unlock();A.play('view');render();
 }
 function leave(){
   active=false;hud.hidden=true;document.body.classList.remove('in-service');
   if(M.held>=0)M.pickup(M.held);
   G.enable(false);pointers.clear();setHover(-1);hideToast();$('#ssSound').hidden=true;
   dirty=true;A.play('view');
 }
 function escape(){
   if(!$('#ssSound').hidden){$('#ssSound').hidden=true;return;}
   if(G.puzzle||C.mode!==0){G.enable(false);camera(0);}else exit();
 }
 function action(act){
   const id=selected,j=id-5,f=M.flags;
   if(act!=='sound'&&act!=='mute')$('#ssSound').hidden=true;
   switch(act){
     case 'exit':exit();return;
     case 'reset':
       P.reset();M.reset();G.reset();selected=0;pointers.clear();camera(0);
       A.play('switch');notice('Meja servis kembali ke kondisi awal');return;
     case 'fullscreen':document.querySelector('#fullscreen').click();return;
     case 'sound':$('#ssSound').hidden=!$('#ssSound').hidden;A.play();return;
     case 'mute':A.mix(+$('#ssSound input').value/100,!A.muted);soundUI();A.play();return;
     case 'inspect':camera(3);return;
     case 'back':G.enable(false);camera(0);return;
     case 'terminal':select(8,true);return;
     case 'plug':P.connect();A.play('plug');break;
     case 'ready':P.standby();A.play('switch');break;
     case 'power':
       if(!P.state.ready){notice('Pilih terminal lalu aktifkan Siaga');return;}
       P.toggle(id);A.play('switch');break;
     case 'dial':P.state.dial[j]++;A.play('dial');break;
     case 'hold':
       if(M.held!==id&&M.held>=0){notice('Hanya satu objek bisa dipegang');return;}
       if(!M.pickup(id)){notice('Tunggu sampai objek kembali');return;}
       A.play(M.held<0?'place':id===4?'light':'pick');break;
     case 'put':
       if(M.held>=0){M.pickup(M.held);A.play('place');}break;
     case 'pinch':f.closed=!f.closed;A.play('light');break;
     case 'spin':f.spin+=2*Math.PI;A.play('light');break;
     case 'task':
       if(G.done.size===4){select(7,true);return;}
       puzzle();return;
     case 'pcb':puzzle();return;
     case 'lid':
       if(M.falling)return;
       f.lid=!f.lid;A.play('lid');if(C.mode<2)camera(3);break;
     case 'drop':
       if(!M.lidOpen||!f.lid){notice('Buka tutup sepenuhnya dahulu');return;}
       if(!M.falling&&!G.recycled){M.discard();A.play('light');}break;
   }
   render();
 }
 function render(){
   dirty=true;
   const id=selected,held=M.held,f=M.flags,mode=C.mode,status=P.status();
   $('#ssPower span').textContent=status;$('#ssPower').dataset.state=status;
   $('.ss-hand span').textContent=held<0?'Tangan kosong':held===5?'Gagang 936':held===6?'Gagang QUICK':names[held];
   $('#ssTask b').textContent=G.count+' / 5';$('#ssTask i').style.setProperty('--done',G.count*20+'%');
   $('#serviceTarget').value=id;$('.ss-pick b').textContent=names[id];
   $('#serviceCamera').value=mode;$('.ss-cam b').textContent=['First person','Top view','Close-up','Inspeksi'][mode];
   zoom(C.zoom);
   let hint=mode===3?'Geser untuk memutar tampilan · Cubit atau gulir untuk zoom':'Ketuk objek di meja atau pilih dari daftar';
   let html='';
   const add=(a,label,primary=false,img='',title=label)=>html+=btn(a,title,img,label,primary?'primary':'');
   if(G.puzzle){
     for(const i of [2,0,3,1]){
       const c=G.components[i];
       html+='<button class="ss-token '+(G.token===i?'primary':'')+'" data-token="'+i+'" '+(G.done.has(i)?'disabled':'')+'><strong>'+(G.done.has(i)?'✓':c[3])+'</strong>'+['Resistor','LED','IC','Pin'][i]+'</button>';
     }
     hint=G.done.size===4?'PCB lengkap · Lanjutkan ke tempat sampah':G.token<0?'Pilih token, lalu ketuk nomor komponen yang cocok':'Token '+G.components[G.token][1]+' · Pilih slot yang cocok';
     if(G.done.size===4&&!G.recycled)add('task','Lanjut',true);
     add('back','Selesai');
   }else{
     if(held>=0&&held!==id)add('put','Kembalikan',true);
     if(id>=2&&id<=6){
       if(held===id||held<0)add('hold',held===id?'Kembalikan':id>=5?'Ambil gagang':'Ambil',true);
       if(held===id&&id<=4)hint='Geser objek dalam Inspeksi untuk memutarnya';
       if(id===2){add('pcb','Token PCB',false,'chip');if(mode===3)hint='Ketuk komponen untuk mengenalinya · Pilih Token PCB untuk bermain';}
       if(id===3){add('pinch',f.closed?'Buka':'Jepit');add('pcb','Token PCB');}
       if(id===4)add('spin','Putar');
       if(id>=5){
         add('dial','Kenop');
         if(P.state.ready)add('power',P.state.active[id-5]?'Nonaktifkan':'Aktifkan');
         else{add('terminal','Terminal',false,'power');hint='Untuk menyalakan indikator, pilih Terminal lalu Siaga';}
       }
     }else if(id===8){
       add('plug',P.state.plug?'Lepas steker':'Pasang steker',true,'power');
       if(P.state.plug)add('ready',P.state.ready?'Akhiri siaga':'Siaga');
       hint=P.state.ready?'Pilih blower atau solder untuk mengaktifkan indikator':'Daya virtual · Animasi dan indikator permainan';
     }else if(id===7){
       add('lid',f.lid?'Tutup':'Buka tutup',true);
       if(!G.recycled)add('drop','Buang token');
       hint=G.recycled?'Token sudah terpilah · '+G.count+' dari 5 misi selesai':'Buka tutup, lalu masukkan token anorganik';
     }else{
       add('terminal','Terminal',true,'power');add('pcb','Token PCB',false,'chip');
     }
     if(mode===3)add('back','Kembali');else add('inspect','Inspeksi',false,'zoom');
   }
   $('#ssActions').innerHTML=html;$('#ssHint').textContent=hint;G.render();
 }
 function setHover(id){if(hover!==id){hover=id;dirty=true;}if(hud)$('#ssTip').hidden=true;}
 function down(e){
   if(!active)return;
   A.unlock();$('#ssSound').hidden=true;canvas.setPointerCapture(e.pointerId);
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY,drag:false});
   if(pointers.size>1)for(const p of pointers.values())p.drag=true;
   setHover(-1);
 }
 function move(e){
   if(!active)return;
   const p=pointers.get(e.pointerId),x=e.clientX,y=e.clientY;
   if(!p){
     if(e.pointerType!=='mouse'||e.timeStamp-lastHover<48||G.puzzle||C.moving)return;
     lastHover=e.timeStamp;
     const hit=C.raycast(x,y);setHover(hit.id);
     if(hit.id>0){const tip=$('#ssTip');tip.hidden=false;tip.textContent=names[hit.id];tip.style.left=Math.min(x+12,innerWidth-190)+'px';tip.style.top=Math.max(48,y-36)+'px';}
     return;
   }
   if(pointers.size>1){
     for(const q of pointers.values())if(p!==q){
       const ratio=Math.hypot(x-q.x,y-q.y)/Math.max(8,Math.hypot(p.x-q.x,p.y-q.y));
       zoom(C.zoom*ratio);break;
     }
   }else if(p.drag||Math.hypot(x-p.a,y-p.b)>5){
     p.drag=true;C.rotate(x-p.x,y-p.y);dirty=true;
   }
   p.x=x;p.y=y;
 }
 function up(e){
   const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);
   if(!active||!p||p.drag||C.moving)return;
   const hit=C.raycast(e.clientX,e.clientY);
   if(hit.id===2&&selected===2&&G.identify(hit.name))return;
   if(hit.id<0||G.puzzle)return;
   if(hit.id===2&&C.mode===3&&selected===2)return;
   if(selected===hit.id){
     if(/knob|temp_|air_/.test(hit.name)){action('dial');return;}
     if(/switch/.test(hit.name)){action('power');return;}
     if(hit.id===7&&/Lid/.test(hit.name)){action('lid');return;}
   }
   select(hit.id);
 }
 function tick(t,inside){
   const dt=Math.min(.18,Math.max(0,(t-lastTime)/1000));lastTime=t;
   const motion=M.animate(dt,dirty);
   if(inside){
     const moving=C.moving;C.update(dt);
     if(moving||motion||dirty)G.project();
     if(moving)dirty=true;
   }
   const draw=dirty||motion;dirty=false;return draw;
 }
 return {init,enter,leave,tick,escape,view:C.view,mark:i=>active&&(hover>0?i===hover:i===selected)&&i!==0&&i<9,
   get active(){return active;},get selected(){return selected;}};
})();
