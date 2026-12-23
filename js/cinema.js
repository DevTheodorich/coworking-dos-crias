/* ============================================================
   Cinema do subsolo, versão "Cine Pixel": tudo desenhado em
   pixel art (texturas pequenas ampliadas sem borrar).
   Paredes de papel de parede noturno com estrelinhas, rodapé
   de madeira rosada, cortinas de pixel do lado da tela, teto
   de céu estrelado que brilha, carpete ameixa com losangos,
   pilares dourados, degraus acarpetados com luz de degrau.
   Dois modos de luz (tecla L ou o botão na tela): Ambiente e Sessão.
   ============================================================ */
(function(){
const W=window.CWI,T=window.THREE;if(!T||!W||!W.scene)return;
const scene=W.scene,LABY=W.LABY,lin=c=>new T.Color(c).convertSRGBToLinear();
// textura de pixel: desenha numa grade pequena e amplia sem suavizar
const pxTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h,(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.generateMipmaps=false;return t};
const cvTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const X0=38,X1=51,Z0=17,Z1=30,H=2.38,WB=.75;   // WB = altura do rodapé de madeira
const star=(px,x,y,c)=>{px(x,y,c);px(x-1,y,c);px(x+1,y,c);px(x,y-1,c);px(x,y+1,c)};

// papel de parede noturno: listras e estrelinhas
const wall=pxTex(32,32,(g,w,h,px)=>{g.fillStyle='#3b2f6b';g.fillRect(0,0,w,h);g.fillStyle='#45387a';for(let x=0;x<w;x+=8)g.fillRect(x,0,3,h);
  star(px,5,6,'#ffe08a');star(px,21,18,'#ff9ec4');px(13,27,'#ffffff');px(28,4,'#ffffff');px(10,15,'#b9a8ff');px(26,29,'#ffe08a');px(2,22,'#b9a8ff')});
// rodapé de madeira rosada com painéis
const wood=pxTex(32,16,(g,w,h,px)=>{g.fillStyle='#c46a7f';g.fillRect(0,0,w,h);g.fillStyle='#d98799';g.fillRect(2,3,12,10);g.fillRect(18,3,12,10);g.fillStyle='#a8566a';g.fillRect(2,12,12,1);g.fillRect(18,12,12,1);g.fillRect(13,3,1,10);g.fillRect(29,3,1,10);
  g.fillStyle='#f2c14e';g.fillRect(0,0,w,2);g.fillStyle='#8a4256';g.fillRect(0,h-1,w,1)});
// cortina de pixel (dobras em 4 tons)
const curtain=pxTex(16,8,(g,w,h,px)=>{const sh=['#7a1f3d','#a82a50','#d23a63','#ff5c84','#d23a63','#a82a50','#7a1f3d','#5e1730'];for(let x=0;x<w;x++){g.fillStyle=sh[x%8];g.fillRect(x,0,1,h)}g.fillStyle='#f2c14e';g.fillRect(0,0,w,1)});
// teto: céu estrelado (as estrelas brilham pela emissiveMap)
const skyC=pxTex(64,64,(g,w,h,px)=>{g.fillStyle='#241b4a';g.fillRect(0,0,w,h);g.fillStyle='#2b2156';for(let i=0;i<14;i++)g.fillRect((i*23)%64,(i*37)%64,6,3)});
const skyE=pxTex(64,64,(g,w,h,px)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const R=(i)=>((i*9301+49297)%233280)/233280;
  for(let i=0;i<46;i++){const x=R(i)*64|0,y=R(i+99)*64|0,c=['#ffffff','#ffe08a','#ff9ec4','#b9a8ff'][i%4];if(i%9===0)star(px,x,y,c);else px(x,y,c)}
  // luinha
  g.fillStyle='#fff3c4';g.fillRect(40,10,6,6);g.fillRect(39,11,8,4);g.fillStyle='#000';g.fillRect(43,9,5,5)});
// carpete ameixa com losangos e pontinhos de pipoca
const carpet=pxTex(16,16,(g,w,h,px)=>{g.fillStyle='#5a2a5e';g.fillRect(0,0,w,h);g.fillStyle='#6e3474';for(let i=0;i<8;i++){g.fillRect(8-i,i,1,1);g.fillRect(8+i,i,1,1);g.fillRect(i,8+i,1,1);g.fillRect(15-i,8+i,1,1)}
  px(8,8,'#ffe08a');px(0,0,'#ffe08a');px(4,12,'#ff9ec4');px(12,4,'#ff9ec4')});
// pilar dourado
const gold=pxTex(8,16,(g,w,h,px)=>{const sh=['#8a6420','#c9962f','#f2c14e','#ffe08a','#f2c14e','#c9962f','#a87a26','#8a6420'];for(let x=0;x<w;x++){g.fillStyle=sh[x];g.fillRect(x,0,1,h)}g.fillStyle='#ffe08a';g.fillRect(0,0,w,1);g.fillRect(0,h-2,w,1)});
// brilho da arandela (esse fica suave de propósito, é luz)
const glow=cvTex(64,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,2,w/2,h/2,h/2);gr.addColorStop(0,'rgba(255,214,150,1)');gr.addColorStop(.35,'rgba(255,170,190,.45)');gr.addColorStop(1,'rgba(255,140,200,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
glow.wrapS=glow.wrapT=T.ClampToEdgeWrapping;

const M=(map,o={})=>new T.MeshStandardMaterial(Object.assign({map,roughness:.95},o));
const add=(geo,mat,x,y,z,ry=0,rx=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.receiveShadow=true;scene.add(m);return m};
// uma parede = papel de parede em cima + rodapé de madeira embaixo (tamanho do pixel igual em toda a sala)
const PXM=.03;   // ~3 cm por pixel de textura
function wallAt(len,x,z,ry,mapW=wall){const tw=mapW.clone();tw.needsUpdate=true;tw.repeat.set(len/(32*PXM),(H-WB)/(32*PXM));
  add(new T.PlaneGeometry(len,H-WB),M(tw),x,LABY+WB+(H-WB)/2,z,ry);
  const tb=wood.clone();tb.needsUpdate=true;tb.repeat.set(len/(32*PXM),1);add(new T.PlaneGeometry(len,WB),M(tb),x,LABY+WB/2,z,ry)}
wallAt(X1-X0,(X0+X1)/2,Z0+.03,0);wallAt(X1-X0,(X0+X1)/2,Z1-.03,Math.PI);
wallAt(5,X0+.03,19.5,Math.PI/2);wallAt(7,X0+.03,26.5,Math.PI/2);
// cortinas de pixel dos dois lados da tela
{const cm=M(curtain);curtain.repeat.set(1.45/(16*PXM),1);const side=new T.PlaneGeometry(1.45,H);add(side,cm,50.97,LABY+H/2,18.0,-Math.PI/2);add(side,cm,50.97,LABY+H/2,29.0,-Math.PI/2)}
// teto de céu estrelado
{const m=add(new T.PlaneGeometry(51.5-37.5,30.5-16.5),M(skyC,{emissiveMap:skyE,emissive:new T.Color(1,1,1),emissiveIntensity:1.4}),(37.5+51.5)/2,LABY+2.37,(16.5+30.5)/2,0,Math.PI/2);
  const rep=14/(64*PXM*1.5);skyC.repeat.set(rep,rep);skyE.repeat.set(rep,rep)}
// carpete no chão da sala toda
{const r=13/(16*PXM*2);carpet.repeat.set(r,r);add(new T.PlaneGeometry(X1-.4-X0,Z1-Z0),M(carpet),(X0+X1-.4)/2,LABY+.004,(Z0+Z1)/2,0,-Math.PI/2)}
// pilares dourados com arandela (as luzes de verdade estão em LT.cine)
const pil=M(gold,{roughness:.45,metalness:.2}),lampM=new T.MeshStandardMaterial({color:lin('#fff1dc'),emissive:lin('#ffcf9a'),emissiveIntensity:2.4,roughness:.4});
gold.repeat.set(1,H/(16*PXM*2));
const glowM=new T.MeshBasicMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.85,toneMapped:false});
const sconces=[];
for(const x of [39.4,41.9,44.4,46.9,49.4])for(const [z,s] of [[Z0,1],[Z1,-1]]){
  add(new T.BoxGeometry(.2,H,.07),pil,x,LABY+H/2,z+s*.05);
  const l=add(new T.BoxGeometry(.12,.3,.08),lampM,x,LABY+1.45,z+s*.11);
  const g=add(new T.PlaneGeometry(.75,1.5),glowM,x,LABY+1.45,z+s*.075,s>0?0:Math.PI);g.renderOrder=3;sconces.push(l)}
