const query=new URL(import.meta.url).search;
const [{inventory,labels,CAPACITY,floorNear,standNear},{read,save},{loadPack,groundPose,posePack,copyPreview,components,heldPart}]=
 await Promise.all(['pack-state','interaction-core','pack-view'].map(k=>import('./'+k+'.js'+query)));

const bagIcon='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5V3.6A1.6 1.6 0 0 1 10.6 2h2.8A1.6 1.6 0 0 1 15 3.6V5M4 11a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v8.4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM7 21v-6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6M7 16h10m-4 0v1.4M10 9h4"/></svg>';
const glyphs={
 R:'<path d="M2 16h36"/><rect x="8" y="10" width="24" height="12" rx="4" fill="#ecc992"/><path d="M14 11v10m4-10v10" stroke="#cd4839" stroke-width="3"/><path d="M22 11v10m5-10v10" stroke="#87562b" stroke-width="2"/>',
 L:'<path d="M17 29V18h6v9"/><path d="M12 17V11a8 8 0 1 1 16 0v6l2 2v2H10v-2z" fill="currentColor"/><path d="M16 11q0-4 4-4" stroke="white"/>',
 D:'<path d="M2 16h36"/><rect x="9" y="11" width="22" height="10" rx="2" fill="#314453"/><path d="M25 12v8" stroke="#d0deeb" stroke-width="4"/>',
 T:'<path d="M14 28V12m6 16V12m6 16V12"/><path d="M10 18V8q10-8 20 0v10z" fill="#405565"/>',
 C:'<path d="M16 29V14m8 15V14"/><circle cx="20" cy="13" r="10" fill="#db8840"/><path d="M15 9q2-3 6-3" stroke="#ffeece"/>',
 I:'<path d="M10 5v22m7-22v22m6-22v22m7-22v22"/><rect x="5" y="8" width="30" height="16" rx="3" fill="#35475b"/><circle cx="10" cy="13" r="1.6" fill="white"/>',
 P:'<rect x="7" y="10" width="26" height="14" rx="3" fill="#788d9b"/><rect x="14" y="4" width="12" height="8" rx="3" fill="#f37236"/><path d="M12 24v5m16-5v5"/>'
};
function icon(type){
 const color=({LED_Red:'#ff6056',LED_Green:'#24bf79',LED_Blue:'#3f94ed'})[type]||'#c38452';
 return '<svg aria-hidden="true" viewBox="0 0 40 32" stroke="#293c46" stroke-width="1.7" stroke-linecap="round" fill="none" style="color:'+color+'">'+glyphs[type[0]]+'</svg>';
}
const source=r=>r.id.split('/')[0].toUpperCase().replace('PC','PC ')+' · '+r.label;
const panelHTML=`
<div class="bp-visual">
 <div class="bp-identifier"><span>LAB TAV</span><span>31.1</span></div>
 <canvas aria-label="Model tas. Geser untuk memutar dan ketuk untuk membuka atau menutup saku." width="360" height="380"></canvas>
 <button type="button" class="bp-zip">Buka saku</button>
</div>
<div class="bp-right">
 <div class="bp-title"><div><small class="bp-state"></small><h2 id="bp-heading">Tas praktik</h2></div>
  <button class="bp-close" aria-label="Tutup tas" autofocus><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4l12 12m0-12L4 16"/></svg></button>
 </div>
 <div class="bp-hand"><div class="bp-inhand"></div><button class="bp-store">Simpan</button></div>
 <div class="bp-meta"><span>Saku komponen</span><b class="bp-count"></b></div>
 <div class="bp-grid"></div>
 <p class="bp-message" role="status"></p>
 <div class="bp-actions"><button class="bp-wear"></button><button class="bp-done">Selesai</button></div>
</div>`;

