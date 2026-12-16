// LAB TAV KARNAS V23. All actions and volumes are local to this virtual scene.
window.TAVUtilities=async function(gl,room,bind,obstacles,dirty,windowModel,desks){
 const files={
   rack:'Rak_Sepatu_Industrial_XL_V23',
   shoes:'Adidas_Handball_Spezial_Midnight_V23_V3_Master',
   freezer:'Freezer_MODENA_Professional_V23',
   stool:'Kursi_Bulat_Charcoal_V23',
   dispenser:'Dispenser_Miyako_WD289HC_V23',
   bottle:'Galon_Air_19L_Transparan_V23_Transmission'
 };
 const assets={};
 let loaded=21;
 for(const [key,file] of Object.entries(files)){
   TAVExperience.progress('Memuat '+file.split('_')[0]+' · '+loaded+'/27',loaded/27);
   assets[key]=await TAVService.loadEnvironment(gl,file);loaded++;
 }
 const {rack,shoes,freezer,stool,dispenser,bottle}=assets;
 const {translate,compose}=TAVService,view=TAVEnvironmentView(gl,room,bind);
 const find=(m,name)=>{
   const n=m.nodes.find(n=>n.name===name);
   if(!n?.world)throw Error('Node tidak tersedia: '+name);
   return n;
 };
 const xyz=m=>[m[12],m[13],m[14]];
 const anchor=(m,name)=>xyz(find(m,name).world);
 const attachment=(parent,m,name)=>compose(parent,find(m,name).world);
 // Scale the local axes first, then place the named anchor in world space.
 const align=(target,model,name,yaw=0,size=1,flip=false)=>{
   const [x,y,z]=anchor(model,name),r=translate(...target,yaw);
   for(let i=0;i<12;i++)r[i]*=Array.isArray(size)?size[i>>2]:size;
   if(flip)for(let i=4;i<12;i++)r[i]*=-1;
   return compose(r,translate(-x,-y,-z));
 };
 // Group descendants without editing glTF transforms or moving a sibling.
 function moving(asset,name){
   const root=find(asset,name),children=new Set();
   function visit(n){children.add(n);for(const id of n.children||[])visit(asset.nodes[id]);}
   visit(root);
   const [x,y,z]=xyz(root.world);
   const pivot=translate(x,y,z),m=translate(0,0,0);
   function rotate(a){
     const c=Math.cos(a),s=Math.sin(a);
     m[5]=m[10]=c;m[6]=s;m[9]=-s;
     m[13]=pivot[13]-y*c+z*s;m[14]=pivot[14]-y*s-z*c;
     return m;
   }
   return {rotate,rest:asset.draws.filter(n=>!children.has(n)),part:asset.draws.filter(n=>children.has(n))};
 }
 function product(out,a,b){
   for(let j=0;j<16;j+=4)for(let r=0;r<4;r++)
     out[j+r]=a[r]*b[j]+a[r+4]*b[j+1]+a[r+8]*b[j+2]+a[r+12]*b[j+3];
   return out;
 }
 const rackScale=[1.32,1.09,1.22],coldScale=1.435,chairScale=1.20,tapScale=1.3664,supportScale=1.344;
 const rackPose=align([-2.2,0,5.067],rack,'Back_Wall_Anchor',0,rackScale);
 const pair=anchor(shoes,'Pair_Placement_Anchor'),positions=[];
 // Keep the original pair size. Leave open spaces on alternating shelves.
 for(const n of [2,4,5,7,10,13,16,19]){
   const slot=xyz(attachment(rackPose,rack,'Shoe_Pair_Slot_'+String(n).padStart(2,'0')));
   positions.push(slot.map((v,i)=>v-pair[i]));
 }
 const copies=view.instances(positions),identity=translate(0,0,0);
 const freezerPose=align([-3.86,0,3.22],freezer,'Back_Wall_Anchor',Math.PI/2,coldScale);
 freezerPose[13]=-coldScale*anchor(freezer,'Floor_Anchor')[1];
 // The six seats follow their monitor centres. Align the last seat with the
 // existing seated workshop viewpoint, leaving its approach clear.
 const chairs=desks.map(d=>[d.x-d.s*.72,0,d.monitorZ]);
 chairs.push([TAVService.deskX-.06,0,TAVService.deskZ+.626]);
 chairs.push([2.68,0,-2.95]);
 const station=[-3.435,0,2.482];
 const chairPose=align([0,0,0],stool,'Floor_Anchor',Math.PI/2,chairScale);
 const stoolPose=align(station,stool,"Floor_Anchor",Math.PI/2,supportScale);
 const chairBatch=view.instances(chairs,true);
 const chairHeight=chairScale*stool.high[1];
 const chairRadius=.212*chairScale;
 function seatHits(x,z){
   const radius=chairRadius+.16;
   for(const p of chairs)if((x-p[0])**2+(z-p[2])**2<radius*radius)return true;
   return false;
 }
 const seat=xyz(attachment(stoolPose,stool,'Dispenser_Anchor'));
 const tapPose=align(seat,dispenser,'Base_Anchor',Math.PI/2,tapScale);
 const mount=xyz(attachment(tapPose,dispenser,'Bottle_Anchor'));
 const jugPose=align(mount,bottle,'Bottle_Mount_Anchor',Math.PI/2,tapScale,true);
 const tapSpot=[seat[0]+.621*tapScale,seat[2]-.03*tapScale,-Math.PI/2,-.14];
 const tapEye=seat[1]+.27*tapScale;
 const lid=moving(freezer,'Lid_Pivot'),lever=moving(dispenser,'Cool_Tap_Lever');
 const lidPose=translate(0,0,0),leverPose=translate(0,0,0);
 const cabinet=xyz(attachment(freezerPose,freezer,'Interaction_Point'));
 const nozzle=xyz(attachment(tapPose,dispenser,'Cool_Water_Visual_Anchor'));
 const cup=xyz(attachment(tapPose,dispenser,'Cup_Anchor'));
 const bubble=xyz(attachment(jugPose,bottle,'Bubble_Anchor'));
 const group=name=>[find(bottle,name)];
 const cap=group('Bottle_Cap'),shell=group('Bottle_Shell'),volume=group('Water_Volume'),surface=group('Water_Surface');
 // Interpolate the radius of the exported liquid profile at the moving waterline.
 const profile=new Map();
 for(const r of volume[0].ranges){
   const m=volume[0].world,v=bottle.vertices;
   for(let i=r.base;i<r.base+r.vertices;i++){
     const k=i*8,x=v[k],y=v[k+1],z=v[k+2];
     const h=m[1]*x+m[5]*y+m[9]*z+m[13];
     const radius=Math.hypot(m[0]*x+m[4]*y+m[8]*z+m[12],m[2]*x+m[6]*y+m[10]*z+m[14]);
     profile.set(h,Math.max(profile.get(h)||0,radius));
   }
 }
 const rings=[...profile].sort((a,b)=>a[0]-b[0]);
 function radiusAt(y){
   for(let i=1;i<rings.length;i++)if(y<=rings[i][0]){
     const a=rings[i-1],b=rings[i];
     return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);
   }
   return rings[rings.length-1][1];
 }
 const mat=cap[0].ranges[0].material;
 const patches=[[freezerPose[12],freezerPose[14],.394*coldScale,.389*coldScale],
   [rackPose[12],rackPose[14],.76*rackScale[0],.223*rackScale[2]]];
 const feet=[];
 for(const name of ['Foot_FL','Foot_FR','Foot_RL','Foot_RR']){
   const f=find(stool,name),r=f.ranges[0],v=stool.vertices;
   let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
   const m=compose(chairPose,f.world);
   for(let i=r.base*8;i<(r.base+r.vertices)*8;i+=8){
     const x=v[i]*m[0]+v[i+1]*m[4]+v[i+2]*m[8]+m[12],z=v[i]*m[2]+v[i+1]*m[6]+v[i+2]*m[10]+m[14];
     minX=Math.min(x,minX);maxX=Math.max(x,maxX);minZ=Math.min(z,minZ);maxZ=Math.max(z,maxZ);
   }
   feet.push([(minX+maxX)/2,(minZ+maxZ)/2]);
 }
 for(const [x,,z] of chairBatch.all){
   patches.push([x,z,chairRadius,chairRadius]);
   for(const [dx,dz] of feet)patches.push([x+dx,z+dz,.039*chairScale,.039*chairScale]);
 }
 patches.push([station[0],station[2],.267,.267]);
 const contacts=view.contacts(patches,mat);
 function updateSeats(){
  chairBatch.mask=-1;
  let i=2;
  for(const [x,,z] of chairs){
   patches[i][0]=x;patches[i++][1]=z;
   for(const [dx,dz] of feet){patches[i][0]=x+dx;patches[i++][1]=z+dz}
  }
  contacts.update();dirty();
 }
 let cold=null;
 const glass=view.lathe([[0,0],[.018,0],[.019,.003],[.024,.077],[.0238,.08],[.0228,.08],[.0219,.078],[.017,.005],[0,.005]],mat);
 const rim=view.lathe([[.0225,.078],[.024,.078],[.024,.08],[.0225,.08]],mat);
 const fill=view.lathe([[0,0],[.017,0],[.0214,1],[0,1]],mat);
 const stream=view.lathe([[.0024,0],[.0019,.5],[.0026,1]],mat,12);
 const bead=view.lathe(Array.from({length:9},(_,i)=>[Math.sin(i*Math.PI/8),-Math.cos(i*Math.PI/8)]),mat,12);
 // Centre the small glass on the drip grid, with the green spout inside the rim.
 const glassPose=translate(cup[0]+.009*tapScale,cup[1]+.00015,cup[2]);
 const flowPose=translate(...nozzle),fillPose=translate(glassPose[12],glassPose[13]+.0052*tapScale,glassPose[14]);
 for(const m of [glassPose,flowPose,fillPose])m[0]=m[5]=m[10]=tapScale;
 const topPose=new Float32Array(jugPose);
 const bubbles=Array.from({length:6},(_,i)=>{
   const pose=translate(...bubble);
   pose[0]=pose[5]=pose[10]=tapScale*(.003+.0013*(i%3));
   return pose;
 });
 // Collision boxes follow the world footprints, including the stool's feet.
 function footprint(asset,pose){
   let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity;
   for(const x of [asset.low[0],asset.high[0]])for(const z of [asset.low[2],asset.high[2]]){
     const X=pose[12]+pose[0]*x+pose[8]*z,Z=pose[14]+pose[2]*x+pose[10]*z;
     left=Math.min(left,X);right=Math.max(right,X);back=Math.min(back,Z);front=Math.max(front,Z);
   }
   return [left,right,back,front];
 }
 const rackBox=footprint(rack,rackPose),rackHeight=rack.high[1]*rackScale[1]+shoes.high[1];
 const rackDepth=rackBox[3]-5;
 obstacles.push(rackBox,footprint(freezer,freezerPose),footprint(stool,stoolPose));
 const dockBounds=[freezerPose[12]-.24,freezerPose[12]+.286,freezerPose[14]+.408,freezerPose[14]+.623];
 const sash=TAVSash(windowModel,-2.2,1.26,5);
 let lidOpen=false,lift=0,pressed=0,hasCup=false,pouring=false,amount=0,phase=0,sound=null;
 let nearLid=false,nearTap=false,nearWindow=false;
 const panel=document.createElement('section');
 panel.id='utilityPanel';panel.hidden=true;panel.setAttribute('aria-label','Interaksi lab');
 panel.innerHTML=`<div id="cupLevel" hidden><span>Gelas</span><progress max="100" value="0" aria-label="Isi gelas"></progress><output>0%</output></div>
 <div class="utilityActions">
 <button type="button" id="lidAction"></button>
 <button type="button" id="windowAction"></button>
 <button type="button" id="waterAction"></button>
 <button type="button" id="utilityReset" aria-label="Atur ulang area" title="Atur ulang area">↺ Reset</button>
 </div>`;
 document.body.append(panel);
 const el=id=>panel.querySelector('#'+id);
 const lidButton=el('lidAction'),tapButton=el('waterAction'),sashButton=el('windowAction'),resetButton=el('utilityReset');
 const meter=el('cupLevel'),bar=meter.querySelector('progress'),pct=meter.querySelector('output');
 let last='',percent=-1;
 function hud(){
   const key=+nearLid+2*nearTap+4*nearWindow+8*lidOpen+16*sash.target+32*hasCup+64*pouring+128*(amount>=1);
   if(key!==last){
     last=key;
     panel.hidden=!nearLid&&!nearTap&&!nearWindow;
     lidButton.hidden=!nearLid;tapButton.hidden=!nearTap;sashButton.hidden=!nearWindow;
     lidButton.textContent=lidOpen?'Tutup freezer':'Buka freezer';
     sashButton.textContent=sash.target?'Tutup jendela':'Buka jendela';
     tapButton.textContent=!hasCup?'Pilih gelas':pouring?'Berhenti':amount>=1?'Gelas penuh':'Isi gelas';
     tapButton.disabled=amount>=1;tapButton.classList.toggle('running',pouring);
     resetButton.hidden=!(nearWindow&&sash.target||nearLid&&lidOpen||nearTap&&hasCup);
     meter.hidden=!nearTap||!hasCup;
   }
   const value=Math.floor(amount*100);
   if(value!==percent){bar.value=value;pct.textContent=value+'%';percent=value;}
 }
 function waterSound(){
   const ctx=TAVAudio.context;
   if(!ctx||TAVAudio.muted||sound)return;
   const hiss=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain();
   const mod=ctx.createOscillator(),depth=ctx.createGain();
   hiss.buffer=TAVAudio.noiseBuffer;hiss.loop=true;
   band.type='bandpass';band.frequency.value=1740;band.Q.value=2.3;
   mod.frequency.value=7.6;depth.gain.value=680;mod.connect(depth).connect(band.frequency);
   gain.gain.value=0;gain.gain.setTargetAtTime(.105,ctx.currentTime,.045);
   hiss.connect(band).connect(gain).connect(TAVAudio.effectsBus);
   hiss.onended=()=>{for(const n of [hiss,mod,band,gain,depth])n.disconnect();};
   hiss.start();mod.start();sound={hiss,gain,mod,ctx};
 }
 function stop(){
   if(!pouring&&!sound)return;
   pouring=false;
   if(sound){
     const {hiss,gain,mod,ctx}=sound;
     gain.gain.setTargetAtTime(0,ctx.currentTime,.014);
     hiss.stop(ctx.currentTime+.08);mod.stop(ctx.currentTime+.08);sound=null;
   }
   hud();dirty();
 }
 function freezerAction(){
   if(!nearLid)return;
   TAVAudio.unlock();lidOpen=!lidOpen;TAVAudio.play('lid');hud();dirty();
 }
 function waterAction(){
   if(!nearTap||amount>=1)return;
   TAVAudio.unlock();
   if(!hasCup){hasCup=true;TAVAudio.play('place');}
   else if(pouring){stop();TAVAudio.play('switch');}
   else {pouring=true;TAVAudio.play('switch');waterSound();}
   hud();dirty();
 }
 function sashAction(){
   if(!nearWindow)return;
   TAVAudio.unlock();sash.toggle();hud();dirty();
 }
 function reset(){
   if(nearTap){stop();amount=0;phase=0;hasCup=false;pressed=0;}
   if(nearLid)lidOpen=false;
   if(nearWindow)sash.toggle(true);
   TAVAudio.play('switch');hud();dirty();
 }
 lidButton.onclick=freezerAction;tapButton.onclick=waterAction;sashButton.onclick=sashAction;resetButton.onclick=reset;
 panel.addEventListener('pointerdown',e=>e.stopPropagation());
 addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 function targets(add){
   if(nearLid){
     add(cabinet,.24*coldScale,freezerAction,22);
     add([freezerPose[12],freezer.high[1]*coldScale,freezerPose[14]],.22*coldScale,freezerAction,22);
   }
   if(nearTap)add(nozzle,.067*tapScale,waterAction,22);
   if(nearWindow){add(sash.handle(),.09,sashAction,25);add(sash.center(),.23,sashAction,25);}
 }
 function tick(dt,x,z,yaw,available){
   const inside=available&&z<4.94&&x< -1.48;
   const sx=Math.sin(yaw),sz=-Math.cos(yaw);
   nearWindow=available&&Math.hypot(x+2.52,z-5)<1.98&&((-2.52-x)*sx+(5-z)*sz)>.12;
   nearLid=inside&&!nearWindow&&Math.hypot(x-cabinet[0],z-cabinet[2])<1.82;
   nearTap=cold?cold.mode()==="water":inside&&!nearWindow&&Math.hypot(x-nozzle[0],z-nozzle[2])<1.72;
   if(!nearTap||document.hidden)stop();
   let changed=sash.update(dt,x,z);
   if(lift!==Number(lidOpen)){
     lift=lidOpen?Math.min(1,lift+dt/.86):Math.max(0,lift-dt/.86);changed=true;
   }
   if(pressed!==Number(pouring)){
     pressed=pouring?Math.min(1,pressed+dt*9):Math.max(0,pressed-dt*9);changed=true;
   }
   if(pouring){
     amount=Math.min(1,amount+dt/3.2);phase+=dt;changed=true;
     if(amount>=1){stop();TAVAudio.play('light');}
   }
   hud();return changed;
 }
 function draw(visible,eye,yaw,pitch,lens,aspect,near,far){
   // The solid part of the entrance wall hides the entire rack from most
   // indoor views. Project its upper/right extremes onto the wall at Z=5.
   // Draw if even a sliver could show through the window or the doorway.
   const t=rackDepth/(rackDepth+Math.max(0,5-eye[2]));
   const blocked=eye[2]<5&&rackHeight+t*Math.max(0,eye[1]-rackHeight)<1.31
     &&rackBox[1]+t*Math.max(0,eye[0]-rackBox[1])<-.85;
   const shoesVisible=!blocked&&visible(-2.2,rackHeight*.5,rackPose[14],1.05);
   const fridgeVisible=visible(freezerPose[12],.68*coldScale,freezerPose[14],.82*coldScale);
   const waterVisible=visible(seat[0],jugPose[13]*.5,seat[2],.755*tapScale);
   const chairsVisible=view.cull(chairBatch,visible,chairHeight/2,Math.hypot(chairHeight/2,chairRadius));
   if(!shoesVisible&&!fridgeVisible&&!waterVisible&&!chairsVisible&&!cold?.held)return;
   view.begin(eye,yaw,pitch,lens,aspect,near,far,phase);
   contacts();
   if(chairsVisible)view.draw(stool,chairPose,null,0,chairBatch);
   if(shoesVisible){
     view.draw(rack,rackPose);
     view.draw(shoes,identity,null,0,copies);
   }
   if(fridgeVisible){
     view.draw(freezer,freezerPose,lid.rest);
     product(lidPose,freezerPose,lid.rotate(-1.48*lift*lift*(3-2*lift)));
     view.draw(freezer,lidPose,lid.part);
   }
   if(waterVisible){
     view.draw(stool,stoolPose);view.draw(dispenser,tapPose,lever.rest);
     product(leverPose,tapPose,lever.rotate(.56*pressed));
     view.draw(dispenser,leverPose,lever.part);
     view.draw(bottle,jugPose,cap);
     const line=rings[0][0]+amount*.052,height=jugPose[13]-line*tapScale;
     const width=radiusAt(line)/rings[0][1];
     topPose[0]=jugPose[0]*width;topPose[2]=jugPose[2]*width;
     topPose[8]=jugPose[8]*width;topPose[10]=jugPose[10]*width;
     topPose[13]=jugPose[13]-amount*.052*tapScale;
     view.glass(height);
     view.faces(gl.FRONT);view.draw(bottle,jugPose,shell,1);
     view.faces(null);
     if(pouring)for(let i=0;i<bubbles.length;i++){
       const b=bubbles[i],t=(phase*.76+i/bubbles.length)%1;
       b[12]=bubble[0]+.014*tapScale*Math.sin(phase*5+i)*t;
       b[13]=bubble[1]+t*(height-bubble[1]-.009);
       b[14]=bubble[2]+.017*tapScale*Math.cos(i*4+phase*3)*t;
       view.draw(bead,b,null,6);
     }
     view.draw(bottle,topPose,surface,3);
     view.faces(gl.BACK);view.draw(bottle,jugPose,volume,2);view.draw(bottle,jugPose,shell,1);
     if(hasCup&&!cold){
       view.faces(gl.FRONT);view.draw(glass,glassPose,null,4);
       view.faces(gl.BACK);
       fillPose[5]=amount*.067*tapScale;
       if(amount>0)view.draw(fill,fillPose,null,7);
       if(pouring){
         flowPose[13]=fillPose[13]+fillPose[5];
         flowPose[5]=nozzle[1]-flowPose[13];
         view.draw(stream,flowPose,null,5);
       }
       view.draw(glass,glassPose,null,4);view.draw(rim,glassPose,null,8);
     }
   }
   cold?.draw(eye,yaw,pitch,lens,aspect,fridgeVisible,waterVisible);view.end();
 }
 return {draw,tick,sash,targets,stop,reset,assets,updateSeats,
   parts:{view,mat,tapScale,glassPose,nozzle,glass,rim,fill,flowPose,stream,freezerPose,coldScale,tapPose,stoolPose,chairPose,chairBatch,lid,lever},
   link(api){
    const i=obstacles.indexOf(dockBounds);
    if(api&&i<0)obstacles.push(dockBounds);
    if(!api&&i>=0)obstacles.splice(i,1);
    cold=api;
   },
   lid(){lidOpen=!lidOpen;TAVAudio.play('lid');dirty()},
   pour(){nearTap=true;waterAction()},
   water(value,held){amount=value;hasCup=held;dirty()},positions,chairs,seatHits,tapSpot,tapEye,instanced:view.instanced,
   get state(){return {lift,lidOpen,hasCup,amount,pouring,pressed,audio:!!sound,window:sash.state};}};
};
