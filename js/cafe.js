/* ============================================================
   Kissa dos Crias: café-bar japonês do subsolo (onde era a Arena PvP)
   e a Sala de chá com tatame (onde era o Stand de Tiro).
   O mapa (index.html) marca: '%' móvel que bloqueia, '$' banqueta alta,
   '<' cadeira, '*' almofada no chão. Aqui só desenha e cuida do cardápio.
   ============================================================ */
(function(){
const W=window.CWI,T=window.THREE;if(!T||!W||!W.scene)return;
const scene=W.scene,LABY=W.LABY,H=2.38,lin=c=>new T.Color(c).convertSRGBToLinear();
const cvTex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(rep)t.repeat.set(rep[0],rep[1]);return t};
const JP="'Noto Sans JP','Noto Sans CJK JP','Hiragino Sans','Yu Gothic','Noto Sans CJK SC',sans-serif";

/* ---------- texturas ---------- */
const woodTex=cvTex(256,256,(g,w,h)=>{for(let i=0;i<8;i++){const y=i*h/8,b=110+((i*53)%40);g.fillStyle=`rgb(${b+40},${b-10},${b-50})`;g.fillRect(0,y,w,h/8);
  for(let k=0;k<40;k++){g.fillStyle=`rgba(60,30,10,${Math.random()*.12})`;g.fillRect(Math.random()*w,y+Math.random()*h/8,30+Math.random()*80,1)}
  g.fillStyle='rgba(40,20,8,.55)';g.fillRect(0,y,w,2);g.fillRect(((i*97)%w),y,2,h/8)}});
const tatamiTex=cvTex(256,512,(g,w,h)=>{g.fillStyle='#b9b47a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){g.fillStyle=`rgba(${Math.random()<.5?90:150},${Math.random()<.5?100:140},40,.18)`;g.fillRect(0,y,w,1)}
  g.fillStyle='#2b3a2a';g.fillRect(0,0,14,h);g.fillRect(w-14,0,14,h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)});
const shojiTex=cvTex(256,384,(g,w,h)=>{g.fillStyle='#f4ead3';g.fillRect(0,0,w,h);g.fillStyle='rgba(180,150,100,.08)';for(let k=0;k<300;k++)g.fillRect(Math.random()*w,Math.random()*h,2,2);
  g.fillStyle='#5a3b22';for(let i=0;i<=4;i++)g.fillRect(i*w/4-3,0,6,h);for(let j=0;j<=6;j++)g.fillRect(0,j*h/6-3,w,6);g.fillRect(0,0,w,12);g.fillRect(0,h-12,w,12);g.fillRect(0,0,12,h);g.fillRect(w-12,0,12,h)});
const ceilTex=cvTex(256,256,(g,w,h)=>{g.fillStyle='#3a2516';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#4a2f1c':'#432a19';g.fillRect(0,i*32+2,w,28)}});
const menuTex=cvTex(512,256,(g,w,h)=>{g.fillStyle='#1d2620';g.fillRect(0,0,w,h);g.strokeStyle='#8a5a2e';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);
  g.fillStyle='#f4ead3';g.textAlign='center';g.font=`900 40px ${JP}`;g.fillText('喫茶 メニュー',w/2,58);
  g.textAlign='left';g.font=`600 22px Nunito,system-ui,${JP}`;const L=['☕ Café coado · Espresso','🍵 Matcha latte · Sencha · Hōjicha','🫧 Ramune · Calpis · Soda de melão','🍙 Onigiri · Dorayaki · Dango · Taiyaki'];
  L.forEach((t,i)=>g.fillText(t,34,104+i*38))});
const norenTex=cvTex(256,128,(g,w,h)=>{g.fillStyle='#1f2f5a';g.fillRect(0,0,w,h);g.fillStyle='#f4ead3';g.textAlign='center';g.textBaseline='middle';g.font=`900 64px ${JP}`;g.fillText('喫茶',w/2,h/2+4);
  g.fillStyle='rgba(0,0,0,.35)';for(let i=1;i<4;i++)g.fillRect(i*w/4-1,0,2,h)});
const scrollTex=cvTex(128,384,(g,w,h)=>{g.fillStyle='#efe6cf';g.fillRect(0,0,w,h);g.fillStyle='#1b1b22';g.textAlign='center';g.font=`900 64px ${JP}`;['一','期','一','会'].forEach((c,i)=>g.fillText(c,w/2,80+i*78));
  g.fillStyle='#b3261e';g.fillRect(w/2-12,h-46,24,24)});
const jihankiTex=(a,b)=>cvTex(128,256,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#e9f3ff';g.fillRect(10,14,w-20,130);
  const cs=['#e3412b','#2f7de1','#2fa34f','#f2c21a','#8e4fd6','#f07a1a','#ffffff','#1b1b22'];for(let r=0;r<3;r++)for(let c=0;c<4;c++){g.fillStyle=cs[(r*4+c+b)%cs.length];g.fillRect(18+c*24,22+r*42,16,30);g.fillStyle='#ff3b30';g.fillRect(18+c*24,56+r*42,16,4)}
  g.fillStyle='#1b1b22';g.fillRect(14,196,w-28,40);g.fillStyle='#f4ead3';g.font='700 14px Nunito,system-ui';g.textAlign='center';g.fillText(b?'つめた〜い':'あったか〜い',w/2,170)});

/* ---------- materiais ---------- */
const MC=new Map();
const mat=(c,o={})=>{const k=c+JSON.stringify(o);if(MC.has(k))return MC.get(k);const m=new T.MeshStandardMaterial({color:lin(c),roughness:o.r??.75,metalness:o.m??0});
  if(o.e){m.emissive=lin(o.ec||c);m.emissiveIntensity=o.e}if(o.map){m.map=o.map;if(o.e){m.emissiveMap=o.map}}if(o.t){m.transparent=true;m.opacity=o.t;m.depthWrite=false}if(o.ds)m.side=T.DoubleSide;MC.set(k,m);return m};
const WOOD=mat('#ffffff',{map:woodTex,r:.7}),DARK=mat('#3b2416',{r:.6}),HINOKI=mat('#d9b27a',{r:.55}),BLACK=mat('#1b1b20',{r:.5}),CHROME=mat('#c9ccd4',{r:.25,m:.8});
const SHOJI=mat('#ffffff',{map:shojiTex,e:.32,ec:'#ffe2b8',r:.9}),RED=mat('#c9302c',{r:.6}),CUSH=mat('#8e2a2a',{r:.9});

const G=new T.Group();G.name='cafe';
const box=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,LABY+y+h/2,z);G.add(o);return o};
const cyl=(x,y,z,r1,r2,h,m,s=14)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,s),m);o.position.set(x,LABY+y+h/2,z);G.add(o);return o};
const sph=(x,y,z,r,m,sy=1)=>{const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,LABY+y,z);o.scale.y=sy;G.add(o);return o};
const plane=(x,y,z,w,h,m,ry=0,rx=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,LABY+y,z);o.rotation.set(rx,ry,0);G.add(o);return o};

