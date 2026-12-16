/* ============================================================
   Rack A2 — modo inspeção (Sala de Switches)
   Patch panel de 24 portas, guia de cabos, 3 switches gerenciáveis,
   patch cords Cat6 curvos (TubeGeometry) com anilha de etiqueta.
   Regra: portas ligadas = vagas na sala (limite de jogadores).
   Só admin conecta/desconecta cabos e edita etiquetas (tecla T).
   ============================================================ */
(function(){
const W=window.CWI,T=window.THREE;
const DEF={rackId:'RACK-A2',slotsPerPort:4,switches:[{id:'SW-01',name:'SWITCH 01 - CORE ADMIN',ports:24},{id:'SW-02',name:'SWITCH 02 - SALAS & SERVIÇOS',ports:24},{id:'SW-03',name:'SWITCH 03 - DISPOSITIVOS & WIFI',ports:24}],
  patchCords:{'cable-01':{fromPatchPort:4,toSwitchId:'SW-01',toSwitchPort:8,color:'#3b82f6',label:'VLAN 10 - ADMIN',slotsProvided:4,active:true},
    'cable-02':{fromPatchPort:9,toSwitchId:'SW-02',toSwitchPort:3,color:'#eab308',label:'SALA REUNIÃO',slotsProvided:4,active:true},
    'cable-03':{fromPatchPort:15,toSwitchId:'SW-03',toSwitchPort:12,color:'#22c55e',label:'WI-FI LOBBY',slotsProvided:4,active:true}}};
let RACK=JSON.parse(JSON.stringify(DEF)),haveDoc=false;
const cords=()=>Object.entries(RACK.patchCords||{}).filter(([,c])=>c&&typeof c==='object');
window.cwCap=()=>cords().filter(([,c])=>c.active).reduce((a,[,c])=>a+Math.max(1,Math.min(8,c.slotsProvided|0||RACK.slotsPerPort||4)),0);
const isAdm=()=>!!(window.cwIsAdmin&&window.cwIsAdmin());

// ---------- sincronização (Firebase: rack/A2) ----------
let unsub=null;
function listen(){const db=W.db;if(!db||unsub)return;unsub=db.doc('rack/A2').onSnapshot(s=>{const v=s.exists?s.data():null;haveDoc=!!v;
  if(v&&v.patchCords!==undefined){RACK=Object.assign(JSON.parse(JSON.stringify(DEF)),v);if(!RACK.patchCords)RACK.patchCords={}}else RACK=JSON.parse(JSON.stringify(DEF));
  if(view)rebuildCords();gate()},()=>{})}
setInterval(listen,1500);
function save(){const db=W.db;if(!db||!isAdm())return Promise.resolve();const o={rackId:RACK.rackId,slotsPerPort:RACK.slotsPerPort||4,switches:RACK.switches,patchCords:RACK.patchCords||{}};return db.doc('rack/A2').setRaw(o).catch(e=>alert('Não consegui salvar o rack: '+e.message))}

// ---------- sala cheia: fila de espera ----------
const wait=document.createElement('div');wait.id='cwWait';wait.style.cssText='position:fixed;inset:0;z-index:95;display:none;place-items:center;background:rgba(8,10,16,.72);backdrop-filter:blur(8px);color:#fff;font:15px Nunito,system-ui,sans-serif;text-align:center';
wait.innerHTML='<div style="max-width:420px;padding:26px;background:rgba(24,24,28,.85);border-radius:16px"><div style="font-size:34px">🔌</div><h2 style="margin:6px 0">Sala cheia</h2><p id="cwWaitT"></p><p style="opacity:.7;font-size:13px">As vagas vêm das portas ligadas no Rack A2 da Sala de Switches. Você entra sozinho assim que abrir uma vaga.</p></div>';
document.body.append(wait);let waiting=false;
function gate(){const room=W.room;if(!room||!room.standby||isAdm())return;const cap=window.cwCap();if(!cap)return;
  const now=Date.now(),peers=room.peers().filter(p=>p&&p.presence&&p.presence.n&&p.id!==window.cwUid);
  const mine=room.myClaim?room.myClaim():0;const ahead=peers.filter(p=>(+p.presence.claim||0)<mine||waiting).length;
  if(!waiting&&ahead>=cap){waiting=true;room.standby(true);wait.style.display='grid'}
  else if(waiting&&peers.length<cap){waiting=false;room.standby(false);wait.style.display='none'}
  if(waiting)document.getElementById('cwWaitT').textContent=`${peers.length}/${cap} jogadores online agora.`}
setInterval(gate,3000);

// ---------- modo inspeção (cena própria) ----------
let view=null;
const css=document.createElement('style');css.textContent=`#cwRack{position:fixed;inset:0;z-index:85;display:none;background:#0b0d12}#cwRack.on{display:block}#cwRack canvas{width:100%;height:100%;display:block}
#cwRack .top{position:absolute;top:14px;left:50%;transform:translateX(-50%);background:rgba(24,24,28,.78);backdrop-filter:blur(6px);color:#fff;padding:7px 16px;border-radius:10px;font:800 13px Nunito,system-ui,sans-serif;letter-spacing:.04em}
#cwRack .bot{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);background:rgba(24,24,28,.78);backdrop-filter:blur(6px);color:#dfe3ea;padding:7px 14px;border-radius:10px;font:600 12.5px Nunito,system-ui,sans-serif;white-space:nowrap}
#cwRack .tip{position:absolute;pointer-events:none;background:rgba(24,24,28,.88);color:#fff;border-radius:10px;padding:8px 11px;font:600 12px/1.45 Nunito,system-ui,sans-serif;display:none;border:1px solid rgba(255,255,255,.12)}
#cwRack .tip b{color:#ffcb3d}#cwRack .cap{position:absolute;top:14px;right:16px;background:rgba(15,23,42,.6);color:#cfe;padding:6px 11px;border-radius:10px;font:700 12px Nunito,system-ui,sans-serif}
#cwRack .x{position:absolute;top:12px;left:16px;background:rgba(24,24,28,.78);color:#fff;border:0;border-radius:10px;padding:7px 12px;cursor:pointer;font:700 13px Nunito,system-ui,sans-serif}`;document.head.append(css);
const box=document.createElement('div');box.id='cwRack';box.innerHTML='<canvas></canvas><button class="x">← Voltar</button><div class="top">MODO INSPEÇÃO: RACK A2 · RACK DE REDE</div><div class="cap"></div><div class="tip"></div><div class="bot"></div>';document.body.append(box);
const cv=box.querySelector('canvas'),tip=box.querySelector('.tip');
box.querySelector('.x').onclick=()=>close();
const U2=0.4445,RW=4.82; // 1U em "polegadas/10" e largura útil de 19"
const lin=h=>new T.Color(h).convertSRGBToLinear();
function mat(c,r=.6,m=0,em){return new T.MeshStandardMaterial({color:lin(c),roughness:r,metalness:m,emissive:em?lin(em):undefined,emissiveIntensity:em?1.6:0})}
function rb(w,h,d,m,x,y,z,parent){const b=new T.Mesh(new T.RoundedBoxGeometry(w,h,d,2,Math.min(.03,Math.min(w,h,d)*.2)),m);b.position.set(x,y,z);parent.add(b);return b}
function label(text,w,h,opt={}){const c=document.createElement('canvas');c.width=opt.px||512;c.height=Math.round((opt.px||512)*h/w);const g=c.getContext('2d');g.fillStyle=opt.bg||'#e9ebef';g.fillRect(0,0,c.width,c.height);
  g.fillStyle=opt.fg||'#1d2230';g.font=`${opt.weight||800} ${Math.round(c.height*.55)}px ui-monospace,Menlo,monospace`;g.textBaseline='middle';g.textAlign=opt.align||'left';g.fillText(text,opt.align==='center'?c.width/2:c.height*.25,c.height/2);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.7}))}
