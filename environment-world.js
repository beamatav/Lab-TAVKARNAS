// Retry the failed dependency too, even on browsers that cache module load errors.
const query=new URL(import.meta.url).search||'?v=28p1';
const [{default:parts},{createState},{renderer}]=await Promise.all([
 import('./environment-parts.js'+query),import('./environment-state.js'+query),import('./environment-render.js'+query)
]);

const {Window_Blinds:blinds,School_Corridor:hall,Exhaust_Fan:fan,Digital_Thermometer:thermo,
 Emergency_Light:em,LED_Ceiling_Light:led,Outdoor_Environment:yard,Wall_Light_Switch:wall}=parts;
const deg=Math.PI/180,pi=Math.PI;
const groups=new Map([
 [led,[led.diffuser_node]],[hall,hall.light_nodes.map(o=>o.diffuser)],
 [fan,[fan.rotor.pivot,fan.status_led.node]],[thermo,[thermo.display.node,...thermo.buttons.map(o=>o.node)]],
 [wall,wall.switches.flatMap(o=>[o.pivot,o.indicator])],
 [blinds,[...blinds.slats.map(o=>o.tilt_node),blinds.lift.bottom_rail_node,...blinds.lift.cord_nodes]],
 [em,[...em.heads.flatMap(o=>[o.yaw_node,o.tilt_node,o.lens_node]),...Object.values(em.indicators),em.test_button]],
 [yard,[]]
]);
function part(name,group,material){
 if(/^Roof|^Ceiling|^Gutter|^Floor|^Threshold/.test(name))return 'slab';
 if(yard.wind_node_prefixes.some(k=>name.startsWith(k)))return 'leaf';
 if(yard.wet_materials.includes(material))return 'wet';
 return group;
}
// Affine row matrices, applied to the loader's flattened model-space positions.
const move=(x=0,y=0,z=0)=>[1,0,0,x,0,1,0,y,0,0,1,z];
function mul(A,B){
 const C=[];
 for(let i=0;i<12;i+=4)for(let j=0;j<4;j++)C.push(A[i]*B[j]+A[i+1]*B[j+4]+A[i+2]*B[j+8]+(j===3?A[i+3]:0));
 return C;
}
function turn(axis,a,[x,y,z]=[0,0,0]){
 const c=Math.cos(a),s=Math.sin(a),m=axis===0?[1,0,0,0,0,c,-s,0,0,s,c,0]:
 axis===1?[c,0,s,0,0,1,0,0,-s,0,c,0]:[c,-s,0,0,s,c,0,0,0,0,1,0];
 return mul(move(x,y,z),mul(m,move(-x,-y,-z)));
}
function panel(gl,state){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512;
 const c=cv.getContext('2d'),texture=gl.createTexture();
 let last=-1,key='';
 function refresh(){
   const {sim,s,fx}=state;
   const reading=[sim.temp,fx.low,fx.high][fx.memory];
   const value=(fx.unit?reading*1.8+32:reading).toFixed(1),h=Math.round(sim.humidity),time=[s.minutes/60,s.minutes%60].map(v=>('0'+Math.floor(v)).slice(-2)).join(':');
   const id=[fx.clock,fx.unit,fx.memory].join('/');
   if(fx.time-last<.5&&key.startsWith(id+'/'))return;
   last=fx.time;
   const next=[id,value,h,time].join('/');if(key===next)return;key=next;
   c.fillStyle='#b7c7ae';c.fillRect(0,0,1024,512);c.fillStyle='#142a29';
   c.font='bold 55px monospace';c.fillText(['SUHU','MIN','MAX'][fx.memory]+'   /   VIRTUAL',48,80);
   c.font='bold 202px monospace';c.fillText(value,34,305);
   c.font='bold 82px monospace';c.fillText(fx.unit?'°F':'°C',540,215);c.fillText(h+'%',790,205);
   c.font='bold 38px monospace';c.fillText('RH',790,260);
   c.fillRect(42,349,930,5);c.font='bold 74px monospace';c.fillText(fx.clock?time:'--:--',44,451);
   c.fillText(h>70?'LEMBAP':h<35?'KERING':'NYAMAN',620,451);
   const old=gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);
   gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.bindTexture(gl.TEXTURE_2D,old);
 }
 return {refresh,texture};
}
const pieces=[
 [hall,0,0,5,0,4.8],[yard,0,0,7.08,0,8.65],
 [wall,1.15,1.35,4.938,pi,.08],[em,0,2.98,4.936,pi,.3],[fan,1.65,2.45,4.938,pi,.27],
 [blinds,-2.2,2.9,4.845,pi,1.22],[thermo,3.34,.85893,-3.27,-pi/2,.13]
];
for(const [i,z] of [-3.4,.1,3.7].entries())for(const x of [-1.9,1.9])pieces.push([led,x,3.19,z,0,.72,i]);
const fixtures=pieces.map(([d,x,y,z,a,r,i])=>({
 d,x,y,z,a,r,i,pose:mul(mul(move(x,y,z),turn(1,a)),turn(0,d===thermo?-18*deg:0))
}));
const zones=['Depan','Tengah','Belakang'];
function controls(state,clear,refresh,stats,canvas){
 const {s,fx}=state;
 const box=document.createElement('dialog');
 box.id='envPanel';box.setAttribute('aria-label','Kendali lingkungan');
 box.innerHTML='<header><b></b><button type="button">Tutup ×</button></header><div></div><small></small>';
 document.body.append(box);
 const root=box.querySelector('div'),caption=box.querySelector('b'),footer=box.querySelector('small');
 const events=new AbortController(),signal=events.signal;
 let camera=null,view='',lastUpdate=0,at=0,frames=0,fps=0;
 const heads=[[0,15],[0,15]];
 const lists=[
  ['environment','Environment Center'],['switch','Sakelar lampu'],['blind','Kisi jendela'],['fan','Kipas dinding'],
  ['emergency','Lampu darurat'],['thermo','Termometer'],['garden','Taman · lihat dari koridor']
 ];
 const menu=document.querySelector('#spot'),options=new Map();
 for(const [k,label] of lists){const o=new Option(label,k);menu.add(o);options.set(k,o)}
 function option(text,fn,on){
   const b=document.createElement('button');b.type='button';b.textContent=text;
   if(on!==undefined)b.setAttribute('aria-pressed',String(on));
   b.onclick=()=>{fn();render();refresh()};root.append(b);
 }
 function render(){
   root.replaceChildren();
   if(view==='environment'){
     const iframe=document.createElement('iframe');iframe.title='TAV Environment Center';
     iframe.src='./os/TAV-Environment-Center-V1.html?v=28p1';root.append(iframe);
   }
   if(view==='switch')zones.forEach((name,i)=>option(name,()=>state.update({zones:s.zones.map((v,j)=>i===j?!v:v),autoLights:false}),s.zones[i]));
   if(view==='fan')for(const [k,n] of Object.entries({off:'Mati',low:'Pelan',medium:'Sedang',high:'Cepat',auto:'Auto'}))option(n,()=>state.update({fan:k}),s.fan===k);
   if(view==='blind'){
     for(const [name,tilt,lift] of [['Terbuka',0,0],['Miring',45,0],['Tertutup',85,0],['Naik',0,100]])
       option(name,()=>state.update({blindTilt:tilt,blindLift:lift}),s.blindLift===lift&&s.blindTilt===tilt);
     option(s.windowOpen?'Tutup jendela':'Buka jendela',()=>state.update({windowOpen:!s.windowOpen}));
   }
   if(view==='emergency'){
     option('Uji 3 dtk',()=>state.button('test'));option(s.mains?'Padamkan':'Pulihkan',()=>state.update({mains:!s.mains}));
     heads.forEach((h,i)=>option(i?'Kanan ↔':'Kiri ↔',()=>{h[0]=h[0]===0?30:h[0]===30?-30:0;h[1]=h[0]===0?15:28}));
   }
   if(view==='thermo')for(const [k,name] of [['mode','Jam'],['unit','°C / °F'],['memory','Min / Maks']])option(name,()=>state.button(k));
 }
 const cameras={
  switch:[[1.15,1.365,4.782],pi,-.07,1.85],
  fan:[[1.65,2.45,4.18],pi,0,2.1],emergency:[[0,3.035,4.36],pi,0,2.12],
  blind:[[-2.2,2.08,2.78],pi,0,1.55],thermo:[[3.12,.967,-3.27],pi/2,-.31,2.48]
 };
 let channel='';
 function close(){if(box.open)box.close();camera=null;channel='';view='';root.replaceChildren();clear();refresh()}
 function open(k){
   clear();view=k;caption.textContent=options.get(k).textContent;
   if(cameras[k]){const [eye,yaw,pitch,lens]=cameras[k];camera={eye,yaw,pitch,lens}}
   box.className=k==='environment'?'center':'device';render();box.showModal();refresh();
 }
 box.addEventListener('cancel',e=>{e.preventDefault();close()});
 box.querySelector('button').onclick=close;
 addEventListener('resize',()=>{if(box.open&&innerHeight>innerWidth)close()},{signal});
 canvas.addEventListener('webglcontextlost',()=>{if(box.open)close()},{signal});
 const reply=m=>root.querySelector('iframe')?.contentWindow.postMessage(m,location.origin);
 addEventListener('message',e=>{
   const f=root.querySelector('iframe'),m=e.data;
   if(!box.open||!f||e.source!==f.contentWindow||e.origin!==location.origin||m?.version!==1||document.hidden)return;
   if(m.type==='TAV_ENV_MOUNT'){
     if(!channel)channel='local-'+crypto.getRandomValues(new Uint32Array(3)).join('.');
     state.relay(channel,{...m,channel},reply);
   }else state.relay(channel,m,reply);
 },{signal});
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&channel){reply({type:'TAV_ENV_SLEEP',version:1,channel});channel=''}
 },{signal});
 function tick(t){
   if(!box.open)return;
   if(channel)state.stream(channel,t,reply);
   if(t-lastUpdate>=320){
    const d=t-at;if(d>900){fps=(stats.frames-frames)*1000/d;frames=stats.frames;at=t}
    const msg=view==='emergency'?' · Baterai '+state.sim.battery.toFixed(1)+'%':view==='fan'?' · '+Math.round(fx.rpm)+' RPM':'';
    footer.textContent=(s.quality==='high'?'HD':'Ringan')+' · '+canvas.width+' × '+canvas.height+' · '+stats.shadow+' · '+fps.toFixed(1)+' FPS'+msg;
    lastUpdate=t;
   }
 }
 function targets(add,x,z){
   for(const [i,k] of [[2,'switch'],[3,'emergency'],[4,'fan'],[5,'blind'],[6,'thermo']]){
     const f=fixtures[i];if(Math.hypot(f.x-x,f.z-z)>2.5||i!==6&&z>4.93)continue;
     add([f.x,f.y-(i===5?.78:0),f.z],i===5?.37:i===4?.16:.075,()=>open(k),21);
   }
 }
 return {tick,heads,open,targets,has:k=>options.has(k),get camera(){return camera},get active(){return box.open},
 dispose(){events.abort();close();box.remove();for(const o of options.values())o.remove()}};
}
export const build='28p1';
export async function create(opts){
 const {gl,room,bind,atlas,visible,signal}=opts,models=new Map();
 let gfx,state,lcd,ui;
 const dispose=()=>{
   ui?.dispose();state?.dispose();gfx?.dispose();
   if(lcd)gl.deleteTexture(lcd.texture);
   for(const m of models.values())TAVModels.dispose(gl,m);
   models.clear();
 };
 try{
   // Wait for the whole set. No partial scene replacement on a bad response.
   const results=await Promise.allSettled([...groups].map(async ([d,namedGroups])=>{
     const pivots={};
     const m=await TAVModels.load(gl,'./assets/models/'+d.asset+query,{pivots,namedGroups,part,byteWhite:true,glass:true,displays:[thermo.display.node]});
     models.set(d,m);m.pivots=pivots;
     if(!m.triangles||namedGroups.some(k=>!pivots[k]))throw Error('Node tidak lengkap · '+d.asset);
     opts.progress?.();
     m.casters=m.ranges.filter(r=>!['slab',thermo.display.node].includes(r.group)&&!r.group.includes('Diffuser')&&!r.group.includes('Dynamic'));
   }));
   const failure=results.find(r=>r.status==='rejected');
   if(failure)throw failure.reason;
   if(signal.aborted||gl.isContextLost())throw Error('Dibatalkan');
   state=createState(opts);gfx=renderer(gl,room,state,bind,atlas);lcd=panel(gl,state);
   const {s,fx,sim}=state,{u,stats,mat}=gfx;
   // Cache partitions once so transparent geometry never forces an opaque rebind.
   for(const m of models.values()){
     m.transparent=m.ranges.filter(r=>r.alpha<1);
     m.solid=m.ranges.filter(r=>r.alpha>=1);
   }
   stats.triangles=[...models.values()].reduce((sum,m)=>sum+m.triangles,0);
   ui=controls(state,opts.clear,opts.refresh,stats,gl.canvas);
   let switchXL=false;
   const hit=(x,z)=>hall.colliders_local_xz.some(({min,max})=>x>min[0]-.16&&x<max[0]+.16&&z>5+min[1]-.16&&z<5+max[1]+.16);
   const yardVisible=()=>visible(0,2.05,11.7,8.55);
   function draw(glass=false,depth=false){
    for(const f of fixtures){
     const {d,x,y,z,r,i}=f,m=models.get(d);
     if(switchXL&&d===wall)continue;
     if(depth&&![hall,blinds].includes(d))continue;
     if(!depth&&!(d===yard?yardVisible():visible(x,d===hall?1.68:d===blinds?2.08:y,d===hall?6:z,r)))continue;
     if(glass&&!m.transparent.length)continue;
     if(d===thermo&&!glass)lcd.refresh();
     const pose=({group:g})=>{
       let a=f.pose,glow,screen=false,wet=false,wind=0;
       if(g!=='fixed'){
        if(d===led&&g===led.diffuser_node&&s.mains&&s.zones[i])glow=[1.5,1.62,1.75].map(c=>c*s.lightLevel/100);
        if(d===hall&&g.includes('Diffuser')&&s.mains&&s.corridor)glow=[1.6,1.4,1.05];
        if(d===yard){
          wet=g==='wet';wind=g==='leaf'?(TAVExperience.quality==='hd'?.047:.019)*(.3+fx.cloud):0;
        }
        if(d===wall){
          const k=wall.switches.findIndex(o=>g===o.pivot||g===o.indicator);
          if(k>=0){const o=wall.switches[k];a=mul(a,turn(0,fx.rock[k]*deg,o.position));
            if(g===o.indicator&&s.zones[k]&&s.mains)glow=[.05,.86,.44]}
        }
        if(d===fan){
          if(g===fan.rotor.pivot)a=mul(a,turn(2,fx.spin,fan.rotor.position_m));
          if(g===fan.status_led.node&&fx.rpm>5)glow=[.08,.8,.28];
        }
        if(d===blinds){
          const slat=blinds.slats.find(o=>o.tilt_node===g),lift=fx.lift*.01,b=blinds.lift;
          const offset=(b.raised_y_m-b.lowered_y_m)*lift;
          if(slat)a=mul(a,mul(move(0,(slat.raised_y_m-slat.lowered_y_m)*lift,0),turn(0,fx.tilt*78/85*deg,m.pivots[g])));
          else if(g===b.bottom_rail_node)a=mul(a,move(0,offset,0));
          else if(b.cord_nodes.includes(g)){
            const stretch=move();stretch[5]=1-offset/b.cord_original_length_m;stretch[7]=b.cord_top_y_m*(1-stretch[5]);a=mul(a,stretch);
          }
        }
        if(d===em){
          const k=em.heads.findIndex(o=>g.startsWith(o.side));
          if(k>=0){
            const h=em.heads[k],angles=ui.heads[k];
            a=mul(a,turn(1,angles[0]*deg,m.pivots[h.yaw_node]));
            if(g!==h.yaw_node)a=mul(a,turn(0,angles[1]*deg,m.pivots[h.tilt_node]));
            if(g===h.lens_node&&fx.emergency)glow=[3,2.2,1.4];
          }
          if(g===em.indicators.charge&&s.mains)glow=[0,.95,.16];
          if(g===em.indicators.battery&&fx.emergency)glow=[1,.4,0];
          if(g===em.indicators.fault&&sim.battery<10)glow=[1,.01,0];
          if(g===em.test_button&&fx.press==='test'&&fx.button)a=mul(a,move(0,0,-.001));
        }
        if(d===thermo){
          screen=g===thermo.display.node;
          if(fx.button&&g.toLowerCase()==='button_'+fx.press+'_pivot')a=mul(a,move(0,0,-.0007));
        }
       }
       gl.uniform4f(u.p0,a[0],a[1],a[2],a[3]);gl.uniform4f(u.p1,a[4],a[5],a[6],a[7]);gl.uniform4f(u.p2,a[8],a[9],a[10],a[11]);
       mat(glow,screen,wet,wind);return screen?lcd.texture:null;
     };
     TAVModels.draw(gl,m,bind,u.opacity,null,glass,pose,depth?m.casters:glass?m.transparent:m.solid);
    }
    mat();gl.uniform1f(u.opacity,1);gl.bindTexture(gl.TEXTURE_2D,atlas);
   }
   return {state,gfx,draw,ui,hit,yardVisible,dispose,set switchXL(v){switchXL=v}};
 }catch(e){dispose();throw e}
}

