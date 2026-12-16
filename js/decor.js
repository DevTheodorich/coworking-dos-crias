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
  g.shadowColor='#ffcb3d';g.shadowBlur=16;g.fillStyle='#ffcb3d';g.font='900 44px Nunito,system-ui,sans-serif';g.fillText('ANUNCIE',w/2,170);g.fillStyle='#ffffff';g.font='900 64px Nunito,system-ui,sans-serif';g.fillText('AQUI',w/2,240);
  g.shadowBlur=0;g.fillStyle='#9fd8ff';g.font='700 20px Nunito,system-ui,sans-serif';g.fillText('Coworking dos crias',w/2,300);g.strokeStyle='#ffcb3d';g.lineWidth=4;g.strokeRect(14,14,w-28,h-28)});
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
 plane(19,1,32,15);plane(32,8,39,15);
 plane(13,1,18,7,cafeTex,.22,2);plane(13,8,19,15,concTex,.32,3);plane(33,1,39,7,raisedTex,.4,2);
 // portas: o piso continua por baixo do batente
 plane(18,3,19,5);plane(35,7,36,8,raisedTex,.4,2);plane(12,11,13,13,concTex,.32,3);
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
  if(v==='P'){bx(g,0,0,0,.9,.05,.5,'#5a5f6c');bx(g,0,0,-.2,.9,.35,.05,'#5a5f6c');for(const dx of [-.22,.22]){bx(g,dx,.05,0,.12,.03,.5,'#2f7de1');bx(g,dx,0,.22,.05,.08,.08,'#22202a');bx(g,dx,0,-.22,.05,.08,.08,'#22202a');bx(g,dx,.05,.2,.03,.75,.03,'#c9ccd4');bx(g,dx,.8,.2,.3,.03,.03,'#22202a')}}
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
function buildPoltrona(){const g=new T.Group();const m=libMesh('armchair',.52,.64,.54,null,l=>{const lu=Math.max(.35,Math.pow(l,1/2.2))*1.35;return[.85,.2,.22].map(c=>Math.pow(Math.min(1,c*lu*.88+.08),2.2))});if(m){g.add(m);return g}
  bx(g,0,0,0,.5,.28,.52,'#5a0f14');bx(g,0,.28,0,.5,.12,.52,'#c62828');bx(g,0,.28,-.22,.5,.58,.1,'#b71c1c');return g}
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
  sofa:buildSofa,pufe:buildPufe,poltrona:buildPoltrona,caixote:buildCaixote,pneus:()=>bake(buildPneus()),sacos:()=>bake(buildSacos()),barricada:()=>bake(buildBarricada())};

/* ---------- posição na cena ---------- */
const G=new Map();   // id -> grupo
const LABY=W.LABY;
function dims(o,r){const s=W.MOVSZ[o.k]||[1,1];return r>1?[s[1],s[0]]:[s[0],s[1]]}
function spot(o,x=o.x,y=o.y,r=o.r){const [w,h]=dims(o,r);return{x:x+w/2,z:y+h/2,y:o.lab?LABY:0,ry:o.k==='mesa'?(r>1?Math.PI/2:0):YAW[r]}}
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
function fits(o,x,y,r){for(const [tx,ty] of movFoot(o,x,y,r)){if(ty<(o.lab?16:-NORTH)||ty>=(o.lab?32:16)||tx<0||tx>=W.MW)return false;const t=map[ty]&&map[ty][tx];if(!freeT(o,t)||W.inLab(tx,ty)!==o.lab)return false;
    if(W.P1&&W.P1.x===tx&&W.P1.y===ty&&!W.P1.sit)return false;
    for(const p of W.others.values())if(p.n&&Math.round(p.tx)===tx&&Math.round(p.ty)===ty)return false}
  return true}
// se alguém estava sentado na cadeira que mudou de lugar, levanta
function freeSeat(o){const P1=W.P1;if(P1&&P1.sit&&MOVK.get(P1.x+','+P1.y)===o)W.standUp()}
function lampsSync(){try{const L=W.wxLamps(),u=W.U.uLamps.value;u.forEach((v,i)=>{const l=L[i];if(l)v.set(l[0],l[1],l[2],l[3]);else v.set(0,0,0,0)})}catch(e){}}

/* ---------- sincronização (Firebase: layout/escritorio) ---------- */
const PATH='layout/escritorio';let remote={};
function applyLayout(data){remote=data&&typeof data==='object'?data:{};const ch=[];
  for(const o of MOV){if(o===E.held)continue;const v=remote[o.id];let x=o.d0[0],y=o.d0[1],r=o.d0[2];
    if(v&&Number.isInteger(v.x)&&Number.isInteger(v.y)&&Number.isInteger(v.r)&&v.r>=0&&v.r<=3){x=v.x;y=v.y;r=v.r}
    if(x!==o.x||y!==o.y||r!==o.r)ch.push([o,x,y,r])}
  // tira todos que mudaram antes de colocar de novo (um pode estar indo pro lugar do outro)
  for(const [o] of ch){freeSeat(o);movUnstamp(o)}
  if(ch.some(([o])=>o.k==='poste'))setTimeout(lampsSync,0);
  for(const [o,x,y,r] of ch){const ok=movFoot(o,x,y,r).every(([tx,ty])=>freeT(o,map[ty]?.[tx]));if(ok){o.x=x;o.y=y;o.r=r}movStamp(o);place(o)}}
