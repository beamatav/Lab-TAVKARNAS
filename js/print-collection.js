// Slot ownership lives here. No JSON or DOM markup is trusted as a mesh or a URL.
window.TAVCollection=function(gl,notify,obstacles){
 const C=TAVCatalog,key='lab-tav.v22.collection.1',slots=[],ids=new Set();
 const desk=[-2.86,-4.36,-Math.PI/2,.14];
 for(let i=0;i<9;i++)slots.push({at:[-3.853,1.646,-4.367],item:null});
 let rack=null;
 let held=null,restoring=false,unsaved=false;
 function save(){
   try{
     const items=[];
     slots.forEach(({item},slot)=>{if(item)items.push({slot,id:item.id,config:item.c});});
     localStorage.setItem(key,JSON.stringify({schema:1,items}));
     unsaved=false;
   }catch{unsaved=true;notify('Penyimpanan dibatasi · Koleksi hanya untuk sesi ini');}
 }
 async function restore(){
   if(restoring||rack)return;
   restoring=true;
   try{
     try{
       rack=await TAVPrintShelf(gl,slots,obstacles);
     }catch(error){
       // Preserve access to saved items if the GLB fails to download.
       console.warn('Rak hasil 3D',error);
       desk.splice(0,4,-2.58,-3.45,-Math.PI/2,-.72);
       slots.forEach((s,i)=>s.at=[-3.52+Math.floor(i/3)*.162,.83015,-3.23-i%3*.229]);
       notify('Rak gagal dimuat · Koleksi di meja PC pojok. Muat ulang untuk mencoba lagi.');
     }
     const raw=localStorage.getItem(key);
     if(!raw)return;
     const data=JSON.parse(raw);
     if(data.schema!==1||!Array.isArray(data.items))throw Error('Format');
     for(const v of data.items.slice(0,slots.length)){
       if(!v||!Number.isInteger(v.slot)||!slots[v.slot]||slots[v.slot].item||typeof v.id!=='string'||!/^p[\w-]{1,75}$/.test(v.id)||ids.has(v.id)||!C.valid(v.config))continue;
       try{
         const asset=await C.prepare(gl,C.specs.findIndex(s=>s.id===v.config.model));
         const item=C.make(gl,asset,v.config);item.id=v.id;ids.add(v.id);slots[v.slot].item=item;
       }catch{notify('Sebagian koleksi gagal dimuat · Coba muat ulang');}
     }
   }catch{notify('Data koleksi tidak terbaca · Lab tetap bisa dimainkan');}
   finally{restoring=false;}
 }
 function accept(item){
   if(restoring||!item||held||ids.has(item.id))return false;
   ids.add(item.id);held=item;return true;
 }
 function take(i){
   const s=slots[i];if(restoring||held||!s?.item)return false;
   held=s.item;s.item=null;save();return true;
 }
 function place(i){
   const s=slots[i];if(restoring||!held||!s||s.item)return false;
   s.item=held;held=null;save();return true;
 }
 function remove(which){
   if(restoring)return;
   function free(v){if(v){ids.delete(v.id);C.dispose(gl,v);}}
   if(which==='all'||which==='held'){free(held);held=null;}
   slots.forEach((s,i)=>{if(which==='all'||which===i){free(s.item);s.item=null;}});
   save();
 }
 function render(view,visible,marked,near){
   if(rack&&visible(...rack.center,.56))view.draw(rack,rack.matrix,1,near?.085:0);
   for(let i=0;i<slots.length;i++){
     const {item,at}=slots[i];
     if(!item||!visible(...at,.17))continue;
     const accent=i===marked?.15:0;
     if(rack)rack.drawItem(view,item,at,accent);
     else view.draw(item,view.flat(item,...at,Math.PI/2),1,accent);
   }
 }
 return {slots,get interaction(){return rack?.interaction;},get title(){return rack?'Rak hasil 3D':'Pajangan PC pojok';},get mounted(){return !!rack;},desk,restore,accept,take,place,remove,render,get held(){return held;},get busy(){return restoring;},get unsaved(){return unsaved;},get count(){return ids.size-Number(!!held);}};
};
