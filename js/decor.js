/* ============================================================
   Escritório Central: visual novo + modo decoração do admin
   - piso de tábuas de madeira, parede de ripas e tapetes de verdade
   - mesas, cadeiras, plantas, totem e placa viram objetos 3D próprios
   - o admin pega um móvel com o mouse, gira (R) e solta em outro lugar;
     a posição fica salva no Firebase (layout/escritorio) e todo mundo vê na hora
   ============================================================ */
(function(){
const W=window.CWI,T=window.THREE;
if(!T||!W||!W.scene)return;
const scene=W.scene,map=W.map,MOV=W.MOV,MOVK=W.MOVK,YAW=W.YAW,NORTH=W.NORTH;
const movFoot=W.movFoot,movStamp=W.movStamp,movUnstamp=W.movUnstamp;
const lin=c=>new T.Color(c).convertSRGBToLinear();
const R=W.R,ANI=R?R.capabilities.getMaxAnisotropy():4;

/* ---------- texturas desenhadas no navegador ---------- */
const cvTex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=ANI;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping}return t};
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// tábuas de madeira mel (2 m x 2 m, emenda sem costura)
const floorTex=cvTex(1024,1024,(g,w,h)=>{const r=rnd(7),rows=8,rh=h/rows;
  for(let i=0;i<rows;i++){let x=-r()*300;const y0=i*rh;
    while(x<w){const L=260+r()*380,hue=23+r()*7,lt=33+r()*10,sat=30+r()*10;
      for(const ox of [0,-w,w]){const x0=x+ox;if(x0>w||x0+L<0)continue;
        const gr=g.createLinearGradient(0,y0,0,y0+rh);gr.addColorStop(0,`hsl(${hue},${sat}%,${lt+3}%)`);gr.addColorStop(1,`hsl(${hue},${sat}%,${lt-3}%)`);g.fillStyle=gr;g.fillRect(x0,y0,L,rh);
        // veios
        for(let k=0;k<14;k++){const yy=y0+4+r()*(rh-8),a=.05+r()*.1;g.strokeStyle=`rgba(${70+r()*30|0},${38+r()*20|0},${16},${a})`;g.lineWidth=.6+r()*1.4;g.beginPath();
          for(let xx=0;xx<=L;xx+=16){const yv=yy+Math.sin((xx+x)*.012+k)*2.2;if(xx)g.lineTo(x0+xx,yv);else g.moveTo(x0,yv)}g.stroke()}
        if(r()<.35){const kx=x0+30+r()*(L-60),ky=y0+rh*(.3+r()*.4);g.fillStyle='rgba(80,44,18,.28)';g.beginPath();g.ellipse(kx,ky,7+r()*6,3+r()*2,0,0,7);g.fill()}
        g.fillStyle='rgba(45,24,10,.55)';g.fillRect(x0,y0,2,rh)}   // emenda
      x+=L}
    g.fillStyle='rgba(40,22,8,.6)';g.fillRect(0,y0,w,2);g.fillStyle='rgba(255,230,190,.12)';g.fillRect(0,y0+2,w,1.5)}
},true);
floorTex.repeat.set(1,1);
const woodTex=cvTex(512,512,(g,w,h)=>{const r=rnd(11);g.fillStyle='#a2703f';g.fillRect(0,0,w,h);for(let y=0;y<h;y++){const v=Math.sin(y*.09+Math.sin(y*.013)*6)*.5+.5;g.fillStyle=`rgba(${70+v*40|0},${42+v*25|0},${22+v*12|0},${.15+v*.2})`;g.fillRect(0,y,w,1)}
  for(let k=0;k<700;k++){g.fillStyle=`rgba(50,28,12,${r()*.14})`;g.fillRect(r()*w,r()*h,8+r()*60,1)}});
// tapete azul-marinho com barra clara
const rugTex=cvTex(512,384,(g,w,h)=>{const r=rnd(3);g.fillStyle='#22385a';g.fillRect(0,0,w,h);
  g.fillStyle='#2e4a72';g.fillRect(18,18,w-36,h-36);g.fillStyle='#22385a';g.fillRect(34,34,w-68,h-68);g.fillStyle='#294366';g.fillRect(42,42,w-84,h-84);
  g.strokeStyle='#c9d6ea';g.globalAlpha=.55;g.lineWidth=3;g.strokeRect(26,26,w-52,h-52);g.globalAlpha=1;
  for(let k=0;k<9000;k++){g.fillStyle=`rgba(${r()<.5?255:0},${r()<.5?255:0},255,${r()*.035})`;g.fillRect(r()*w,r()*h,2,2)}
  g.fillStyle='rgba(220,230,245,.5)';for(let x=8;x<w;x+=10){g.fillRect(x,0,3,6);g.fillRect(x,h-6,3,6)}});
const adTex=cvTex(256,448,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1b1030');gr.addColorStop(1,'#0c1a2c');g.fillStyle=gr;g.fillRect(0,0,w,h);g.textAlign='center';
  g.shadowColor='#7dff8a';g.shadowBlur=16;g.fillStyle='#7dff8a';g.font='900 34px Nunito,system-ui,sans-serif';g.fillText('ESTAÇÃO',w/2,150);g.fillStyle='#ffffff';g.font='900 30px Nunito,system-ui,sans-serif';g.fillText('RETIRE SEU',w/2,215);g.fillText('PATINETE',w/2,252);
  g.shadowBlur=0;g.fillStyle='#9fd8ff';g.font='700 20px Nunito,system-ui,sans-serif';g.fillText('Aperte E na vaga',w/2,300);g.strokeStyle='#7dff8a';g.lineWidth=4;g.strokeRect(14,14,w-28,h-28)});
const signTex=cvTex(320,180,(g,w,h)=>{g.fillStyle='#2b3a2e';g.fillRect(0,0,w,h);g.strokeStyle='#c08a50';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#f6efe0';g.textAlign='center';
  g.font='700 38px Caveat,Nunito,sans-serif';g.fillText('Bem-vindo!',w/2,72);g.font='600 22px Nunito,system-ui,sans-serif';g.fillStyle='#ffd88a';g.fillText('E pra interagir',w/2,118);g.fillText('Enter pro chat',w/2,148)});

/* ---------- materiais ---------- */
const std=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.7,metalness:0},o));
const M={wood:new T.MeshStandardMaterial({map:woodTex,roughness:.5}),metal:std('#2b2d33',{roughness:.35,metalness:.85}),dark:std('#22242b',{roughness:.5}),
  white:std('#f2efe8',{roughness:.6}),paper:std('#fbfaf5',{roughness:.9}),mugW:std('#f4f1ea',{roughness:.35}),mugR:std('#d9442f',{roughness:.35}),mugB:std('#2f6fd1',{roughness:.35}),
  post:std('#fff1a6',{roughness:.9}),leaf:std('#3f8f45',{roughness:.8}),pot:std('#f0e6d6',{roughness:.6}),
  scr:new T.MeshStandardMaterial({color:lin('#0d1830'),emissive:lin('#7fb2ff'),emissiveIntensity:1.4,roughness:.25}),
  lamp:new T.MeshStandardMaterial({color:lin('#fff6d6'),emissive:lin('#ffe9b8'),emissiveIntensity:2.6,roughness:.4}),
  rug:new T.MeshStandardMaterial({map:rugTex,roughness:.95}),totem:std('#16171d',{roughness:.4}),yel:new T.MeshStandardMaterial({color:lin('#ffcb3d'),emissive:lin('#ffcb3d'),emissiveIntensity:1.2}),
  ad:new T.MeshBasicMaterial({map:adTex,toneMapped:false}),sign:new T.MeshStandardMaterial({map:signTex,roughness:.85}),brown:std('#6b4226',{roughness:.8})};
// a luminária some quando fica entre a câmera e você (igual às paredes)
M.lamp.onBeforeCompile=sh=>{sh.uniforms.uPP=W.U.uPP;sh.uniforms.uCP=W.U.uCP;sh.uniforms.uCut=W.U.uCut;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp2;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWp2=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uPP;uniform vec3 uCP;uniform float uCut;varying vec3 vWp2;')
    .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uCut>.5){vec3 ab=uPP-uCP;float t=clamp(dot(vWp2-uCP,ab)/dot(ab,ab),0.,1.);if(t<.94&&length(vWp2-(uCP+ab*t))<1.3)discard;}')};
M.lamp.customProgramCacheKey=()=>'cwLampCut';

