window.TAVCamera=(()=>{
 const {deskX:X,deskZ:Z,layout}=TAVService,M=TAVMotion;
 const view={eye:[0,0,0],yaw:0,pitch:0,lens:1.35},from={eye:[0,0,0]},aim=[0,0,0];
 let mode=0,id=0,zoom=1,yaw=0,pitch=0,time=1,canvas,transition=.56,arc=0;
 const clamp=(a,l,h)=>Math.max(l,Math.min(a,h));
 function set(next,item,entering=false){
   from.eye.splice(0,3,...view.eye);from.yaw=view.yaw;from.pitch=view.pitch;from.lens=view.lens;
   arc=entering?0:(item!==id||mode<2||next<2)?.18:.04;
   time=0;transition=entering?.85:.55;
   mode=next;id=item;zoom=1;
   yaw=mode<2?0:(layout[id]?.[7]||0);
   pitch=mode===0?-.77:mode===1?-1.565:mode===2?-.95:id===8?-1.0:id===7?-.51:layout[id][6];
   if(mode===2&&id===7)pitch=-.76;
   if(TAVGame.puzzle){yaw=.56;pitch=-1.38;}
 }
 function start(el,eye,a,b,quick){
   canvas=el;view.eye.splice(0,3,...eye);view.yaw=Math.atan2(Math.sin(a),Math.cos(a));view.pitch=b;view.lens=1.35;
   set(quick?3:0,0,true);
 }
 function update(dt){
   const aspect=canvas.clientWidth/canvas.clientHeight;
   const factor=Math.max(1,1.88/aspect);
   let x=0,y=.81,z=.01,r=mode===0?1.12:1.01;
   if(mode>=2){
     const item=layout[id];
     if(id===8){x=-.306;y=.828;z=-.178;r=.447;}
     else{
       x=item[2][0]+item[4][0];y=item[2][1]+item[4][1];z=item[2][2]+item[4][2];r=item[5];
       if(id===0){x=-.10;y=.61;r=1.65;}
       if(id===2){r=.132;y=.809;}
       if(id===7){y=.43;r=1.18;}
       if(id===3)r=.181;
       if(id===6){r=.647;z=.082;y=.87;}
       if(id===5){r=.475;z=-.014;y=.839;}
       if(id>=2&&id<=6){
         const h=M.axes[id]||0;
         if(id<5){y+=M.lift[id]*h;z+=M.reach[id]*h;}
         else{y+=M.lift[id]*h*.65;z+=M.reach[id]*h*.6;r+=.084*h;}
       }
     }
     if(mode===2)r*=id===0?.87:1.26;
     if(TAVGame.puzzle){r=.151;z+=.002;}
   }
   time=Math.min(1,time+dt/transition);
   const k=time*time*(3-2*time);
   r*=factor;
   aim[0]=X+x-r*Math.sin(yaw)*Math.cos(pitch);
   aim[1]=y-r*Math.sin(pitch);
   aim[2]=Z+z+r*Math.cos(yaw)*Math.cos(pitch);
   for(let i=0;i<3;i++)view.eye[i]=from.eye[i]+k*(aim[i]-from.eye[i]);
   view.eye[1]+=arc*Math.sin(Math.PI*k);
   view.yaw=from.yaw+k*(yaw-from.yaw);
   view.pitch=from.pitch+k*(pitch-from.pitch);
   view.lens=from.lens+k*(2.04*zoom-from.lens);
   return time<1||k<1;
 }
 function rotate(dx,dy){
   if(mode===3&&M.held===id&&id>=2&&id<=4&&!TAVGame.puzzle){M.rotate(dx,dy);return;}
   if(TAVGame.puzzle)return;
   const bound=id===7?.42:mode<2?.55:id===8?.66:1.4;
   yaw=clamp(yaw+dx*.006,-bound,bound);
   pitch=clamp(pitch-dy*.006,-1.565,mode<2?-.43:id===8?-.54:id===7?-.42:id===4?-.45:id===2||id===3?-.38:-.29);
 }
 function project(x,y,z){
   const dx=x-view.eye[0],dy=y-view.eye[1],dz=z-view.eye[2];
   const a=dx*Math.cos(view.yaw)+dz*Math.sin(view.yaw),b=dx*Math.sin(view.yaw)-dz*Math.cos(view.yaw);
   const c=Math.cos(view.pitch),s=Math.sin(view.pitch),d=b*c+dy*s;
   const h=canvas.clientHeight,w=canvas.clientWidth;
   return d<=.014?null:[w/2+a*h*view.lens/(2*d),h/2-(dy*c-b*s)*h*view.lens/(2*d)];
 }
 // Broad phase per-node AABBs, narrow phase indexed ray/triangle intersection.
 // Transform the ray into each moving node's local coordinates.
 function prepare(){
   for(const m of M.list)for(const n of m.draws){
     const b=n.bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
     for(const r of n.ranges)for(let i=r.base;i<r.base+r.vertices;i++){
       for(let j=0;j<3;j++){const v=m.vertices[i*8+j];b[j]=Math.min(b[j],v);b[j+3]=Math.max(b[j+3],v);}
     }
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
 return {view,start,update,set,project,prepare,raycast,rotate,get mode(){return mode;},get moving(){return time<1;},
   get zoom(){return zoom;},set zoom(v){zoom=clamp(v,.78,TAVGame.puzzle?1.24:2.35);}};
})();
