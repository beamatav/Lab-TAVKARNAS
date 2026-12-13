window.TAVMotion=(()=>{
 const {deskX:X,deskZ:Z}=TAVService, power=TAVPower.state;
 const list=[],lifted=new Float32Array(3),channel={},rot=[0,0],axes=[];
 const flags={lid:false,closed:false,spin:0};
 let held=-1,last=-1,drop=-1,changed=true;
 const parking={},anchors=[],tips=[],goals=[],actual=[],angles=[],targets=[];
 const clamp=(x,l,r)=>Math.max(l,Math.min(r,x));
 const lift=[0,0,.103,.104,.095,.146,.119];
 const heights=[0,0,.906,.837,.888,.827,.847];
 const ends=[[.103,.08550,.02685],[.399,.10653,.11215]];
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
     m.sphere[3]+=[0,0,.49,.52,.51,.78,1.05,.34][m.id];
   }
   attach(list[7],'Lid_Pivot');
   for(const name of ['Left_Arm','Right_Arm'])attach(list[3],name);
   for(const i of [5,6]){
     const m=list[i];
     for(const name of ['Temperature_Knob','Power_Switch',i===5?'Solder_Handpiece':'Blower_Handpiece'])attach(m,name);
     if(i===6)attach(m,'Airflow_Knob');
     m.byName=new Map(m.nodes.map(n=>[n.name,n]));
   }
   for(let i=2;i<=6;i++){
     const m=list[i],key=['','',null,'Interaction_Point',null,'Tip_Point','Nozzle_Point'][i];
     const p=anchors[i]=key?m.nodes.find(n=>n.name===key).rest.slice(12,15):m.group.pivot;
     tips[i]=new Float32Array(p);actual[i]=new Float32Array(p);goals[i]=new Float32Array(p);
     const group=i===5?m.Solder_Handpiece:i===6?m.Blower_Handpiece:m.group;
     targets[i]={pivot:p,parts:group.parts};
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
   const flex=m.byName.get(blower?'flex_hose':'iron_cable');
   // Apply the very same pivot rotation to the last ring of each original hose.
   const end=ends[j],p=anchors[i];
   const u=X+end[0]-p[0],v=.8+end[1]-p[1],w=Z+end[2]-p[2];
   position(i);
   for(let k=0;k<3;k++)flex.bend[k]=matrix[k]*u+matrix[k+4]*v+matrix[k+8]*w+tips[i][k]-end[k]-(k===0?X:k===1?.8:Z);
   if(!axes[i])flex.bend.fill(0);
   flex.arch=axes[i]*(blower?.155:.074);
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
 function position(i){
   const t=axes[i],g=targets[i],a=g.pivot,q=actual[i],p=tips[i],spot=parking[i];
   // Withdraw vertically (and out of the 936 holder) before moving across the desk.
   const r=ease(clamp((t-.42)/.58,0,1)),h=ease(Math.min(1,t/.42));
   const arc=(i>=5?.154:i===3?.045:.05)*Math.sin(r*Math.PI);
   p[0]=(a[0]+(spot?.[0]||0))*(1-r)+q[0]*r;
   p[1]=(a[1]+(spot?.[2]||0)+h*lift[i])*(1-r)+q[1]*r+arc;
   p[2]=(a[2]+(spot?.[1]||0)+h*(i>=5?reach[i]:0))*(1-r)+q[2]*r;
   if(i===6){
     // Offset the broad nozzle so the player can see the small marker beneath it.
     p[0]+=.009*r;p[2]-=.007*r;
   }
   const rx=i===5?-.49:i===6?-.79:i===3?-.36:0;
   const ry=i===3?.92:i>=5?1.16:0;
   pose(g,p[0]-a[0],p[1]-a[1],p[2]-a[2],(rx+rot[1])*r,(ry+angles[i])*r+(i===4?channel.spin||0:0),0,i===3);
 }
 function aim(x,z,y){
   const i=held,g=goals[i];if(!g)return;
   const pad=i===2?.053:i===4?.033:0;
   g[0]=clamp(x,X-.553+pad,X-.113-pad);
   g[2]=clamp(z,Z-.031+pad,Z+.262-pad);
   g[1]=y??heights[i];
   // Props parked on the mat reserve clearance for the animated tool.
   if(parking[4]&&i!==4&&Math.hypot(g[0]-X+.247,g[2]-Z-.15)<.071)g[1]=Math.max(g[1],.868);
   if(i!==3&&Math.abs(g[0]-X+(parking[3]?.303:.499))<.031&&Math.abs(g[2]-Z-.15)<.084)
     g[1]=Math.max(g[1],.845);
   changed=true;
 }
 function animate(dt,force=false){
   if(!force&&!changed&&drop<0)return false;
   if(held>=2){
     const a=actual[held],g=goals[held];
     for(let k=0;k<3;k++){
       a[k]+=(g[k]-a[k])*(1-Math.exp(-21*dt));
       if(Math.abs(a[k]-g[k])<.00003)a[k]=g[k];else force=true;
     }
     const d=rot[0]-angles[held];
     if(Math.abs(d)>.001){angles[held]+=d*(1-Math.exp(-18*dt));force=true;}
     else angles[held]=rot[0];
   }
   const pending=changed||force;changed=force&&held>=2;
   for(let i=2;i<=6;i++)axes[i]=ease(move(i,+(held===i),dt,.56));
   if(held<0&&last>=0&&axes[last]===0){last=-1;rot[0]=rot[1]=0;}
   for(let i=2;i<=4;i++){
     lifted[i-2]=parking[i]?1:axes[i];
     if(i===3){
       for(const node of list[i].nodes)node.world.set(node.rest);
       const pinch=ease(move('pinch',+flags.closed,dt,.21))*.033;
       pose(list[i].Left_Arm,0,0,0,0,-pinch);
       pose(list[i].Right_Arm,0,0,0,0,pinch);
     }
     if(i===4)move('spin',flags.spin,dt,.106);
     position(i);
   }
   pose(list[7].Lid_Pivot,0,0,0,-1.71*ease(move('lid',+flags.lid,dt,.65)));
   const plug=move('plug',+power.plug,dt,.85);
   const rocker=list[8].draws[1].world,angle=.215-.43*ease(move('rocker',+power.ready,dt,.18));
   rocker[5]=rocker[10]=Math.cos(angle);rocker[6]=Math.sin(angle);rocker[9]=-rocker[6];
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
   for(let i=2;i<=6;i++){angles[i]=0;delete parking[i];}
   for(const name in channel)channel[name]=0;
   list[9].hidden=true;changed=true;animate(0);
 }
 function pickup(i){
   if(held===i){changed=true;held=-1;flags.closed=false;return true;}
   if(last>=0||i<2||i>6)return false;
   last=held=i;changed=true;rot[0]=rot[1]=angles[i]=0;
   const p=anchors[i],s=parking[i];
   if(i===2||i===4)goals[i].set([p[0]+(s?.[0]||0),i===2?.906:.888,p[2]+(s?.[1]||0)]);
   else aim(X-.324,Z+.191);
   actual[i].set(goals[i]);return true;
 }
 function rotate(dx,dy){
   rot[0]+=dx*.012;
   if(held===3||held>=5)rot[0]=clamp(rot[0],-.98,.54);
   const bound=held===2||held===4?1.44:.17;
   rot[1]=clamp(rot[1]+dy*.011,-bound,bound);changed=true;
 }
 function park(i){
   if(i!==held||i!==3&&i!==4)return;
   if(parking[i])delete parking[i];
   else parking[i]=i===3?[.196,0,0]:[.198,.254,.0048];
   pickup(i);
 }
 return {pose,aim,parking,park,tip:i=>axes[i]>.01?tips[i]:null,goals,list,lifted,init,animate,reset,pickup,rotate,flags,axes,lift,reach,
   get held(){return held;},get busy(){return last>=0&&held===-1;},
   get lidOpen(){return channel.lid===1;},get falling(){return drop>=0;},
   cancelDrop(){drop=-1;list[9].hidden=true;},discard(){if(drop<0)drop=0;}};
})();