const BOX=new T.BoxGeometry(1,1,1),RBOX=new T.RoundedBoxGeometry?new T.RoundedBoxGeometry(1,1,1,2,.08):BOX,CYL=new T.CylinderGeometry(1,1,1,18),ICO=new T.IcosahedronGeometry(1,1);
const mesh=(geo,mat,g,x,y,z,sx,sy,sz,o={})=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);if(o.ry)m.rotation.y=o.ry;if(o.rx)m.rotation.x=o.rx;m.castShadow=o.shadow!==false;m.receiveShadow=true;g.add(m);return m};
const box=(g,m,x,y,z,w,h,d,o)=>mesh(o&&o.round?RBOX:BOX,m,g,x,y+h/2,z,w,h,d,o);

const cafeTex=cvTex(512,512,(g,w,h)=>{const r=rnd(5),n=4,q=w/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const dark=(i+j)%2;const v=r()*10;g.fillStyle=dark?`rgb(${40+v},${44+v},${54+v})`:`rgb(${236-v},${228-v},${214-v})`;g.fillRect(i*q,j*q,q,q);
    const gr=g.createLinearGradient(i*q,j*q,i*q+q,j*q+q);gr.addColorStop(0,'rgba(255,255,255,.07)');gr.addColorStop(1,'rgba(0,0,0,.06)');g.fillStyle=gr;g.fillRect(i*q,j*q,q,q)}
  g.fillStyle='#b9b2a4';for(let k=0;k<=n;k++){g.fillRect(k*q-1.5,0,3,h);g.fillRect(0,k*q-1.5,w,3)}},true);
const concTex=cvTex(512,512,(g,w,h)=>{const r=rnd(9);g.fillStyle='#a3a7ae';g.fillRect(0,0,w,h);for(let k=0;k<2600;k++){const v=r();g.fillStyle=v<.5?`rgba(255,255,255,${r()*.06})`:`rgba(0,0,0,${r()*.07})`;const s2=2+r()*14;g.beginPath();g.arc(r()*w,r()*h,s2,0,7);g.fill()}
  for(let k=0;k<500;k++){g.fillStyle=`rgba(60,62,68,${r()*.25})`;g.fillRect(r()*w,r()*h,1.5,1.5)}g.fillStyle='rgba(70,72,78,.45)';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h)},true);
const raisedTex=cvTex(512,512,(g,w,h)=>{const n=4,q=w/n;g.fillStyle='#c4c9d1';g.fillRect(0,0,w,h);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x0=i*q,y0=j*q;
    g.fillStyle='#d2d6dd';g.fillRect(x0+4,y0+4,q-8,q-8);if((i+j)%3===0){g.fillStyle='#8e949e';for(let a=0;a<8;a++)for(let b=0;b<8;b++){g.beginPath();g.arc(x0+16+a*13.5,y0+16+b*13.5,3,0,7);g.fill()}}
    g.fillStyle='#8f95a0';g.fillRect(x0,y0,q,3);g.fillRect(x0,y0,3,q)}},true);
const clothTex=cvTex(256,256,(g,w,h)=>{g.fillStyle='#fbf7ef';g.fillRect(0,0,w,h);const n=8,q=w/n;for(let i=0;i<n;i++){g.fillStyle='rgba(214,52,44,.55)';g.fillRect(i*q,0,q/2,h);g.fillRect(0,i*q,w,q/2)}
  g.strokeStyle='#d6342c';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6)});
/* ---------- piso de madeira e parede de ripas ---------- */
{const plane=(x0,z0,x1,z1,tex=floorTex,rough=.48,sc=2)=>{const geo=new T.PlaneGeometry(x1-x0,z1-z0);geo.rotateX(-Math.PI/2);geo.translate((x0+x1)/2,0,(z0+z1)/2);
   const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/sc,-p.getZ(i)/sc);
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:rough,metalness:0,envMapIntensity:.6}));m.position.y=.004;m.receiveShadow=true;scene.add(m)};
 plane(19,1,32,15);plane(32,1,39,15);   // o canto NE (antiga sala de switches) agora é escritório: mesmo piso de madeira
 plane(13,1,18,7,cafeTex,.22,2);
 // estação de patinetes: asfalto em pixel art com vagas pintadas e ciclofaixa verde (textura única pra sala toda)
 {const PX=32,c=document.createElement('canvas');c.width=6*PX;c.height=7*PX;const g=c.getContext('2d'),r=rnd(33),f=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  f('#4a4f58',0,0,c.width,c.height);for(let i=0;i<900;i++)f(r()<.5?'#555a64':'#40444c',r()*c.width|0,r()*c.height|0,2,2);
  for(let k=0;k<=4;k++)f('#f4f4f0',(1+k)*PX-1,2,2,PX-4);f('#f4f4f0',PX,PX-3,4*PX,2);                    // vagas das 4 docas
  for(let k=0;k<4;k++){const x=(1+k)*PX+10,y=PX+6;f('#7dff8a',x,y,12,3);f('#7dff8a',x+5,y-4,2,4)}          // setinha "vaga" verde
  f('#2f9e55',2.5*PX,PX+12,PX*1.1,c.height-PX-12);for(let y=PX+16;y<c.height-6;y+=14)f('#e8f5e9',2.5*PX+PX*.55-1,y,2,7);   // ciclofaixa
  const sx=2.5*PX+8,sy=4*PX;f('#e8f5e9',sx,sy+14,18,3);f('#e8f5e9',sx+14,sy,3,16);f('#e8f5e9',sx+11,sy,8,3);f('#e8f5e9',sx-1,sy+17,4,4);f('#e8f5e9',sx+15,sy+17,4,4);   // desenho do patinete no chão
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;
  const geo=new T.PlaneGeometry(6,7);geo.rotateX(-Math.PI/2);const m=new T.Mesh(geo,new T.MeshStandardMaterial({map:t,roughness:.85}));m.position.set(16,.004,11.5);m.receiveShadow=true;scene.add(m)}
 // portas: o piso continua por baixo do batente
 plane(18,3,19,5);
 // ripas verticais de madeira na parede norte (atrás dos quadros e das TVs)
 const n=Math.floor((32-19)/.1),slat=new T.InstancedMesh(BOX,new T.MeshStandardMaterial({map:woodTex,color:lin('#c48a55'),roughness:.55}),n),mt=new T.Matrix4();
 for(let i=0;i<n;i++){mt.makeScale(.062,2.26,.03);mt.setPosition(19.05+i*.1,1.13,1.016);slat.setMatrixAt(i,mt)}
 slat.castShadow=false;slat.receiveShadow=true;scene.add(slat);
 box(scene,M.dark,25.5,2.24,1.02,13,.06,.05,{shadow:false});
 for(const z of [2.6,3.9,5.2]){box(scene,M.dark,14.6,1.82,z,.015,.5,.015,{shadow:false});mesh(ICO,M.lamp,scene,14.6,1.72,z,.16,.16,.16,{shadow:false});mesh(CYL,M.dark,scene,14.6,1.84,z,.06,.04,.06,{shadow:false})}}

/* ---------- construção de cada móvel ---------- */
let LIB=null,RL=null;
const GEO={};
function libMesh(name,W2,H,D,mat,recol){const m=LIB&&LIB[name];if(!m)return null;let g=GEO[name];if(!g){g=GEO[name]=new T.BufferGeometry();const n=m.n;
  const nr=new Float32Array(n*3),c=new Float32Array(n*3);for(let i=0;i<n*3;i++){nr[i]=m.nr[i]/127;c[i]=Math.pow(m.c[i]/255,2.2)}
  if(recol)for(let i=0;i<n*3;i+=3){const l=.2126*c[i]+.7152*c[i+1]+.0722*c[i+2];const v=recol(l,c[i],c[i+1],c[i+2]);c[i]=v[0];c[i+1]=v[1];c[i+2]=v[2]}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(m.p),3));g.setAttribute('normal',new T.BufferAttribute(nr,3));g.setAttribute('color',new T.BufferAttribute(c,3));
  g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.computeBoundingBox()}
  const s=new T.Vector3();g.boundingBox.getSize(s);
  const me=new T.Mesh(g,mat||new T.MeshStandardMaterial({vertexColors:true,roughness:.55}));const sy=H/s.y;me.scale.set(W2?W2/s.x:sy,sy,D?D/s.z:sy);me.castShadow=me.receiveShadow=true;return me}
function realMesh(name,W2,H,D){const M2=RL&&RL[name];if(!M2)return null;const c=M2.o.clone(true),off=new T.Group();off.add(c);off.position.set(-(M2.b.min.x+M2.b.max.x)/2,-M2.b.min.y,-(M2.b.min.z+M2.b.max.z)/2);
  const sc=new T.Group();sc.add(off);const sy=H/M2.s.y;sc.scale.set(W2?W2/M2.s.x:sy,sy,D?D/M2.s.z:sy);sc.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});return sc}

