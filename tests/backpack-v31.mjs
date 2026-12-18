// Run with Node 22.12 or later. No dependencies, network, or browser storage.
import assert from 'node:assert/strict';
import {inventory,labels,CAPACITY,validFloor,floorNear,standNear} from '../js/pack-state.js';
import {posePack,groundPose} from '../js/pack-view.js';
import {point} from '../js/collection-render.js';
import {organizers} from '../js/desk-drawers.js';
import {readFileSync} from 'node:fs';
import {rig,decode} from '../js/brama-rig.js';

const asset=path=>readFileSync(new URL('../'+path,import.meta.url));
function glb(path){
 const b=asset(path);
 assert.equal(b.toString('ascii',0,4),'glTF');
 assert.equal(b.readUInt32LE(8),b.length);
 return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
}
const model=glb('assets/v31/Tas-TAV-V31.glb');
const pivots=Object.fromEntries(model.nodes.map(n=>[n.name,n.translation]));
assert.deepEqual(Object.keys(pivots).sort(),['Flap','MainPull','Shell','Slider','Straps']);
const opened=posePack({pivots},1);
assert(point(opened.Flap,pivots.Flap).every((v,i)=>Math.abs(v-pivots.Flap[i])<1e-6));
assert(point(opened.Flap,[0,.25,.17])[2]>.30);
assert(Math.abs(point(groundPose({x:2,z:3,a:.7}),[0,0,.08])[2]-3)<1e-6);

globalThis.TAVAudio={play(){}};
const models=Object.fromEntries(['kimplast','kenmaster'].map(key=>[key,
 {ranges:glb('assets/models/'+key+'.glb').nodes.map(n=>({group:n.name}))}]));
const desks=[1,2,3,5,6].map((id,i)=>({id,x:i<3?-3.52:3.52,z:(i%3)*1.85-2.95,s:i<3?-1:1}));
const hand={},live=organizers({desks,models,bag:hand,dirty(){},hint(){},enter(){},
 pose:()=>({mode:'drawer'}),benchAPI:()=>({stock:async id=>({id})})});
const all=new Set();
function hits(d){
 const found=new Map();
 live.register((id,c,h,fn)=>found.set(id,fn),[d.x,1.3,d.z]);return found;
}
for(const d of desks)for(const id of hits(d).keys())if(live.find(id))all.add(id);
assert.equal(all.size,265);
assert.equal(new Set([...all].map(id=>live.find(id).type)).size,9);
for(const t of Object.keys(labels))glb('assets/models/electronics/Individual/'+t+'.glb');
const ids=[...all].filter(id=>id.startsWith('pc1/'));
let data={};
const load=h=>inventory({hand:h,read:()=>data,save:(k,item)=>{data=structuredClone(item);return true},find:live.find});
const bag=load(hand);
for(let i=0;i<=CAPACITY;i++){
 const id=ids[i];hits(desks[0]).get(id)();live.tick(.52);
 await new Promise(resolve=>setImmediate(resolve));
 hits(desks[0]).get(id+'/stock')();assert.equal(hand.id,id);
 const slot=i%CAPACITY;
 assert(bag.transfer(slot));assert(!hits(desks[0]).has(id+'/stock'));
}
assert.equal(hand.id,ids[0]);assert.equal(bag.count,CAPACITY);
const restoredHand={},copy=load(restoredHand);
assert.equal(restoredHand.id,ids[0]);assert.equal(copy.slots[0].id,ids[4]);
assert(!load({id:'cup'}).transfer(1));
assert(!bag.transfer(-1));
hits(desks[0]).get(ids[0]+'/stock')();assert(!hand.id);
assert(bag.transfer(0));assert.equal(hand.id,ids[4]);
assert(!validFloor(0,0));assert(!validFloor(0,4.7));assert(!validFloor(NaN,6));
assert(!floorNear({x:0,z:0,yaw:0},()=>true));
const p=floorNear({x:0,z:6.55,yaw:0},(x,z)=>z<6.82);
assert(p&&bag.place(p));assert.deepEqual(load({}).ground,p);
assert(standNear(p,()=>true));assert(!standNear(p,()=>false));
assert(bag.place(null));assert(!load({}).ground);
data={slots:[ids[1],ids[1],'bad',null],ground:{x:2,z:20,a:0}};
assert.equal(load({}).count,1);assert(!load({}).ground);
const cfg=JSON.parse(asset('assets/player/BramaCamera.json'));
for(const path of Object.values(cfg.assets)){
 const b=asset(path),r=rig(decode(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),cfg),cfg);
 for(const clip of ['Idle','Walk','Run','Reach']){
  r.play(clip);
  for(let i=0;i<40;i++){
   r.step(.025,1);r.evaluate([.18,0,.22],i*Math.PI/20);
   const v=r.socket('Camera_Chest',[0,-.31,-.119]);
   assert(v.every(Number.isFinite)&&v[1]>.64&&v[1]<1.25);
  }
 }
}
console.log('V31.1 OK • GLB, 265 laci, 9 jenis, 4 slot, tukar, pemulihan, lokasi lantai, Brama HD & Ringan');
