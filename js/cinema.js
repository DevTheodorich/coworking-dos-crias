/* ============================================================
   Cinema do subsolo, no estilo de sala de cinema de verdade:
   paredes de cortina vermelha com pilares escuros e arandelas,
   forro de placas escuro, poltronas grafite em degraus e luz de degrau.
   Dois modos de luz (tecla L ou o botão na tela): Ambiente e Sessão.
   ============================================================ */
(function(){
const W=window.CWI,T=window.THREE;if(!T||!W||!W.scene)return;
const scene=W.scene,LABY=W.LABY,lin=c=>new T.Color(c).convertSRGBToLinear();
const cvTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
const X0=38,X1=51,Z0=17,Z1=30,H=2.38;   // sala inteira, só poltronas

// cortina vermelha pregueada
const curtain=cvTex(256,64,(g,w,h)=>{for(let x=0;x<w;x++){const f=.5+.5*Math.sin(x/w*Math.PI*2*6);const v=.55+.45*Math.pow(f,1.4);g.fillStyle=`rgb(${120*v+18|0},${14*v+4|0},${18*v+6|0})`;g.fillRect(x,0,1,h)}});
curtain.repeat.set(1.6,1);
// forro de placas escuras
const tiles=cvTex(256,256,(g,w,h)=>{g.fillStyle='#2a2522';g.fillRect(0,0,w,h);for(let k=0;k<1800;k++){g.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},200,${Math.random()*.035})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}
  g.fillStyle='#16120f';g.fillRect(0,0,w,4);g.fillRect(0,0,4,h)});
// brilho da arandela na cortina (some/aparece com o modo de luz)
const glow=cvTex(64,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,2,w/2,h/2,h/2);gr.addColorStop(0,'rgba(255,190,120,1)');gr.addColorStop(.35,'rgba(255,140,70,.45)');gr.addColorStop(1,'rgba(255,120,60,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
glow.wrapS=glow.wrapT=T.ClampToEdgeWrapping;

const curM=new T.MeshStandardMaterial({map:curtain,roughness:.92});
const add=(geo,mat,x,y,z,ry=0,rx=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.receiveShadow=true;scene.add(m);return m};
// paredes de cortina (norte e sul) e fundo da plateia nas laterais da tela
const wN=new T.PlaneGeometry(X1-X0,H);curtain.repeat.set((X1-X0)/1.6,1);
add(wN,curM,(X0+X1)/2,LABY+H/2,Z0+.03,0);add(wN,curM,(X0+X1)/2,LABY+H/2,Z1-.03,Math.PI);
{const side=new T.PlaneGeometry(1.45,H);const wA=new T.PlaneGeometry(5,H),wB=new T.PlaneGeometry(7,H);add(wA,curM,X0+.03,LABY+H/2,19.5,Math.PI/2);add(wB,curM,X0+.03,LABY+H/2,26.5,Math.PI/2);add(side,curM,50.97,LABY+H/2,18.0,-Math.PI/2);add(side,curM,50.97,LABY+H/2,29.0,-Math.PI/2)}
// forro
{const m=add(new T.PlaneGeometry(51.5-37.5,30.5-16.5),new T.MeshStandardMaterial({map:tiles,roughness:.95}),(37.5+51.5)/2,LABY+2.37,(16.5+30.5)/2,0,Math.PI/2);tiles.repeat.set(14/.6,14/.6);
  // grelhas de ar-condicionado
  const vm=new T.MeshStandardMaterial({color:lin('#4a4743'),roughness:.6});for(const [x,z] of [[45.5,20],[48.5,26],[41,24],[39.5,20],[43,27]]){const v=add(new T.BoxGeometry(.7,.03,.4),vm,x,LABY+2.355,z)}}
// pilares escuros com arandela (as luzes de verdade estão em LT.cine)
const pil=new T.MeshStandardMaterial({color:lin('#141416'),roughness:.5}),lampM=new T.MeshStandardMaterial({color:lin('#fff1dc'),emissive:lin('#ffcf9a'),emissiveIntensity:2.4,roughness:.4});
const glowM=new T.MeshBasicMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.85,toneMapped:false});
const sconces=[];
for(const x of [39.4,41.9,44.4,46.9,49.4])for(const [z,s] of [[Z0,1],[Z1,-1]]){
  add(new T.BoxGeometry(.2,H,.07),pil,x,LABY+H/2,z+s*.05);
  const l=add(new T.BoxGeometry(.12,.3,.08),lampM,x,LABY+1.45,z+s*.11);
  const g=add(new T.PlaneGeometry(.75,1.5),glowM,x,LABY+1.45,z+s*.075,s>0?0:Math.PI);g.renderOrder=3;sconces.push(l)}
// degraus das fileiras de trás, com luzinha de degrau
{const rm=new T.MeshStandardMaterial({color:lin('#4a2228'),roughness:.97}),led=new T.MeshStandardMaterial({color:lin('#ffb36b'),emissive:lin('#ffb36b'),emissiveIntensity:1.6});
  const rise=W.CINE_RISE;for(const [x,h] of Object.entries(rise))for(const [z0,z1] of [[18,23],[25,30]]){
    const b=add(new T.BoxGeometry(1,h,z1-z0),rm,+x+.5,LABY+h/2,(z0+z1)/2);b.castShadow=false;
    add(new T.BoxGeometry(.02,.02,z1-z0-.1),led,+x+1.005,LABY+h-.03,(z0+z1)/2)}}

/* ---------- modo de luz ---------- */
const chip=document.createElement('button');chip.id='cineLuz';chip.type='button';
chip.style.cssText='position:absolute;right:16px;top:62px;z-index:44;display:none;background:rgba(24,24,28,.85);color:#fff;border:1px solid rgba(255,200,120,.5);border-radius:12px;padding:8px 12px;font:700 13px Nunito,system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(8px)';
(document.getElementById('stage')||document.body).append(chip);
const ui=()=>{const dk=W.cineLuz==='sessao';chip.textContent=dk?'🎬 Luz: Sessão (L)':'💡 Luz: Ambiente (L)';chip.setAttribute('aria-label',dk?'Luz do cinema em modo sessão, mais escuro. Trocar para ambiente':'Luz do cinema em modo ambiente. Trocar para sessão')};
chip.onclick=e=>{e.currentTarget.blur();W.setCineLuz(W.cineLuz==='sessao'?'ambiente':'sessao')};
window.cwCineLuzUI=ui;ui();
let lastIn=null,lastDk=null;
window.cwCineLuz=(inC,dk)=>{if(inC!==lastIn){chip.style.display=inC?'block':'none';lastIn=inC}
  if(dk!==lastDk){lastDk=dk;lampM.emissiveIntensity=dk?1.3:2.4;glowM.opacity=dk?.5:.85;ui()}};
})();