function buildMesa(o){const g=new T.Group(),r=rnd([...o.id].reduce((a,c)=>a*31+c.charCodeAt(0),7));
  // tapete (fica embaixo da mesa e das cadeiras)
  const rug=new T.Mesh(new T.PlaneGeometry(6.1,4.2),M.rug);rug.rotation.x=-Math.PI/2;rug.position.y=.013;rug.receiveShadow=true;g.add(rug);
  // tampo de madeira com pés de metal
  box(g,M.wood,0,.44,0,4.05,.05,2.05,{round:true});box(g,M.metal,0,.36,0,3.6,.04,.06);
  for(const sx of [-1,1])for(const sz of [-1,1])box(g,M.metal,sx*1.88,0,sz*.88,.06,.44,.06);
  // notebooks, canecas e papéis em cada lugar
  for(let i=0;i<4;i++)for(const side of [-1,1]){const cx=-1.5+i,cz=side*.66,v=r(),face=side<0?Math.PI:0;
    if(v<.55){const lg=new T.Group();lg.position.set(cx,.49,cz);lg.rotation.y=face+(r()-.5)*.3;g.add(lg);
      box(lg,M.metal,0,0,0,.36,.018,.25);const sg=new T.Group();sg.position.set(0,.018,-.12);sg.rotation.x=-.32;lg.add(sg);box(sg,M.dark,0,0,0,.36,.24,.014);box(sg,M.scr,0,.012,.009,.32,.2,.002,{shadow:false})}
    else if(v<.8){box(g,M.paper,cx-.06,.49,cz,.22,.006,.3,{ry:(r()-.5)*.6,shadow:false});const mug=[M.mugW,M.mugR,M.mugB][r()*3|0];mesh(CYL,mug,g,cx+.13,.535,cz-side*.06,.045,.09,.045)}
    else{box(g,M.post,cx,.49,cz,.24,.01,.17,{ry:(r()-.5)*.5,shadow:false});box(g,M.mugB,cx+.14,.495,cz+.05,.12,.014,.014,{ry:.4,shadow:false})}}
  // plantinha no meio
  mesh(CYL,M.pot,g,0,.53,0,.08,.08,.08);mesh(ICO,M.leaf,g,0,.65,0,.16,.14,.16);mesh(ICO,M.leaf,g,.06,.73,-.03,.1,.1,.1);
  // luminária pendente comprida + luz quente
  for(const sx of [-.6,.6])box(g,M.dark,sx,2.08,0,.02,.5,.02,{shadow:false});box(g,M.lamp,0,2.0,0,1.7,.07,.28,{round:true,shadow:false});
  const pl=new T.PointLight(lin('#ffe2b8'),5.5,6.5,2);pl.position.set(0,1.9,0);g.add(pl);g.userData.light=pl;
  return g}
function buildCadeira(){const g=new T.Group();let m=libMesh('k_chairDesk',.56,.92,.54,null,(l,r,g2,b)=>{const sat=Math.max(r,g2,b)-Math.min(r,g2,b);return sat>.08?[.035,.038,.045]:[l*.55+.02,l*.56+.02,l*.6+.025]});
  if(m){m.rotation.y=0;g.add(m);return g}
  m=realMesh('green_chair_01',.52,.9,.5);if(m){g.add(m);return g}
  box(g,M.dark,0,0,0,.08,.26,.08);box(g,M.dark,0,.26,0,.48,.08,.46,{round:true});box(g,M.dark,0,.3,-.22,.48,.5,.07,{round:true});return g}
function buildPlanta(o){const g=new T.Group();const m=realMesh('potted_plant_02',null,.95,null);if(m){m.rotation.y=o.x*1.7+o.y;g.add(m);return g}
  mesh(CYL,M.pot,g,0,.2,0,.21,.4,.21);mesh(ICO,M.leaf,g,0,.75,0,.38,.42,.38);mesh(ICO,M.leaf,g,.08,1.02,0,.24,.3,.24);return g}
function buildTotem(){const g=new T.Group();box(g,M.dark,0,0,0,.56,.08,.4,{round:true});box(g,M.metal,0,.08,0,.16,.4,.16);box(g,M.totem,0,.46,0,.82,1.56,.18,{round:true});box(g,M.yel,0,2.02,0,.86,.05,.2,{shadow:false});
  for(const sd of [1,-1]){const p=new T.Mesh(new T.PlaneGeometry(.74,1.3),M.ad);p.position.set(0,1.24,sd*.095);if(sd<0)p.rotation.y=Math.PI;g.add(p)}return g}
function buildPlaca(){const g=new T.Group();box(g,M.brown,0,0,0,.08,.72,.08);box(g,M.brown,0,.5,0,.84,.48,.07,{round:true});
  const p=new T.Mesh(new T.PlaneGeometry(.74,.4),M.sign);p.position.set(0,.74,.04);g.add(p);return g}
const CM={};const col=(c,e,ro=.65,me=0)=>{const k=c+'|'+(e||0)+'|'+ro+'|'+me;return CM[k]||(CM[k]=new T.MeshStandardMaterial({color:lin(c),roughness:e?.4:ro,metalness:me,emissive:e?lin(c):0,emissiveIntensity:e?1.6*e:0}))};
const bx=(g,x,y,z,w,h,d,c,o={})=>box(g,col(c,o.e,o.ro,o.me),x,y,z,w,h,d,o);
function padNeon(g){for(const [x,z,w,d] of [[0,-.42,.84,.03],[0,.42,.84,.03],[-.42,0,.03,.84],[.42,0,.03,.84]])bx(g,x,.006,z,w,.008,d,'#5be0ff',{e:1,shadow:false})}
function buildVeiculo(o){const g=new T.Group(),v=o.v;padNeon(g);
  if(v==='P'){const C=['#7ed957','#1ec8c8','#ff9a2e','#9b6bff'][Math.abs(o.x*7+o.y*3)%4];   // patinete de aluguel encaixado no carregador
    bx(g,0,0,-.36,.34,.08,.2,'#2b2d36');bx(g,0,.08,-.38,.16,1.0,.12,'#e8eaee',{round:true});bx(g,0,.86,-.31,.14,.2,.02,'#14161c');bx(g,0,.9,-.3,.1,.12,.01,'#7dff8a',{e:1,shadow:false});bx(g,0,1.08,-.38,.2,.05,.16,C);   // carregador com telinha
    bx(g,0,.06,.02,.16,.05,.72,C,{round:true});bx(g,0,.11,.02,.13,.01,.6,'#22242b');   // prancha
    for(const z of [-.32,.36])bx(g,0,0,z,.06,.14,.14,'#1b1c22');
    const st=bx(g,0,.08,-.3,.04,.82,.04,'#2b2d36');bx(g,0,.88,-.3,.42,.035,.035,'#2b2d36');for(const sx of [-.21,.21])bx(g,sx,.875,-.3,.07,.045,.045,'#14161c');bx(g,0,.84,-.27,.08,.05,.03,C);   // guidão
    bx(g,0,.0,-.3,.02,.1,.02,'#7dff8a',{e:1,shadow:false})}
  else if(v==='('){bx(g,0,0,-.4,.9,1.7,.08,'#c08a50');bx(g,0,.25,-.34,.24,1.1,.03,'#c8955c');bx(g,0,.25,-.32,.22,1.06,.01,'#2b2b30');for(const z2 of [.45,1.15])for(const sx of [-.09,.09])bx(g,sx,z2,-.3,.05,.05,.05,z2>1?'#5be0ff':'#ff6b8a')}
  else if(v===')'){bx(g,0,0,0,.8,.5,.5,'#e8e8ec');bx(g,0,.5,0,.84,.04,.54,'#9aa1b2');bx(g,0,.54,0,.5,.07,.16,'#f4f4f0');for(const sx of [-.24,.24])mesh(CYL,col('#22202a'),g,sx,.6,0,.07,.08,.07);bx(g,0,.02,0,.9,.02,.6,'#5be0ff',{e:1,shadow:false})}
  else{for(let k=0;k<3;k++){bx(g,0,.25+k*.45,-.2,.9,.04,.5,'#9aa1b2');for(let m2=0;m2<2;m2++){const c2=['#ffb3c7','#9fd8ff','#ffe28a'][k];bx(g,-.2+m2*.4,.29+k*.45,-.2,.13,.12,.22,c2,{round:true});bx(g,-.2+m2*.4,.29+k*.45,-.08,.12,.03,.05,'#f4f4f0')}}for(const sx of [-.44,.44])bx(g,sx,0,-.2,.04,1.4,.04,'#7d8290')}
  return g}
