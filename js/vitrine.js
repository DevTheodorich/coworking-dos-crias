/* ============================================================
   Mural de Currículos (lá fora, na Área Externa, de frente pro caminho da entrada).
   O painel 3D mostra os perfis publicados (coleção cv) passando sozinhos.
   Apertando E na frente dele abre a lista completa com rolagem, busca
   e o botão "Entrar em contato" (mensagem privada + contatos do perfil).
   O mapa (index.html) marca os tiles do painel com '@'.
   ============================================================ */
(function(){
const W=window.CWI,T=window.THREE;if(!T||!W||!W.scene)return;
const scene=W.scene,$=s=>document.querySelector(s);
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const FONT="Nunito,system-ui,sans-serif";
const PAL=['#e3412b','#2f7de1','#2fa34f','#f0a020','#8e4fd6','#e0559b','#14a3a3','#c0632a'];
const colOf=id=>{let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))|0;return PAL[Math.abs(h)%PAL.length]};
const initials=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?';
const online=id=>id===window.cwUid||!!(W.others&&W.others.get(id)&&W.others.get(id).n);
const nameOf=(id,c)=>{try{const w=W.cvWho(id);if(w&&w.n&&w.n!=='Alguém')return w.n}catch(e){}return c&&c.n||'Alguém'};
const filled=c=>!!(c&&(c.role||c.area||c.bio||c.exp||c.proj||(c.skills&&c.skills.length)||(c.tags&&c.tags.length)));

function list(){const m=(W.CVS&&W.CVS.map)||{},out=[];
  for(const id of Object.keys(m)){const c=m[id];if(!filled(c))continue;out.push({id,c,n:nameOf(id,c),on:online(id)})}
  out.sort((a,b)=>(b.on-a.on));return out}

/* ---------- painel 3D ---------- */
let PX=9.5,PZ=10.5;{const m=W.map,xs=[];if(m)for(let y=-(W.NORTH||24);y<(W.MH||42);y++)for(let x=0;x<(W.MW||52);x++)if(m[y]&&m[y][x]==='@'){xs.push(x);PZ=y+.5}if(xs.length)PX=(Math.min(...xs)+Math.max(...xs))/2+.5}
const PWID=2.9,PHGT=1.7,PY=1.32;
const cv=document.createElement('canvas');cv.width=1536;cv.height=900;const g=cv.getContext('2d');
const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
const lin=c=>new T.Color(c).convertSRGBToLinear();
const grp=new T.Group();
const box=(w,h,d,x,y,z,c,e)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:lin(c),roughness:.75,emissive:e?lin(c):new T.Color(0),emissiveIntensity:e||0}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;grp.add(m);return m};
box(.12,2.35,.12,-PWID/2-.08,1.17,-.02,'#5a3519');box(.12,2.35,.12,PWID/2+.08,1.17,-.02,'#5a3519');
box(PWID+.22,PHGT+.2,.1,0,PY,-.06,'#3a2414');
box(PWID+.5,.12,.32,0,PY+PHGT/2+.18,0,'#e3412b');box(PWID+.3,.04,.05,0,PY+PHGT/2+.1,.14,'#ffcb3d',.8);
box(.9,.05,.5,-PWID/2-.08,0,0,'#6b4226');box(.9,.05,.5,PWID/2+.08,0,0,'#6b4226');
const scr=new T.Mesh(new T.PlaneGeometry(PWID,PHGT),new T.MeshBasicMaterial({map:tex}));scr.position.set(0,PY,.002);grp.add(scr);
grp.position.set(PX,0,PZ);scene.add(grp);
// texto do mural nítido (o jogo é pixelado, mas currículo tem que dar pra ler)
{const tryC=()=>{if(W.addCrisp&&W.cssScene){if(W.addCrisp(cv,PX,PY,PZ+.012,PWID,PHGT,0))return}setTimeout(tryC,500)};tryC()}

function wrap(text,maxW,maxL){const words=String(text||'').split(/\s+/),out=[];let cur='';
  for(const w of words){const t=cur?cur+' '+w:w;if(g.measureText(t).width>maxW&&cur){out.push(cur);cur=w;if(out.length>=maxL)break}else cur=t}
  if(out.length<maxL&&cur)out.push(cur);if(out.length===maxL&&words.join(' ').length>out.join(' ').length){let l=out[maxL-1];while(l&&g.measureText(l+'…').width>maxW)l=l.slice(0,-1);out[maxL-1]=l+'…'}return out}