/* ---------- pisos e teto ---------- */
{const f=plane(27,.006,23,14,12,mat('#ffffff',{map:woodTex.clone(),r:.65}),0,-Math.PI/2);f.material.map.repeat.set(7,6);f.material.map.needsUpdate=true}
{const f=plane(16,.006,23,6,12,mat('#ffffff',{map:tatamiTex,r:.85}),0,-Math.PI/2);tatamiTex.repeat.set(3,3)}
plane(19.5,.008,23.5,1,2,WOOD,0,-Math.PI/2);   // soleira entre as salas
{const c=plane(23.5,2.37,23,21,12,mat('#ffffff',{map:ceilTex,r:.9}),0,Math.PI/2);ceilTex.repeat.set(10,6);
  for(let x=14;x<=33;x+=2.5)box(x,2.24,23,.14,.13,12,DARK)}   // vigas

/* ---------- paredes: rodapé de madeira + painéis shoji iluminados ---------- */
// lado: 'n' (z fixo, olhando pro sul), 's' (olhando pro norte), 'w' (x fixo, olhando pro leste), 'e' (olhando pro oeste)
function wall(side,fixed,a0,a1,shoji=true){const L=a1-a0,c=(a0+a1)/2,off=.02;
  const P=(y,h,m,inset=0)=>{if(side==='n')return plane(c,y,fixed+off+inset,L,h,m,0);if(side==='s')return plane(c,y,fixed-off-inset,L,h,m,Math.PI);
    if(side==='w')return plane(fixed+off+inset,y,c,L,h,m,Math.PI/2);return plane(fixed-off-inset,y,c,L,h,m,-Math.PI/2)};
  P(.4,.8,DARK);P(2.31,.14,DARK);
  if(shoji){const n=Math.max(1,Math.round(L/.95)),pw=L/n;for(let i=0;i<n;i++){const a=a0+pw*(i+.5),m=SHOJI;
      if(side==='n'||side==='s')plane(a,1.53,side==='n'?fixed+.025:fixed-.025,pw-.04,1.46,m,side==='n'?0:Math.PI);else plane(side==='w'?fixed+.025:fixed-.025,1.53,a,pw-.04,1.46,m,side==='w'?Math.PI/2:-Math.PI/2)}}
  else P(1.53,1.46,mat('#e9dcc0',{r:.95}))}