function buildEstante(o){const g=new T.Group(),r=rnd(o.x*97+o.y*13);for(const sx of [-.4,.4])bx(g,sx,0,0,.06,1.6,.06,'#2b2d36',{ro:.35,me:.7});bx(g,0,1.6,0,.86,.05,.5,'#2b2d36',{ro:.35,me:.7});
  for(let k=0;k<6;k++){const yy=.25+k*.22;bx(g,0,yy,0,.78,.1,.45,'#d5d8e0',{ro:.35,me:.5});for(let l=0;l<10;l++)bx(g,-.33+l*.072,yy+.03,.23,.04,.03,.01,r()<.15?'#ffb000':'#5be07a',{e:1,shadow:false});if(k%2)bx(g,0,yy+.11,.24,.7,.015,.015,'#2f7de1')}return g}
function buildPoste(){const g=new T.Group(),c='#2b3a2b';bx(g,0,0,0,.22,.08,.22,c);bx(g,0,0,0,.07,1.6,.07,c);bx(g,0,1.58,0,.2,.04,.2,c);bx(g,0,1.62,0,.17,.2,.17,'#ffe9a8',{e:1,shadow:false});
  for(const [a,b] of [[-.09,-.09],[.09,-.09],[-.09,.09],[.09,.09]])bx(g,a,1.6,b,.025,.24,.025,c);bx(g,0,1.84,0,.28,.05,.28,c);bx(g,0,1.89,0,.12,.05,.12,c);return g}
function buildCesta(){const g=new T.Group();bx(g,0,0,0,.38,.22,.28,'#b07a45',{round:true});bx(g,0,.22,0,.4,.04,.3,'#8a5530');bx(g,0,.26,0,.04,.16,.04,'#8a5530');bx(g,.25,0,.1,.12,.05,.12,'#ffd23a');mesh(ICO,col('#e3412b'),g,-.26,.05,-.08,.05,.05,.05);return g}
function buildToalha(){const g=new T.Group();const t=new T.Mesh(new T.PlaneGeometry(1.86,1.86),new T.MeshStandardMaterial({map:clothTex,roughness:.95}));t.rotation.x=-Math.PI/2;t.position.y=.012;t.receiveShadow=true;g.add(t);return g}
function buildBanco(){const g=new T.Group();const m=libMesh('k_benchCushion',.94,.62,.46);if(m){g.add(m);return g}
  bx(g,0,.22,0,.92,.08,.4,'#b06d3e');bx(g,0,.4,-.17,.92,.16,.06,'#8a5530');for(const sx of [-.36,.36])bx(g,sx,0,0,.08,.22,.34,'#5a3519');return g}
function buildSofa(){const g=new T.Group();let m=realMesh('k_GlamVelvetSofa',2.9,.82,.95);if(!m)m=libMesh('couch_pillows',3,.85,.95);if(m){m.position.z=-.1;g.add(m);return g}
  bx(g,0,0,-.05,2.9,.3,.85,'#c4683f',{round:true});bx(g,0,0,-.38,2.9,.75,.2,'#a9532f',{round:true});return g}
function buildPufe(o){const g=new T.Group();const m=realMesh('k_SpecularSilkPouf',.6,.3,.6);if(m){m.rotation.y=o.x+o.y;g.add(m);return g}mesh(ICO,col('#ffb3c7'),g,0,.17,0,.36,.2,.36);return g}
// poltrona de cinema em pixel art: blocos com textura 16x16 desenhada à mão (sem suavizar)
const PXP={};function pxPolT(k){if(PXP[k])return PXP[k];const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d'),f=(col,x,y,w=1,h=1)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  if(k==='vel'){f('#e8455f',0,0,16,16);f('#ff7088',0,0,16,2);f('#b8324a',0,15,16,1);for(const x of [5,10])f('#c93a53',x,2,1,13);for(const [x,y] of [[2,5],[7,8],[12,5],[2,11],[12,11],[7,3],[7,13]])f('#a62c45',x,y);f('#ff9aab',1,1,3,1);f('#ff9aab',11,1,2,1)}
  else if(k==='back'){f('#e8455f',0,0,16,16);f('#ff7088',0,0,16,2);f('#b8324a',0,14,16,2);for(let y=4;y<14;y+=3)f('#c93a53',2,y,12,1);for(const x of [1,14])f('#b8324a',x,2,1,12);f('#ffe08a',6,1,4,1)}
  else if(k==='gold'){f('#f2c14e',0,0,16,16);f('#ffe08a',0,0,16,3);f('#c9962f',0,12,16,4);f('#fff3c4',2,1,3,1);f('#8a6420',0,15,16,1)}
  else{f('#3a2a4a',0,0,16,16);f('#4b3860',0,0,16,2);f('#2a1f36',0,14,16,2);f('#5c4878',3,6,10,1)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;
  return PXP[k]=new T.MeshStandardMaterial({map:t,roughness:k==='gold'?.45:.9,metalness:k==='gold'?.15:0})}
function buildPoltrona(){const g=new T.Group();
  box(g,pxPolT('base'),0,0,0,.5,.12,.46);box(g,pxPolT('vel'),0,.12,.02,.48,.24,.44);box(g,pxPolT('vel'),0,.32,.04,.46,.1,.44);   // base e assento fofinho
  const bk=new T.Group();bk.position.set(0,.36,-.19);bk.rotation.x=-.14;g.add(bk);box(bk,pxPolT('back'),0,0,0,.48,.68,.12);box(bk,pxPolT('vel'),0,.62,0,.5,.1,.14);
  for(const sx of [-.27,.27]){box(g,pxPolT('base'),sx,0,0,.07,.48,.46);box(g,pxPolT('gold'),sx,.48,.03,.1,.06,.5)}
  box(g,pxPolT('gold'),.27,.54,.22,.08,.03,.08);   // porta-copo
  return g}
function buildCaixote(o){const g=new T.Group();const m=realMesh('wooden_crate_01',.82,.62,.82);if(m){m.rotation.y=(o.x*.37)%.4;g.add(m);if((o.x+o.y)%2){const m2=realMesh('wooden_crate_01',.6,.45,.6);m2.position.y=.62;m2.rotation.y=.5;g.add(m2)}return g}
  bx(g,0,0,0,.82,.62,.82,'#a8743f');bx(g,0,.62,0,.84,.04,.84,'#8a5a2e');return g}
function buildPneus(){const g=new T.Group();for(let k=0;k<3;k++){mesh(CYL,col('#24252b',0,.85),g,0,.13+k*.22,0,.34,.2,.34);mesh(CYL,col('#3a3c44'),g,0,.13+k*.22,0,.18,.21,.18)}return g}
function buildSacos(){const g=new T.Group();for(let r2=0;r2<2;r2++)for(let k=0;k<3;k++)bx(g,-.31+k*.31+(r2?.15:0),r2*.2,0,.3,.2,.5,r2?'#c9b58e':'#b9a47c',{round:true,ro:.95});return g}
function buildBarricada(){const g=new T.Group();for(const sx of [-.4,.4])bx(g,sx,0,0,.07,.9,.07,'#6b4a2e');for(let k=0;k<3;k++)bx(g,0,.18+k*.25,0,1,.16,.06,k%2?'#a0703f':'#b9824a');bx(g,0,.3,0,1.1,.1,.05,'#8a5a2e',{ry:.5});return g}
// junta as pecinhas do mesmo material numa malha só (menos chamadas de desenho = roda liso em PC fraco)
function bake(g){const BGU=T.BufferGeometryUtils;if(!BGU||!BGU.mergeGeometries)return g;g.updateMatrixWorld(true);const by=new Map(),rm=[];
  g.traverse(m=>{if(!m.isMesh||m.material.map===clothTex||m.material===M.rug||m.material===M.ad||m.material===M.sign)return;const k=m.material;if(!by.has(k))by.set(k,[]);by.get(k).push(m)});
  for(const [mat,ms] of by){if(ms.length<2)continue;const gs=ms.map(m=>{const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();for(const a of Object.keys(q.attributes))if(!['position','normal','uv'].includes(a))q.deleteAttribute(a);
      if(!q.attributes.uv)q.setAttribute('uv',new T.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));q.applyMatrix4(m.matrixWorld);return q});
    const mg=BGU.mergeGeometries(gs,false);if(!mg)continue;const one=new T.Mesh(mg,mat);one.castShadow=![M.lamp,M.scr,M.paper,M.post,M.yel].includes(mat);one.receiveShadow=true;g.add(one);rm.push(...ms)}
  for(const m of rm)m.parent.remove(m);
  // grupos que ficaram vazios (notebooks)
  const empty=[];g.traverse(o=>{if(o!==g&&!o.isMesh&&!o.isLight&&!o.children.length)empty.push(o)});for(const o of empty)o.parent.remove(o);return g}