function fit(t,maxW){t=String(t||'');if(g.measureText(t).width<=maxW)return t;while(t&&g.measureText(t+'…').width>maxW)t=t.slice(0,-1);return t+'…'}
let page=0,sig='';
function draw(){const L=list(),per=3,pages=Math.max(1,Math.ceil(L.length/per));if(page>=pages)page=0;
  g.fillStyle='#1d2130';g.fillRect(0,0,1536,900);
  g.fillStyle='#ffcb3d';g.font=`900 64px ${FONT}`;g.textAlign='left';g.textBaseline='alphabetic';g.fillText('Mural de Currículos',48,92);
  g.fillStyle='#b9bdd0';g.font=`700 30px ${FONT}`;g.textAlign='right';g.fillText(L.length?`${L.length} perfi${L.length>1?'s':'l'} publicado${L.length>1?'s':''}`:'',1488,90);
  g.textAlign='left';
  if(!L.length){g.fillStyle='#eef0f6';g.font=`800 46px ${FONT}`;g.fillText('Ninguém publicou perfil ainda.',48,330);g.fillStyle='#b9bdd0';g.font=`700 34px ${FONT}`;
    g.fillText('Clique no seu nome (ou aperte E aqui) e preencha',48,400);g.fillText('o seu cartão profissional pra aparecer no mural.',48,446)}
  const cw=464,chh=690,gx=48,gy=130,gap=24;
  L.slice(page*per,page*per+per).forEach((p,i)=>{const x=gx+i*(cw+gap),y=gy,c=p.c;
    g.fillStyle='#2a2f42';g.beginPath();g.roundRect(x,y,cw,chh,26);g.fill();
    const ax=x+cw/2,ay=y+110;g.fillStyle=colOf(p.id);g.beginPath();g.arc(ax,ay,78,0,7);g.fill();
    g.fillStyle='#fff';g.font=`900 64px ${FONT}`;g.textAlign='center';g.fillText(initials(p.n),ax,ay+22);
    g.fillStyle=p.on?'#3ddc84':'#6b7088';g.beginPath();g.arc(ax+56,ay+56,18,0,7);g.fill();g.strokeStyle='#2a2f42';g.lineWidth=6;g.stroke();
    g.fillStyle='#fff';g.font=`900 50px ${FONT}`;g.fillText(fit(p.n,cw-40),ax,y+250);
    g.fillStyle=p.on?'#3ddc84':'#9da1b5';g.font=`800 28px ${FONT}`;g.fillText(fit((c.h?'@'+c.h.replace(/^@/,'')+' · ':'')+(p.on?'online':'offline'),cw-40),ax,y+292);
    g.fillStyle='#ffcb3d';g.font=`800 32px ${FONT}`;wrap([c.role,c.area].filter(Boolean).join(' · ')||'Sem cargo informado',cw-48,2).forEach((l,k)=>g.fillText(l,ax,y+350+k*40));
    g.fillStyle='#dfe2ee';g.font=`600 28px ${FONT}`;wrap(c.bio||c.exp||c.proj,cw-56,3).forEach((l,k)=>g.fillText(l,ax,y+450+k*36));
    g.textAlign='left';g.font=`800 24px ${FONT}`;const ch2=(c.skills.length?c.skills:c.tags).slice(0,4).map(t=>fit(t,190));
    {const ws=ch2.map(t=>g.measureText(t).width+30);const rows=[[]];let rw=0;ws.forEach((w,k)=>{if(rw+w>cw-40&&rows[rows.length-1].length){rows.push([]);rw=0}rows[rows.length-1].push(k);rw+=w+10});
     rows.slice(0,2).forEach((row,ri)=>{const tot=row.reduce((a,k)=>a+ws[k]+10,-10);let cx=ax-tot/2;const cy=y+chh-110+ri*52;row.forEach(k=>{g.fillStyle='#3b4260';g.beginPath();g.roundRect(cx,cy,ws[k],42,21);g.fill();g.fillStyle='#cfe3ff';g.fillText(ch2[k],cx+15,cy+30);cx+=ws[k]+10})})}});
  if(pages>1){for(let k=0;k<pages;k++){g.fillStyle=k===page?'#ffcb3d':'#4a5070';g.beginPath();g.arc(1488-(pages-1)*28+k*28,860,9,0,7);g.fill()}}
  g.fillStyle='#8f94aa';g.font=`700 24px ${FONT}`;g.textAlign='left';g.fillText('Aperte E aqui pra ver todo mundo e entrar em contato',48,868);
  tex.needsUpdate=true}
let lastTurn=performance.now();
setInterval(()=>{const L=list(),s=L.map(p=>p.id+(p.on?1:0)+p.n).join('|');const now=performance.now();let ch=s!==sig;
  if(now-lastTurn>7000&&L.length>3){page++;lastTurn=now;ch=true}if(ch){sig=s;draw()}},1000);
draw();

