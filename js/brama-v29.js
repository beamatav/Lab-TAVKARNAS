(function(root){
'use strict';
function create(config,storage){
 const {cycle,modes,storageKey}=config;
 let mode=config.defaultMode;
 try{const m=storage?.getItem(storageKey);if(cycle.includes(m))mode=m}catch{}
 // yaw follows V28: zero faces -Z. Avatar local +X points left.
 function offset(p,[x,y,z],yaw){
  const s=Math.sin(yaw),c=Math.cos(yaw);
  return [p[0]-x*c+z*s,p[1]+y,p[2]-x*s-z*c];
 }
 function camera({chest,eyes,yaw,pitch=0,zoom}){
  const m=modes[mode], [lo,hi]=m.pitchRangeDeg;
  const a=Math.max(lo*Math.PI/180,Math.min(hi*Math.PI/180,pitch));
  const optics={near:m.nearPlaneSuggested,fov:m.verticalFovDeg*Math.PI/180};
  if(mode==='eyes')return {...optics,position:eyes.slice(),target:offset(eyes,[0,Math.sin(a),Math.cos(a)],yaw)};
  const target=offset(chest,m.targetOffset,yaw);
  const [x,y,z]=m.localOffset.map((v,i)=>v-m.targetOffset[i]);
  const length=Math.hypot(x,y,z),[min,max]=m.zoomRangeM;
  const r=Math.min(max,Math.max(min,zoom??length));
  const elevation=Math.max(-1.54,Math.min(1.54,Math.asin(y/length)-a));
  const k=r*Math.cos(elevation)/Math.hypot(x,z);
  return {...optics,position:offset(target,[x*k,r*Math.sin(elevation),z*k],yaw),target};
 }
 return {
  asset:quality=>config.assets[quality==='hd'?'hd':'lite'],
  get mode(){return mode},
  cycle(blocked=false){if(!blocked){mode=cycle[(cycle.indexOf(mode)+1)%cycle.length];try{storage?.setItem(storageKey,mode)}catch{}}return mode},
  camera,
  hide(name){return mode==='eyes'&&(modes.eyes.hideMeshes?.includes(name)||modes.eyes.hideMeshPrefixes.some(p=>name.startsWith(p)))},
  seatRoot:(seat,yaw)=>offset(seat,[0,-.4383,.407],yaw),
  motion(speed,backward,running){
   if(speed<.025)return {clip:'Idle',rate:1};
   const [clip,base]=backward?['WalkBack',.541]:running?['Run',2.062]:['Walk',.784];
   return {clip,rate:speed/base};
  }
 };
}
root.BramaV29={create};
})(globalThis);
