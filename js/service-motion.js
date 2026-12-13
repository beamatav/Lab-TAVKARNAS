window.TAVMotion=(()=>{
 const {deskX:X,deskZ:Z}=TAVService, power=TAVPower.state;
 const list=[],lifted=new Float32Array(3),channel={},rot=[0,0],axes=[];
 const flags={lid:false,closed:false,spin:0};
 let held=-1,last=-1,drop=-1,changed=true;
 const lift=[0,0,.103,.104,.095,.146,.119];
 const reach=[0,0,.008,.014,.016,.119,.057];
 function move(name,target,dt,duration){
   let x=channel[name]||0;
   if(x!==target){
     const amount=dt/duration;
     x=channel[name]=target>x?Math.min(x+amount,target):Math.max(target,x-amount);
     changed=true;
   }
   return x;
 }
 function ease(t){return t*t*(3-2*t);}
 function attach(m,id){
   const n=m.nodes.find(o=>o.name===id);
   const group={pivot:n.world.slice(12,15),parts:[]};
   function add(a){group.parts.push(a);for(const k of a.children||[])add(m.nodes[k]);}
   add(n);m[id]=group;
 }
 function init(gl,service){
   for(const model of service.models.values()){
     const m=list[model.id]=model;
     if(!m.nodes)continue;
     for(const n of m.nodes){
       n.rest=n.world.slice();
       if(/^(power_cable|iron_cable|flex_hose)$/.test(n.name))TAVCables.route(gl,m,n);
     }
     m.group={parts:m.nodes,pivot:m.root.slice(12,15)};
     m.sphere[3]+=[0,0,.18,.18,.16,.425,.62,.34][m.id];
   }
   attach(list[7],'Lid_Pivot');
   for(const name of ['Left_Arm','Right_Arm'])attach(list[3],name);
   for(const i of [5,6]){
     const m=list[i];
     for(const name of ['Temperature_Knob','Power_Switch',i===5?'Solder_Handpiece':'Blower_Handpiece'])attach(m,name);
     if(i===6)attach(m,'Airflow_Knob');
     m.byName=new Map(m.nodes.map(n=>[n.name,n]));
   }
   reset();
 }
 // Apply rotations around the GLB bind pivot, then an optional parent pose.
 // Local matrices remain untouched. No cumulative edits to the bind poses.
 const matrix=new Float32Array(16);
 function pose(group,x=0,y=0,z=0,rx=0,ry=0,rz=0,parent=false){
   const p=group.pivot,s=Math.sin(rx),c=Math.cos(rx),a=Math.sin(ry),b=Math.cos(ry),f=Math.sin(rz),g=Math.cos(rz);
   const m=matrix;
   m[0]=b*g+a*s*f;m[1]=c*f;m[2]=-a*g+b*s*f;
   m[4]=-b*f+a*s*g;m[5]=c*g;m[6]=a*f+b*s*g;
   m[8]=a*c;m[9]=-s;m[10]=b*c;
   m[12]=x+p[0];m[13]=y+p[1];m[14]=z+p[2];
   for(const n of group.parts){
     const src=parent?n.world:n.rest;
     for(let j=0;j<=12;j+=4){
       const u=src[j]-(j===12?p[0]:0),v=src[j+1]-(j===12?p[1]:0),w=src[j+2]-(j===12?p[2]:0);
       for(let r=0;r<3;r++)n.world[j+r]=m[r]*u+m[4+r]*v+m[8+r]*w+(j===12?m[12+r]:0);
     }
   }
 }
 function placeDevice(i,dt,plug){
   const m=list[i],blower=i===6,j=i-5;
   const on=ease(move('sw'+i,+power.active[j],dt,.18));
   const angle=move('dial'+i,power.dial[j],dt,.25);
   pose(m.Temperature_Knob,0,0,0,0,0,-angle*.78);
   if(blower)pose(m.Airflow_Knob,0,0,0,0,0,angle*.58);
   pose(m.Power_Switch,0,0,0,blower?-.29*on:0,blower?0:.22*on);
   m.byName.get(blower?'display_lens':'led_lens').glow=on>.01?on*(blower?.65:1.4):power.ready?-.3:0;
   const h=axes[i],dy=lift[i]*(blower?h:.32*h+.68*ease(Math.max(0,(h-.57)/.43)));
   const dz=reach[i]*(blower?h*h:Math.min(h*1.6,1));
   pose(blower?m.Blower_Handpiece:m.Solder_Handpiece,0,dy,dz);
   const flex=m.byName.get(blower?'flex_hose':'iron_cable');
   flex.bend[1]=dy;flex.bend[2]=dz;
   // The two cosmetic plugs dock in order. A raised arc clears the casing.
   const t=ease(Math.min(1,Math.max(0,blower?plug*1.55-.55:plug*1.55)));
   const arc=Math.sin(t*Math.PI);
   const dx=blower?.1*(1-t):0,py=.040*t+.045*arc,pz=blower?0:.111*(1-t);
   const body=m.byName.get('power_plug'),cord=m.byName.get('power_cable');
   const mx=X+(blower?-.214:-.298)+dx,mz=Z-.224+pz;
   // Local -Z exit becomes +X.
   const b=body.world;
   b[0]=0;b[2]=1;b[8]=-1;b[10]=0;
   b[12]=mx-body.rest[14]+(m.root[14]-(blower?.087:.003));
   b[13]=body.rest[13]+py;
   b[14]=mz+(body.rest[12]-(m.root[12]-.092));
   cord.bend[0]=dx;cord.bend[1]=py-.040;cord.bend[2]=pz;
 }
 function animate(dt,force=false){
   if(!force&&!changed&&drop<0)return false;
   const pending=changed;changed=false;
   for(let i=2;i<=6;i++)axes[i]=ease(move(i,+(held===i),dt,.56));
   if(held<0&&last>=0&&axes[last]===0){last=-1;rot[0]=rot[1]=0;}
   for(let i=2;i<=4;i++){
     const h=lifted[i-2]=axes[i];
     const tilt=ease(Math.min(1,h*1.3));
     if(i===3){
       for(const node of list[i].nodes)node.world.set(node.rest);
       const pinch=ease(move('pinch',+flags.closed,dt,.21))*.033;
       pose(list[i].Left_Arm,0,0,0,0,-pinch);
       pose(list[i].Right_Arm,0,0,0,0,pinch);
     }
     const spin=i===4?move('spin',flags.spin,dt,.106):0;
     pose(list[i].group,0,lift[i]*h,reach[i]*h,rot[1]*tilt,rot[0]*tilt+spin,0,i===3);
   }
   pose(list[7].Lid_Pivot,0,0,0,-1.71*ease(move('lid',+flags.lid,dt,.65)));
   const plug=move('plug',+power.plug,dt,.85);
   placeDevice(5,dt,plug);placeDevice(6,dt,plug);
   if(drop>=0){
     drop+=dt;changed=true;
     const token=list[9],t=Math.min(1,drop/.84),w=token.draws[0].world;
     w[12]=X-.839+.12*(1-t);w[13]=.67+.23*t-.89*t*t;w[14]=Z+.132+.21*(1-t)**2;
     w[0]=w[10]=Math.cos(6*t);w[2]=-(w[8]=Math.sin(6*t));
     token.hidden=t===1;
     if(token.hidden){drop=-1;TAVGame.finishDrop();}
   }
   return pending||changed;
 }
 function reset(){
   held=last=drop=-1;flags.lid=flags.closed=false;flags.spin=rot[0]=rot[1]=0;
   for(const name in channel)channel[name]=0;
   list[9].hidden=true;changed=true;animate(0);
 }
 function pickup(i){
   if(held===i){held=-1;flags.closed=false;return true;}
   if(last>=0||i<2||i>6)return false;
   last=held=i;return true;
 }
 function rotate(dx,dy){
   rot[0]+=dx*.012;rot[1]=Math.max(-1.44,Math.min(1.44,rot[1]+dy*.011));changed=true;
 }
 return {list,lifted,init,animate,reset,pickup,rotate,flags,axes,lift,reach,
   get held(){return held;},get busy(){return last>=0&&held===-1;},
   get lidOpen(){return channel.lid===1;},get falling(){return drop>=0;},
   discard(){if(drop<0)drop=0;}};
})();
