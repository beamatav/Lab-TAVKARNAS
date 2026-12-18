// A slot references the exact drawer row. Types, labels and models always come
// from the live organizer. One drawer, one hand or slot, never two owners.
export const CAPACITY=4;
export const STORAGE_KEY='tav.v31.backpack.1';
export const labels={
 Resistor_220:'Resistor 220 Ω', LED_Red:'LED merah', LED_Green:'LED hijau', LED_Blue:'LED biru',
 Diode_Axial:'Dioda aksial', Transistor_TO92:'Transistor TO-92', Capacitor_Ceramic:'Kapasitor keramik',
 IC_DIP8:'IC DIP-8', Push_Button:'Tombol tekan'
};
export function validFloor(x,z){
 // Leave room for the line followers, door swing and corridor walls.
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>3.66||z< -4.65||z>6.7)return false;
 if(Math.abs(x+.45)<2.16&&Math.abs(z-.45)<3.09)return false;
 if(Math.abs(x)<1.12&&z>3.95&&z<5.36)return false;
 return Math.abs(z-5)>.26;
}
export function floorNear({x,z,yaw},free){
 const clear=(a,b)=>validFloor(a,b)&&[[0,0],[.09,0],[-.09,0],[0,.09],[0,-.09]].every(([i,j])=>free(a+i,b+j));
 for(const d of [.89,.64,1.12]){
  for(const angle of [0,.46,-.46,.88,-.88,1.25,-1.25,1.65,-1.65,2.1,-2.1,2.65,-2.65,Math.PI]){
   const a=yaw+angle,X=x+d*Math.sin(a),Z=z-d*Math.cos(a);
   if(clear(X,Z)&&[.33,.58,.8].every(t=>free(x+(X-x)*t,z+(Z-z)*t)))return {x:X,z:Z,a:-a};
  }
 }
 return null;
}
export function standNear(p,free){
 for(const d of [1.04,.8,1.23,.58]){
  for(let j=0;j<16;j++){
   const a=p.a+(j%2?1:-1)*Math.ceil(j/2)*Math.PI/8,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;
   if((z-5)*(p.z-5)>0&&free(x,z)&&free((x+p.x)/2,(z+p.z)/2))return [x,z,-a,-.91];
  }
 }
 return null;
}
export function inventory({hand,find,read,save}){
 const data=read(STORAGE_KEY)||{};
 const slots=Array(CAPACITY).fill(null),seen=new Set();
 const g=data.ground;
 let ground=g&&validFloor(g.x,g.z)&&Number.isFinite(g.a)&&Math.abs(g.a)<1e5?{x:g.x,z:g.z,a:g.a}:null;
 let revision=0,saved=true;
 const stock=id=>typeof id==='string'?find(id):null;
 const hold=r=>{hand.origin=r||null;hand.id=r?.id||null;hand.part=r?.type||null};
 // Cold storage owns the hand if the last session ended with a drink.
 if(!hand.id&&stock(data.hand))hold(stock(data.hand));
 if(Array.isArray(data.slots))for(let i=0;i<CAPACITY;i++){
  const id=data.slots[i];
  if(id!==hand.id&&stock(id)&&!seen.has(id)){slots[i]=id;seen.add(id)}
 }
 function persist(){
  revision++;
  saved=save(STORAGE_KEY,{slots:slots.slice(),hand:hand.part?hand.id:null,ground});
 }
 hand.stowed=seen;hand.persist=persist;
 function transfer(i){
  if(!Number.isInteger(i)||i<0||i>=CAPACITY||hand.id&&!hand.part)return false;
  const picked=stock(slots[i]),held=stock(hand.id);
  if(!picked&&!held||held&&seen.has(held.id))return false;
  if(picked)seen.delete(picked.id);
  slots[i]=held?.id||null;
  if(held)seen.add(held.id);
  hold(picked);persist();return true;
 }
 function place(p){
  if(p!==null&&(!p||!validFloor(p.x,p.z)||!Number.isFinite(p.a)))return false;
  ground=p?{x:p.x,z:p.z,a:p.a}:null;persist();return true;
 }
 return {transfer,place,get slots(){return slots.map(stock)},get count(){return seen.size},
  get revision(){return revision},get saved(){return saved},get ground(){return ground}};
}