/* ---------- lista com rolagem ---------- */
const st=mk('style');st.textContent=`
#vitOv{z-index:50}
#vitOv .card{width:min(1100px,100%);padding:0;background:#1d2130;color:#eef0f6;border-color:#11121a;box-shadow:0 10px 0 #0006;display:flex;flex-direction:column;overflow:hidden}
.vit-h{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:2px solid #2f3242;flex-wrap:wrap}
#vitOv .vit-h h2{margin:0;font:900 24px ${FONT};color:#ffcb3d;flex:1;min-width:180px}
.vit-h small{display:block;color:#9da1b5;font:700 13px ${FONT}}
.vit-tools{display:flex;gap:8px;padding:12px 20px;flex-wrap:wrap;align-items:center}
.vit-tools input[type=search]{flex:1;min-width:180px;background:#2a2f42;border:2px solid #3b4260;color:#fff;border-radius:10px;padding:9px 12px;font:700 15px ${FONT}}
#vitOv .vit-tools label{margin:0;display:flex;gap:6px;align-items:center;font:700 14px ${FONT};color:#cfd2e0;cursor:pointer}
#vitOv .vit-b{background:#2f3550;color:#eef0f6;border:0;border-radius:10px;padding:9px 13px;font:800 14px ${FONT};cursor:pointer;width:auto;margin:0;box-shadow:none;display:inline-flex;align-items:center;gap:6px}
.vit-b:hover,.vit-b:focus-visible{background:#3b4260}
.vit-b.vit-go{background:#ffcb3d;color:#1b1b22}.vit-b.vit-go:hover{background:#ffd866}
.vit-list{overflow-y:auto;overscroll-behavior:contain;padding:6px 20px 20px;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;height:min(620px,calc(100dvh - 220px));align-content:start;scroll-behavior:smooth}
.vit-c{background:#2a2f42;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;min-width:0}
.vit-top{display:flex;gap:12px;align-items:center}
.vit-av{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font:900 20px ${FONT};color:#fff;flex:none;position:relative}
.vit-av i{position:absolute;right:-1px;bottom:-1px;width:14px;height:14px;border-radius:50%;background:#6b7088;border:3px solid #2a2f42}.vit-av i.on{background:#3ddc84}
.vit-n{min-width:0}.vit-n b{display:block;font:900 18px ${FONT};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vit-n small{color:#9da1b5;font:700 13px ${FONT}}
.vit-role{color:#ffcb3d;font:800 14px ${FONT}}
#vitOv .vit-bio{margin:0;color:#dfe2ee;font:600 14px/1.4 ${FONT};display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.vit-chips{display:flex;flex-wrap:wrap;gap:5px}.vit-chips span{background:#3b4260;color:#cfe3ff;border-radius:99px;padding:4px 9px;font:800 12px ${FONT}}
.vit-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto}.vit-act .vit-b{flex:1;justify-content:center}
.vit-ct{display:none;flex-direction:column;gap:6px;background:#20243a;border-radius:10px;padding:10px}
.vit-ct.on{display:flex}
.vit-ct a,.vit-ct button{display:flex;align-items:center;gap:8px;background:#2f3550;color:#eef0f6;border:0;border-radius:8px;padding:8px 10px;font:800 14px ${FONT};text-decoration:none;cursor:pointer;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vit-ct a:hover,.vit-ct button:hover{background:#3b4260}
#vitOv .vit-ct p{margin:0;color:#9da1b5;font:700 13px ${FONT}}
.vit-empty{grid-column:1/-1;color:#b9bdd0;font:700 16px ${FONT};text-align:center;padding:40px 10px}
@media (max-width:600px){.vit-list{grid-template-columns:1fr;height:calc(100dvh - 250px)}}`;
document.head.append(st);
const ov=mk('div','ov');ov.id='vitOv';ov.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-labelledby="vitT">
 <div class="vit-h"><h2 id="vitT">Mural de Currículos<small id="vitSub"></small></h2><button class="vit-b vit-go" id="vitMe" type="button">✏️ Meu perfil</button><button class="avx" id="vitX" type="button" aria-label="Fechar">✕</button></div>
 <div class="vit-tools"><input type="search" id="vitQ" placeholder="Buscar por nome, cargo, skill…" aria-label="Buscar perfis"><label><input type="checkbox" id="vitOn"> Só quem está online</label></div>
 <div class="vit-list" id="vitList" tabindex="0" aria-label="Perfis publicados"></div></div>`;
document.body.append(ov);
const Q=$('#vitQ'),ON=$('#vitOn'),LST=$('#vitList');let openCt=null;
function link(href,txt){const a=mk('a','',txt);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
function contacts(p){const box=mk('div','vit-ct'+(openCt===p.id?' on':''));const c=p.c,ct=c.ct||{},S2=window.cwSoc,mine=p.id===window.cwUid;
  if(mine){box.append(mk('p','','Esse é você. Os outros veem aqui os contatos que você colocou no perfil.'));return box}
  if(S2)box.append(Object.assign(mk('button','','💬 Mensagem privada aqui no coworking'),{type:'button',onclick:()=>{close();S2.openChat(p.id)}}));
  const sl=W.safeLink;let ext=0;
  if(ct.email&&sl&&sl(ct.email,true)){box.append(link(sl(ct.email,true),'✉️ '+ct.email));ext++}
  if(ct.wa&&ct.wa.replace(/\D/g,'').length>=8){box.append(link('https://wa.me/'+ct.wa.replace(/\D/g,''),'📱 WhatsApp '+ct.wa));ext++}
  if(ct.li&&sl&&sl(ct.li)){box.append(link(sl(ct.li),'💼 LinkedIn'));ext++}
  if(ct.gh&&sl&&sl(ct.gh)){box.append(link(sl(ct.gh),'🐙 GitHub'));ext++}
  if(ct.site&&sl&&sl(ct.site)){box.append(link(sl(ct.site),'🌐 Site / portfólio'));ext++}
  if(!ext)box.append(mk('p','','Essa pessoa não deixou contato externo. Manda uma mensagem privada!'));
  return box}
function render(){const q=Q.value.trim().toLowerCase(),all=list();
  const L=all.filter(p=>(!ON.checked||p.on)&&(!q||[p.n,p.c.h,p.c.role,p.c.area,p.c.bio,p.c.exp,p.c.proj,...p.c.skills,...p.c.tags].join(' ').toLowerCase().includes(q)));
  const onN=all.filter(p=>p.on).length;$('#vitSub').textContent=`${all.length} perfi${all.length===1?'l':'s'} publicado${all.length===1?'':'s'} · ${onN} online agora`;
  const keep=LST.scrollTop;LST.textContent='';
  if(!L.length)LST.append(mk('div','vit-empty',all.length?'Ninguém encontrado com esse filtro.':'Ninguém publicou o perfil ainda. Seja o primeiro: clique em "Meu perfil".'));
  for(const p of L){const c=p.c,card=mk('article','vit-c');
    const top=mk('div','vit-top'),av=mk('div','vit-av',initials(p.n));av.style.background=colOf(p.id);const dot=mk('i',p.on?'on':'');dot.title=p.on?'Online':'Offline';av.append(dot);
    const nm=mk('div','vit-n');nm.append(mk('b','',p.n+(p.id===window.cwUid?' (você)':'')),mk('small','',(c.h?'@'+c.h.replace(/^@/,'')+' · ':'')+(p.on?'online':'offline')));top.append(av,nm);card.append(top);
    const rl=[c.role,c.area].filter(Boolean).join(' · ');if(rl)card.append(mk('div','vit-role',rl));
    if(c.bio||c.exp)card.append(mk('p','vit-bio',c.bio||c.exp));
    const chips=(c.skills.length?c.skills:c.tags).slice(0,8);if(chips.length){const d=mk('div','vit-chips');chips.forEach(s=>d.append(mk('span','',s)));card.append(d)}
    const act=mk('div','vit-act');
    const bp=mk('button','vit-b','👤 Ver perfil');bp.type='button';bp.onclick=()=>{close();W.cvOpen(p.id)};
    const bc=mk('button','vit-b vit-go',openCt===p.id?'Fechar contato':'📨 Entrar em contato');bc.type='button';bc.setAttribute('aria-expanded',openCt===p.id?'true':'false');
    bc.onclick=()=>{openCt=openCt===p.id?null:p.id;render()};
    act.append(bp,bc);card.append(act,contacts(p));LST.append(card)}
  LST.scrollTop=keep}
function open(){W.busy=true;W.held=[];try{W.fpKeys.clear()}catch(e){}if(document.pointerLockElement)document.exitPointerLock();openCt=null;ov.classList.add('on');render();LST.scrollTop=0;setTimeout(()=>Q.focus({preventScroll:true}),30)}
function close(){if(!ov.classList.contains('on'))return;ov.classList.remove('on');W.busy=false}
$('#vitX').onclick=close;ov.addEventListener('click',e=>{if(e.target===ov)close()});
ov.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}});
Q.addEventListener('input',()=>{LST.scrollTop=0;render()});ON.addEventListener('change',()=>{LST.scrollTop=0;render()});
$('#vitMe').onclick=()=>{close();W.cvOpen(window.cwUid);if(window.cwUid){W.CVS.edit=true;W.cvRender()}};
let osig='';setInterval(()=>{if(!ov.classList.contains('on'))return;const s=list().map(p=>p.id+(p.on?1:0)+JSON.stringify(p.c)).join('|');if(s!==osig){osig=s;const f=document.activeElement;render();if(f&&!document.body.contains(f))LST.focus({preventScroll:true})}},4000);
window.cwVitrine={open,close};
})();