const BUILD={mesa:o=>bake(buildMesa(o)),totem:()=>bake(buildTotem()),placa:()=>bake(buildPlaca()),cadeira:buildCadeira,planta:buildPlanta,
  veiculo:o=>bake(buildVeiculo(o)),estante:o=>bake(buildEstante(o)),poste:()=>bake(buildPoste()),cesta:()=>bake(buildCesta()),toalha:buildToalha,banco:buildBanco,
  sofa:buildSofa,pufe:buildPufe,poltrona:()=>bake(buildPoltrona()),caixote:buildCaixote,pneus:()=>bake(buildPneus()),sacos:()=>bake(buildSacos()),barricada:()=>bake(buildBarricada())};

/* ---------- posição na cena ---------- */
const G=new Map();   // id -> grupo
const LABY=W.LABY;
function dims(o,r){const s=o.sz||W.MOVSZ[o.k]||[1,1];return r>1?[s[1],s[0]]:[s[0],s[1]]}
function spot(o,x=o.x,y=o.y,r=o.r){const [w,h]=dims(o,r);return{x:x+w/2,z:y+h/2,y:o.lab?LABY+(W.cineRiser?W.cineRiser(x,y):0):0,ry:o.k==='mesa'?(r>1?Math.PI/2:0):YAW[r]}}
function place(o,instant){const g=G.get(o.id);if(!g)return;const s=spot(o);g.userData.to=s;if(instant){g.position.set(s.x,s.y,s.z);g.rotation.y=s.ry}}
function buildAll(){for(const o of MOV){const g=(BUILD[o.k]||buildPlaca)(o);g.userData.o=o;g.traverse(m=>{m.userData.mov=o});scene.add(g);G.set(o.id,g);place(o,true);
  if(g.userData.light&&W.LT&&W.LT.fix)W.LT.fix.push(g.userData.light)}}
Promise.all([W.PROPS.catch(()=>null),W.REAL.catch(()=>null)]).then(([lib,rl])=>{LIB=lib;RL=rl;buildAll()});
// anima os móveis até o lugar novo (deslizando, sem teleporte)
(function anim(){requestAnimationFrame(anim);for(const g of G.values()){const s=g.userData.to;if(!s)continue;const held=E.held&&g.userData.o===E.held;const ty=s.y+(held?.14:0);
  g.position.x+=(s.x-g.position.x)*.25;g.position.z+=(s.z-g.position.z)*.25;g.position.y+=(ty-g.position.y)*.25;
  let d=s.ry-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*.25}})();

/* ---------- onde dá pra soltar ---------- */
// em cima: piso do prédio, grama e trilha; no subsolo: piso e carpete do cinema. Cada móvel fica no andar dele.
const FREE='oqe',FREEL='vt';const freeT=(o,t)=>!!t&&(o.lab?FREEL:FREE).includes(t);
function fits(o,x,y,r){for(const [tx,ty] of movFoot(o,x,y,r)){if(ty<(o.lab?16:-NORTH)||ty>=(o.lab?32:16)||tx<0||tx>=W.MW)return false;const t=map[ty]&&map[ty][tx];if(!(freeT(o,t)||(o.k==='lib'&&!o.ch&&MOVK.has(tx+','+ty)&&freeT(o,W.floorAt(tx,ty))))||W.inLab(tx,ty)!==o.lab)return false;
    if(W.P1&&W.P1.x===tx&&W.P1.y===ty&&!W.P1.sit)return false;
    for(const p of W.others.values())if(p.n&&Math.round(p.tx)===tx&&Math.round(p.ty)===ty)return false}
  return true}
// se alguém estava sentado na cadeira que mudou de lugar, levanta
function freeSeat(o){const P1=W.P1;if(P1&&P1.sit&&MOVK.get(P1.x+','+P1.y)===o)W.standUp()}
function lampsSync(){try{const L=W.wxLamps(),u=W.U.uLamps.value;u.forEach((v,i)=>{const l=L[i];if(l)v.set(l[0],l[1],l[2],l[3]);else v.set(0,0,0,0)})}catch(e){}}

/* ---------- sincronização (Firebase: layout/escritorio) ---------- */
const PATH='layout/escritorio';let remote={};
function applyLayout(data){remote=data&&typeof data==='object'?data:{};const ch=[];
  for(const o of MOV){if(o===E.held||o.k==='lib')continue;const v=remote[o.id];let x=o.d0[0],y=o.d0[1],r=o.d0[2];
    if(v&&Number.isInteger(v.x)&&Number.isInteger(v.y)&&Number.isInteger(v.r)&&v.r>=0&&v.r<=3){x=v.x;y=v.y;r=v.r}
    if(x!==o.x||y!==o.y||r!==o.r)ch.push([o,x,y,r])}
  // tira todos que mudaram antes de colocar de novo (um pode estar indo pro lugar do outro)
  for(const [o] of ch){freeSeat(o);movUnstamp(o)}
  if(ch.some(([o])=>o.k==='poste'))setTimeout(lampsSync,0);
  for(const [o,x,y,r] of ch){const ok=movFoot(o,x,y,r).every(([tx,ty])=>freeT(o,map[ty]?.[tx]));if(ok){o.x=x;o.y=y;o.r=r}movStamp(o);place(o)}}
let subOn=false;const trySub=setInterval(()=>{const db=W.db;if(!db||subOn)return;subOn=true;clearInterval(trySub);
  try{db.doc(PATH).onSnapshot(s=>applyLayout(s.exists?s.data():null),()=>{})}catch(e){}},700);
function save(o){const db=W.db;if(!db)return Promise.resolve(false);if(o.k==='lib')return db.doc(PATHX+'/'+o.id).setRaw({m:o.m,x:o.x,y:o.y,r:o.r}).then(()=>true);return db.doc(PATH+'/'+o.id).setRaw({x:o.x,y:o.y,r:o.r}).then(()=>true)}

/* ---------- modo decoração (só admin) ---------- */
const E={on:false,held:null,hover:null,x:0,y:0,r:0,ok:false,from:null};
const css=`#decoHud{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:58;display:none;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;max-width:min(760px,94vw);
  background:rgba(24,24,28,.86);backdrop-filter:blur(10px);border:2px solid #ffcb3d;border-radius:16px;padding:10px 14px;color:#fff;font:600 13px/1.4 Nunito,system-ui,sans-serif;box-shadow:0 12px 34px #0009}
#decoHud.on{display:flex}#decoHud b{color:#ffcb3d}#decoHud .t{flex:1 1 300px}#decoHud kbd{background:#f1f2f5;color:#1d1f27;border-radius:5px;padding:1px 6px;font:700 11px ui-monospace,monospace}
#decoHud button{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:7px 11px;font:700 12.5px Nunito,system-ui,sans-serif;cursor:pointer}#decoHud button:hover{border-color:#ffcb3d}
#decoHud button.sure{background:#e3412b;border-color:#e3412b}#decoMsg{color:#ffd88a;min-height:1em;flex-basis:100%;text-align:center;font-size:12px}
body.deco canvas{cursor:grab}body.deco.holding canvas{cursor:grabbing}
.admdeco{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.admdeco button{border:2px solid #1b1b22;border-radius:8px;background:#ffcb3d;font:700 13px var(--px);padding:7px 9px;color:#1b1b22}`;
document.head.append(Object.assign(document.createElement('style'),{textContent:css}));
const hud=document.createElement('div');hud.id='decoHud';hud.innerHTML='<button id="decoLibBtn">📚 Biblioteca de móveis</button><button id="decoDel" hidden>🗑 Apagar</button><span class="t"><b>Modo decoração</b> · clique num móvel pra pegar (em qualquer cômodo, até no subsolo), clique no chão pra soltar · <kbd>R</kbd> gira · <kbd>Esc</kbd> cancela</span><button id="decoReset">Voltar tudo pro lugar original</button><button id="decoExit">Sair</button><span id="decoMsg" role="status"></span>';
document.body.append(hud);
const msg=t=>{document.getElementById('decoMsg').textContent=t||''};
// marca no chão: amarela no móvel apontado, verde onde cabe, vermelha onde não cabe
const mark=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffcb3d,transparent:true,opacity:.45,depthWrite:false,toneMapped:false}));
mark.rotation.x=-Math.PI/2;mark.position.y=.03;mark.renderOrder=6;mark.visible=false;scene.add(mark);
function showMark(o,x,y,r,col){const f=movFoot(o,x,y,r);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [a,b] of f){x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,a+1);y1=Math.max(y1,b+1)}
  mark.scale.set(x1-x0,y1-y0,1);mark.position.set((x0+x1)/2,(o.lab?LABY:0)+.03,(y0+y1)/2);mark.material.color.set(col);mark.visible=true}

