// Identical controls in the room and Robot Studio. The panel never integrates motion.
function RobotPanel(host,send){
 host.classList.add('rb');
 const pick=k=>host.querySelector('[data-rb="'+k+'"]');
 const button=(id,label,extra='')=>'<button type="button" data-rb="'+id+'" '+extra+'>'+label+'</button>';
 const properties=[
   ['speed','Kecepatan','Makin tinggi, makin cepat robot bergerak.'],
   ['gain','Respons belok','Makin tinggi, makin cepat robot mengoreksi arah.'],
   ['spread','Jangkauan sensor','Lebarkan sudut pandang sensor untuk mendeteksi belokan.']
 ];
 host.innerHTML=`
 <div class="rb-select rb-pane">
   <div class="rb-group">${button('red','<i></i>Merah')}${button('blue','<i></i>Biru')}</div>
   ${button('duo','Duo','title="Mulai dua robot dari START"')}
   <div class="rb-group">${button('auto','Auto')}${button('manual','Manual')}</div>
   ${button('tune','Setel','aria-expanded="false"')}
 </div>
 <section class="rb-tune rb-pane" hidden data-rb="config">
   <strong>Kalibrasi virtual</strong>
   ${properties.map(([key,label,hint])=>`<label title="${hint}">${label}<output data-rb="${key}Out"></output>
     <input data-rb="${key}" aria-label="${label}" type="range" min="0" max="100" step="1">
     <small>${hint}</small></label>`).join('')}
   ${button('defaults','Pulihkan setelan')}${button('resetAll','Reset semua')}
 </section>
 <div class="rb-stats rb-pane">
   <div class="rb-title"><strong data-rb="status"></strong><b data-rb="time"></b></div>
   <div class="rb-read"><div class="rb-sensors" title="Sensor kiri ke kanan">${'<i></i>'.repeat(5)}</div>
    <span data-rb="error" title="Simpangan terhadap garis"></span></div>
   <div class="rb-motors"><b data-rb="left"></b><b data-rb="right"></b></div>
   <div class="rb-lap"><span data-rb="progress"></span><span data-rb="laps"></span></div>
   <div class="rb-other" data-rb="other"></div>
 </div>
 <div class="rb-ops rb-pane">${button('start','▶ Mulai')}${button('pause','Jeda')}${button('stop','Stop')}${button('reset','Reset')}${button('stopAll','Stop semua')}</div>
 <div class="rb-dir rb-pane" data-rb="dir" hidden>
   ${button('up','↑','aria-label="Maju"')}${button('leftKey','←','aria-label="Belok kiri"')}
   ${button('down','↓','aria-label="Mundur"')}${button('rightKey','→','aria-label="Belok kanan"')}
 </div>
 <div class="rb-feedback" role="status" data-rb="note" hidden></div>`;
 const indicators=[...host.querySelectorAll('.rb-sensors i')];
 const keys=new Map(),directions={up:'up',down:'down',leftKey:'left',rightKey:'right'};
 const keyboard={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
 let manual=false,activeSlider=null,noticeUntil=0,lastPulse=0;
 function notice(text){
   const el=pick('note');el.textContent=text;el.hidden=!text;noticeUntil=performance.now()+1800;
 }
 function pulse(){
   let a=0,b=0;
   for(const k of keys.values()){
     if(k==='up')a++;if(k==='down')a--;if(k==='right')b++;if(k==='left')b--;
   }
   lastPulse=performance.now();
   send('drive',{forward:Math.sign(a),turn:Math.sign(b)});
 }
 function release(){
   if(!keys.size)return;
   keys.clear();send('release');
 }
 function tick(t){
   if(manual&&keys.size&&t-lastPulse>=102)pulse();
 }
 function key(e,down){
   if(!manual||e.altKey||e.metaKey||e.ctrlKey||e.target?.type==='range'&&e.key.startsWith('Arrow'))return;
   const k=keyboard[e.key.toLowerCase()];
   if(!k)return;
   e.preventDefault();
   if(down){if(!e.repeat){keys.set(e.code||e.key,k);pulse();}}
   else if(keys.delete(e.code||e.key))keys.size?pulse():send('release');
 }
 for(const [name,dir] of Object.entries(directions)){
   const el=pick(name);
   el.onpointerdown=e=>{
     if(!manual)return;
     e.preventDefault();el.setPointerCapture(e.pointerId);keys.set(e.pointerId,dir);pulse();
   };
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(keys.delete(e.pointerId))keys.size?pulse():send('release');};
 }
 for(const name of ['start','stop','stopAll','duo','pause','reset','resetAll','defaults','red','blue','auto','manual']){
   pick(name).onclick=()=>{
     release();if(name==='defaults'||name==='resetAll')pick('tune').click();
     if(name==='red'||name==='blue')send('select',Number(name==='blue'));
     else if(name==='auto'||name==='manual')send('mode',name.toUpperCase());
     else send(name);
   };
 }
 pick('tune').onclick=()=>{
   release();const el=pick('config');el.hidden=!el.hidden;pick('tune').setAttribute('aria-expanded',String(!el.hidden));
 };
 for(const [k] of properties){
   const el=pick(k);
   el.oninput=()=>{activeSlider=k;pick(k+'Out').value=el.value;};
   el.onchange=()=>{activeSlider=null;send('config',{[k]:+el.value});};
   el.onpointercancel=el.onblur=()=>{activeSlider=null;};
 }
 function show(r,other){
   if(!r)return;
   manual=r.mode==='MANUAL';
   if(!manual)keys.clear();
   const running=r.state==='RUNNING',resetting=r.state==='RESETTING';
   for(const [k,value] of [['red',!r.id],['blue',!!r.id],['auto',!manual],['manual',manual]])pick(k).setAttribute('aria-pressed',String(value));
   for(const [k] of properties)if(activeSlider!==k){
     pick(k).value=r.settings[k];pick(k+'Out').value=r.settings[k];
   }
   pick('status').textContent=(r.id?'BIRU':'MERAH')+' · '+r.state;
   pick('other').textContent=other?(other.id?'Biru':'Merah')+'  /  '+other.state+'  ·  '+other.time.toFixed(1)+' s':'';
   pick('other').style.color=other?.id?'#98c6ff':'#ffa8ad';
   pick('time').textContent=r.time.toFixed(1)+' s';
   pick('progress').textContent='Terlacak '+Math.round(r.progress)+'%';
   pick('laps').textContent='Lap '+r.laps;
   pick('error').textContent=r.tracking?'Δ '+r.error.toFixed(2):'Tanpa garis';
   for(let i=0;i<5;i++)indicators[i].style.opacity=.14+.86*r.sensors[i];
   for(const [key,label] of [['left','L'],['right','R']]){
     const v=Math.round(r[key]*100/1.2),el=pick(key);
     el.textContent=label+' '+v+'%';el.style.setProperty('--power',Math.abs(v)+'%');
   }
   pick('dir').hidden=!manual;pick('stop').hidden=!manual;
   pick('start').hidden=pick('pause').hidden=manual;
   pick('start').disabled=running||resetting;pick('pause').disabled=!running;
   pick('start').textContent=r.state==='PAUSED'?'▶ Lanjut':r.laps?'▶ Ulang':'▶ Mulai';
   if(performance.now()>noticeUntil){
     const text=r.note||'';
     pick('note').textContent=text;pick('note').hidden=!text;
   }
 }
 return {show,notice,tick,key,release,close(){release();pick('config').hidden=true;pick('tune').setAttribute('aria-expanded','false');}};
};


RobotPanel.release='25p1';
export default RobotPanel;
