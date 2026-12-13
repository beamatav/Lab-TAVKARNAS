window.TAVGame=(()=>{
 const components=[
  ['Resistor_02','Resistor','Garis warna membedakan jenis resistor.','▰',.003],
  ['LED_Red','LED merah','LED adalah dioda yang memancarkan cahaya.','●',.006],
  ['IC_DIP8','IC DIP-8','IC ini memiliki delapan kaki dalam dua baris.','▦',.005],
  ['Connector_01','Konektor','Deretan pin ini menjadi titik penghubung antarmodul.','▥',.005],
  ['Resistor_01','Resistor','Resistor membantu membatasi arus dalam rangkaian.'],
  ['LED_Green','LED hijau','Warna cahaya LED bergantung pada bahan semikonduktornya.'],
  ['Capacitor_01','Kapasitor','Kapasitor dapat menyimpan muatan sesaat.'],
  ['IC_SMD','IC SMD','Komponen SMD dipasang di permukaan papan.']
 ];
 const done=new Set(),slots=[];
 let puzzle=false,token=-1,recycled=false,notify,refresh;
 function init(host,message,redraw){
   notify=message;refresh=redraw;
   const m=TAVMotion.list[2];
   for(const [i,c] of components.entries()){
     c.node=m.nodes.find(n=>n.name===c[0]);
     c.parts=c.node.children.map(k=>m.nodes[k]);
     if(i>=4)continue;
     const el=document.createElement('button');
     el.hidden=true;el.className='ss-slot';el.dataset.slot=i;el.textContent=i+1;
     el.setAttribute('aria-label','Slot '+(i+1));el.onclick=()=>match(i);
     host.append(el);slots.push(el);
   }
 }
 function highlight(index){
   for(const [i,c] of components.entries())for(const node of c.parts)node.emphasis=i===index;
 }
 function clue(i){
   const c=components[i];
   if(c){highlight(i);notify(c[1]+' · '+c[2]);}
 }
 function identify(name){
   const i=components.findIndex(c=>name.startsWith(c[0]));
   if(puzzle&&i>=0&&i<4)match(i);else clue(i);
   return i>=0;
 }
 function choose(i){
   if(!puzzle||done.has(i))return;
   token=i;TAVAudio.play('light');highlight(-1);
   if(TAVMotion.held===3)TAVMotion.flags.closed=true;
   refresh();
 }
 function match(i){
   if(TAVCamera.moving)return;
   if(done.has(i)||token<0){clue(i);return;}
   if(token!==i){TAVAudio.play('click');clue(i);return;}
   const origin=document.querySelector('[data-token="'+token+'"]'),end=slots[i];
   const a=origin.getBoundingClientRect(),b=end.getBoundingClientRect();
   const chip=document.createElement('span');chip.className='ss-fly';chip.textContent=components[i][3];
   chip.style.left=a.x+'px';chip.style.top=a.y+'px';origin.closest('#serviceHUD').append(chip);
   const fx=chip.animate([{transform:'translate(0,0)'},{transform:'translate('+(b.x-a.x)+'px,'+(b.y-a.y)+'px) scale(.65)'}],{duration:340,easing:'ease-out'});
   fx.onfinish=()=>chip.remove();
   done.add(i);token=-1;TAVMotion.flags.closed=false;
   highlight(i);TAVAudio.play('win');refresh();
   notify((done.size===4?'PCB lengkap! ':'Tepat! ')+components[i][1]+' · '+components[i][2],true);
 }
 function enable(value){
   puzzle=value;token=-1;highlight(-1);
   for(const e of slots)e.hidden=!puzzle;
 }
 function project(){
   if(!puzzle)return;
   const camera=TAVCamera;
   for(let i=0;i<4;i++){
     const s=slots[i],c=components[i],m=c.node.world,p=camera.project(m[12],m[13]+c[4],m[14]);
     s.hidden=!p||camera.moving;if(s.hidden)continue;
     const away=(i===0||i===2?1:-1)*Math.min(innerWidth*.22,innerHeight*.31);
     const up=i===0?-17:i===3?16:0;
     s.style.left=p[0]+'px';s.style.top=p[1]+'px';
     s.style.setProperty('--sx',away+'px');s.style.setProperty('--sy',up+'px');
     s.style.setProperty('--sl',Math.hypot(away,up)+'px');
     s.style.setProperty('--sa',Math.atan2(-up,-away)+'rad');
   }
 }
 function render(){
   slots.forEach((s,i)=>{s.classList.toggle('solved',done.has(i));s.textContent=done.has(i)?'✓':i+1;});
 }
 function finishDrop(){recycled=true;TAVAudio.play('win');refresh();notify('Token masuk · Sampah anorganik terpilah',true);}
 function reset(){done.clear();recycled=false;enable(false);document.querySelectorAll('.ss-fly').forEach(e=>e.remove());}
 return {init,choose,match,identify,clue,enable,project,render,finishDrop,reset,components,done,
  get puzzle(){return puzzle;},get token(){return token;},get recycled(){return recycled;},get count(){return done.size+Number(recycled);}};
})();