const cv=W.cv,rc=new T.Raycaster(),ndc=new T.Vector2(),GP=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
function ray(e){const b=cv.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);rc.setFromCamera(ndc,W.cam)}
function pickAt(e){ray(e);const hs=rc.intersectObjects([...G.values()],true);for(const h of hs){const o=h.object.userData.mov;if(o)return o}
  // também dá pra pegar clicando no chão embaixo do móvel
  GP.constant=W.UNDER()?-LABY:0;if(rc.ray.intersectPlane(GP,hit))return MOVK.get(Math.floor(hit.x)+','+Math.floor(hit.z))||null;return null}
function aim(e){ray(e);GP.constant=E.held.lab?-LABY:0;if(!rc.ray.intersectPlane(GP,hit))return;const o=E.held,[w,h]=dims(o,E.r);E.x=Math.round(hit.x-w/2);E.y=Math.round(hit.z-h/2);
  E.ok=fits(o,E.x,E.y,E.r);const s=spot(o,E.x,E.y,E.r);G.get(o.id).userData.to=s;showMark(o,E.x,E.y,E.r,E.ok?0x5be07a:0xe3412b)}
let lastEv=null;
function onMove(e){if(!E.on)return;lastEv=e;if(E.held){aim(e);return}const o=pickAt(e);E.hover=o;if(o)showMark(o,o.x,o.y,o.r,0xffcb3d);else mark.visible=false}
function onDown(e){if(!E.on||e.button>0)return;lastEv=e;
  if(E.held){e.preventDefault();e.stopImmediatePropagation();aim(e);drop();return}
  const o=pickAt(e);if(!o){if(!W.fp)msg('Aqui não tem móvel. Clique num móvel, planta, veículo, banco ou enfeite.');return}
  e.preventDefault();e.stopImmediatePropagation();
  freeSeat(o);E.from=[o.x,o.y,o.r];(o.k==='lib'?unstampX:movUnstamp)(o);E.held=o;E.r=o.r;document.body.classList.add('holding');msg('Pegou: '+nm(o)+'. Clique onde quer soltar.'+(o.k==='lib'?' Delete apaga.':''));aim(e)}
const nm=o=>o.k==='lib'?o.nm:NAME[o.k];
const NAME={mesa:'mesa',cadeira:'cadeira',planta:'planta',totem:'totem da estação',placa:'placa de boas-vindas',veiculo:'veículo',estante:'estante de switches',poste:'poste de luz',cesta:'cesta de piquenique',
  toalha:'toalha de piquenique',banco:'banco',sofa:'sofá',pufe:'pufe',poltrona:'poltrona',caixote:'caixote',pneus:'pilha de pneus',sacos:'sacos de areia',barricada:'barricada'};
function drop(){const o=E.held;if(!o)return;if(!E.ok){msg('Não cabe aí: precisa ser chão livre, sem parede, móvel ou gente em cima.');return}
  o.x=E.x;o.y=E.y;o.r=E.r;(o.k==='lib'?stampX:movStamp)(o);place(o);if(o.k==='poste')lampsSync();E.held=null;document.body.classList.remove('holding');mark.visible=false;
  const isNew=!E.from;save(o).then(ok=>msg(ok?(isNew?'Pronto! '+nm(o)+' no lugar. Todo mundo já está vendo.':nm(o)[0].toUpperCase()+nm(o).slice(1)+' no lugar novo. Todo mundo já está vendo.'):'Mudou só aqui: sem conexão com o servidor.'))
    .catch(()=>msg('O Firebase recusou. Publique as regras novas do database.rules.json (veja o README).'))}
function cancel(){const o=E.held;if(!o)return;if(!E.from){E.held=null;libRemove(o,false);document.body.classList.remove('holding');mark.visible=false;msg('Cancelado.');return}const [x,y,r]=E.from;o.x=x;o.y=y;o.r=r;(o.k==='lib'?stampX:movStamp)(o);place(o);E.held=null;document.body.classList.remove('holding');mark.visible=false;msg('Cancelado.')}
function rotate(){const o=E.held;if(!o)return;E.r=o.k==='mesa'?(E.r>1?0:2):[3,2,0,1][E.r];if(lastEv)aim(lastEv)}
function enter(){if(!W.adm){W.say2('Só o admin pode mudar os móveis de lugar.');return}if(W.fp&&!W.UNDER())W.toggleFP();E.on=true;hud.classList.add('on');document.body.classList.add('deco');
  msg(W.db?'':'Sem conexão: o que você mudar vale só nesta aba.')}
function exit(){cancel();libPanel(false);E.on=false;E.hover=null;hud.classList.remove('on');document.body.classList.remove('deco','holding');mark.visible=false;msg('')}
cv.addEventListener('pointerdown',onDown,true);cv.addEventListener('pointermove',onMove);
addEventListener('keydown',e=>{if(!E.on||e.target.matches('input,textarea'))return;
  if(e.key==='r'||e.key==='R'){if(E.held){e.preventDefault();e.stopImmediatePropagation();rotate()}}
  else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(E.held)cancel();else exit()}
  else if((e.key==='Delete'||e.key==='Backspace')&&E.held&&E.held.k==='lib'){e.preventDefault();e.stopImmediatePropagation();libDelete()}},true);
cv.addEventListener('contextmenu',e=>{if(E.on&&E.held){e.preventDefault();rotate()}});
document.getElementById('decoExit').onclick=e=>{e.currentTarget.blur();exit()};
document.getElementById('decoReset').onclick=e=>{const b=e.currentTarget;b.blur();if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Tem certeza? Clique de novo';return}
  b.classList.remove('sure');b.textContent='Voltar tudo pro lugar original';cancel();
  const db=W.db;if(db)db.doc(PATH).delete().then(()=>msg('Tudo de volta ao lugar original.')).catch(()=>msg('O Firebase recusou. Publique as regras novas do database.rules.json.'));else{applyLayout({});msg('Tudo de volta (só nesta aba).')}};

// botão no painel do admin
{const grid=document.querySelector('#admOv .admgrid');if(grid){const lb=document.createElement('label');lb.textContent='Decoração';const d=document.createElement('div');d.className='admdeco';
  const b=document.createElement('button');b.textContent='Mudar móveis de lugar';b.onclick=()=>{W.closeAdm();enter()};d.append(b);grid.after(lb,d)}}

/* ============================================================
   BIBLIOTECA DE MÓVEIS: o admin escolhe um móvel e coloca onde quiser
   Fontes (todas CC0): KayKit Furniture Bits, Kenney Furniture Kit e Nature Kit
   (já no props.bin) e alguns modelos reais do Poly Haven.
   Cada móvel novo fica em layout/extra/<id> = {m, x, y, r}.
   ============================================================ */
