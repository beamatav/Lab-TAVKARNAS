// V26 • all positions in the virtual bench's local frame. No device APIs.
const LCD='LCD_Display_Dynamic',lamp='Lamp_Diffuser_Dynamic';
const lights=['LED_POWER','LED_OUTPUT','LED_ON','LED_PWR','LED_L','LED_GPIO2','LED_Lens','LED_Dome',lamp];
const knobs=['Knob_SELECTOR','Knob_MAIN','Knob_VOLTAGE','Knob_VERTICAL_SCALE','Knob_HORIZONTAL_SCALE'];
const modes=['OFF','DC','Ω','Kontinuitas'],waves=['Sinus','Kotak','Segitiga'];
const sources=['Lepas','Generator','DC','Arduino','ESP32','Board'];
const tabs=['Multimeter','Osiloskop','Generator','Catu DC','Breadboard','Arduino','ESP32','Kabinet','Proyek'];
const slots=['digital_multimeter','oscilloscope','function_generator','dc_power_supply','breadboard','arduino','esp32','component_cabinet','bench'];
const examples=['Kosong','LED','Tombol','Pulsa','Latihan pasif'];
const key='tav.electronics.v26.1',limit=32768;
const clip=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(v)?v:a));
const escapeHTML=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const initial=()=>({version:1,pressed:false,preset:0,dc:false,volt:3,load:0,gen:false,hz:2,amp:1,wave:0,
 mode:0,probe:0,mute:true,ch1:1,ch2:3,gain:2,span:1,zoom:1,cursor:.5,
 lamp:false,storage:0,drawer:0,board:Array(12).fill(''),links:Array(12).fill(-1),rotation:Array(12).fill(0),
 trainers:[trainer(),trainer()]});
function trainer(){return {code:'BLINK 2',run:false,input:false,time:0,program:'BLINK 2'}}
function parse(code){
 const m=/^(HIGH|LOW|INPUT|BLINK ([1-9]|10)|PWM (100|[0-9]{1,2}))$/.exec(code.trim());
 if(!m)return null;
 return [m[1].split(' ')[0],Number(m[2]||m[3]||0)];
}
function signal(b,t){
 const [cmd,n]=parse(b.program);
 return +(cmd==='HIGH'||cmd==='INPUT'&&b.input||cmd==='BLINK'&&(t*n)%1<.5||cmd==='PWM'&&(t*4)%1<n/100)*3.3;
}
const itemsByDrawer=[
 ['Resistor_220','Resistor_10K'],['Resistor_220','Resistor_10K'],['Capacitor_Electrolytic'],['Capacitor_Ceramic'],
 ['LED_Red'],['LED_Green'],['LED_Blue'],['Diode_Axial'],['Transistor_TO92'],['IC_DIP8'],['Push_Button'],[],
 ['Jumper_Red'],[],[],[],['HC_SR04','IR_Sensor'],[],['Buzzer'],['Potentiometer'],['OLED_128x64'],[],[],[]
];
const outputs=['Arduino','ESP32','Push_Button','IC_DIP8','DC','Generator'];
const targets=['LED_Red','LED_Blue','LED_Green','LED_Yellow','IC_DIP8','TP'];
function compatible(s,i,j){
 if(i===j||!outputs.includes(s.board[i])||!targets.includes(s.board[j]))return false;
 for(let n=i;n!==-1;n=s.links[n])if(n===j)return false;
 return true;
}
function validate(v,items){
 function shape(x,y){
   if(typeof y==='object'){
     if(!x||typeof x!=='object'||Array.isArray(x)!==Array.isArray(y)||Object.keys(x).length!==Object.keys(y).length)throw Error();
     for(const k of Object.keys(y))shape(x[k],y[k]);
   }else if(typeof x!==typeof y||typeof x==='number'&&!Number.isFinite(x))throw Error();
 }
 shape(v,initial());
 const bounds={version:[1,1],preset:[0,4],volt:[0,5],hz:[1,10],amp:[0,2],wave:[0,2],load:[0,2],mode:[0,3],probe:[0,7],ch1:[0,5],ch2:[0,5],gain:[.5,5],span:[.1,2],zoom:[1,4],cursor:[0,1],drawer:[0,24],storage:[0,3]};
 for(const [k,[a,b]] of Object.entries(bounds)){
   if(v[k]<a||v[k]>b||(!['volt','amp','gain','span','cursor'].includes(k)&&!Number.isInteger(v[k])))throw Error();
 }
 for(const b of v.trainers)if(b.time<0||b.time>600||b.code.length>100||b.program.length>100||!parse(b.program))throw Error();
 v.board.forEach((id,j)=>{
   if(id&&!items.includes(id)||![0,1,2,3].includes(v.rotation[j]))throw Error();
   const i=v.links[j];if(!Number.isInteger(i)||i< -1||i>=12)throw Error();
   const seen=new Set();
   for(let k=j;k!==-1;k=v.links[k]){
     if(seen.has(k)||!Number.isInteger(k)||k<0||k>=12)throw Error();
     seen.add(k);
   }
   if(i!==-1&&!compatible(v,i,j))throw Error();
 });
 return v;
}