// café (x 20..34, z 17..29)
wall('w',20,17,22);wall('w',20,24,29);wall('e',34,18,29);wall('s',29,20,26);wall('s',29,28,34);
// sala de chá (x 13..19, z 17..29)
wall('n',17,13,19);wall('w',13,17,20);wall('w',13,21,29);wall('e',19,17,22);wall('e',19,24,29);wall('s',29,13,16);wall('s',29,17,19);

/* ---------- café: prateleira do fundo, balcão e banquetas ---------- */
box(26,0,17.3,10,.95,.6,DARK);box(26,.95,17.32,10.1,.05,.66,HINOKI);   // balcão de trás
for(const y of [1.3,1.68,2.02])box(26,y,17.13,10,.04,.26,HINOKI);
box(26,1.0,17.03,10,1.3,.02,mat('#2a1a10',{r:.9}));
for(let x=21.2;x<30.9;x+=.42){if(Math.abs(x-28.6)<.9)continue;const y=[1.34,1.72][Math.round(x*7)%2],c=['#2fa34f','#7a3b1c','#e9f3ff','#1f5a3a','#b3261e'][Math.round(x*10)%5];cyl(x,y,17.13,.055,.055,.2,mat(c,{r:.25,t:c==='#e9f3ff'?.7:undefined}));cyl(x,y+.2,17.13,.02,.03,.08,mat(c,{r:.25}))}
box(26,1.31,17.25,10,.015,.02,mat('#ffb36b',{e:2}));box(26,1.69,17.25,10,.015,.02,mat('#ffb36b',{e:2}));   // luz embaixo das prateleiras
// máquina de espresso, sifões e chaleira em cima do balcão de trás
box(22.6,1.0,17.35,.62,.42,.4,CHROME);box(22.6,1.42,17.35,.66,.04,.44,BLACK);for(const dx of [-.15,.15])box(22.6+dx,1.12,17.58,.06,.08,.08,BLACK);
for(const x of [24.6,25.1]){cyl(x,1.0,17.35,.09,.12,.03,BLACK);sph(x,1.16,17.35,.1,mat('#d8f0ff',{r:.05,t:.55}));cyl(x,1.24,17.35,.04,.04,.22,mat('#d8f0ff',{r:.05,t:.5}));sph(x,1.55,17.35,.08,mat('#d8f0ff',{r:.05,t:.5}))}
cyl(26.4,1.0,17.35,.12,.14,.18,mat('#2b2b30',{r:.3,m:.6}));cyl(26.4,1.18,17.35,.04,.08,.06,mat('#2b2b30',{r:.3,m:.6}));
// cardápio no alto
{const m=plane(28.6,1.82,17.06,1.6,.8,mat('#ffffff',{map:menuTex,e:.25,r:.9}));}
// balcão (z 19) de hinoki com frente ripada
box(26,0,19.55,10,.98,.5,DARK);box(26,.98,19.5,10.2,.06,.75,HINOKI);
for(let x=21.1;x<31;x+=.16)box(x,.04,19.81,.07,.9,.04,mat('#5a3b22',{r:.7}));
box(26,.04,19.84,10,.02,.02,mat('#ffb36b',{e:1.6}));   // luz de pé
// coisinhas no balcão (KayKit) entram depois
// banquetas (z 20)
for(let x=21;x<=30;x++){const cx=x+.5,cz=20.5;cyl(cx,0,cz,.2,.22,.03,CHROME);cyl(cx,.03,cz,.03,.03,.62,CHROME);const r=cyl(cx,.38,cz,.15,.15,.02,CHROME,20);cyl(cx,.65,cz,.21,.21,.06,CUSH,20)}

