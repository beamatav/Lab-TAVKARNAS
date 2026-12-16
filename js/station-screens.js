// Desktop state and host telemetry are sampled without giving a sleeping PC input rights.
function paint(canvas,d,id){
 const c=canvas.getContext('2d'),accent=/^#[\da-f]{6}$/i.test(d.accent)?d.accent:'#71ddd5';
 c.setTransform(canvas.width/1024,0,0,canvas.height/576,0,0);
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
 const text=(str,x,y,size=26,color='white',limit=900)=>{
  c.fillStyle=color;c.font='600 '+size+'px sans-serif';c.fillText(String(str),x,y,limit);
 };
 let bg=c.createLinearGradient(0,0,1024,576);
 bg.addColorStop(0,'#071120');bg.addColorStop(.62,d.wall==='midnight'?'#162949':'#11345d');bg.addColorStop(1,'#071621');
 rect(0,0,1024,576,bg);
 if(d.power!=='on'){
  text('TAV OS',72,278,94);rect(76,306,365,5,accent);
  text(d.power==='locked'?'Sesi terkunci':d.power==='boot'?'Memulai workstation…':'Ketuk layar untuk masuk',76,365,32,accent);
 }else{
  text('TAV OS',500,302,110,'#b1c6de');text('TEKNIK AUDIO VIDEO',510,354,31,accent);
  d.apps.forEach((title,i)=>{
   const x=28+Math.floor(i/4)*145,y=32+(i%4)*119;
   rect(x+22,y,54,54,i%2?'#117976':'#2560a1');text(title.slice(0,2),x+30,y+37,26);
   text(title,x,y+82,18,'white',133);
  });
  if(d.app){
   const light=d.theme==='light',x=d.maximized?0:60,y=d.maximized?0:25;
   rect(x,y,1024-2*x,526-y*2,light?'#f2f5f8':'#101c2c');rect(x,y,1024-2*x,60,'#203755');
   text(d.title,x+25,y+41,30);text('–     □     ×',856-x,y+39,26,accent);
   const color=light?'#172734':'#ebf6ff';
   let rows=d.lines,art=d.art;
   if(d.robot){
    const r=d.robot;rows=r.robots.flatMap((o,i)=>[(i?'BIRU':'MERAH')+'    '+o.state+'  /  '+o.mode,
     o.time.toFixed(1)+' s    '+o.distance.toFixed(2)+' m    '+o.laps+' lap',
     'L '+Math.round(o.left*100)+'    R '+Math.round(o.right*100),'Sensor  '+o.sensors.map(v=>Math.round(v*100)/100).join('  '),'']);
   }else if(d.env){
    const {settings:s,telemetry:t}=d.env;
    rows=[String(100+Math.floor(s.minutes/60)).slice(-2)+':'+String(100+Math.floor(s.minutes%60)).slice(-2)+'    '+s.weather.toUpperCase(),
     t.temp.toFixed(1)+' °C    '+t.humidity.toFixed(0)+' % RH',s.mains?'Daya normal':'Darurat',
     'AC  '+(s.ac?s.setpoint+' °C':'OFF')+'     Kipas  '+s.fan,'Lampu   '+s.zones.map(v=>v?'ON':'–').join('   '),'Kisi   '+s.blindLift+'%','Energi virtual  '+t.energy.toFixed(4)+' kWh'];
   }else if(d.jobs){
    rows=[...d.jobs.flatMap((j,i)=>[i?'Kingroon KP3S':'Creality Ender 3',j?j.status+'   '+Math.round(j.elapsed/Math.max(.001,j.duration)*100)+' %':'Siap',j?.name||j?.model||'']),...rows];
   }
   let max=900-2*x;
   if(art?.width>0&&art.height>0){
    const w=Math.min(370,288*art.width/art.height);
    try{c.drawImage(art,990-x-w,107,w,w*art.height/art.width);max=925-2*x-w}catch{}
   }
   let line=0;
   for(const row of rows){
    const n=Math.floor(max/16);
    for(let i=0;i<Math.max(1,row.length)&&line<10;i+=n){
     text(row.slice(i,i+n),x+26,y+104+line*37,26,line===0&&!light?accent:color,max);line++;
    }
   }
  }
 }
 rect(0,526,1024,50,'#081321');text(id==='guru'?'GURU':'PC 0'+id.slice(-1),22,560,25,accent);
 text(d.windows.map(([name,min])=>min?'['+name+']':name).join('   /   '),155,558,21,'white',688);
 text(d.time||'KARNAS',884,559,21);
}
export function screens(gl,computers,stations,bind,dirty){
 const cv=document.createElement('canvas'),tex=new Map();
 const points=[],buffer=gl.createBuffer();
 const quad=(x,y,z,w,h,a)=>{
  const row=points.length/8;
  for(const [u,v] of [[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]])
   points.push(x+Math.cos(a)*(u-.5)*w,y+(.5-v)*h,z-Math.sin(a)*(u-.5)*w,u,v,...(w<.05?[0,0,0]:[1,1,1]));
  return row;
 };
 for(const s of stations){
  // LCD_flat_surface and Screen_LCD, size of the front surface in world metres.
  const [x,y,z]=s.screen;
  s.rect=quad(x,y,z,s.w,s.h,s.angle);
  s.key=quad(...s.button,.028,.012,s.angle);
 }
 const prev=gl.getParameter(gl.ARRAY_BUFFER_BINDING);
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,prev);
 let at=0;
 function update(t,eye,visible){
  const hd=TAVExperience.quality==='hd',width=hd?1024:512;
  const due=t>=at;
  if(due)at=t+(hd?145:310);
  for(const s of stations){
   const id=s.id,r=tex.get(id)||{};
   if(!visible(...s.screen,.42)){r.next=0;continue}
   if(!due&&r.next)continue;
   const d=computers.preview(id);
   if(!d){if(r.on){r.on=false;dirty()}continue}
   if(r.next>t&&r.width===width&&r.on)continue;
   const near=Math.hypot(s.screen[0]-eye[0],s.screen[2]-eye[2])<2.5;
   r.next=t+(near?130:630);
   const key=JSON.stringify({...d,art:null,width});
   if(r.key===key&&r.on&&!d.art)continue;
   if(cv.width!==width){cv.width=width;cv.height=width*9/16}
   paint(cv,d,id);
   const prev=gl.getParameter(gl.TEXTURE_BINDING_2D);
   try{
    if(!r.texture){
     r.texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,r.texture);
     for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
     for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    }else gl.bindTexture(gl.TEXTURE_2D,r.texture);
    if(r.width!==width)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);
    else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,cv);
    Object.assign(r,{width,key,on:true,revision:(r.revision||0)+1});tex.set(id,r);dirty();
   }finally{gl.bindTexture(gl.TEXTURE_2D,prev)}
  }
 }
 function draw(gfx,visible,atlas){
  bind(buffer);gfx.mat(undefined,true);
  for(const s of stations){
   if(!visible(...s.screen,.42))continue;
   const r=tex.get(s.id);
   if(r?.on){gl.bindTexture(gl.TEXTURE_2D,r.texture);gl.drawArrays(gl.TRIANGLES,s.rect,6)}
   gl.bindTexture(gl.TEXTURE_2D,atlas);gfx.mat(r?.on?[.10,.91,.60]:[.35,.04,.01]);
   gl.drawArrays(gl.TRIANGLES,s.key,6);gfx.mat(undefined,true);
  }
  gfx.mat();
 }
 return {update,draw,reset(){at=0;for(const r of tex.values()){r.next=0}},
  dispose(){gl.deleteBuffer(buffer);for(const t of tex.values())gl.deleteTexture(t.texture);tex.clear()}};
}
