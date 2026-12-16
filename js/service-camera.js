// V21. World coordinates in metres, identical projection to the room pass.
window.TAVCamera=(()=>{
 const {deskX:X,deskZ:Z,layout}=TAVService,M=TAVMotion;
 const view={eye:[0,0,0],yaw:0,pitch:0,lens:1.35},from={eye:[0,0,0]},aim=[0,0,0];
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const saved={eye:[0,0,0]},clamp=(a,l,h)=>Math.max(l,Math.min(a,h));
 let mode=0,id=0,zoom=1,yaw=0,pitch=0,time=1,canvas,transition=.56,arc=0;
 let turn=0,nod=0,sensitivity=1,breath=0;
 function set(next,item,entering=false){
   for(let i=0;i<3;i++)from.eye[i]=view.eye[i];
   from.yaw=view.yaw;from.pitch=view.pitch;from.lens=view.lens;
   arc=entering?0:next===5||mode===3||next===3?.24:.11;
   time=0;transition=entering||next===5?.82:.51;
   mode=next;id=item;zoom=1;
   yaw=turn=mode===2?.56:mode===3?(layout[id]?.[7]||0):0;
   pitch=nod=mode===0?-.70:mode===1?-1.568:mode===2?-1.425:mode===4?-1.435:id===8?-1.0:id===7?-.51:layout[id]?.[6]||-.65;
   if(mode===0)breath=0;
 }
 function start(el,eye,a,b,quick){
   canvas=el;
   for(let i=0;i<3;i++)saved.eye[i]=view.eye[i]=eye[i];
   saved.yaw=view.yaw=Math.atan2(Math.sin(a),Math.cos(a));saved.pitch=view.pitch=b;view.lens=1.35;
   set(quick?3:0,0,true);
 }
 function update(dt){
   const aspect=canvas.clientWidth/canvas.clientHeight;
   const factor=Math.max(1,1.75/aspect),alpha=1-Math.exp(-18*dt);
   yaw+=alpha*(turn-yaw);pitch+=alpha*(nod-pitch);
   if(Math.abs(yaw-turn)<.00008)yaw=turn;
   if(Math.abs(pitch-nod)<.00008)pitch=nod;
   let x=-.035,y=.814,z=.012,r=1.135,lens=2.04,heading=yaw,tilt=pitch;
   if(mode===2){
     x=-.375;z=.1555;y=.811;r=.18;lens=2.84;
     const lifted=M.tip(2);
     if(lifted){x=lifted[0]-X;y=lifted[1]+.005;z=lifted[2]-Z;}
     else if(zoom>1&&!TAVGame.puzzle&&M.held!==3){
       // Keep high magnification centred on the component area or pad rows.
       const f=Math.min(1,zoom-1);
       x+=f*(M.held===5?-.014:.005);z+=f*(M.held===5?.018:-.006);
     }
   }else if(mode===4){
     x=-.335;z=.115;r=.486;lens=1.99;
   }else if(mode===3){
     const item=layout[id];
     if(id===8){x=-.306;y=.828;z=-.178;r=.447;}
     else{
       x=item[2][0]+item[4][0];y=item[2][1]+item[4][1];z=item[2][2]+item[4][2];r=item[5];
       if(id===0){x=-.10;y=.61;r=1.65;}
       if(id===2){r=.135;y=.809;}
       if(id===7){y=.43;r=1.18;}
       if(id===3)r=.205;
       if(id===6){r=.647;z=.082;y=.87;}
       if(id===5){r=.475;z=-.014;y=.839;}
       if(id>=2&&id<=6){
         const t=M.tip(id);
         if(t){
           x=t[0]-X;y=t[1];z=t[2]-Z;
           if(id>=3&&id!==4){x+=.035;y+=.023;z+=.025;r=id===3?.232:.32;}
           if(id===4)y+=.014;
         }else if(M.parking[id]){x+=M.parking[id][0];z+=M.parking[id][1];}
       }
     }
   }
   if(mode===0){
     // Turn about a fixed seated eye rather than orbiting the workbench.
     breath+=dt;
     const rise=reduceMotion.matches?0:Math.sin(breath*1.38)*.00125;
     const seat=window.TAVCamera.seat;aim[0]=seat?.[0]??X-.06;aim[1]=1.275+rise;aim[2]=seat?.[2]??Z+.626;lens=1.515;
   }else if(mode===5){
     for(let i=0;i<3;i++)aim[i]=saved.eye[i];
     heading=saved.yaw;tilt=saved.pitch;lens=1.35;
   }else{
     // Adjust the lens, never push the eye through furnishings on narrow displays.
     aim[0]=X+x-r*Math.sin(yaw)*Math.cos(pitch);
     aim[1]=Math.max(id===7&&mode===3?.63:.88,y-r*Math.sin(pitch));
     aim[2]=Z+z+r*Math.cos(yaw)*Math.cos(pitch);
   }
   if(mode!==5)lens=zoom*lens/factor;
   time=Math.min(1,time+dt/transition);
   const k=time*time*(3-2*time);
   for(let i=0;i<3;i++)view.eye[i]=from.eye[i]+k*(aim[i]-from.eye[i]);
   view.eye[1]+=arc*Math.sin(Math.PI*k);
   view.yaw=from.yaw+k*Math.atan2(Math.sin(heading-from.yaw),Math.cos(heading-from.yaw));
   view.pitch=from.pitch+k*(tilt-from.pitch);
   view.lens=from.lens+k*(lens-from.lens);
 }
 function rotate(dx,dy,look=false){
   if(!look&&mode===3&&M.held===id&&id>=2&&id<=4){M.rotate(dx,dy);return;}
   const bound=mode===0?1.46:mode===1?.7:id===7?.42:id===8?.66:1.52;
   turn=clamp(turn+dx*.005*sensitivity,-bound,bound);
   nod=clamp(nod-dy*.005*sensitivity,-1.566,mode===0?.65:mode===1||mode===4?-.87:mode===2?-1.03:id===8?-.7:id===7?-.42:id<=4?-.54:-.46);
 }
 // The tabletop occludes the rest of the lab only when all four corners
 // fall inside its flat inner area. Keep the original pass near its rear cable.
 const corner=[0,0];
 function tabletopOnly(){
   if(mode!==2||time<1||view.eye[1]<.86)return false;
   for(let k=0;k<4;k++){
     const p=plane(k&1?canvas.clientWidth:0,k&2?canvas.clientHeight:0,.8,corner);
     if(!p||p[0]<X-.579||p[0]>X+.55||p[1]<Z-.18||p[1]>Z+.287)return false;
   }
   return true;
 }
 function plane(px,py,y=.81,out=[0,0]){
   const h=canvas.clientHeight,rx=(2*px-canvas.clientWidth)/h/view.lens,ry=(1-2*py/h)/view.lens;
   const a=Math.cos(view.yaw),b=Math.sin(view.yaw),s=Math.sin(view.pitch),c=Math.cos(view.pitch);
   if(s+c*ry>-.06)return null;
   const t=(y-view.eye[1])/(s+c*ry);
   out[0]=view.eye[0]+(a*rx+b*(c-ry*s))*t;out[1]=view.eye[2]+(b*rx-a*(c-ry*s))*t;return out;
 }
 function project(x,y,z,out=[0,0]){
   const dx=x-view.eye[0],dy=y-view.eye[1],dz=z-view.eye[2];
   const a=dx*Math.cos(view.yaw)+dz*Math.sin(view.yaw),b=dx*Math.sin(view.yaw)-dz*Math.cos(view.yaw);
   const c=Math.cos(view.pitch),s=Math.sin(view.pitch),d=b*c+dy*s;
   const h=canvas.clientHeight,w=canvas.clientWidth;
   if(d<=.014)return null;
   out[0]=w/2+a*h*view.lens/(2*d);out[1]=h/2-(dy*c-b*s)*h*view.lens/(2*d);return out;
 }
 // Broad phase per-node AABBs, narrow phase indexed ray/triangle intersection.
 // Transform the ray into each moving node's local coordinates.
 function prepare(){
   for(const m of M.list)for(const n of m.draws){
     const b=n.bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
     for(const r of n.ranges)for(let i=r.base;i<r.base+r.vertices;i++){
       for(let j=0;j<3;j++){const v=m.vertices[i*8+j];b[j]=Math.min(b[j],v);b[j+3]=Math.max(b[j+3],v);}
     }
     n.centre=[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2];
     n.radius=.5*Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2])+.014;
   }
 }
 const o=[0,0,0],d=[0,0,0];
 function raycast(px,py){
   const h=canvas.clientHeight,rx=(2*px-canvas.clientWidth)/h/view.lens,ry=(1-2*py/h)/view.lens;
   const a=Math.cos(view.yaw),b=Math.sin(view.yaw),s=Math.sin(view.pitch),c=Math.cos(view.pitch);
   const dx=a*rx+b*(c-ry*s),dy=s+c*ry,dz=b*rx-a*(c-ry*s);
   let best=6,id=-1,name='';
   for(const m of M.list){
     if(m.hidden||m.id===9)continue;
     for(const n of m.draws){
       if(n.bend)continue;
       const t=n.world,B=n.bounds;
       let lo=.014,hi=best;
       for(let i=0;i<3;i++){
         const k=4*i;
         o[i]=(view.eye[0]-t[12])*t[k]+(view.eye[1]-t[13])*t[k+1]+(view.eye[2]-t[14])*t[k+2];
         d[i]=dx*t[k]+dy*t[k+1]+dz*t[k+2];
         const l=(B[i]-o[i])/(d[i]||1e-10),r=(B[i+3]-o[i])/(d[i]||1e-10);
         lo=Math.max(lo,Math.min(l,r));hi=Math.min(hi,Math.max(l,r));
       }
       if(lo>hi||lo>=best)continue;
       let hit=best;
       if(n.name==='PCB_Body'||n.name==='Copper_Pads')hit=lo;
       else for(const r of n.ranges)hit=triangles(m.vertices,m.indices,r,hit);
       if(hit<best){best=hit;id=n.name==='power_plug'?8:m.id;name=n.name;}
     }
   }
   return {id,name};
 }
 function triangles(v,ii,r,best){
   const [x,y,z]=d;
   for(let j=r.first;j<r.first+r.count;j+=3){
     const a=8*ii[j],b=8*ii[j+1],c=8*ii[j+2];
     const X=v[b]-v[a],Y=v[b+1]-v[a+1],Z=v[b+2]-v[a+2];
     const u=v[c]-v[a],w=v[c+1]-v[a+1],q=v[c+2]-v[a+2];
     const px=y*q-z*w,py=z*u-x*q,pz=x*w-y*u,D=X*px+Y*py+Z*pz;
     if(Math.abs(D)<1e-12)continue;
     const ax=o[0]-v[a],ay=o[1]-v[a+1],az=o[2]-v[a+2];
     const f=(ax*px+ay*py+az*pz)/D;
     if(f<0||f>1)continue;
     const m=ay*Z-az*Y,n=az*X-ax*Z,p=ax*Y-ay*X;
     const g=(x*m+y*n+z*p)/D;
     if(g<0||g+f>1)continue;
     const t=(u*m+w*n+q*p)/D;if(t>.014&&t<best)best=t;
   }
   return best;
 }
 return {tabletopOnly,view,start,update,set,project,prepare,raycast,rotate,plane,
   get mode(){return mode;},get moving(){return time<1;},get turning(){return turn!==yaw||nod!==pitch;},
   get zoom(){return zoom;},set zoom(v){zoom=clamp(v,.72,2.75);},set sensitivity(v){sensitivity=v;}};
})();