/* ---------- café: lanternas vermelhas (chōchin) em cima do balcão ---------- */
const lanterns=[];const LANT=mat('#e0332b',{e:1.2,ec:'#ff6a3d',r:.8});
for(const x of [22.3,24.8,27.3,29.8]){cyl(x,2.2,19.5,.01,.01,.17,BLACK,4);const l=sph(x,1.95,19.5,.2,LANT,1.25);lanterns.push(l);cyl(x,2.17,19.5,.11,.11,.05,BLACK);cyl(x,1.68,19.5,.11,.11,.05,BLACK)}

/* ---------- café: mesas pra 4 com cadeiras de madeira e luminária de papel ---------- */
const PAPER=mat('#fff4df',{e:1.3,ec:'#ffd9a0',r:.9});
for(const [x0,z] of [[22,24],[28,24],[22,27],[28,27]]){const cx=x0+1,cz=z+.5;box(cx,.72,cz,1.9,.06,.86,HINOKI);for(const [dx,dz] of [[-.85,-.35],[.85,-.35],[-.85,.35],[.85,.35]])box(cx+dx,0,cz+dz,.07,.72,.07,DARK);
  for(const x of [x0,x0+1])for(const s of [-1,1]){const sx=x+.5,sz=cz+s*1,CW=mat('#a8743f',{r:.6});box(sx,.42,sz,.44,.05,.42,CW);for(const [a,b] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])box(sx+a,0,sz+b,.04,.42,.04,DARK);
    for(const a of [-.18,.18])box(sx+a,.47,sz+s*.19,.04,.48,.04,DARK);for(const y of [.62,.84])box(sx,y,sz+s*.19,.4,.07,.03,CW)}
  cyl(cx,1.75,cz,.005,.005,.62,BLACK,4);cyl(cx,1.52,cz,.22,.18,.24,PAPER,16)}
/* ---------- café: balcãozinho na parede leste com banquetas ---------- */
box(33.75,0,26,.5,.98,4,DARK);box(33.72,.98,26,.58,.05,4.05,HINOKI);
for(let z=24;z<=27;z++){const cx=32.5,cz=z+.5;cyl(cx,0,cz,.2,.22,.03,CHROME);cyl(cx,.03,cz,.03,.03,.62,CHROME);cyl(cx,.65,cz,.21,.21,.06,mat('#2b3a5a',{r:.9}),20)}
/* ---------- café: cerejeira ---------- */
{const cx=33,cz=22;box(cx,0,cz,1.7,.45,1.7,DARK);box(cx,.45,cz,1.6,.03,1.6,mat('#4a3a2a',{r:1}));
  const tr=mat('#4a3020',{r:.9});cyl(cx,.45,cz,.09,.13,1.0,tr,8);const b1=cyl(cx-.25,1.25,cz,.05,.07,.6,tr,6);b1.rotation.z=.6;const b2=cyl(cx+.2,1.3,cz+.1,.05,.07,.55,tr,6);b2.rotation.z=-.7;
  const pk=[mat('#ffb7c9',{e:.25,r:.9}),mat('#ff9fb8',{e:.25,r:.9}),mat('#ffd3df',{e:.25,r:.9})];let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let k=0;k<16;k++)sph(cx+(rnd()-.5)*1.3,1.55+rnd()*.55,cz+(rnd()-.5)*1.3,.22+rnd()*.14,pk[k%3],.8);
  for(let k=0;k<26;k++){const p=plane(cx+(rnd()-.5)*1.6,.02,cz+(rnd()-.5)*1.6,.05,.05,pk[k%3],rnd()*3,-Math.PI/2)}}