// degraus acarpetados, com luzinha de degrau
{const rc=carpet.clone();rc.needsUpdate=true;rc.repeat.set(2,6);const rm=M(rc),led=new T.MeshStandardMaterial({color:lin('#ffe08a'),emissive:lin('#ffe08a'),emissiveIntensity:1.8});
  const rise=W.CINE_RISE;for(const [x,h] of Object.entries(rise))for(const [z0,z1] of [[18,23],[25,30]]){
    const b=add(new T.BoxGeometry(1,h,z1-z0),rm,+x+.5,LABY+h/2,(z0+z1)/2);b.castShadow=false;
    add(new T.BoxGeometry(.03,.03,z1-z0-.1),led,+x+1.005,LABY+h-.03,(z0+z1)/2)}}

/* ---------- modo de luz ---------- */
const chip=document.createElement('button');chip.id='cineLuz';chip.type='button';
chip.className='cwchip';chip.style.cssText='display:none;border-color:rgba(255,200,120,.5)';
(document.getElementById('cwChips')||document.getElementById('stage')||document.body).append(chip);
const ui=()=>{const dk=W.cineLuz==='sessao';chip.textContent=dk?'🎬 Luz: Sessão (L)':'💡 Luz: Ambiente (L)';chip.setAttribute('aria-label',dk?'Luz do cinema em modo sessão, mais escuro. Trocar para ambiente':'Luz do cinema em modo ambiente. Trocar para sessão')};
chip.onclick=e=>{e.currentTarget.blur();W.setCineLuz(W.cineLuz==='sessao'?'ambiente':'sessao')};
window.cwCineLuzUI=ui;ui();
let lastIn=null,lastDk=null;
window.cwCineLuz=(inC,dk)=>{if(inC!==lastIn){chip.style.display=inC?'block':'none';lastIn=inC}
  if(dk!==lastDk){lastDk=dk;lampM.emissiveIntensity=dk?1.3:2.4;glowM.opacity=dk?.5:.85;ui()}};
})();