const PATHX='layout/extra',MAXX=200;
// m = 'kk:<nó>' (KayKit Furniture Bits), 'kn:<nome>' (props.bin), 'rl:<nome>' (assets/real)
const PT=[
  [/GlamVelvetSofa/,'sofá de veludo'],[/SpecularSilkPouf/,'pufe de seda'],[/GlassVaseFlowers/,'vaso de flores'],[/vintage_cabinet/,'cômoda antiga'],[/side_table_tall/,'mesinha alta'],[/wooden_table_0/,'mesa de madeira '],[/classic_console/,'aparador'],[/green_chair/,'cadeira verde'],
  [/antique_ceramic_vase/,'vaso de cerâmica'],[/brass_pot/,'vaso de bronze'],[/jug_01/,'jarra'],[/carved_wooden_elephant/,'elefante de madeira'],[/wooden_bucket/,'balde de madeira'],[/wooden_crate/,'caixote'],
  [/armchair/i,'poltrona '],[/loungeSofaOttoman/i,'pufe de sofá'],[/loungeSofaLong/i,'sofá longo'],[/loungeSofa|couch|sofa/i,'sofá '],[/loungeChairRelax/i,'espreguiçadeira'],[/loungeDesignChair/i,'poltrona design'],[/loungeChair/i,'poltrona '],
  [/chairDesk/i,'cadeira de escritório'],[/chairModernCushion/i,'cadeira moderna'],[/chairRounded/i,'cadeira redonda'],[/chairCushion/i,'cadeira com almofada'],[/stoolBar/i,'banqueta alta'],[/stool/i,'banqueta '],[/chair/i,'cadeira '],[/benchCushion/i,'banco com almofada'],[/bench/i,'banco '],
  [/bed_double/i,'cama de casal '],[/bed_single/i,'cama de solteiro '],[/tableCoffeeSquare/i,'mesa de centro quadrada'],[/tableCoffee/i,'mesa de centro'],[/tableRound/i,'mesa redonda'],[/table_low/i,'mesa baixa'],[/table_medium_long/i,'mesa comprida'],[/table_small/i,'mesinha'],[/table/i,'mesa '],[/sideTable/i,'mesa lateral'],[/desk/i,'escrivaninha'],
  [/bookcaseOpenLow/i,'estante baixa'],[/bookcase/i,'estante'],[/shelf/i,'prateleira '],[/cabinet/i,'armário '],[/coatRack/i,'cabideiro'],[/kitchenBar/i,'balcão de cozinha'],[/kitchenCabinet/i,'armário de cozinha'],[/kitchenCoffeeMachine/i,'cafeteira'],[/kitchenFridgeSmall/i,'frigobar'],[/kitchenMicrowave/i,'micro-ondas'],[/CommercialRefrigerator/i,'geladeira de bebidas'],
  [/lampRoundFloor|lampSquareFloor|lamp_standing/i,'luminária de chão'],[/lampRoundTable|lamp_table/i,'luminária de mesa'],[/pottedPlant|potted_plant/i,'vaso de planta'],[/plantSmall/i,'plantinha '],[/cactus/i,'cacto '],[/pot_large/i,'vaso grande'],[/pot_small/i,'vaso pequeno'],
  [/rugRounded/i,'tapete arredondado'],[/rugRound/i,'tapete redondo'],[/rug_oval/i,'tapete oval '],[/rug_rectangle_stripes/i,'tapete listrado '],[/rug_rectangle/i,'tapete '],[/pictureframe_standing/i,'porta-retrato '],[/pictureframe/i,'quadro '],[/pillow/i,'almofada '],
  [/book_set|books/i,'livros'],[/book_single/i,'livro'],[/bear/i,'ursinho'],[/computerScreen/i,'monitor'],[/computerKeyboard/i,'teclado'],[/laptop/i,'notebook'],[/radio/i,'rádio'],[/speakerSmall/i,'caixinha de som'],[/speaker/i,'caixa de som'],[/toaster/i,'torradeira'],[/trashcan/i,'lixeira'],[/cardboardBox/i,'caixa de papelão'],
  [/tree_/i,'árvore '],[/plant_bush/i,'arbusto '],[/flower_/i,'flor '],[/mushroom/i,'cogumelo '],[/rock_/i,'pedra '],[/stump/i,'toco'],[/^log$/i,'tronco'],[/grass/i,'capim '],[/lily/i,'vitória-régia '],
];
const ptName=k=>{let n=k.replace(/^(kk|kn|rl):/,'').replace(/^k_/,'');for(const [re,t] of PT)if(re.test(n)){const tail=(n.match(/_([A-C])(_|$)/)||n.match(/(\d)$/)||[])[1];return (t.trim()+(tail?' '+tail:'')).replace(/\s+/g,' ').trim()}return n.replace(/_/g,' ')};
const CATS=[['Assentos',/chair|stool|couch|sofa|bench|pouf|ottoman/i],['Camas',/bed_/i],['Mesas',/table|desk|kitchenBar/i],['Armários e estantes',/shelf|bookcase|cabinet|coatRack|kitchen|Refrigerator|console/i],
  ['Luz',/lamp/i],['Tapetes',/rug/i],['Plantas',/plant|cactus|pot_|flower|lily|Vase|vase/i],['Decoração',/./],['Natureza',/^kn:(tree|plant_bush|mushroom|rock|stump|log|grass)/i]];
const catOf=k=>{if(/^kn:(tree|plant_bush|mushroom|rock|stump|log|grass|flower)/.test(k))return'Natureza';for(const [c,re] of CATS)if(c!=='Decoração'&&c!=='Natureza'&&re.test(k))return c;return'Decoração'};
// sentar: cadeira/banqueta/banco 'h', sofá 'c', poltrona 'i', cama 'k' (deita); tapete não bloqueia
const seatOf=k=>/bed_/i.test(k)?'k':/loungeSofa(?!Ottoman)|couch|GlamVelvetSofa/i.test(k)?'c':/armchair|loungeChair|loungeDesign/i.test(k)?'i':/chair|stool|bench/i.test(k)?'h':/pouf|Ottoman/i.test(k)?'u':null;
const SCALE={kk:.7,kn:1.9,nat:2.2,rl:1};
const KN=['k_bear','k_bench','k_benchCushion','k_bookcaseOpen','k_bookcaseOpenLow','k_books','k_cardboardBoxOpen','k_chair','k_chairCushion','k_chairDesk','k_chairModernCushion','k_chairRounded','k_coatRackStanding','k_computerKeyboard','k_computerScreen','k_desk','k_kitchenBar','k_kitchenCabinet','k_kitchenCoffeeMachine','k_kitchenFridgeSmall','k_kitchenMicrowave','k_lampRoundFloor','k_lampRoundTable','k_lampSquareFloor','k_laptop','k_loungeChair','k_loungeChairRelax','k_loungeDesignChair','k_loungeSofa','k_loungeSofaLong','k_loungeSofaOttoman','k_plantSmall1','k_plantSmall2','k_plantSmall3','k_pottedPlant','k_radio','k_rugRound','k_rugRounded','k_sideTable','k_speaker','k_speakerSmall','k_stoolBar','k_table','k_tableCoffee','k_tableCoffeeSquare','k_tableRound','k_toaster','k_trashcan',
  'tree_default','tree_oak','tree_fat','tree_detailed','tree_small','tree_cone','tree_plateau','tree_pineRoundA','plant_bush','plant_bushLarge','plant_bushDetailed','plant_bushSmall','flower_purpleA','flower_redA','flower_yellowA','mushroom_red','mushroom_redGroup','rock_smallA','rock_largeA','stump_round','log','pot_large','pot_small','lily_large'];
const RLX=['potted_plant_02','vintage_cabinet_01','side_table_tall_01','wooden_table_01','wooden_table_02','classic_console_01','green_chair_01','antique_ceramic_vase_01','brass_pot_01','jug_01','carved_wooden_elephant','wooden_bucket_02','wooden_crate_01','k_GlamVelvetSofa','k_SpecularSilkPouf','k_GlassVaseFlowers','k_CommercialRefrigerator'];
let KKF=null;const kkfReady=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).loadAsync('assets/catalogo/kaykit-moveis.glb?v=1').then(g=>{KKF={};for(const n of g.scene.children)KKF[n.name]=n;return KKF}).catch(()=>null);
const libReady=Promise.all([kkfReady,W.PROPS.catch(()=>null),W.REAL.catch(()=>null)]).then(([k,lib,rl])=>{LIB=LIB||lib;RL=RL||rl;
  const L=[];if(k)for(const n of Object.keys(k))L.push('kk:'+n);if(LIB)for(const n of KN)if(LIB[n])L.push('kn:'+n);if(RL)for(const n of RLX)if(RL[n])L.push('rl:'+n);return L});
// modelo 3D de um item do catálogo (já na escala do jogo, centrado e apoiado no chão)
function libModel(m){const [src,n]=[m.slice(0,2),m.slice(3)];let o=null;
  if(src==='kk'&&KKF&&KKF[n]){o=KKF[n].clone(true);o.position.set(0,0,0);o.scale.setScalar(SCALE.kk);o.traverse(x=>{if(x.isMesh){x.castShadow=x.receiveShadow=true}})}
  else if(src==='kn'&&LIB&&LIB[n]){const sc=/^(tree|plant_bush|flower|mushroom|rock|stump|log|grass|lily|pot_)/.test(n)?SCALE.nat:SCALE.kn;const s0=LIB[n].s;o=libMesh(n,s0[0]*sc,s0[1]*sc,s0[2]*sc)}
  else if(src==='rl'&&RL&&RL[n]){const M2=RL[n];o=realMesh(n,M2.s.x,M2.s.y,M2.s.z)}
  if(!o)return null;const w=new T.Group();w.add(o);w.updateMatrixWorld(true);const b=new T.Box3().setFromObject(w);o.position.x-=(b.min.x+b.max.x)/2;o.position.z-=(b.min.z+b.max.z)/2;o.position.y-=b.min.y;
  const sz=new T.Vector3();b.getSize(sz);w.userData.size=sz;return w}
const fpOf=sz=>[Math.max(1,Math.min(5,Math.ceil(sz.x-.08))),Math.max(1,Math.min(5,Math.ceil(sz.z-.08)))];
function libObj(id,m,x,y,r,lab){const g=libModel(m);if(!g)return null;const sz=g.userData.size,flat=sz.y<.12;
  const o={id,k:'lib',m,x,y,r,lab:!!lab,sz:fpOf(sz),nm:ptName(m),d0:null};o.ch=flat?null:(seatOf(m)||'%');if(o.ch==='k')o.sy=Math.min(.75,sz.y*.62);else if('chiu'.includes(o.ch||'%'))o.sy=Math.max(.28,Math.min(.55,sz.y*.42));
  g.userData.o=o;g.traverse(c=>{c.userData.mov=o});const outer=new T.Group();outer.add(g);outer.userData.o=o;scene.add(outer);G.set(id,outer);MOV.push(o);return o}