/* ---------- café: máquinas de bebida (jidōhanbaiki) ---------- */
const jMs=[mat('#ffffff',{map:jihankiTex('#d8322b',0),e:.55,r:.5}),mat('#ffffff',{map:jihankiTex('#f4f4f0',1),e:.55,r:.5})];
for(const [x,m] of [[32.5,jMs[0]],[33.5,jMs[1]]]){box(x,0,17.35,.9,1.85,.62,mat(m===jMs[0]?'#c42a24':'#e8e8ea',{r:.5}));plane(x,.95,17.67,.8,1.6,m)}
/* ---------- noren nas portas ---------- */
const NOREN=mat('#ffffff',{map:norenTex,r:.95});   // dois lados, cada um lendo certo
for(const [ry,o] of [[Math.PI/2,.006],[-Math.PI/2,-.006]])plane(20.03+o,1.95,23.5,2,.62,NOREN,ry);
for(const [ry,o] of [[Math.PI,-.006],[0,.006]]){plane(27,1.95,28.97+o,2,.62,NOREN,ry);plane(16.5,1.95,28.97+o,1,.55,NOREN,ry)}
box(27,2.25,28.97,2.1,.04,.04,DARK);box(20.03,2.25,23.5,.04,.04,2.1,DARK);box(16.5,2.25,28.97,1.1,.04,.04,DARK);

/* ---------- sala de chá ---------- */
for(const [x0,z] of [[14,19],[17,19],[14,25],[17,25]]){const cx=x0+1,cz=z+.5;box(cx,.28,cz,1.8,.06,.8,mat('#2a1712',{r:.55}));for(const [dx,dz] of [[-.8,-.32],[.8,-.32],[-.8,.32],[.8,.32]])box(cx+dx,0,cz+dz,.08,.28,.08,mat('#2a1712',{r:.55}));
  for(const x of [x0,x0+1])for(const s of [-1,1]){box(x+.5,0,cz+s*1,.62,.07,.62,mat(s<0?'#2b3a6a':'#8e2a2a',{r:.95}))}
  // jogo de chá
  sph(cx-.25,.42,cz,.08,mat('#3a4a3a',{r:.4}),.8);cyl(cx-.25,.47,cz,.02,.03,.04,mat('#3a4a3a',{r:.4}));for(const dx of [.15,.4])cyl(cx+dx,.34,cz+(dx>.3?.12:-.1),.045,.035,.07,mat('#e8e2d0',{r:.4}))}
// andon (luminária de papel no chão) e bonsai
for(const [x,z] of [[13.5,17.5],[13.5,28.5]]){box(x,0,z,.32,.06,.32,DARK);box(x,.06,z,.28,.62,.28,PAPER);box(x,.68,z,.32,.04,.32,DARK)}
{const cx=18.5,cz=28.5;box(cx,0,cz,.5,.2,.36,mat('#3a5a8a',{r:.4}));const tr=mat('#4a3020',{r:.9});cyl(cx,.2,cz,.03,.05,.3,tr,6);for(const [a,b,c] of [[-.12,.52,0],[.1,.58,.04],[0,.66,-.05]])sph(cx+a,b,cz+c,.13,mat('#2f6b3a',{r:.9}),.6)}
// pergaminho (一期一会) na parede norte
box(16,1.0,17.05,.5,1.3,.02,mat('#8a5a2e',{r:.8}));plane(16,1.65,17.07,.42,1.2,mat('#ffffff',{map:scrollTex,r:.95}));

