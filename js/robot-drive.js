// Coordinates are the original 512-square mat region of lab.png.
// A raster per lane masks the crossbars/labels and the unused branches.
// The controller reads the raster. It receives no path index or target point.
const driver=(()=>{
 'use strict';
 const dt=1/120, axle=.116, track=.312, tire=.040, reach=.271;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const defaults={speed:58,gain:56,spread:50};
 const bounds={x0:-2.375,x1:1.475,z0:-2.4,z1:3.3};
 const scaleX=510/3.85,scaleZ=510/5.7;
 const finite=Number.isFinite;
 function point(u,v){return {x:bounds.x0+(u-1)/scaleX,z:bounds.z0+(v-1)/scaleZ};}
 function paint(points,pixels){
   const field=new Uint8Array(512*512);
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i];
     const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),z0=Math.min(a.z,b.z),z1=Math.max(a.z,b.z);
     // The lane masks select which branches to follow at crossings. Reject ink
     // gaps in the atlas, except for the white junction rings and finish paint.
     const u0=Math.round(1+(x0-bounds.x0)*scaleX),u1=Math.round(1+(x1-bounds.x0)*scaleX);
     const v0=Math.round(1+(z0-bounds.z0)*scaleZ),v1=Math.round(1+(z1-bounds.z0)*scaleZ);
     const horizontal=v0===v1,valid=new Uint8Array(512);
     for(let m=horizontal?u0:v0;m<=(horizontal?u1:v1);m++){
       const u=horizontal?m:u0,v=horizontal?v0:m;
       if((Math.abs(v-259)<8&&(Math.abs(u-160)<13||Math.abs(u-405)<13))||
          (Math.abs(v-94)<5&&Math.abs(u-250)<5)||(Math.abs(v-68)<5&&Math.abs(u-400)<5))valid[m]=1;
       else for(let j=v-1;j<=v+1;j++)for(let k=u-1;k<=u+1;k++){
         const idx=(j*512+k)*4;
         if(Math.max(pixels[idx],pixels[idx+1],pixels[idx+2])<115)valid[m]=1;
       }
     }
     for(let j=v0-5;j<=v1+5;j++){
       const z=bounds.z0+(j-1)/scaleZ,dz=z-clamp(z,z0,z1);
       if(Math.abs(dz)>.05)continue;
       for(let k=u0-6;k<=u1+6;k++){
         if(!valid[horizontal?clamp(k,u0,u1):clamp(j,v0,v1)])continue;
         const x=bounds.x0+(k-1)/scaleX;
         const dist=Math.hypot(x-clamp(x,x0,x1),dz);
         const n=j*512+k;
         field[n]=Math.max(field[n],Math.round(255*clamp((.036-dist)/.021,0,1)));
       }
     }
   }
   return field;
 }
 // Tight convex footprint around both wheels, tail and sensor bow. This
 // matters at the red finish, close to the last turn of the blue lane.
 const hull=[0,.204,.05,.188,.084,.17,.11,.126,.116,.062,.183,-.075,.183,-.158,.09,-.185,-.09,-.185,-.183,-.158,-.183,-.075,-.116,.062,-.11,.126,-.084,.17,-.05,.188];
 function project(out,x,z,h){
   const c=Math.cos(h),s=Math.sin(h);
   for(let i=0;i<hull.length;i+=2){
     out[i]=x+c*hull[i]+s*hull[i+1];
     out[i+1]=z-s*hull[i]+c*hull[i+1];
   }
 }
 function separated(a,b){
   for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
     const x=a[j+1]-a[i+1],z=a[i]-a[j],edge=a[i]*x+a[i+1]*z;
     let outside=true;
     for(let k=0;k<b.length;k+=2)if(b[k]*x+b[k+1]*z<=edge){outside=false;break;}
     if(outside)return true;
   }
   return false;
 }
 function overlap(a,b){return !separated(a,b)&&!separated(b,a);}
 function drive(robots,pixels){
   if(pixels?.length!==512*512*4)throw Error("Tekstur lintasan tidak tersedia");
   const candidate=new Float64Array(hull.length);
   function collision(r,x,z,h){
     const near=(x-r.x)**2+(z-r.z)**2<.49**2;
     const spawn=(x-r.original.x)**2+(z-r.original.z)**2<.49**2;
     if(!near&&!spawn)return false;
     project(candidate,x,z,h);
     return near&&overlap(candidate,r.body)||spawn&&overlap(candidate,r.spawn);
   }
   const fields=robots.map(r=>paint(r.path,pixels));
   const gates=robots.map(r=>r.path[r.path.length-1]);
   let accumulator=0;
   function tune(r,values){
     if(!values||typeof values!=='object'||Array.isArray(values))return false;
     const keys=Object.keys(values);
     if(!keys.length||!keys.every(k=>Object.hasOwn(defaults,k)&&finite(values[k])&&values[k]>=0&&values[k]<=100))return false;
     Object.assign(r.settings,values);
     // Five virtual optical sectors. The centre follows the original sensor bow.
     const width=(1.13+r.settings.spread*.0036)/20;
     for(let i=0;i<41;i++){r.rayX[i]=Math.sin((i-20)*width)*reach;r.rayZ[i]=Math.cos((i-20)*width)*reach;}
     return true;
   }
   function sense(r){
     const field=fields[r.id],s=Math.sin(r.heading),c=Math.cos(r.heading);
     const a=r.x-axle*s,b=r.z-axle*c;
     const signals=r.sensors;
     signals.fill(0);
     for(let i=0;i<41;i++){
       const x=a+r.rayZ[i]*s-r.rayX[i]*c,z=b+r.rayZ[i]*c+r.rayX[i]*s;
       const u=Math.round(1+(x-bounds.x0)*scaleX),v=Math.round(1+(z-bounds.z0)*scaleZ);
       if(u<0||v<0||u>511||v>511)continue;
       const signal=field[v*512+u]/255;
       if(!signal)continue;
       const k=i/10,j=k|0,f=k-j;
       signals[j]=Math.max(signals[j],signal*(1-f));
       if(j<4)signals[j+1]=Math.max(signals[j+1],signal*f);
     }
     let sum=0,weighted=0;
     for(let i=0;i<5;i++){sum+=signals[i];weighted+=signals[i]*(i-2);}
     r.tracking=sum>.14;
     r.error=r.tracking?weighted/(2*sum):0;
     if(Math.abs(r.error)>.025)r.lastSide=Math.sign(r.error);
   }
   function halt(r,state,note=''){
     r.state=state;r.running=state==='RUNNING';r.left=r.right=r.forward=r.turn=0;
     r.note=note;r.lost=0;r.lease=0;
   }
   function place(r,first){
     Object.assign(r,r.original);
     r.phaseL=r.phaseR=r.time=r.distance=r.onLine=r.laps=r.progress=r.seg=0;
     project(r.body,r.x,r.z,r.heading);
     r.lastSide=1;r.changed=true;
     halt(r,first?'IDLE':'READY');sense(r);
   }
   for(let i=0;i<robots.length;i++){
     const r=robots[i];
     Object.assign(r,{id:i,mode:'AUTO',settings:{},sensors:new Float32Array(5),rayX:new Float32Array(41),rayZ:new Float32Array(41)});
     r.body=new Float64Array(hull.length);
     tune(r,defaults);place(r,true);r.spawn=r.body.slice();
   }
   function set(r,key,v){
     switch(key){
       case 'select':case 'state':return true;
       case 'config':
         if(!tune(r,v))return false;
         sense(r);if(r.state==='IDLE')halt(r,'READY');return true;
       case 'defaults':return set(r,'config',defaults);
       case 'mode':
         if(v!=='AUTO'&&v!=='MANUAL')return false;
         if(v!==r.mode){halt(r,'READY');r.mode=v;}
         return true;
       case 'reset':place(r,false);return true;
       case 'stop':halt(r,'IDLE','Berhenti');return true;
       case 'pause':if(!r.running)return false;halt(r,'PAUSED');return true;
       case 'start':
         if(r.mode!=='AUTO'||r.running)return false;
         if(r.laps)place(r,true);
         halt(r,'RUNNING');return true;
       case 'release':
         if(r.mode!=='MANUAL')return false;
         if(r.running)halt(r,'READY');return true;
       case 'drive':
         if(r.mode!=='MANUAL'||!v||
            ![-1,0,1].includes(v.forward)||![-1,0,1].includes(v.turn)||Object.keys(v).length!==2)return false;
         if(!v.forward&&!v.turn)return set(r,'release');
         r.forward=v.forward;r.turn=v.turn;r.lease=.45;
         r.running=true;r.state='RUNNING';r.note='';return true;
       default:return false;
     }
   }
   function command(id,key,v){
     if(id!==0&&id!==1)return false;
     if(key==='duo'||key==='resetAll'||key==='stopAll'){
       for(const r of robots){
         if(key==='stopAll'){set(r,'stop');continue;}
         set(r,'mode','AUTO');
         if(key==='resetAll')tune(r,defaults);
         place(r,false);
         if(key==='duo')set(r,'start');
       }
       return true;
     }
     return set(robots[id],key,v);
   }
   function single(r,other){

     if(!r.running)return;
     const top=.31+r.settings.speed*.0064;
     let velocity=0,omega=0;
     if(r.mode==='MANUAL'){
       r.lease-=dt;
       if(r.lease<=0){halt(r,'READY');return;}
       velocity=top*r.forward;omega=r.turn*(1.1+.022*r.settings.gain);
     }else if(r.tracking){
       r.lost=0;r.note='';
       const turn=r.error*(1.13+r.settings.spread*.0036);
       velocity=top/(1+1.55*Math.abs(turn));
       omega=(1.68+r.settings.gain*.009)*Math.sin(turn)*velocity/reach;
     }else{
       r.lost+=dt;r.note='Mencari garis';
       if(r.lost>1.45){halt(r,'PAUSED','Garis hilang · geser manual atau reset');return;}
       omega=r.lastSide*(r.lost<.45?1.48:-1.48);
     }
     const alpha=1-Math.exp(-dt*36);
     r.left+=alpha*(clamp(velocity+omega*track/2,-1.2,1.2)-r.left);
     r.right+=alpha*(clamp(velocity-omega*track/2,-1.2,1.2)-r.right);
     const dh=(r.right-r.left)/track*dt,d=(r.left+r.right)*.5*dt;
     const h=r.heading+dh,mid=r.heading+dh*.5;
     const sin=Math.sin(r.heading),cos=Math.cos(r.heading);
     const nx=r.x+d*Math.sin(mid)+axle*(Math.sin(h)-sin);
     const nz=r.z+d*Math.cos(mid)+axle*(Math.cos(h)-cos);
     if(nx<bounds.x0+.244||nx>bounds.x1-.244||nz<bounds.z0+.244||nz>bounds.z1-.244||
        collision(other,nx,nz,h)){
       halt(r,'PAUSED','Batas aman · mundur atau reset');return;
     }
     const gate=gates[r.id];
     const ax=r.x+.2*sin,az=r.z+.2*cos;
     const bx=nx+.2*Math.sin(h),bz=nz+.2*Math.cos(h);
     const crossed=r.id===0?ax<gate.x&&bx>=gate.x&&Math.abs(bz-gate.z)<.14&&Math.sin(h)>.65:
       az>gate.z&&bz<=gate.z&&Math.abs(bx-gate.x)<.105&&Math.cos(h)<-.65;
     project(r.body,nx,nz,h);
     r.x=nx;r.z=nz;r.heading=h;r.time+=dt;r.distance+=Math.abs(d);
     r.phaseL=(r.phaseL+r.left*dt/tire)%(2*Math.PI);
     r.phaseR=(r.phaseR+r.right*dt/tire)%(2*Math.PI);
     r.changed=true;
     sense(r);
     if(r.tracking)r.onLine+=dt;
     r.progress=r.time?100*r.onLine/r.time:0;
     if(crossed&&r.time>.4&&d>0&&!r.laps){
       r.laps=1;r.seg=r.path.length-1;halt(r,'FINISHED','Melewati FINISH');
     }
   }
   function advance(seconds){
     if(!finite(seconds)||seconds<=0)return;
     accumulator+=Math.min(seconds,.15);
     for(let i=0;i<18&&accumulator>=dt-1e-10;i++){
       single(robots[0],robots[1]);single(robots[1],robots[0]);accumulator-=dt;
     }
   }
   function snapshot(r){
     return {id:r.id,x:r.x,z:r.z,heading:r.heading,left:r.left,right:r.right,sensors:Array.from(r.sensors),
       mode:r.mode,state:r.state,settings:{...r.settings},time:r.time,distance:r.distance,laps:r.laps,
       error:r.error,progress:r.progress,note:r.note,tracking:r.tracking};
   }
   return {advance,command,snapshot,robots,release(){for(const r of robots)set(r,'release');}};
 }
 return {drive,point,release:'25p1'};
})();

// V25 module
export default driver;