// tapete: não bloqueia (fica com a letra do chão)
const stampX=o=>{if(o.ch)movStamp(o);else{o.base=[];for(const [x,y] of movFoot(o))MOVK.set(x+','+y,o)}};
const unstampX=o=>{if(o.ch)movUnstamp(o);else for(const [x,y] of movFoot(o))if(MOVK.get(x+','+y)===o)MOVK.delete(x+','+y)};
function libRemove(o,fromDb){unstampX(o);const g=G.get(o.id);if(g){scene.remove(g);G.delete(o.id)}const i=MOV.indexOf(o);if(i>=0)MOV.splice(i,1)}
function libDelete(){const o=E.held;if(!o||o.k!=='lib')return;E.held=null;document.body.classList.remove('holding');mark.visible=false;const was=!!E.from;libRemove(o);delBtn();
  const db=W.db;if(was&&db)db.doc(PATHX+'/'+o.id).delete().then(()=>msg(o.nm+' apagado.')).catch(()=>msg('O Firebase recusou apagar.'));else msg(o.nm+' apagado.')}
// sincroniza os móveis da biblioteca
let extra={};function applyExtra(data){extra=data&&typeof data==='object'?data:{};libReady.then(()=>{
  for(const o of MOV.filter(o=>o.k==='lib'))if(!extra[o.id]&&o!==E.held&&E.from!==null){freeSeat(o);libRemove(o)}
  for(const [id,v] of Object.entries(extra)){if(!v||typeof v.m!=='string'||!Number.isInteger(v.x)||!Number.isInteger(v.y))continue;const r=(v.r|0)&3;let o=MOV.find(q=>q.id===id);
    if(!o){o=libObj(id,v.m,v.x,v.y,r,v.y>=16&&v.x>=4);if(!o)continue;stampX(o);place(o,true);continue}
    if(o===E.held)continue;if(o.x!==v.x||o.y!==v.y||o.r!==r){freeSeat(o);unstampX(o);o.x=v.x;o.y=v.y;o.r=r;stampX(o);place(o)}}})}
let subX=false;const trySubX=setInterval(()=>{const db=W.db;if(!db||subX)return;subX=true;clearInterval(trySubX);try{db.doc(PATHX).onSnapshot(s=>applyExtra(s.exists?s.data():null),()=>{})}catch(e){}},700);
// painel
const libCss=`#decoLib{position:fixed;right:12px;top:64px;bottom:96px;width:min(340px,92vw);z-index:58;display:none;flex-direction:column;background:rgba(24,24,28,.92);backdrop-filter:blur(10px);border:2px solid #ffcb3d;border-radius:16px;color:#fff;font:600 13px Nunito,system-ui,sans-serif;box-shadow:0 12px 34px #0009}
#decoLib.on{display:flex}#decoLib header{display:flex;align-items:center;gap:8px;padding:10px 12px 6px}#decoLib header b{flex:1;color:#ffcb3d;font-size:14px}#decoLib header button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer}
#decoLib input{margin:0 12px 6px;padding:7px 10px;border-radius:10px;border:1px solid #444;background:#15161b;color:#fff;font:600 13px Nunito,system-ui,sans-serif}
#decoLib .cats{display:flex;flex-wrap:wrap;gap:5px;padding:0 12px 8px}#decoLib .cats button{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:999px;padding:3px 9px;font:700 11.5px Nunito,system-ui,sans-serif;cursor:pointer}#decoLib .cats button.on{background:#ffcb3d;color:#1b1b22;border-color:#ffcb3d}
#decoLib .grid{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:0 12px 12px;align-content:start}
#decoLib .it{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border-radius:10px;border:1px solid #33353f;background:#1f2129;color:#fff;cursor:pointer;font:600 11px Nunito,system-ui,sans-serif;text-align:center;line-height:1.2}
#decoLib .it:hover{border-color:#ffcb3d}#decoLib .it img{width:72px;height:72px;object-fit:contain}#decoLib .src{padding:0 12px 10px;font-size:10.5px;opacity:.6}`;
document.head.append(Object.assign(document.createElement('style'),{textContent:libCss}));
const lp=document.createElement('div');lp.id='decoLib';lp.setAttribute('role','dialog');lp.setAttribute('aria-label','Biblioteca de móveis');
lp.innerHTML='<header><b>📚 Biblioteca de móveis</b><button type="button" aria-label="Fechar biblioteca">✕</button></header><input type="search" placeholder="Buscar: sofá, cama, planta..."><div class="cats"></div><div class="grid"></div><div class="src">KayKit Furniture Bits · Kenney Furniture e Nature Kit · Poly Haven (todos CC0)</div>';
document.body.append(lp);let libCat='Assentos',libQ='',libList=[];
lp.querySelector('header button').onclick=()=>libPanel(false);lp.querySelector('input').oninput=e=>{libQ=e.target.value.toLowerCase();libGrid()};
function libPanel(on){lp.classList.toggle('on',!!on);if(on)libReady.then(L=>{libList=L;libCats();libGrid()})}
function libCats(){const c=lp.querySelector('.cats');c.textContent='';['Assentos','Mesas','Camas','Armários e estantes','Luz','Tapetes','Plantas','Decoração','Natureza'].forEach(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.className=n===libCat&&!libQ?'on':'';b.onclick=()=>{libCat=n;libQ='';lp.querySelector('input').value='';libCats();libGrid()};c.append(b)})}
function libGrid(){const g=lp.querySelector('.grid');g.textContent='';const items=libList.filter(m=>libQ?ptName(m).toLowerCase().includes(libQ)||m.toLowerCase().includes(libQ):catOf(m)===libCat);
  if(!items.length){g.textContent='Nada aqui.';return}
  for(const m of items){const b=document.createElement('button');b.type='button';b.className='it';const im=document.createElement('img');im.alt='';const t=document.createElement('span');t.textContent=ptName(m);b.append(im,t);
    thumb(m).then(u=>{if(u)im.src=u});b.onclick=()=>libSpawn(m);g.append(b)}}
// miniaturas (um renderer pequeno só pra isso, fila de uma em uma)
let TR=null;const THC={},TQ=[];let tBusy=false;
function thumb(m){if(THC[m])return THC[m];return THC[m]=new Promise(res=>{TQ.push([m,res]);pump()})}
function pump(){if(tBusy||!TQ.length)return;tBusy=true;const [m,res]=TQ.shift();setTimeout(()=>{try{if(!TR){TR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TR.setSize(128,128,false);TR.outputColorSpace=T.SRGBColorSpace;TR.toneMapping=T.ACESFilmicToneMapping}
    const g=libModel(m);if(!g){res(null)}else{const sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x555566,2.4));const dl=new T.DirectionalLight(0xffffff,2);dl.position.set(2,4,3);sc.add(dl);sc.add(g);
      const sz=g.userData.size,r=Math.max(sz.x,sz.y,sz.z)*.75+.05;const cam=new T.PerspectiveCamera(30,1,.01,100);cam.position.set(r*1.6,r*1.4+sz.y*.4,r*2.3);cam.lookAt(0,sz.y*.45,0);TR.setClearColor(0,0);TR.render(sc,cam);res(TR.domElement.toDataURL())}}
  catch(e){console.warn('thumb',m,e);res(null)}tBusy=false;pump()},0)}
// pôr um móvel novo: ele já aparece na mão do admin
function libSpawn(m){if(!E.on)return;if(E.held){msg('Solte o móvel que está na mão antes.');return}if(MOV.filter(o=>o.k==='lib').length>=MAXX){msg('Chegou no limite de '+MAXX+' móveis da biblioteca. Apague algum antes.');return}
  const lab=W.UNDER();const id='x'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);const o=libObj(id,m,W.P1.x,W.P1.y,0,lab);if(!o){msg('Esse móvel não carregou.');return}
  E.from=null;E.held=o;E.r=0;const s=spot(o);G.get(id).position.set(s.x,s.y,s.z);place(o,true);document.body.classList.add('holding');delBtn();
  msg('Novo: '+o.nm+'. Leve até o lugar e clique pra soltar. R gira, Esc desiste.');if(innerWidth<700)libPanel(false)}
const delBtn=()=>{const b=document.getElementById('decoDel');b.hidden=!(E.held&&E.held.k==='lib')};
document.getElementById('decoLibBtn').onclick=e=>{e.currentTarget.blur();libPanel(!lp.classList.contains('on'))};
document.getElementById('decoDel').onclick=e=>{e.currentTarget.blur();libDelete()};
setInterval(delBtn,300);
window.cwDeco={enter,exit,state:E,lib:{spawn:libSpawn,panel:libPanel,list:()=>libList}};
})();