/* ---------- junta tudo por material (menos chamadas de desenho) ---------- */
function bake(g){const BGU=T.BufferGeometryUtils;if(!BGU||!BGU.mergeGeometries)return g;g.updateMatrixWorld(true);const by=new Map(),rm=[];
  g.traverse(m=>{if(!m.isMesh||lanterns.includes(m))return;if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(m)});
  for(const [mt,ms] of by){if(ms.length<2)continue;const gs=ms.map(m=>{const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();for(const a of Object.keys(q.attributes))if(!['position','normal','uv'].includes(a))q.deleteAttribute(a);q.applyMatrix4(m.matrixWorld);return q});
    const mg=BGU.mergeGeometries(gs,false);if(!mg)continue;const one=new T.Mesh(mg,mt);g.add(one);rm.push(...ms)}
  for(const m of rm)m.parent.remove(m);return g}
bake(G);G.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=!m.material.transparent&&!(m.material.emissiveIntensity>.3)}});scene.add(G);

/* ---------- itens do KayKit Restaurant Bits (potes, tigelas, panela) ---------- */
try{const L=new T.GLTFLoader();if(T.MeshoptDecoder)L.setMeshoptDecoder(T.MeshoptDecoder);
  L.loadAsync('assets/cafe/kaykit-cafe.glb?v=1').then(g=>{const by={};for(const n of g.scene.children)by[n.name]=n;
    const put=(n,x,y,z,s,ry=0)=>{const src=by[n];if(!src)return;const o=src.clone(true);o.scale.setScalar(s);o.position.set(x,LABY+y,z);o.rotation.y=ry;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});scene.add(o)};
    // potes nas prateleiras
    [['jar_A_small',21.4],['jar_B_small',22.1],['jar_C_small',27.6],['jar_D_small',28.3],['jar_A_small',29.2],['jar_B_small',30.4]].forEach(([n,x])=>put(n,x,2.06,17.13,.3));
    put('jar_A_medium',23.6,1.0,17.35,.32);put('jar_C_medium',27.6,1.0,17.38,.32);put('pot_A',29.6,1.0,17.38,.28);
    // no balcão: tigelas, pratinhos e cardápios
    [[21.6,'bowl_small'],[23.2,'menu'],[24.9,'plate_small'],[26.5,'stew_bowl'],[28.2,'menu'],[29.8,'bowl_small']].forEach(([x,n])=>put(n,x,1.04,19.45,n==='menu'?.3:.32,n==='menu'?Math.PI:0));
    // nas mesas
    for(const [x0,z] of [[22,24],[28,24],[22,27],[28,27]]){put('bowl_small',x0+.55,.78,z+.5,.26);put('stew_bowl',x0+1.4,.71,z+.5,.3)}
  }).catch(()=>{})}catch(e){}

/* ---------- cardápio (balcão, mesas, máquinas e sala de chá) ---------- */
const MENU={
  balcao:{t:'Kissa dos Crias · 喫茶',d:'Peça no balcão. A bebida fica na sua mão por uns minutos e a galera vê.',g:[
    ['Quentes',[['☕','Café coado','um café coado'],['☕','Espresso','um espresso'],['🥛','Café com leite','um café com leite'],['🍵','Matcha latte','um matcha latte'],['🍵','Hōjicha','um hōjicha']]],
    ['Geladas',[['🧋','Café gelado','um café gelado'],['🍈','Soda de melão','uma soda de melão com sorvete'],['🫧','Ramune','uma ramune'],['🥤','Calpis','um calpis'],['🍑','Chá gelado de pêssego','um chá gelado de pêssego']]],
    ['Comidinhas',[['🍙','Onigiri','um onigiri',1],['🥞','Dorayaki','um dorayaki',1],['🍡','Dango','um dango',1],['🐟','Taiyaki','um taiyaki',1],['🍈','Pão de melão','um pão de melão',1]]]]},
  jihanki:{t:'Máquina de bebidas · 自動販売機',d:'Aperte um botão e a lata cai lá embaixo.',g:[['Latinhas',[['🥫','Café em lata','um café em lata'],['🍵','Chá verde gelado','um chá verde gelado'],['🫧','Ramune','uma ramune'],['💧','Isotônico','um isotônico'],['🥤','Calpis','um calpis']]]]},
  cha:{t:'Sala de chá · 茶室',d:'Sente na almofada e peça um chá pra mesa.',g:[['Chás',[['🍵','Matcha','um matcha batido na hora'],['🍵','Sencha','um sencha'],['🍵','Genmaicha','um genmaicha'],['🍵','Hōjicha','um hōjicha']]],['Docinhos',[['🍡','Dango','um dango',1],['🍥','Mochi','um mochi',1],['🌸','Sakura mochi','um sakura mochi',1]]]]}};