let subOn=false;const trySub=setInterval(()=>{const db=W.db;if(!db||subOn)return;subOn=true;clearInterval(trySub);
  try{db.doc(PATH).onSnapshot(s=>applyLayout(s.exists?s.data():null),()=>{})}catch(e){}},700);
function save(o){const db=W.db;if(!db)return Promise.resolve(false);return db.doc(PATH+'/'+o.id).setRaw({x:o.x,y:o.y,r:o.r}).then(()=>true)}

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
const hud=document.createElement('div');hud.id='decoHud';hud.innerHTML='<span class="t"><b>Modo decoração</b> · clique num móvel pra pegar (em qualquer cômodo, até no subsolo), clique no chão pra soltar · <kbd>R</kbd> gira · <kbd>Esc</kbd> cancela</span><button id="decoReset">Voltar tudo pro lugar original</button><button id="decoExit">Sair</button><span id="decoMsg" role="status"></span>';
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
  freeSeat(o);E.from=[o.x,o.y,o.r];movUnstamp(o);E.held=o;E.r=o.r;document.body.classList.add('holding');msg('Pegou: '+NAME[o.k]+'. Clique onde quer soltar.');aim(e)}
const NAME={mesa:'mesa',cadeira:'cadeira',planta:'planta',totem:'totem de anúncio',placa:'placa de boas-vindas',veiculo:'veículo',estante:'estante de switches',poste:'poste de luz',cesta:'cesta de piquenique',
  toalha:'toalha de piquenique',banco:'banco',sofa:'sofá',pufe:'pufe',poltrona:'poltrona',caixote:'caixote',pneus:'pilha de pneus',sacos:'sacos de areia',barricada:'barricada'};
function drop(){const o=E.held;if(!o)return;if(!E.ok){msg('Não cabe aí: precisa ser chão livre, sem parede, móvel ou gente em cima.');return}
  o.x=E.x;o.y=E.y;o.r=E.r;movStamp(o);place(o);if(o.k==='poste')lampsSync();E.held=null;document.body.classList.remove('holding');mark.visible=false;
  save(o).then(ok=>msg(ok?NAME[o.k][0].toUpperCase()+NAME[o.k].slice(1)+' no lugar novo. Todo mundo já está vendo.':'Mudou só aqui: sem conexão com o servidor.'))
    .catch(()=>msg('O Firebase recusou. Publique as regras novas do database.rules.json (veja o README).'))}
function cancel(){const o=E.held;if(!o)return;const [x,y,r]=E.from;o.x=x;o.y=y;o.r=r;movStamp(o);place(o);E.held=null;document.body.classList.remove('holding');mark.visible=false;msg('Cancelado.')}
function rotate(){const o=E.held;if(!o)return;E.r=o.k==='mesa'?(E.r>1?0:2):[3,2,0,1][E.r];if(lastEv)aim(lastEv)}
function enter(){if(!W.adm){W.say2('Só o admin pode mudar os móveis de lugar.');return}if(W.fp&&!W.UNDER())W.toggleFP();E.on=true;hud.classList.add('on');document.body.classList.add('deco');
  msg(W.db?'':'Sem conexão: o que você mudar vale só nesta aba.')}
function exit(){cancel();E.on=false;E.hover=null;hud.classList.remove('on');document.body.classList.remove('deco','holding');mark.visible=false;msg('')}
cv.addEventListener('pointerdown',onDown,true);cv.addEventListener('pointermove',onMove);
addEventListener('keydown',e=>{if(!E.on||e.target.matches('input,textarea'))return;
  if(e.key==='r'||e.key==='R'){if(E.held){e.preventDefault();e.stopImmediatePropagation();rotate()}}
  else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(E.held)cancel();else exit()}},true);
cv.addEventListener('contextmenu',e=>{if(E.on&&E.held){e.preventDefault();rotate()}});
document.getElementById('decoExit').onclick=e=>{e.currentTarget.blur();exit()};
document.getElementById('decoReset').onclick=e=>{const b=e.currentTarget;b.blur();if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Tem certeza? Clique de novo';return}
  b.classList.remove('sure');b.textContent='Voltar tudo pro lugar original';cancel();
  const db=W.db;if(db)db.doc(PATH).delete().then(()=>msg('Tudo de volta ao lugar original.')).catch(()=>msg('O Firebase recusou. Publique as regras novas do database.rules.json.'));else{applyLayout({});msg('Tudo de volta (só nesta aba).')}};

// botão no painel do admin
{const grid=document.querySelector('#admOv .admgrid');if(grid){const lb=document.createElement('label');lb.textContent='Decoração';const d=document.createElement('div');d.className='admdeco';
  const b=document.createElement('button');b.textContent='Mudar móveis de lugar';b.onclick=()=>{W.closeAdm();enter()};d.append(b);grid.after(lb,d)}}
window.cwDeco={enter,exit,state:E};
})();