export function backpack(o){
 const {gl,gfx,interaction:world,button,signal,dirty,hero,position,free}=o;
 const hand=world.hand;
 const inv=inventory({hand,find:world.drawers.find,read,save});
 let asset=null,loading=false,failed=false,attempt=0,disposed=false,previewFailed=false;
 let angle=-.38,tilt=.31,progress=0,target=0,drag=null,last=0,paint=true,revision=-1;
 const option=new Option('Kembali ke tas','v31-bag');
 const location=document.querySelector('#spot');
 const trigger=document.createElement('button');
 trigger.id='bramaPack';trigger.type='button';trigger.hidden=true;
 trigger.setAttribute('aria-keyshortcuts','B');trigger.innerHTML=bagIcon+'<span></span>';button.before(trigger);
 const badge=trigger.querySelector('span');
 const panel=document.createElement('dialog');
 panel.id='bpDialog';panel.setAttribute('aria-labelledby','bp-heading');panel.innerHTML=panelHTML;
 document.body.append(panel);
 const el=k=>panel.querySelector('.bp-'+k),preview=panel.querySelector('canvas');
 const slots=Array.from({length:CAPACITY},(_,i)=>{
  const b=document.createElement('button');b.type='button';b.className='bp-slot';
  b.onclick=()=>transfer(i);el('grid').append(b);return b;
 });
 const walking=()=>world.mode()==='walk';
 const allowed=()=>o.freeUI()&&(walking()||world.mode()==='drawer'||world.mode()==='electronics')&&!hero()?.locked;
 const nearby=()=>{
  const p=inv.ground,{x,z}=position();
  return !p||((z-5)*(p.z-5)>0&&Math.hypot(x-p.x,z-p.z)<1.48&&(Math.hypot(x-p.x,z-p.z)<.7||free((x+p.x)*.5,(z+p.z)*.5)));
 };
 const refresh=()=>{paint=true;dirty()};
 const animate=()=>!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function sync(){
  const p=inv.ground;
  if(p&&!option.parentNode)location.add(option);
  else if(!p&&option.parentNode)option.remove();
  const title=failed?'Muat ulang model tas':p?'Tas di lantai · B':'Tas praktik · B';
  trigger.title=title;trigger.setAttribute('aria-label',title+' · '+inv.count+' dari '+CAPACITY);
  trigger.dataset.floor=p?'1':'0';trigger.dataset.held=hand.part?'1':'0';
  badge.textContent=failed?'!':p?'↗':String(inv.count);
  badge.hidden=!failed&&!p&&!inv.count;
  revision=inv.revision;
 }
 async function load(){
  if(loading||disposed)return;
  failed=false;loading=true;preview.hidden=true;el('zip').disabled=true;sync();
  try{
   const m=await loadPack(gl,query+(attempt++?'&retry='+Date.now():''));
   if(disposed){TAVModels.dispose(gl,m);return}
   // Another interaction or an old save can put a seat in a dropped bag's place.
   const p=inv.ground;
   if(p&&!free(p.x,p.z)){inv.place(null);world.hint('Posisi lantai terhalang. Tas dipakai kembali.')}
   asset=m;preview.hidden=previewFailed;el('zip').disabled=previewFailed;
   document.body.dataset.v31='ready';if(panel.open)redraw();refresh();
  }catch(e){
   if(!disposed){failed=true;console.warn('Tas V31',e);world.hint('Model tas belum termuat · ketuk ikon tas untuk mencoba lagi')}
  }finally{loading=false;if(!disposed)sync()}
 }
 function message(s){
  el('message').textContent=inv.saved?s:'Penyimpanan dibatasi. Perubahan hanya berlaku selama sesi ini.';
 }
 function zip(open,play=true){
  target=Number(open);
  if(!animate())progress=target;
  el('zip').textContent=open?'Tutup saku':'Buka saku';
  el('zip').setAttribute('aria-expanded',String(open));
  if(play)TAVAudio.play('spool');
  refresh();
 }
 function redraw(note=''){
  const locked=!!(o.carrying()||hand.id&&!hand.part),held=hand.origin;
  el('state').textContent=inv.ground?'Di lantai':'Dipakai Brama';
  el('count').textContent=inv.count+' / '+CAPACITY;
  el('inhand').innerHTML=held?icon(held.type)+'<div><small>Di tangan</small><strong>'+labels[held.type]+'</strong></div>':
   '<div><small>Di tangan</small><strong>'+(locked?'Membawa benda lain':'Kosong')+'</strong></div>';
  el('store').hidden=!held;
  el('store').disabled=locked||inv.count===CAPACITY;
  const rows=inv.slots;
  slots.forEach((b,i)=>{
   const r=rows[i];b.disabled=locked||!r&&!held;
   const verb=held?(r?'Tukar':'Simpan'):'Ambil';
   b.dataset.filled=r?'1':'0';
   b.innerHTML=r?icon(r.type)+'<div><strong>'+labels[r.type]+'</strong><small>'+source(r)+'</small></div>':
    '<span class="bp-number">0'+(i+1)+'</span><div><strong>'+(held?'Simpan di sini':'Kosong')+'</strong></div>';
   b.title=r?verb+' '+labels[r.type]:'Slot '+(i+1);
   b.setAttribute('aria-label','Slot '+(i+1)+' · '+(r?verb+' '+labels[r.type]+' · '+source(r):held?'Simpan':'Kosong'));
  });
  el('wear').textContent=inv.ground?'Pakai tas':'Taruh di lantai';
  el('wear').disabled=!walking()||locked||!!held||!asset;
  const hint=locked?'Letakkan benda bawaan dulu.':held?
    (inv.count===CAPACITY?'Tas penuh. Ketuk sebuah komponen untuk menukarnya.':'Ketuk slot kosong untuk menyimpan atau slot berisi untuk menukar.'):
    inv.count?'Ketuk komponen untuk mengambilnya.':'Ambil komponen dari laci meja PC, lalu buka tas.';
  message(note||hint);sync();refresh();
 }
 function transfer(i){
  if(!panel.open||!nearby()||o.carrying())return;
  const old=hand.origin;
  if(!inv.transfer(i))return;
  if(!target)zip(true);
  TAVAudio.play(hand.part?'pickup':'place');
  redraw(hand.part?labels[hand.part]+' di tangan. Ketuk meja elektronik atau laci asalnya.':
    labels[old.type]+' tersimpan di slot '+(i+1)+'.');
 }
 function close(){
  if(!panel.open)return;
  panel.close();drag=null;zip(false,false);o.clear();o.canvas.focus({preventScroll:true});dirty();
 }
 function visit(){
  const p=inv.ground;
  if(!p)return false;
  if(!walking()){world.hint('Kembali ke mode jalan untuk mencari tas');return true}
  const spot=standNear(p,free);
  if(spot){o.visitPack(spot);world.hint('Ketuk tas di lantai untuk membukanya');return true}
  world.hint('Jalur terhalang. Geser kursi di sekitar tas.');return true;
 }
 function open(){
  if(!allowed()||panel.open)return;
  if(failed)load();
  if(!nearby()){visit();return}
  TAVAudio.unlock();o.clear();world.cancelInput();
  angle=-.38;tilt=.31;progress=0;last=0;
  hydrate();panel.showModal();el('right').scrollTop=0;
  zip(true);redraw();
 }
 function wear(){
  if(!walking()||hand.id||o.carrying()||!asset||hero()?.locked||!nearby())return;
  const old=inv.ground;
  const p=old?null:floorNear({...position(),yaw:hero()?.camera?.yaw??position().yaw},free);
  if(!old&&!p){message('Cari lantai kosong di luar lintasan robot dan area pintu.');return}
  close();
  const commit=()=>{
   if(disposed||!inv.place(p))return;
   sync();TAVAudio.play(p?'place':'pickup');
   world.hint(p?'Tas diletakkan · ketuk tas atau tekan B':'Tas dipakai kembali');dirty();
  };
  const actor=hero();
  if(actor?.ready)actor.reach(commit,'backpack');else commit();
 }
 el('wear').onclick=wear;el('done').onclick=el('close').onclick=close;
 el('store').onclick=()=>{if(hand.part)transfer(inv.slots.indexOf(null))};
 el('zip').onclick=()=>zip(!target);
 panel.addEventListener('cancel',e=>{e.preventDefault();close()},{signal});
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
 },{signal});
 trigger.onclick=open;
 addEventListener('keydown',e=>{
  if(panel.open){
   e.stopImmediatePropagation();
   if(!e.repeat&&(e.code==='KeyB'||e.key==='Escape')){e.preventDefault();close()}
   return;
  }
  if(e.code!=='KeyB'||e.repeat||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||
    e.target?.matches?.('select,input,textarea,[contenteditable=true]')||!allowed())return;
  e.stopImmediatePropagation();e.preventDefault();open();
 },{capture:true,signal});
 preview.onpointerdown=e=>{
  if(e.button!==0||drag)return;
  preview.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle,h:tilt,moved:false};
 };
 preview.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(Math.hypot(x,y)>5)drag.moved=true;
  angle=drag.a+x*.014;tilt=Math.min(1.04,Math.max(-.21,drag.h+y*.008));refresh();
 };
 preview.onpointerup=preview.onpointercancel=preview.onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved&&e.type==='pointerup')zip(!target);
  drag=null;
 };
 addEventListener('resize',refresh,{signal});
 addEventListener('tavquality',refresh,{signal});
 document.addEventListener('visibilitychange',()=>{last=0;drag=null;refresh()},{signal});
 function tick(t){
  const dt=last?Math.min(.12,(t-last)*.001):0;last=t;
  if(panel.open&&!allowed()&&!document.hidden)close();
  const hide=panel.open||!allowed();
  if(trigger.hidden!==hide)trigger.hidden=hide;
  if(inv.revision!==revision){sync();if(panel.open)redraw()}
  if(progress!==target){
   const d=Math.sign(target-progress);
   progress+=d*Math.min(Math.abs(target-progress),dt/.66);
   if(Math.abs(progress-target)<.001)progress=target;
   refresh();
  }
 }
 function render(){
  if(!asset||!panel.open||!paint||previewFailed)return;
  try{copyPreview(gl,gfx,asset,preview,angle,tilt,progress,inv.slots);paint=false}
  catch(e){previewFailed=true;preview.hidden=true;el('zip').disabled=true;console.warn('Pratinjau tas',e)}
 }
 function populate(pass){
  if(!pass&&walking()&&hand.part&&!o.carrying())heldPart(gfx,hero(),hand.origin);
  if(!asset)return;
  const p=inv.ground;
  if(p){
   if(!o.visible(p.x,.22,p.z,.61))return;
   const root=groundPose(p);
   gfx.block([p.x,.002,p.z],[.59,.0002,.47],[1,1,1],.51,3,p.a);
   gfx.add(asset,root,posePack(asset,progress));
   if(progress>.47)components(gfx,root,inv.slots);
  }else if(!pass){
   const root=hero()?.packPose;
   if(root)gfx.add(asset,root);
  }
 }
 function register(box){
  const p=inv.ground;
  if(p&&asset)box('v31-bag',[p.x,.234,p.z],[.179,.234,.145],open,2.25,p.a,6);
 }
 function hit(x,z,r=.33){
  const p=inv.ground;
  if(!p||!asset)return false;
  return Math.hypot(p.x-x,p.z-z)<r;
 }
 function dispose(){
  disposed=true;close();trigger.remove();option.remove();panel.remove();
  if(asset)TAVModels.dispose(gl,asset);
  delete document.body.dataset.v31;
 }
 // Restore already downloaded rows lazily after a reload. They are owned by
 // the electronics module, so disposal never destroys them here.
 function hydrate(){
  for(const r of [...inv.slots,hand.origin])if(r&&!r.model&&!r.loading)world.drawers.prepare(r)?.then(refresh);
 }

 load();hydrate();
 return {get open(){return panel.open},tick,populate,register,hit,dispose,preview:render,visit};
}
