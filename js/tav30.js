(function(root){
const valid=n=>Number.isInteger(n)&&n>=1&&n<=40;
const slots=Array.from({length:40},(_,i)=>({number:i+1,center:[-.189+.042*(i%10),.014+.191*(3-Math.floor(i/10))+.0817,.073],yaw:Math.PI/2}));
function create(storage){
 const key='tav.v30.phone.slot';
 let open=false,slot=0;
 try{let n=Number(storage?.getItem(key));if(valid(n))slot=n}catch{}
 return {
  get open(){return open},get slot(){return slot},get available(){return !slot},
  toggle(){return open=!open},
  tap(n,occupied=false){
   if(!open||!valid(n)||occupied||(slot&&slot!==n))return false;
   slot=slot?0:n;
   try{storage?.setItem(key,String(slot))}catch{}
   return true
  }
 }
}
root.TAV30={create,slots,items:[
 ['AHM-2025','Juara 1 • AHM Best Student 2025','Tingkat Provinsi Jawa Barat',[3.46,.9775,1.87]],
 ['STEAMpreneur-2026','Terbaik 2 Nasional • Kategori IT','Sayembara STEAMpreneur SMK 2026',[3.44,.9775,2.11]],
 ['AHM-2026','Juara 2 • AHM Best Student 2026','Regional Jawa Barat • Moch. Brama Reksa Wijaya',[3.46,.9775,2.37]],
 ['Kapal','Miniatur kapal laut','Koleksi Lab TAV',[3.46,.5575,2.13]]
],locker:[-1.19,.89,4.936],switchScale:1.6}
})(globalThis)
