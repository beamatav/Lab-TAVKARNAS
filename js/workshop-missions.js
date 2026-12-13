// Challenges evaluate the same actions as free play. No timer or mandatory order.
window.TAVMissions=(()=>{
 const G=TAVGame,M=TAVMotion;
 const count=pred=>G.components.filter(pred).length;
 const placed=()=>count(c=>c.slot>=0&&c.id!==G.carried);
 const modes=[
   ['Bengkel bebas','Main bebas · Pilih alat di meja',8,()=>count(c=>c.status==='COMPLETED')],
   ['Identifikasi komponen','Cocokkan 4 nama dengan komponen PCB',4,()=>G.done.size],
   ['Penggantian komponen','Pindah ke alas, lalu kembalikan ke PCB',2,()=>count(c=>c.replaced)?2:Math.min(1,placed())],
   ['Pemulihan sambungan','Selesaikan 3 titik dengan 936',3,()=>count(c=>c.status==='COMPLETED')],
   ['Inspeksi PCB','Amati 4 komponen berbeda di Makro',4,()=>G.seen.size],
   ['Pemilahan komponen','Isi tiga slot pertama di sisi atas alas',3,()=>count(c=>c.slot>=0&&c.slot<3&&c.id!==G.carried)],
   ['Tantangan presisi','Bidik 2 titik 936 dengan akurasi ≥90%',2,()=>count(c=>c.precise)],
   ['Organisasi meja','Simpan 2 komponen, pilah token, kembalikan pinset',4,()=>{
     const n=Math.min(2,placed());return n+Number(G.recycled)+Number(n===2&&M.held<0&&!M.busy);
   }]
 ];
 let id=0,won=false,announce;
 function check(){
   const [title,goal,max,value]=modes[id],n=Math.min(max,value());
   if(n<max)won=false;
   if(id&&n===max&&!won){
     won=true;
     TAVAudio.play('win');announce('Tantangan selesai · '+title+' · '+(G.accuracy??100)+'%',true);
   }
   return {title,goal,n,max,won};
 }
 return {modes,check,init(fn){announce=fn;},start(i){id=i;won=false;},get id(){return id;}};
})();
