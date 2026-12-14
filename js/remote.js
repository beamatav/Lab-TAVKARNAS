/* V14 handheld remote: an orthographic front view of the original GLB, with interactive physical-button hotspots. */
window.TAVRemote=(()=>{
 const panel=document.querySelector('#remotePanel'),stage=document.querySelector('#remoteStage'),preview=document.querySelector('#remotePreview'),lcd=document.querySelector('#remoteLCD'),status=document.querySelector('#remoteStatus'),feedbackEl=document.querySelector('#remoteFeedback'),close=document.querySelector('#remoteClose');
 let send=()=>{},dismiss=()=>{},last='',feedbackTimer=0;
 function connect(action,onClose){send=action;dismiss=onClose;}
 close.onclick=()=>dismiss();
 panel.querySelectorAll('[data-ac]').forEach(button=>button.onclick=()=>send(button.dataset.ac));
 function show(){panel.hidden=false;feedbackEl.textContent='Gunakan tombol power atau + / −.';}
 // Both views read the lab's AC state. Only draw the GLB screen decal when powered.
 const lcdNode='Remote_LCD_Texture';
 let desk=null,lastScreen='';
 function bindDesk(gl,model){
   const range=model.ranges.find(r=>r.group===lcdNode);
   if(!range)throw Error('LCD remote tidak ditemukan');
   const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
   desk={gl,range,count:range.count,canvas};
   range.count=0;
   lastScreen='';
 }
 function screen(on,temp){
   const key=on?String(temp):'blank';
   if(lastScreen===key)return;
   lastScreen=key;
   lcd.hidden=!on;
   lcd.innerHTML=on?'<span>❄ COOL</span><strong>'+temp+'<sup>°C</sup></strong><small>FAN AUTO</small>':'';
   panel.querySelector('[data-ac="power"]').setAttribute('aria-pressed',String(on));
   if(!desk)return;
   const {gl,range,count,canvas}=desk;
   range.count=on?count:0;
   if(!on)return;
   const c=canvas.getContext('2d');
   c.fillStyle='#c4cdb9';c.fillRect(0,0,256,256);
   c.fillStyle='#27362f';c.textAlign='center';c.font='bold 26px monospace';
   c.fillText('❄ COOL',128,55);c.fillText('FAN AUTO',128,214);
   c.font='bold 78px monospace';c.fillText(temp+'°C',128,157);
   const prev=gl.getParameter(gl.TEXTURE_BINDING_2D);
   gl.bindTexture(gl.TEXTURE_2D,range.texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
   gl.generateMipmap(gl.TEXTURE_2D);gl.bindTexture(gl.TEXTURE_2D,prev);
 }
 function sync({open,on,temp,aligned}){
   screen(on,temp);
   if(panel.hidden===open)panel.hidden=!open;
   if(!open){last='';return;}
   if(last===aligned)return;
   last=aligned;status.textContent=aligned?'● Sinyal siap':'○ Arahkan ke AC';
   status.classList.toggle('connected',aligned);
 }
 function feedback(message,success=false){feedbackEl.textContent=message;feedbackEl.classList.toggle('ok',success);clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>{feedbackEl.textContent='Power · suhu + / −';feedbackEl.classList.remove('ok');},3000);}
 async function init(){const gl=preview.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)throw Error('Remote preview WebGL unavailable');
  const v='attribute vec3 pos,col;attribute vec2 uv;varying vec3 C;varying vec2 T;void main(){gl_Position=vec4(pos.x/.033,-pos.z/.083,-pos.y*20.0,1.0);C=col;T=uv;}';
  const f='precision mediump float;varying vec3 C;varying vec2 T;uniform sampler2D tex;uniform float opacity;void main(){vec4 p=texture2D(tex,T);if(p.a<.35)discard;gl_FragColor=vec4(p.rgb*C,opacity);}';
  const program=gl.createProgram();for(const [kind,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh);}gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
  const model=await TAVModels.load(gl,'./assets/models/remote.glb',{namedGroups:[lcdNode]});
  function attrs(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,n,off] of [['pos',3,0],['uv',2,12],['col',3,20]]){const i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,off);}}
  preview.width=320;preview.height=805;gl.viewport(0,0,320,805);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);TAVModels.draw(gl,model,attrs,gl.getUniformLocation(program,'opacity'),'fixed');stage.classList.add('model-ready');
  // Preserve the static image even when the browser clears a non-preserved WebGL buffer.
  const snapshot=document.createElement('canvas');snapshot.width=320;snapshot.height=805;snapshot.getContext('2d').drawImage(preview,0,0);const image=new Image();image.alt='Remote GREE tampak depan dari GLB asli';image.src=snapshot.toDataURL('image/png');image.id='remoteSnapshot';preview.replaceWith(image);const lose=gl.getExtension('WEBGL_lose_context');if(lose)lose.loseContext();
 }
 return {bindDesk,connect,show,sync,feedback,init};
})();