export async function createLab({gl,getUniforms,setSceneAttrib,bench,root,refresh,colorIndex}){
 const folder='./assets/models/electronics/';
 const [layout,cabinet,parts,grid,uno,esp]=await Promise.all(['Electronics_Workbench_V1_Placement','Component_Cabinet_V1_Drawers','Electronic_Components_V1_SnapPoints','Breadboard_V1_SnapPoints','Arduino_Trainer_V1_SnapPoints','ESP32_Trainer_V1_SnapPoints'].map(n=>TAVExperience.read('./assets/data/electronics/'+n+'.json','json')));
 const library=new Map(parts.components.map(c=>[c.id,c]));
 const items=[...library.keys(),'Arduino','ESP32','DC','Generator','TP'];
 const names=[...layout.drawers,...cabinet.drawers].map(d=>d.node).concat(lights,knobs,LCD,'Button_Cap','Button_RESET','Button_EN','Lamp_Switch','Button_OUTPUT','Button_OUTPUT1','Button_POWER','Button_SELECT','Button_BOOT');
 const models=new Map(),pending=new Map();
 let disposed=false;
 function disposeModel(m){
   TAVModels.dispose(gl,m);
 }
 async function load(id,file){
   if(models.has(id))return;
   if(!pending.has(id)){
     const pivots={};
     pending.set(id,TAVModels.load(gl,folder+file,{namedGroups:names,glass:true,pivots,displays:[LCD]}).then(m=>{
       if(disposed){disposeModel(m);return;}
       models.set(id,{...m,pivots,clear:m.ranges.filter(r=>r.alpha<1),solid:m.ranges.filter(r=>r.alpha===1)});refresh();
     }).finally(()=>pending.delete(id)));
   }
   await pending.get(id);
 }
 try{
   await Promise.all([load('bench',layout.asset),...layout.slots.map(slot=>load(slot.id,slot.file))]);
 }catch(e){
   disposed=true;for(const m of models.values())disposeModel(m);
   throw e;
 }
 const points=Array.from({length:12},(_,i)=>grid.points.find(p=>p.id==='AEJ'[Math.floor(i/4)]+(6+i%4*17)));
 const poses=new Map(layout.slots.map(o=>[o.id,o.position_m]));
 poses.set('bench',[0,0,0]);
 let s=initial(),tab=0,time=0,held=null,last=-Infinity,inspect=false,selected=-1,link=-1,item='LED_Red',move=false,notice='',undo=[],lastPress='',until=0;
 const logs=[[],[]],progress=new Map(),screens=new Map();
 const dialog=root.parentNode;
 const storageX=layout.drawers[0].closed_position_m[0];
 function drawerHit(x,z){
   if(Math.abs(z-bench.z-storageX)>.356)return false;
   const extension=Math.max(...layout.drawers.map(d=>progress.get(d.node)||0));
   return extension>.102&&x>bench.x-.458-extension&&x<bench.x;
 }
 function status(msg){notice=msg;const el=root.querySelector(inspect?'small':'#elStatus');if(el)el.textContent=msg;}
 function ensureParts(){
   for(const id of new Set(s.board))if(library.has(id))load(id,'Individual/'+library.get(id).file).catch(e=>status('Model gagal · '+e.message+' · coba lagi di Proyek'));
 }
 function boardValue(i,t){
   if(i<0)return null;
   const id=s.board[i];
   if(id==='Push_Button')return s.pressed?3.3:0;
   if(outputs.includes(id)&&id!=='IC_DIP8')return sample(sources.indexOf(id),t);
   const value=boardValue(s.links[i],t);
   return value===null?null:id==='IC_DIP8'?(value>0?0:3.3):value;
 }
 function sample(id,t){
   if(id===1&&s.gen){
     const f=((time+t)*s.hz)%1;
     return s.amp*[Math.sin(2*Math.PI*f),f<.5?1:-1,1-4*Math.abs(f-.5)][s.wave];
   }
   if(id===2&&s.dc)return s.volt;
   if(id===3||id===4){
     const b=s.trainers[id-3];return b.run||b.time?signal(b,b.time+(b.run?t:0)):null;
   }
   if(id===5)return boardValue(s.board.indexOf('TP'),t);
   return null;
 }
 const volts=v=>v===null?'—':v.toFixed(2)+' V';
 function meter(){
   if(!s.mode)return 'OFF';
   if(s.mode===1)return volts(sample(s.probe,0));
   if(s.preset!==4||s.dc||s.gen||s.trainers.some(b=>b.run||b.time))return 'OL';
   return s.probe===6&&s.mode===2?'220 Ω':s.probe===7?(s.mode===2?'0 Ω':'Terhubung'):'OL';
 }
 function texture(id,text){
   let entry=screens.get(id);
   if(!entry){
     const c=document.createElement('canvas');c.width=512;c.height=256;
     entry={c,tex:gl.createTexture()};screens.set(id,entry);
   }
   const scope=id==='oscilloscope'&&tab===1&&inspect;
   const stamp=scope?(held?'hold'+s.cursor:last):text;
   if(entry.text!==stamp){
     entry.text=stamp;
     const g=entry.c.getContext('2d');g.fillStyle='#08202a';g.fillRect(0,0,512,256);
     g.fillStyle='#89ffe0';g.font='bold 54px monospace';
     if(scope){
       g.save();g.scale(.8,1.04);const readout=trace(g);g.restore();
       g.font='bold 29px monospace';g.fillText(readout,10,234,492);
     }else g.fillText(text,22,146,468);
     gl.bindTexture(gl.TEXTURE_2D,entry.tex);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,entry.c);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   }
   return entry.tex;
 }
 function screen(id){
   if(id==='digital_multimeter')return s.mode?meter():'';
   if(id==='function_generator')return s.gen?s.hz+' Hz · '+s.amp+' V':'';
   if(id==='dc_power_supply')return s.dc?volts(s.volt):'';
   return held?'HOLD':tab===1?'CH1 '+volts(sample(s.ch1,0)):'';
 }
 const oldTexture=gl.getParameter(gl.TEXTURE_BINDING_2D),lit=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,lit);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.bindTexture(gl.TEXTURE_2D,oldTexture);
 const drawerPositions=new Map(cabinet.drawers.map(d=>[d.node,d.closed_position_m]));
 const distance=({group},[u,v,w],eye)=>{
   const [x,y,z]=drawerPositions.get(group)||[0,0,0];
   return (bench.x-w-z-(progress.get(group)||0)-eye[0])**2+(v+y-eye[1])**2+(bench.z+u+x-eye[2])**2;
 };
 function draw(glass,eye){
   const {p0,p1,p2,opacity,screenFlag}=getUniforms();
   // yaw -90°: (u,v,w) -> (-w,v,u). Pivot rotations act on baked vertices.
   const angles={Knob_SELECTOR:-s.mode*.5,Knob_VOLTAGE:-s.volt*.7,Knob_MAIN:-s.hz*.4,Knob_VERTICAL_SCALE:-s.gain,Knob_HORIZONTAL_SCALE:-s.span};
   function instance(id,[u,v,w],index=-1){
     const m=models.get(id);
     if(!m||glass&&!m.clear.length)return;
     let luminous=false;
     const a=index<0?0:s.rotation[index]*Math.PI/2,c=Math.cos(a),q=Math.sin(a);
     const trainer=s.trainers[id==='arduino'?0:1];
     function pose({group:g}){
       if(luminous){gl.enableVertexAttribArray(colorIndex);luminous=false;}
       const [px,py]=m.pivots[g]||[0,0],r=angles[g]||0,h=Math.cos(r),k=Math.sin(r);
       const off=progress.get(g)||0,down=g==='Button_Cap'&&s.pressed||lastPress===id+g&&until>0;
       const vertical=['Button_Cap','Button_RESET','Button_BOOT','Button_EN'].includes(g);
       gl.uniform4f(p0,q,0,-c,bench.x-w-off+(down&&!vertical?.001:0));
       gl.uniform4f(p1,k,h,0,v+py-k*px-h*py-(down&&vertical?.00045:0));
       gl.uniform4f(p2,c*h,-k,q,bench.z+u+px-h*px+k*py);
       if(screenFlag)gl.uniform1i(screenFlag,g===LCD);
       if(g===LCD)return texture(id,screen(id));
       if(g===lamp&&s.lamp||['LED_POWER','LED_OUTPUT'].includes(g)&&s.dc||
          ['LED_PWR','LED_ON'].includes(g)&&trainer.run||
          ['LED_GPIO2','LED_L'].includes(g)&&trainer.run&&signal(trainer,trainer.time)||
          ['LED_Lens','LED_Dome'].includes(g)&&boardValue(index,0)>0){
         const rgb=g===lamp?[1,1,.85]:id==='LED_Red'?[1,.14,.1]:id==='LED_Blue'?[.12,.48,1]:id==='LED_Yellow'?[1,.84,.1]:[.35,1,.43];
         gl.disableVertexAttribArray(colorIndex);gl.vertexAttrib3f(colorIndex,...rgb);luminous=true;
         return lit;
       }
     }
     // Opaque pass first. Drawer windows follow their parent and sort far to near.
     const ranges=glass?m.clear:m.solid;
     if(glass&&ranges.length>1){
       const position=[u,v,w];
       ranges.sort((a,b)=>distance(b,position,eye)-distance(a,position,eye));
     }
     try{TAVModels.draw(gl,m,setSceneAttrib,opacity,null,glass,pose,ranges);}
     finally{if(luminous)gl.enableVertexAttribArray(colorIndex);if(screenFlag)gl.uniform1i(screenFlag,0)}
   }
   for(const [id,position] of poses)instance(id,position);
   placeParts();
   s.board.forEach((id,i)=>{if(positions[i])instance(id,positions[i],i);});
 }
 // Snap the first local contact to a grid point. Reserve a separate cell
 // for hardware that does not fit or would overlap a neighbor after rotation.
 let previousLayout='',positions=[];
 function placeParts(){
   const key=s.board.join('|')+s.rotation.join('');
   if(previousLayout===key)return;
   previousLayout=key;
   const occupied=[],pos=poses.get('breadboard');
   positions=s.board.map((id,i)=>{
     const part=library.get(id);if(!part)return null;
     const anchor=points[i].position_m,[x,,z]=part.anchors[0].position_m,a=s.rotation[i]*Math.PI/2;
     const c=Math.round(Math.cos(a)),q=Math.round(Math.sin(a));
     const u=anchor[0]-x*c-z*q,w=anchor[2]+x*q-z*c;
     const corners=part.bounds_m.map(([X,,Z])=>[u+X*c+Z*q,w-X*q+Z*c]);
     const [l,r]=corners.map(p=>p[0]).sort((a,b)=>a-b);
     const [t,b]=corners.map(p=>p[1]).sort((a,b)=>a-b);
     if(l<-.082||r>.082||t<-.027||b>.027||r-l>.018||b-t>.018||
        occupied.some(o=>l<o.r&&r>o.l&&t<o.b&&b>o.t))
       return [.36+i%4*.063,layout.mat_y_m-part.bounds_m[0][1]+.0002,.095+Math.floor(i/4)*.069];
     occupied.push({l,r,t,b});
     return [pos[0]+u,pos[1]+anchor[1],pos[2]+w];
   });
 }
 const label=id=>({IC_DIP8:'IC · NOT',TP:'Titik uji'}[id]||library.get(id)?.label||id);
 const btn=(cmd,title,on=false)=>'<button data-cmd="'+cmd+'" class="'+(on?'on':'')+'">'+title+'</button>';
 const options=(list,value)=>list.map((v,i)=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+v+'</option>').join('');
 const select=(k,title,list)=>'<label>'+title+'<select data-field="'+k+'">'+options(list,s[k])+'</select></label>';
 const range=(k,title,a,b,step)=>'<label>'+title+' <b id="val-'+k+'">'+s[k]+'</b><input type="range" min="'+a+'" max="'+b+'" step="'+step+'" value="'+s[k]+'" data-field="'+k+'"></label>';
 const output='<output id="elValue"></output>';
 const row=(...html)=>'<div class="elRow">'+html.join('')+'</div>';
 const pick=()=>'<label>Token<select id="elItem">'+options(items.map(label),items.indexOf(item))+'</select></label>';
 function panel(){
   switch(tab){
     case 0:return output+row(select('mode','Selektor',modes),select('probe','Titik uji',sources.concat('Pasif · R','Pasif · jalur')),btn('mute',s.mute?'Audio mati':'Audio aktif'))+'<p>Ω dan kontinuitas hanya tersedia pada Latihan pasif yang tidak aktif. OL atau — berarti tidak ada hasil.</p>';
     case 1:return row(select('ch1','CH1',sources),select('ch2','CH2',sources),btn('hold',held?'Jalankan':'Tahan',!!held))+'<canvas id="elTrace" width="640" height="180" aria-label="Grafik dua kanal"></canvas>'+output+row(range('gain','V/div',.5,5,.5),range('span','Rentang (s)',.1,2,.1),range('zoom','Zoom ×',1,4,1),range('cursor','Kursor',0,1,.01));
     case 2:return output+row(btn('gen',s.gen?'Output ON':'Output OFF',s.gen),select('wave','Gelombang',waves))+row(range('hz','Frekuensi · Hz',1,10,1),range('amp','Amplitudo · V',0,2,.1));
     case 3:return output+row(btn('dc',s.dc?'Output ON':'Output OFF',s.dc),select('load','Beban ideal',['Terbuka','1 kΩ','2 kΩ']))+range('volt','Tegangan · V',0,5,.1);
     case 4:return row(pick(),btn('move',move?'Pilih tujuan':'Pindah',move),btn('rotate','Putar 90°'),btn('remove','Hapus'),btn('undo','Urungkan'))+
       '<div class="nodes">'+s.board.map((id,i)=>btn('cell'+i,points[i].id+' · '+(id?label(id):'+')+(s.rotation[i]?' ↻'+s.rotation[i]*90+'°':'')+(s.links[i]!==-1?' ← '+points[s.links[i]].id:'')+'<b id="node'+i+'"></b>',selected===i)).join('')+'</div>'+
       row(btn('link',link>=0?'Pilih tujuan link':'Hubungkan',link>=0),btn('cut','Putus input'),btn('press',s.pressed?'Lepas tombol':'Tekan tombol',s.pressed),btn('clear','Kosongkan'))+
       '<p>Ketuk sel kosong untuk menambah. Pilih sumber → Hubungkan → LED, IC (NOT) atau TP. Tombol berganti 0/1. Komponen lain berupa token visual. Modul besar tampil di alas.</p>';
     case 5:case 6:{
       const b=s.trainers[tab-5];
       return output+row(btn('start',b.run?'Jeda':'Jalankan',b.run),btn('input','Input '+Number(b.input),b.input),btn('resetBoard','Reset trainer'))+
         '<label>Program virtual · satu perintah<textarea id="elCode" maxlength="100" spellcheck="false">'+escapeHTML(b.code)+'</textarea></label><p>HIGH · LOW · INPUT · BLINK 1–10 · PWM 0–100</p><progress id="elPWM" max="100"></progress><pre data-selectable id="elLog"></pre><p>'+(tab===6?'Wi-Fi simulasi offline · '+esp.anchors.length:uno.anchors.length)+' titik virtual</p>';
     }
     case 7:return '<div class="nodes drawers">'+cabinet.drawers.map(d=>btn('drawer'+d.id,d.id+' · '+d.category,s.drawer===d.id)).join('')+'</div>'+
       (s.drawer?row(...itemsByDrawer[s.drawer-1].map(id=>btn('take'+id,label(id))),itemsByDrawer[s.drawer-1].length?'':'Model belum tersedia',btn('return','Tutup laci')):'')+
       '<p>Pilih laci dan komponen, lalu ketuk sel kosong. Semua model tersedia di menu Token.</p>';
     default:return row(btn('save','Simpan lokal'),btn('load','Buka lokal'),btn('export','Ekspor JSON'),'<label>Impor JSON <input id="elFile" type="file" accept=".json"></label>')+
       row(btn('retry','Muat ulang komponen'),btn('lamp','Lampu',s.lamp),...[1,2,3].map(i=>btn('storage'+i,'Laci '+i,s.storage===i)))+
       '<p>Proyek tersimpan di browser ini. Salin JSON untuk memindahkan proyek. TAV OS menyediakan pintasan saja.</p>';
   }
 }
 function render(){
   const oldArticle=root.querySelector('article'),scroll=oldArticle?.scrollTop||0;
   const navScroll=root.querySelector('nav')?.scrollTop||0;
   const sameTab=oldArticle?.dataset.tab===String(tab);
   const focused=document.activeElement?.dataset.cmd;
   dialog.classList.toggle('inspect',inspect);
   const title=dialog.querySelector('strong');
   title.textContent=inspect?tabs[tab]:'Electronics Lab';
   if(inspect){
     const hints=['Ketuk selektor · '+modes[s.mode],held?'HOLD · ketuk power':'RUN · ketuk power',
       'Output '+(s.gen?'ON':'OFF')+' · '+s.hz+' Hz','Output '+(s.dc?'ON':'OFF')+' · '+s.volt+' V',
       label(item)+' · ketuk titik grid','Ketuk reset atau titik virtual','Ketuk EN, BOOT atau titik virtual',
       s.drawer?cabinet.drawers[s.drawer-1].category:'Ketuk laci','Ketuk laci atau lampu'];
     root.innerHTML=btn('inspect','Panel')+'<small>'+escapeHTML(notice||hints[tab])+'</small>';
     refresh();return;
   }
   root.innerHTML=row(btn('inspect',inspect?'Kembali ke panel':'Lihat 3D'),select('preset','Contoh',examples),btn('reset','Reset lab'))+
   '<div id="elBody"><nav>'+tabs.map((n,i)=>btn('tab'+i,n,tab===i)).join('')+'</nav><article data-tab="'+tab+'">'+panel()+'</article></div><div id="elStatus" role="status"></div>';
   status(notice||'Simulasi edukasi virtual · mandiri · tanpa perangkat nyata');
   const nav=root.querySelector('nav'),article=root.querySelector('article');
   nav.scrollTop=navScroll;
   const current=nav.querySelector('.on');current.setAttribute('aria-current','page');
   if(current.offsetTop<nav.scrollTop||current.offsetTop+current.offsetHeight>nav.scrollTop+nav.clientHeight)
     nav.scrollTop=current.offsetTop-nav.clientHeight/2;
   if(sameTab)article.scrollTop=scroll;
   if(tab===7&&s.drawer)article.scrollTop=article.scrollHeight;
   if(tab===1&&held)for(const el of article.querySelectorAll('[data-field]:not([data-field=cursor])'))el.disabled=true;
   if(focused)root.querySelector('[data-cmd="'+focused+'"]')?.focus({preventScroll:true});
   root.querySelectorAll('.nodes button').forEach(b=>b.draggable=matchMedia('(pointer:fine)').matches);
   update();refresh();
 }
 function capture(){
   const span=s.span/s.zoom;
   return {span,gain:s.gain,lines:[s.ch1,s.ch2].map(id=>Array.from({length:321},(_,i)=>sample(id,i*span/320)))};
 }
 function trace(g=root.querySelector('canvas').getContext('2d')){
   const {span,gain,lines}=held||capture();
   g.fillStyle='#06181f';g.fillRect(0,0,640,180);
   g.fillStyle='#25434b';
   for(let x=0;x<640;x+=40)g.fillRect(x,0,1,180);
   for(let y=0;y<180;y+=30)g.fillRect(0,y,640,1);
   lines.forEach((line,i)=>{
     if(line[0]===null)return;
     g.strokeStyle=i?'#ffc55c':'#78f8db';g.lineWidth=2;g.beginPath();
     line.forEach((v,j)=>g.lineTo(2*j,90-v*30/gain));g.stroke();
   });
   g.fillStyle='#fff';g.fillRect(639*s.cursor,0,2,180);
   return (span*s.cursor).toFixed(3)+' s · '+lines.map((line,i)=>'CH'+(i+1)+' '+volts(line[Math.round(s.cursor*320)])).join(' · ');
 }
 function update(){
   if(inspect)return;
   let text='';
   if(tab===0)text=meter();
   if(tab===1)text=trace();
   if(tab===2)text=s.gen?waves[s.wave]+' · '+s.hz+' Hz · '+s.amp+' V':'OFF';
   if(tab===3)text=s.dc?volts(s.volt)+' · '+(s.load?(s.volt/s.load).toFixed(2):'0')+' mA':'OFF';
   if(tab===4)s.board.forEach((id,i)=>{
     const n=root.querySelector('#node'+i),v=boardValue(i,0);
     const value=v===null?'':v>0?' ● 1':' ○ 0';
     if(n.textContent!==value){n.textContent=value;n.classList.toggle('glow',v>0);}
   });
   if(tab===5||tab===6){
     const b=s.trainers[tab-5],v=sample(tab-2,0),[op,n]=parse(b.program);
     text=(b.run?'RUN':b.time?'PAUSE':'IDLE')+' · '+volts(v)+' · OLED '+(v===null?'—':v?'◕‿◕':'−‿−');
     root.querySelector('#elPWM').value=v===null?0:op==='PWM'?n:v?100:0;
     const logView=root.querySelector('#elLog'),value=logs[tab-5].join('\n');
     if(logView.textContent!==value)logView.textContent=value;
   }
   const out=root.querySelector('#elValue');if(out&&out.textContent!==text)out.textContent=text;
 }
 const snapshot=()=>JSON.stringify([s.board,s.links,s.rotation]);
 function remember(){undo.push(snapshot());if(undo.length>24)undo.shift();}
 function clearSelection(){move=false;selected=link=-1;}
 function replace(next){
   s=next;clearSelection();undo=[];held=null;time=0;previousLayout='';logs.forEach(a=>a.length=0);ensureParts();
 }
 function preset(n){
   const v=initial();v.preset=n;
   if(n===4){v.mode=2;v.probe=6;tab=0;}
   if(n>0&&n<4){
     v.board.splice(0,3,['','DC','Push_Button','Generator'][n],'LED_Red','TP');
     v.links[1]=v.links[2]=0;v.dc=n===1;v.gen=n===3;v.wave=1;
     v.mode=1;v.probe=5;tab=4;
   }
   replace(v);
 }
 function cell(i){
   if(move){
     if(s.board[i])return status('Tujuan terisi.');
     remember();
     for(const list of [s.board,s.rotation,s.links])[list[i],list[selected]]=[list[selected],list[i]];
     s.links=s.links.map(n=>n===selected?i:n);move=false;
   }else if(link>=0){
     if(!compatible(s,link,i))return status('Link tidak didukung atau membentuk siklus.');
     remember();s.links[i]=link;link=-1;notice='Link tersimpan.';
   }else if(!s.board[i]){
     remember();s.board[i]=item;ensureParts();
   }
   selected=i;
 }
 function project(raw){
   if(raw.length>limit)throw Error();
   const v=validate(JSON.parse(raw),items);replace(v);notice='Proyek dibuka.';render();
 }
 function log(i,msg){
   const list=logs[i];list.push('> '+msg);if(list.length>6)list.shift();
 }
 function command(c){
   notice='';lastPress=c==='hold'?'oscilloscopeButton_POWER':'';until=.14;
   if(c.startsWith('anchor'))notice='Titik virtual · '+c.slice(6);
   else if(c==='mode'){s.mode=(s.mode+1)%4;lastPress=slots[tab]+'Button_SELECT';}
   else if(c==='hz')s.hz=s.hz%10+1;
   else if(c==='volt')s.volt=s.volt>=5?0:Math.min(5,s.volt+1);
   else if(c.startsWith('tab')){tab=Number(c.slice(3));clearSelection();}
   else if(c==='inspect')inspect=!inspect;
   else if(c==='reset'){replace(initial());inspect=false;notice='Simulasi direset. Simpanan tetap ada.';}
   else if(c==='gen'||c==='dc'||c==='mute'||c==='lamp'){
     s[c]=!s[c];if(c==='dc')lastPress='dc_power_supplyButton_OUTPUT';
     if(c==='gen')lastPress='function_generatorButton_OUTPUT1';
     if(c==='lamp')lastPress='benchLamp_Switch';
     if(c==='mute'&&!s.mute){TAVAudio.unlock();if(meter()==='Terhubung'&&!TAVAudio.muted)TAVAudio.play();}
   }else if(c==='hold')held=held?null:capture();
   else if(c.startsWith('drawer')){const n=Number(c.slice(6));s.drawer=s.drawer===n?0:n;}
   else if(c.startsWith('storage')){const n=Number(c.slice(7));s.storage=s.storage===n?0:n;}
   else if(c==='return')s.drawer=0;
   else if(c.startsWith('take')){item=c.slice(4);tab=4;clearSelection();notice='Ketuk sel kosong · '+label(item);}
   else if(c.startsWith('cell'))cell(Number(c.slice(4)));
   else if(c==='undo'){
     if(undo.length)[s.board,s.links,s.rotation]=JSON.parse(undo.pop());else notice='Belum ada perubahan.';
     clearSelection();ensureParts();
   }else if(c==='press')s.pressed=!s.pressed;
   else if(c==='clear'){remember();s.board.fill('');s.links.fill(-1);s.rotation.fill(0);s.pressed=false;clearSelection();}
   else if(['move','link','remove','rotate','cut'].includes(c)){
     if(selected<0)return status('Pilih token terlebih dahulu.');
     if(c==='move'){move=!move;link=-1;}
     else if(c==='link'){
       if(!outputs.includes(s.board[selected]))return status('Token ini bukan sumber digital.');
       link=link>=0?-1:selected;move=false;
     }else{
       remember();
       if(c==='rotate')s.rotation[selected]=(s.rotation[selected]+1)%4;
       else if(c==='cut')s.links[selected]=-1;
       else{
         s.board[selected]='';s.rotation[selected]=0;
         s.links=s.links.map((n,i)=>i===selected||n===selected?-1:n);clearSelection();
       }
     }
   }else if(['start','input','resetBoard'].includes(c)){
     const i=tab-5,b=s.trainers[i];
     if(c==='resetBoard'){s.trainers[i]=trainer();lastPress=slots[tab]+(i?'Button_EN':'Button_RESET');logs[i]=[];log(i,'RESET');}
     else if(c==='input'){lastPress=slots[tab]+'Button_BOOT';b.input=!b.input;log(i,'INPUT '+Number(b.input));}
     else{
       if(!b.run){
         if(!parse(b.code))return status('Sintaks tidak didukung. Gunakan satu perintah di daftar.');
         b.program=b.code.trim();b.time=Math.max(.0001,b.time);
       }
       b.run=!b.run;log(i,b.run?'RUN '+b.program:'PAUSE');
     }
   }else if(c==='retry')ensureParts();
   else if(c==='save'||c==='load'||c==='export'){
     try{
       if(c==='load')return project(localStorage.getItem(key)||'');
       const raw=JSON.stringify(s);
       if(c==='save'){localStorage.setItem(key,raw);notice='Tersimpan lokal.';}
       else{
         const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
         a.download='TAV-Electronics-V26.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
       }
     }catch{notice='Gagal menyimpan atau membuka. Periksa penyimpanan dan data proyek.';}
   }
   render();
 }
 root.onclick=e=>{
   const c=e.target.closest('button')?.dataset.cmd;
   if(c)command(c);
   if(e.target.id==='elTrace'){s.cursor=clip(e.offsetX/e.target.clientWidth,0,1);render();}
 };
 root.oninput=e=>{
   const el=e.target,k=el.dataset.field;
   if(el.id==='elCode'){s.trainers[tab-5].code=el.value.slice(0,100);return;}
   if(el.id==='elItem'){item=items[el.selectedIndex]||items[0];clearSelection();render();return;}
   if(!k)return;
   if(k==='preset'){preset(+el.value);render();return;}
   s[k]=el.type==='range'?clip(+el.value,+el.min,+el.max):el.selectedIndex;
   const val=root.querySelector('#val-'+k);if(val)val.textContent=s[k];
   if(['probe','mode'].includes(k)&&s.mode===3&&meter()==='Terhubung'&&!s.mute&&!TAVAudio.muted)TAVAudio.play();
   update();refresh();
 };
 root.onchange=async e=>{
   if(e.target.id!=='elFile')return;
   const f=e.target.files[0];if(!f)return;
   try{if(f.size>limit)throw Error();project(await f.text());}
   catch{status('JSON rusak, terlalu besar, atau versi tidak didukung.');e.target.value='';}
 };
 root.ondragstart=e=>{
   const c=e.target.closest('button')?.dataset.cmd;
   if(c?.startsWith('cell')||c?.startsWith('drawer'))e.dataTransfer.setData('application/x-tav',c);
 };
 root.ondragover=e=>{if(e.dataTransfer.types.includes('application/x-tav'))e.preventDefault();};
 root.ondrop=e=>{
   const c=e.dataTransfer.getData('application/x-tav'),dest=e.target.closest('button')?.dataset.cmd;
   if(/^cell\d+$/.test(c)&&s.board[+c.slice(4)]&&dest?.startsWith('cell')){
     clearSelection();selected=+c.slice(4);move=true;command(dest);
   }else if(/^drawer([1-9]|1\d|2[0-4])$/.test(c)&&dest==='tab4'){
     const id=itemsByDrawer[+c.slice(6)-1][0];if(id)command('take'+id);else status('Model belum tersedia.');
   }
 };
 function tick(dt,t,active){
   time=(time+dt)%600;
   let dirty=until>0;
   until=Math.max(0,until-dt);
   for(const [i,b] of s.trainers.entries())if(b.run){
     const before=signal(b,b.time);b.time=(b.time+dt)%600;
     if(signal(b,b.time)!==before){log(i,'OUT '+volts(signal(b,b.time)));dirty=true;}
   }
   for(const list of [layout.drawers,cabinet.drawers]){
     const storage=list===layout.drawers;
     list.forEach((d,i)=>{
       const v=progress.get(d.node)||0,max=d.open_offset_m[2],target=(storage?s.storage:s.drawer)===i+1?max:0;
       if(v!==target){
         const step=max*dt/(storage?.3:.25);
         progress.set(d.node,v+clip(target-v,-step,step));dirty=true;
       }
     });
   }
   if(active&&t-last>=66){
     last=t;if(!inspect&&[0,1,4,5,6].includes(tab)&&!(tab===1&&held)&&
       (s.gen||s.trainers.some(b=>b.run)))update();
     if((inspect||!active)&&s.gen&&(s.board.includes('Generator')||s.mode===1||tab===1))dirty=true;
   }
   return dirty;
 }
 // Project model-local controls with the same basis and lens as lab.js.
 function camera(){
   if(!inspect)return null;
   const [u,v,w]=poses.get(slots[tab]),flat=tab>=4&&tab<=6;
   const d=[.24,.40,.40,.41,.135,.085,.081,.55,1.48][tab];
   return {eye:[bench.x-w-(flat?.041:d),v+(flat?d:tab===8?1.15:tab===7?.193:tab===2?.078:.105),bench.z+u],yaw:Math.PI/2,pitch:flat?-Math.atan(d/.041):tab===8?-.21:-.09,lens:1.6};
 }
 function hit(px,py){
   const cam=camera();if(!cam)return;
   const {eye,pitch,lens}=cam,cos=Math.cos(pitch),sin=Math.sin(pitch);
   const id=slots[tab],base=poses.get(id),pivots=models.get(id).pivots;
   const targets=[];
   function add(p,action,r=.008){
     if(!p)return;
     const x=bench.x-base[2]-p[2]-eye[0],y=base[1]+p[1]-eye[1],z=bench.z+base[0]+p[0]-eye[2];
     const scale=innerHeight*lens/(2*(x*cos+y*sin));
     const dx=innerWidth/2+z*scale-px,dy=innerHeight/2-(y*cos-x*sin)*scale-py;
     const distance=Math.hypot(dx,dy);
     if(distance<=Math.max(12,scale*r))targets.push({distance,action});
   }
   if(tab===7||tab===8){
     const drawers=tab===7?cabinet.drawers:layout.drawers;
     drawers.forEach((d,i)=>{
       const [x,y,z]=d.closed_position_m;
       add([x,y,z+(progress.get(d.node)||0)+(tab===7?.085:.298)],(tab===7?'drawer':'storage')+(i+1),tab===7?.042:.108);
     });
     if(tab===8)add(pivots.Lamp_Switch,'lamp',.04);
   }else if(tab===4){
     points.forEach((p,i)=>add(p.position_m,'cell'+i,.009));
   }else if(tab===5||tab===6){
     add(pivots[tab===5?'Button_RESET':'Button_EN'],'resetBoard',.003);
     add(pivots.Button_BOOT,'input',.003);
     for(const a of (tab===5?uno:esp).anchors)add(a.position_m,'anchor'+a.id,.0016);
   }else if(tab===0){
     add(pivots.Knob_SELECTOR,'mode',.019);add(pivots.Button_SELECT,'mode');
   }else{
     const toggle=['','hold','gen','dc'][tab];
     add(pivots.Button_POWER,toggle,.014);add(pivots.Button_OUTPUT,toggle,.014);add(pivots.Button_OUTPUT1,toggle,.014);
     add(pivots.Knob_MAIN,'hz',.018);add(pivots.Knob_VOLTAGE,'volt',.017);
   }
   const chosen=targets.sort((a,b)=>a.distance-b.distance)[0];
   if(chosen)command(chosen.action);
 }
 const hitSizes=[[.073,.088,.034],[.158,.078,.068],[.131,.056,.164],[.128,.078,.165],[.083,.008,.029],[.038,.011,.027],[.016,.01,.026],[.247,.154,.088]];
 function targets(box,open){
  hitSizes.forEach((half,i)=>{
   const [u,v,w]=poses.get(slots[i]);
   box('el/'+slots[i],[bench.x-w,v+half[1],bench.z+u],half.map((v,j)=>half[2-j]+.002),()=>open(i),2.15,0,5);
  });
 }
 return {tick,draw,open:render,targets,
   focusTool(i){if(Number.isInteger(i)&&i>=0&&i<=8){tab=i;inspect=true;render()}},
   async stock(id){
    const part=library.get(id);if(!part)throw Error(id);
    await load(id,'Individual/'+part.file);return models.get(id);
   },
   selectStock(id){if(library.has(id)){item=id;tab=4;notice=label(id)+' · ketuk titik kosong';render()}},

   get shadowKey(){return [models.size,...progress.values(),...s.board,...s.rotation].join(',')},
   dispose(){
   disposed=true;for(const m of models.values())disposeModel(m);
   for(const screen of screens.values())gl.deleteTexture(screen.tex);
   gl.deleteTexture(lit);
   root.onclick=root.onchange=root.oninput=root.ondragstart=root.ondragover=root.ondrop=null;
 },release(){inspect=false;dialog.classList.remove('inspect');dialog.querySelector('strong').textContent='Electronics Lab';},
   get camera(){return camera();},pick:hit,drawerHit};
}