function open(){if(view){box.classList.add('on');view.t0=performance.now();return}build();box.classList.add('on');view.t0=performance.now();W.busy=true;loop()}
function close(){box.classList.remove('on');W.busy=false;sel=null;hover=null;tip.style.display='none'}
window.cwRackOpen=open;
let sel=null,hover=null;
const PORTS={patch:[],sw:{}};
function portPos(kind,sw,i){// i: 1..24
  if(kind==='patch'){const g=i<=12?0:1,k=(i-1)%12;return new T.Vector3(-RW/2+.55+g*2.2+k*.16,view.yPatch,.32)}
  const si=RACK.switches.findIndex(s=>s.id===sw);const row=(i-1)%2,col=Math.floor((i-1)/2);return new T.Vector3(-RW/2+1.15+col*.215,view.ySw[si]+(row?-.09:.09),.33)}
function build(){
  const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.setPixelRatio(Math.min(2,devicePixelRatio||1));
  const S=new T.Scene();S.background=new T.Color('#0b0d12');
  try{const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;S.environmentIntensity=.55}catch(e){}
  S.add(new T.HemisphereLight(lin('#dbeafe'),lin('#1e2230'),.5));const dl=new T.DirectionalLight(lin('#fff1d6'),1.3);dl.position.set(2,4,6);S.add(dl);
  const cl=new T.PointLight(lin('#bae6fd'),6,12,2);cl.position.set(-2,1,3);S.add(cl);
  const cam=new T.PerspectiveCamera(32,1,.05,60);
  const G=new T.Group();S.add(G);
  const black=mat('#17181c',.55,.4),steel=mat('#c9ccd4',.3,.85),swC=mat('#d7d9de',.45,.35),port=mat('#0c0d10',.7,0),panel=mat('#2a2c32',.5,.5);
  // estrutura do rack (colunas com furação)
  for(const sx of [-1,1]){rb(.25,6.2,.5,black,sx*(RW/2+.12),0,0,G);for(let k=0;k<26;k++)rb(.06,.06,.02,port,sx*(RW/2+.12),-3+k*.24,.26,G)}
  rb(RW+.7,.25,.6,black,0,3.15,0,G);rb(RW+.7,.25,.6,black,0,-3.15,0,G);rb(RW+.5,6.2,.1,mat('#0f1014',.8,.1),0,0,-.45,G);
  view={R,S,cam,G,ySw:[],yPatch:2.1,cords:new T.Group(),hit:[],leds:[],t0:0,yaw:0,pitch:0,dist:9.6};S.add(view.cords);
  // patch panel 24 portas
  rb(RW,U2*.92,.18,panel,0,view.yPatch,.2,G);const lp=label('PATCH PANEL 01 · RACK A2',1.9,.13,{bg:'#2a2c32',fg:'#e8eaf0',px:512});lp.position.set(-RW/2+1.15,view.yPatch+.16,.3);G.add(lp);
  for(let i=1;i<=24;i++){const p=portPos('patch',null,i);const m=rb(.12,.1,.04,port,p.x,p.y-.02,.3,G);m.userData={kind:'patch',i};view.hit.push(m);
    const n=label(String(i).padStart(2,'0'),.12,.06,{bg:'#2a2c32',fg:'#ffffff',align:'center',px:96});n.position.set(p.x,p.y+.08,.305);G.add(n)}
  // guia de cabos (cable management) com alças
  const yM=view.yPatch-U2;rb(RW,U2*.85,.16,black,0,yM,.2,G);for(let k=0;k<6;k++){const ring=new T.Mesh(new T.TorusGeometry(.13,.025,8,18,Math.PI),black);ring.position.set(-RW/2+.5+k*.76,yM,.34);ring.rotation.x=Math.PI/2;ring.rotation.z=Math.PI;G.add(ring)}
  // 3 switches
  RACK.switches.forEach((sw,si)=>{const y=yM-U2*(1.5+si*1.15);view.ySw.push(y);rb(RW,U2*.95,.5,swC,0,y,0,G);
    const pw=rb(.16,.16,.04,mat('#1d4ed8',.3,0,'#3b82f6'),-RW/2+.25,y,.27,G);view.leds.push({m:pw,always:true});
    const l=label(sw.name,1.6,.11,{bg:'#d7d9de',fg:'#1d2230',px:512});l.position.set(-RW/2+1.25,y+.16,.255);G.add(l);
    rb(.14,.09,.04,port,-RW/2+.6,y-.08,.27,G); // console
    PORTS.sw[sw.id]=[];for(let i=1;i<=24;i++){const p=portPos('sw',sw.id,i);const m=rb(.13,.09,.04,port,p.x,p.y,.27,G);m.userData={kind:'sw',sw:sw.id,i};view.hit.push(m);
      const lk=rb(.025,.02,.01,mat('#14351f',.4,0),p.x-.04,p.y+(i%2?.06:-.06),.295,G),ac=rb(.025,.02,.01,mat('#3a2a10',.4,0),p.x+.04,p.y+(i%2?.06:-.06),.295,G);
      view.leds.push({sw:sw.id,i,lk,ac})}
    for(let k=0;k<4;k++){rb(.16,.08,.04,mat('#8f96a3',.3,.8),RW/2-.95+k*.22,y,.27,G)}
    // fibra óptica (azul-clara) saindo das SFP+
    const fc=new T.CatmullRomCurve3([new T.Vector3(RW/2-.95,y,.3),new T.Vector3(RW/2-.6,y-.2,.7),new T.Vector3(RW/2+.4,y-.8,.6),new T.Vector3(RW/2+.5,-3,.3)]);
    S.add(new T.Mesh(new T.TubeGeometry(fc,40,.018,6,false),mat('#9fd8ff',.35,0)))});
  rebuildCords();resize();addEventListener('resize',resize);
  // interação
  const ray=new T.Raycaster(),mv=new T.Vector2();let drag=null;
  cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mv.x=(e.clientX-r.left)/r.width*2-1;mv.y=-(e.clientY-r.top)/r.height*2+1;
    if(drag){view.yaw=Math.max(-.6,Math.min(.6,drag.y0+(e.clientX-drag.x)/300));view.pitch=Math.max(-.4,Math.min(.4,drag.p0+(e.clientY-drag.y)/300))}
    ray.setFromCamera(mv,view.cam);const h=ray.intersectObjects([...view.hit,...view.cords.children],false)[0];hover=h?h.object:null;showTip(e.clientX-r.left,e.clientY-r.top)});
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,y0:view.yaw,p0:view.pitch,moved:false}});
  cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(d&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)return;click()});
  cv.addEventListener('wheel',e=>{e.preventDefault();view.dist=Math.max(3.2,Math.min(14,view.dist*(1+Math.sign(e.deltaY)*.1)))},{passive:false});
  addEventListener('keydown',e=>{if(!box.classList.contains('on'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
    if((e.key==='t'||e.key==='T')&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();editLabel()}},true);
}
function cordAtPatch(i){return cords().find(([,c])=>c.fromPatchPort===i)}
function cordAtSw(sw,i){return cords().find(([,c])=>c.toSwitchId===sw&&c.toSwitchPort===i)}
function cordOf(obj){if(!obj)return null;const u=obj.userData||{};if(u.cord)return cords().find(([k])=>k===u.cord);if(u.kind==='patch')return cordAtPatch(u.i);if(u.kind==='sw')return cordAtSw(u.sw,u.i);return null}
function showTip(x,y){const c=cordOf(hover),u=hover&&hover.userData;if(!u||(!c&&!u.kind)){tip.style.display='none';return}
  let h='';if(c){const [,d]=c,sw=RACK.switches.find(s=>s.id===d.toSwitchId);h=`<b>Porta ${String(d.fromPatchPort).padStart(2,'0')} → ${sw?sw.name.split(' - ')[0]:d.toSwitchId} · porta ${d.toSwitchPort}</b><br>Etiqueta: ${esc(d.label||'—')}<br>Capacidade da sessão: ${d.slotsProvided||RACK.slotsPerPort} jogadores<br>${d.active?'Link: 1000 Mbps · Ping 4 ms':'Desligado'}`}
  else h=u.kind==='patch'?`<b>Patch panel · porta ${String(u.i).padStart(2,'0')}</b><br>Livre`:`<b>${u.sw} · porta ${u.i}</b><br>Livre`;
  if(isAdm())h+=sel?'<br><i>Clique numa porta do switch pra ligar</i>':c?'<br><i>Clique: liga/desliga · T: etiqueta</i>':'<br><i>Clique pra puxar um cabo daqui</i>';
  tip.innerHTML=h;tip.style.display='block';tip.style.left=Math.min(innerWidth-260,x+14)+'px';tip.style.top=(y+14)+'px'}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COLS=['#3b82f6','#eab308','#22c55e','#ef4444','#f5f5f5'];
function click(){const u=hover&&hover.userData;if(!u)return;if(!isAdm()){if(u.kind||u.cord)flash('Só administradores mexem nos cabos do rack.');return}
  const c=cordOf(hover);
  if(sel){if(u.kind==='sw'&&!cordAtSw(u.sw,u.i)){const id='cable-'+Date.now().toString(36);RACK.patchCords=RACK.patchCords||{};
      RACK.patchCords[id]={fromPatchPort:sel,toSwitchId:u.sw,toSwitchPort:u.i,color:COLS[cords().length%COLS.length],label:'NOVO CABO',slotsProvided:RACK.slotsPerPort||4,active:true};sel=null;save();rebuildCords();return}
    sel=null;flash('Cabo cancelado.');return}
  if(c){const [k,d]=c;if(d.active){d.active=false;flash('Cabo desconectado: '+d.label)}else if(confirmRemove(d)){delete RACK.patchCords[k];flash('Cabo removido.')}else{d.active=true;flash('Cabo conectado: '+d.label)}save();rebuildCords();return}
  if(u.kind==='patch'){sel=u.i;flash('Agora clique numa porta livre de um switch.')}}
function confirmRemove(d){return confirm('Esse cabo já está desconectado. Quer tirar ele do rack? (Cancelar = religar)')}
function editLabel(){if(!isAdm()){flash('Só administradores editam etiquetas.');return}const c=cordOf(hover);if(!c){flash('Passe o mouse em cima de um cabo ou porta com cabo e aperte T.');return}
  const [,d]=c;const v=prompt('Etiqueta da anilha (ex.: VLAN 10 - ADMIN):',d.label||'');if(v==null)return;d.label=v.trim().slice(0,24).toUpperCase()||d.label;
  const n=prompt('Quantas vagas na sala essa porta libera? (1 a 8)',String(d.slotsProvided||4));if(n!=null&&+n>=1&&+n<=8)d.slotsProvided=Math.round(+n);save();rebuildCords()}
let flashT=0;function flash(t){const b=box.querySelector('.bot');b.textContent=t;flashT=performance.now()+2600}
function rebuildCords(){if(!view)return;const g=view.cords;while(g.children.length){const m=g.children.pop();m.geometry.dispose()}
  for(const [k,d] of cords()){const a=portPos('patch',null,d.fromPatchPort),b=portPos('sw',d.toSwitchId,d.toSwitchPort);if(!isFinite(b.y))continue;
    const sag=d.active?0:.35,mid=(a.x+b.x)/2,side=a.x<0?-1:1;
    const pts=[a.clone().setZ(.36),a.clone().add(new T.Vector3(0,-.05,.25)),new T.Vector3(a.x+(mid-a.x)*.3,view.yPatch-U2,.55),new T.Vector3(mid+side*.25,(a.y+b.y)/2-sag,.68+sag),b.clone().add(new T.Vector3(0,.12,.28)),b.clone().setZ(.36)];
    const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),64,.028,8,false),mat(d.color||'#3b82f6',.5,0));m.userData={cord:k};if(!d.active){m.material.transparent=true;m.material.opacity=.45}g.add(m);
    for(const [P,dir] of [[a,1],[b,1]]){const plug=rb(.1,.08,.12,mat('#e6f0ff',.2,0),P.x,P.y,.36,g);plug.material.transparent=true;plug.material.opacity=.85;plug.userData={cord:k}}
    // anilha (etiqueta) perto do conector do patch panel
    const sl=label(d.label||'',.42,.09,{bg:'#f6f6f2',fg:'#20242e',align:'center',px:384});sl.position.set(a.x+.02,a.y-.24,.62);sl.rotation.x=-.25;sl.userData={cord:k};g.add(sl)}
  box.querySelector('.cap').textContent=`Vagas liberadas: ${window.cwCap()} jogadores`}