const ov=document.createElement('div');ov.className='ov';ov.id='cafeOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Cardápio do café');
ov.innerHTML='<div class="card cafecard"><button class="x" id="cafeX">Fechar</button><h2 id="cafeH"></h2><p id="cafeD"></p><div id="cafeL"></div></div>';
document.body.append(ov);
const st=document.createElement('style');st.textContent=`.cafecard h3{margin:14px 0 6px;font-size:15px}.cafegrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.cafegrid button{display:flex;align-items:center;gap:8px;text-align:left;background:#fff;border:2px solid #1b1b22;border-radius:10px;padding:9px 10px;font:700 14px Nunito,system-ui,sans-serif;color:#1b1b22;cursor:pointer}
.cafegrid button:hover,.cafegrid button:focus-visible{background:#ffcb3d}.cafegrid b{font-size:22px;line-height:1}`;document.head.append(st);
const close=()=>{ov.classList.remove('on')};
new MutationObserver(()=>{if(!ov.classList.contains('on'))W.busy=false}).observe(ov,{attributes:true,attributeFilter:['class']});
document.getElementById('cafeX').onclick=close;ov.addEventListener('click',e=>{if(e.target===ov)close()});
function order(it){const [em,nm,art,food]=it,now=performance.now();close();
  if(!food){W.P1.cupK=1;W.P1.cup=now+180000}
  W.pub();W.speak((food?'está comendo ':'pediu ')+art+' '+em,true);W.say2(food?`Saiu ${art}! Itadakimasu! ${em}`:`Saiu ${art} ${em}. Fica na sua mão por uns minutos.`)}
function open(k){const M=MENU[k];document.getElementById('cafeH').textContent=M.t;document.getElementById('cafeD').textContent=M.d;const L=document.getElementById('cafeL');L.textContent='';
  for(const [gt,its] of M.g){const h=document.createElement('h3');h.textContent=gt;const gr=document.createElement('div');gr.className='cafegrid';
    for(const it of its){const b=document.createElement('button');b.type='button';const e=document.createElement('b');e.textContent=it[0];e.setAttribute('aria-hidden','true');b.append(e,document.createTextNode(it[1]));b.onclick=()=>order(it);gr.append(b)}
    L.append(h,gr)}
  W.busy=true;W.held=[];try{W.fpKeys.clear()}catch(e){}if(document.pointerLockElement)document.exitPointerLock();ov.classList.add('on');setTimeout(()=>L.querySelector('button')?.focus(),60)}

/* ---------- o que acontece ao apertar E na frente de cada coisa ---------- */
window.cwCafeAct=(x,y)=>{
  if(y===19&&x>=21&&x<=30||y===17&&x>=21&&x<=30||x===33&&y>=24&&y<=27){open('balcao');return true}
  if(y===17&&(x===32||x===33)){open('jihanki');return true}
  if((y===19||y===25)&&(x===14||x===15||x===17||x===18)){open('cha');return true}
  if((y===24||y===27)&&(x===22||x===23||x===28||x===29)){open('balcao');return true}
  if((x===32||x===33)&&(y===21||y===22)){W.say2('Uma cerejeira em flor (sakura). As pétalas caem devagarinho no chão do café.');return true}
  if(x===13&&(y===17||y===28)){W.say2('Um andon: luminária de papel japonesa. Luz boa pra tomar chá.');return true}
  if(x===18&&y===28){W.say2('Um bonsai bem cuidado. Alguém rega ele todo dia.');return true}
  return false};
})();
