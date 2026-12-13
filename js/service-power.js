// Game state only. No physical quantities.
window.TAVPower=(()=>{
 const state={plug:false,ready:false,active:[false,false],dial:[0,0]};
 function status(){return !state.plug?'DISCONNECTED':!state.ready?'CONNECTED':state.active.some(Boolean)?'ACTIVE':'STANDBY';}
 function connect(){
   state.plug=!state.plug;state.ready=false;state.active.fill(false);
 }
 function standby(){
   if(!state.plug)return;
   state.ready=!state.ready;state.active.fill(false);
 }
 function toggle(i){if(state.ready)state.active[i-5]=!state.active[i-5];}
 function reset(){state.plug=state.ready=false;state.active.fill(false);state.dial.fill(0);}
 return {state,status,connect,standby,toggle,reset};
})();
