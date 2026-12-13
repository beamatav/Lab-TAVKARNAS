// World-projected feedback only. Tool, cable and component meshes stay in WebGL.
window.TAVEffects=(()=>{
 const G=TAVGame,C=TAVCamera,M=TAVMotion;
 const screen=[0,0];
 const pool=Array.from({length:40},()=>({life:0}));
 let layer,ctx,grain,quality=1,live=0,time=0,ratio=1,marks=[],used=0;
 const cyan='#81eee7',gold='#ffd182',green='#94f5b1';
 function init(host){
   layer=document.createElement('canvas');layer.id='wsFx';layer.setAttribute('aria-hidden','true');
   host.prepend(layer);ctx=layer.getContext('2d');
   grain=document.createElement('canvas');grain.width=grain.height=80;
   const g=grain.getContext('2d'),fill=g.createRadialGradient(40,40,0,40,40,40);
   fill.addColorStop(0,'#eff2f4');fill.addColorStop(.5,'#ebedf07a');fill.addColorStop(1,'#dfe4e800');
   g.fillStyle=fill;g.fillRect(0,0,80,80);
   resize();addEventListener('resize',resize);
 }
 function resize(){
   ratio=Math.min(devicePixelRatio||1,quality===0?1:1.75);
   layer.width=Math.round(innerWidth*ratio);layer.height=Math.round(innerHeight*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);ctx.textBaseline='middle';ctx.textAlign='center';
 }
 function clear(){
   for(const p of pool)p.life=0;
   live=used=time=0;ctx.clearRect(0,0,innerWidth,innerHeight);
 }
 function burst(at,type){
   const smoke=type==='smoke',count=[3,9,17][quality];
   for(let j=0;j<count;j++){
     const p=pool.find(item=>!item.life);if(!p)break;
     live++;p.x=at[0];p.y=at[1]+.003;p.z=at[2];p.kind=type;
     p.a=Math.random()*6.28;p.speed=.45+Math.random()*.55;
     p.max=p.life=(smoke?1.64:.61)*(.78+Math.random()*.42);
     p.lag=smoke?j/count*.46:0;p.r=smoke?7+Math.random()*9:1.1+Math.random()*1.7;
   }
 }
 function particles(dt){
   for(const p of pool){
     if(!p.life)continue;
     if(p.lag>0){p.lag-=dt;continue;}
     p.life=Math.max(0,p.life-dt);if(!p.life){live--;continue;}
     const t=1-p.life/p.max,smoke=p.kind==='smoke',v=t*p.speed;
     const pt=C.project(p.x+.014*Math.sin(p.a+t*2)*v,p.y+(smoke?.048:.016)*v,p.z+.015*Math.cos(p.a)*v,screen);
     if(!pt)continue;
     const x=pt[0],y=pt[1]-v*(smoke?34:6),r=p.r*(smoke?.65+1.8*t:1-t*.74);
     ctx.globalAlpha=Math.sin(Math.PI*t)*(smoke?.32:.93);
     if(smoke)ctx.drawImage(grain,x-r,y-r,r*2,r*2);
     else{ctx.fillStyle=p.kind==='snap'?gold:cyan;ctx.beginPath();ctx.arc(x,y,r,0,6.29);ctx.fill();}
   }
   ctx.globalAlpha=1;
 }
 function arc(x,y,r,color,width=1.5,progress=1){
   ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,6.283*progress-Math.PI/2);
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 }
 function mark(p,index,r,color,label='',active=false,slot=false){
   if(!p||p[0]<-20||p[0]>innerWidth+20||p[1]<0||p[1]>innerHeight)return;
   const x=p[0],y=p[1];
   const m=marks[used]||(marks[used]={});used++;
   m.x=x;m.y=y;m.index=index;m.slot=slot;m.r=r;
   if(active&&quality){ctx.shadowColor=color;ctx.shadowBlur=4;}
   arc(x,y,r,'#052029b0',3.2);arc(x,y,r,color,active?2:1.3);ctx.shadowBlur=0;
   if(label){
     ctx.fillStyle=active?color:'#092730e8';ctx.fill();
     ctx.font='bold '+Math.round(r*1.1)+'px system-ui';ctx.fillStyle=active?'#0b2b30':color;
     ctx.fillText(label,x,y);
   }
 }
 function board(){
   const compact=innerHeight<480,tool=M.held;
   if(G.puzzle){
     for(let i=0;i<4;i++){
       const p=C.project(...G.components[i].now,screen);
       if(!p)continue;
       const x=p[0]+(i===0||i===2?1:-1)*innerHeight*.265,y=p[1]+(i===0?-1:i===3?1:0)*innerHeight*.056;
       ctx.strokeStyle=gold;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(x,y);ctx.stroke();
       mark([x,y],i,compact?13:16,G.done.has(i)?green:gold,G.done.has(i)?'✓':String(i+1),G.done.has(i));
     }
     return;
   }
   if((C.mode===4||C.mode===1)&&(tool===3||TAVPlay.selected===1)){
     for(let i=0;i<G.slots.length;i++){
       let c=null;for(const part of G.components)if(part.slot===i&&part.id!==G.carried){c=part;break;}
       const target=G.carried>=0&&G.destination===i;
       const p=C.project(...G.slots[i],screen);
       const micro=i>=G.microStart;
       const r=micro&&!c&&!target?Math.max(1.25,Math.min(3,innerHeight*.003*C.zoom)):Math.min(10,Math.max(3.2,innerHeight*(C.mode===4?.015:.007)*C.zoom));
       if(micro&&!c&&!target)ctx.globalAlpha=.63;
       mark(p,c&&G.carried<0?c.id:i,r,c?gold:target?green:cyan,r>=5.5&&i<3?String(i+1):'',target,!c||G.carried>=0);ctx.globalAlpha=1;
     }
   }
   if(G.carried>=0){
     mark(C.project(...G.components[G.carried].home,screen),-1,11,gold,'+',G.destination<0,true);
   }else if(C.mode===2||C.mode===4&&[3,5,6].includes(tool)||C.mode===3&&TAVPlay.selected===2){
     for(const c of G.components){
       if(c.status==='COMPLETED'){
         const m=c.padNode.world,p=C.project(m[12],m[13],m[14],screen);
         if(p){ctx.fillStyle=green;ctx.beginPath();ctx.arc(p[0],p[1],3.1,0,6.29);ctx.fill();arc(p[0],p[1],3.1,'#063b3b',1);}
       }
       const point=tool===5?c.padPoint:c.now,focus=G.focus===c.id,ok=G.allowed(c);
       if(tool===5&&c.slot>=0||C.mode===4&&!focus)continue;
       const color=c.status==='COMPLETED'?green:c.status==='LOCKED'?gold:cyan;
       const r=C.mode===4?7:Math.min(14,Math.max(5,innerHeight*.016*C.zoom));
       ctx.globalAlpha=focus?1:ok?.79:.46;
       mark(C.project(...point,screen),c.id,focus?r+2:r*.7,color,'',focus);
     }
     ctx.globalAlpha=1;
   }
   if(![3,5,6].includes(tool)||C.mode===3)return;
   const g=M.goals[tool],p=C.project(g[0],.807,g[2],screen);
   if(!p)return;
   const [x,y]=p;
   arc(x,y,12,'#12212bd0',3);arc(x,y,12,'#fff',1.2);
   ctx.fillStyle='#fff';ctx.fillRect(x-1.5,y-1.5,3,3);
   if(G.job){
     const k=G.job.t/G.job.duration;
     arc(x,y,16,cyan,3,k);
     if(tool===6){
       for(let j=0;j<=quality;j++){
         const u=(k*2+j/3)%1;ctx.globalAlpha=.58*(1-u);
         ctx.save();ctx.translate(x,y);ctx.rotate(time*3+j);ctx.scale(1+u*.22,1-u*.15);
         arc(0,0,12+u*35,cyan,3);ctx.restore();
       }
       ctx.globalAlpha=1;
     }
   }
 }
 function draw(dt){
   time+=dt;used=0;ctx.clearRect(0,0,innerWidth,innerHeight);
   if(!C.moving)board();
   if(live)particles(dt);
 }
 function hit(x,y){
   let result=null,best=Infinity;
   for(let j=0;j<used;j++){
     const m=marks[j],d=Math.hypot(x-m.x,y-m.y);
     if(d<=Math.max(15,m.r+6)&&d<best){best=d;result=m;}
   }
   if(result)result.score=Math.max(45,Math.round(100-best*3.2));
   return result;
 }
 return {init,draw,clear,burst,hit,get live(){return live;},set quality(n){quality=n;resize();}};
})();