function resize(){if(!view)return;const w=innerWidth,h=innerHeight;view.R.setSize(w,h,false);view.cam.aspect=w/h;view.cam.updateProjectionMatrix()}
function loop(){requestAnimationFrame(loop);if(!view||!box.classList.contains('on'))return;const now=performance.now();
  // transição suave de câmera (de longe e de lado até o close frontal)
  const k=Math.min(1,(now-view.t0)/800),e=k*k*(3-2*k);const yaw=view.yaw+(1-e)*.9,dist=view.dist+(1-e)*8,pitch=view.pitch+(1-e)*.25;
  view.cam.position.set(Math.sin(yaw)*dist,Math.sin(pitch)*dist*.6,Math.cos(yaw)*dist);view.cam.lookAt(0,0,0);
  for(const L of view.leds){if(L.always)continue;const c=cordAtSw(L.sw,L.i),on=c&&c[1].active;L.lk.material.emissive.set(on?lin('#22c55e'):new T.Color(0));L.lk.material.emissiveIntensity=on?2:0;
    const blink=on&&((now/90+L.i*7)%13<6);L.ac.material.emissive.set(blink?lin('#f59e0b'):new T.Color(0));L.ac.material.emissiveIntensity=blink?2:0}
  if(now>flashT)box.querySelector('.bot').textContent='Roda do mouse: zoom · Arrastar: girar · '+(isAdm()?'[Clique] Conectar/Desconectar cabo · [T] Editar etiqueta · ':'')+'[Esc] Fechar';
  view.R.render(view.S,view.cam)}
})();
