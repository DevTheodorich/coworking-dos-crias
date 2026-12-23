/* ============================================================
   Cinema fofo (subsolo): lâmpadas de letreiro piscando em volta
   da tela, varal de luzinhas coloridas no teto, carrinho de pipoca,
   cartazes de filmes de brincadeira, letreiro neon na entrada e
   estrelinhas brilhando no corredor. Só objetos emissivos (sem luz
   nova), pra não pesar no computador.
   ============================================================ */
(function(){
const W=window.CWI,T=window.THREE;if(!T||!W||!W.scene)return;
const scene=W.scene,LABY=W.LABY,lin=c=>new T.Color(c).convertSRGBToLinear();
const cvTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const em=(c,i=2)=>new T.MeshStandardMaterial({color:lin(c),emissive:lin(c),emissiveIntensity:i,roughness:.4});
const add=(geo,mat,x,y,z,ry=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
const BULB=new T.SphereGeometry(.028,8,6);
// ---------- lâmpadas de letreiro em volta da tela (parede leste, x≈50.4, tela centrada em z 23.5) ----------
const SX=50.3,SZ=23.5,SW=4.25,Y0=LABY+.12,Y1=LABY+2.28;
const bulbA=em('#ffd86b',2.6),bulbB=em('#ff9dbb',2.2),bulbs=[];
{const pts=[];const n=26;for(let i=0;i<=n;i++){const z=SZ-SW/2+SW*i/n;pts.push([z,Y1],[z,Y0])}for(let i=1;i<10;i++){const y=Y0+(Y1-Y0)*i/10;pts.push([SZ-SW/2,y],[SZ+SW/2,y])}
 pts.forEach(([z,y],i)=>{const m=add(BULB,i%2?bulbA:bulbB,SX,y,z);bulbs.push(m)})}
// ---------- varal de luzinhas no teto (norte e sul, de ponta a ponta) ----------
const COL=['#ff9dbb','#ffd86b','#7fdcc0','#9fd4ff','#c4b2ff'],fair=COL.map(c=>em(c,2.2)),wireM=new T.MeshBasicMaterial({color:'#2a2230'});
for(const z of [17.35,29.65]){const x0=38.2,x1=50.6,pts=[];for(let k=0;k<=40;k++){const t=k/40,x=x0+(x1-x0)*t,sag=Math.abs(Math.sin(t*Math.PI*4))*.22;pts.push(new T.Vector3(x,LABY+2.3-sag,z))}
  const cur=new T.CatmullRomCurve3(pts);add(new T.TubeGeometry(cur,120,.006,4,false),wireM,0,0,0);
  for(let k=0;k<44;k++){const p=cur.getPoint(k/43);add(BULB,fair[k%fair.length],p.x,p.y-.035,p.z)}}
// ---------- carrinho de pipoca perto da entrada ----------
{const g=new T.Group();g.position.set(38.55,LABY,20.55);g.rotation.y=Math.PI/2;scene.add(g);
 const red=new T.MeshStandardMaterial({color:lin('#e8475f'),roughness:.6}),wht=new T.MeshStandardMaterial({color:lin('#fff6ea'),roughness:.6}),gold=new T.MeshStandardMaterial({color:lin('#ffcf4a'),roughness:.35,metalness:.4}),glass=new T.MeshStandardMaterial({color:lin('#dff4ff'),transparent:true,opacity:.35,roughness:.1});
 const b=(w,h,d,x,y,z,m)=>{const k=new T.Mesh(new T.BoxGeometry(w,h,d),m);k.position.set(x,y,z);k.castShadow=true;g.add(k);return k};
 for(let i=0;i<6;i++)b(.1,.5,.42,-.25+i*.1,.3,0,i%2?wht:red);           // base listrada
 b(.62,.04,.46,0,.57,0,gold);b(.58,.42,.42,0,.8,0,glass);b(.62,.05,.46,0,1.03,0,red);
 const cone=new T.Mesh(new T.ConeGeometry(.36,.18,4),red);cone.rotation.y=Math.PI/4;cone.position.y=1.15;g.add(cone);
 const pop=new T.MeshStandardMaterial({color:lin('#fff1b8'),roughness:.9});const pg=new T.IcosahedronGeometry(.035,0);
 for(let i=0;i<70;i++){const k=new T.Mesh(pg,pop);k.position.set((Math.random()-.5)*.48,.6+Math.random()*.14,(Math.random()-.5)*.32);g.add(k)}
 for(const sx of [-.24,.24]){const w=new T.Mesh(new T.TorusGeometry(.09,.025,8,16),new T.MeshStandardMaterial({color:lin('#3a3040')}));w.position.set(sx,.09,.22);g.add(w)}
 const lab=cvTex(256,64,(c,w,h)=>{c.fillStyle='#fff6ea';c.fillRect(0,0,w,h);c.fillStyle='#e8475f';c.font='800 40px Fredoka,Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🍿 PIPOCA',w/2,h/2+2)});
 const sg=new T.Mesh(new T.PlaneGeometry(.5,.125),new T.MeshBasicMaterial({map:lab}));sg.position.set(0,1.0,.235);g.add(sg)}
// ---------- cartazes de filmes de brincadeira (parede norte) ----------
const POST=[['O Gato de','Botas de TI','#ff9dbb','🐱'],['Procurando','o Ping','#9fd4ff','🐟'],['Toy','Server','#ffd86b','🤠'],['Divertida','Mente 404','#c4b2ff','🧠']];
POST.forEach(([a,b,c,e],i)=>{const t=cvTex(160,240,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(8,8,w-16,h-16);g.fillStyle=c;g.fillRect(14,14,w-28,h-28);
   g.font='64px serif';g.textAlign='center';g.fillText(e,w/2,104);g.fillStyle='#fff';g.font='800 22px Fredoka,Nunito,sans-serif';g.fillText(a,w/2,162);g.fillText(b,w/2,188);g.font='700 13px Nunito,sans-serif';g.fillText('EM BREVE',w/2,214)});
  const x=39.15+i*1.3;add(new T.PlaneGeometry(.62,.93),new T.MeshBasicMaterial({map:t}),x,LABY+1.45,17.075);
  add(new T.BoxGeometry(.7,1.01,.03),new T.MeshStandardMaterial({color:lin('#ffcf4a'),roughness:.35,metalness:.4}),x,LABY+1.45,17.055)});
// ---------- letreiro neon em cima da porta (parede oeste, olhando pra dentro da sala) ----------
{const t=cvTex(512,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.shadowColor='#ff7fa6';g.shadowBlur=22;g.strokeStyle='#ffd0de';g.lineWidth=5;g.font='700 64px Fredoka,Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText('Sessão dos Crias',w/2,h/2);g.fillStyle='#fff';g.fillText('Sessão dos Crias',w/2,h/2)});
 const m=new T.Mesh(new T.PlaneGeometry(1.7,.42),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));m.position.set(38.06,LABY+2.0,24.2);m.rotation.y=Math.PI/2;scene.add(m)}
// ---------- estrelinhas brilhando no corredor (entre as fileiras) ----------
const starT=cvTex(64,64,(g,w,h)=>{g.translate(w/2,h/2);g.fillStyle='#fff';g.shadowColor='#ffd86b';g.shadowBlur=10;g.beginPath();for(let i=0;i<10;i++){const r=i%2?11:26,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill()});
const stars=[];for(let x=39;x<=49;x+=1.25){const m=new T.Mesh(new T.PlaneGeometry(.2,.2),new T.MeshBasicMaterial({map:starT,transparent:true,depthWrite:false,color:'#ffe9a8',toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.set(x,LABY+.012,23.5+(Math.round(x)%2?.15:-.15));scene.add(m);stars.push(m)}
// ---------- animação: letreiro "caminha", luzinhas e estrelas piscam ----------
let t0=0;(function tick(now){requestAnimationFrame(tick);if(now-t0<120)return;t0=now;const on=W.UNDER&&W.UNDER();if(!on)return;
  const ph=Math.floor(now/260)%2;bulbA.emissiveIntensity=ph?2.8:.9;bulbB.emissiveIntensity=ph?.8:2.6;
  fair.forEach((m,i)=>m.emissiveIntensity=1.4+Math.sin(now/400+i*1.7)*.9);
  stars.forEach((s,i)=>{s.material.opacity=.55+.45*Math.sin(now/300+i)})})(0);
})();
