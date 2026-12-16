/* ============================================================
   Bonecos KayKit (Kay Lousberg, CC0): Aventureiros e Esqueletos
   Carrega os modelos e as animações (mesmo esqueleto pra todos) e
   cuida de qual animação cada boneco toca: parado, correndo, sentado,
   mirando na Arena, gestos (G) e morte no PvP.
   ============================================================ */
(function(){
const T=window.THREE;if(!T)return;
const LIST=[
  {f:'knight',n:'Cavaleiro',d:'Armadura completa e capa azul.'},
  {f:'barbarian',n:'Bárbaro',d:'Chifres no capacete e braço de ferro.'},
  {f:'mage',n:'Mago',d:'Chapéu pontudo e manto roxo.'},
  {f:'rogue',n:'Ladino',d:'Leve, rápido e de capa verde.'},
  {f:'rogue_hooded',n:'Ladino de capuz',d:'O mesmo ladino, mas incógnito.'},
  {f:'skeleton_warrior',n:'Esqueleto guerreiro',d:'Elmo enferrujado e muita atitude.'},
  {f:'skeleton_mage',n:'Esqueleto mago',d:'Chapéu de bruxo e olhos brilhando.'},
  {f:'skeleton_rogue',n:'Esqueleto ladino',d:'Capuz e capa rasgada.'},
  {f:'skeleton_minion',n:'Esqueleto lacaio',d:'O estagiário do além.'}];
// gestos: [nome no botão, clipe, repete?]
const EMOTES=[['Comemorar','Cheer',0],['Pular','Jump_Full_Short',0],['Provocar','Taunt',0],['Magia','Spellcast_Raise',0],['Soco','Unarmed_Melee_Attack_Punch_A',0],
  ['Pegar algo','PickUp',0],['Defender','Blocking',1],['Sentar no chão','Sit_Floor_Idle',1],['Deitar','Lie_Idle',1]];
const V='?v=1',BASE='assets/kaykit/';
const HEIGHT=1.28;   // altura do boneco no mundo (m), igual ao boneco antigo
const L={chars:{},anims:null,items:{},base:{}};
let loader=null;const ld=()=>{if(!loader){loader=new T.GLTFLoader();if(T.MeshoptDecoder)loader.setMeshoptDecoder(T.MeshoptDecoder)}return loader};
const get=u=>ld().loadAsync(BASE+u+'.glb'+V);
const ready=Promise.all([get('anims').then(g=>{L.anims={};for(const c of g.animations)L.anims[c.name]=c}),
  ...['besta1','besta2','caneca','escudo','espada','blaster','repetidora'].map(n=>get(n).then(g=>{L.items[n]=g.scene}).catch(()=>{}))]).catch(e=>{console.warn('kaykit',e);throw e});
function loadChar(i){const c=LIST[i];if(!L.chars[c.f])L.chars[c.f]=get(c.f).then(g=>{const o=g.scene;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;
      const mt=m.material;if(mt){mt.roughness=Math.max(.55,mt.roughness??.7);mt.metalness=0;mt.envMapIntensity=.6}}});
    const b=new T.Box3().setFromObject(o);return{o,h:b.max.y-b.min.y}});return L.chars[c.f]}
function idx(av){if(av&&typeof av==='object'&&Number.isInteger(av.kk))return Math.max(0,Math.min(LIST.length-1,av.kk));
  const s=String(av||'');if(/^k-\d+$/.test(s))return Math.max(0,Math.min(LIST.length-1,+s.slice(2)));let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)%LIST.length}

/* uma instância: grupo que fica dentro do boneco do jogo; enche quando o modelo chega */
function make(i,onReady){const inst={i,root:new T.Group(),ready:false,cur:null,acts:{},want:'Idle',emote:null,items:{}};
  Promise.all([loadChar(i),ready]).then(([c])=>{const o=T.SkeletonUtils.clone(c.o);o.scale.setScalar(HEIGHT/c.h);inst.root.add(o);inst.model=o;
    inst.mixer=new T.AnimationMixer(o);const bone=n=>{const n2=n.replace(/\./g,'');let b=null;o.traverse(x=>{if(!b&&(x.name===n||x.name===n2))b=x});return b};   // o GLTFLoader tira o ponto do nome (handslot.r -> handslotr)
    inst.slotR=bone('handslot.r');inst.slotL=bone('handslot.l');inst.footL=bone('foot.l');inst.footR=bone('foot.r');
    // itens na mão (ficam escondidos até precisar)
    const hold=(n,slot)=>{const src=L.items[n];if(!src||!slot)return null;const it=src.clone(true);it.traverse(m=>{if(m.isMesh){m.castShadow=true}});it.visible=false;slot.add(it);return it};
    inst.items={caneca:hold('caneca',inst.slotR),escudo:hold('escudo',inst.slotL)};
    // armas do PvP (Kenney Blaster Kit): 0 blaster, 1 repetidora, 2 escopeta (repetidora laranja)
    for(let g=0;g<3;g++){const it=arma(g);if(it&&inst.slotR){it.visible=false;it.traverse(m=>{if(m.isMesh)m.castShadow=true});inst.slotR.add(it);inst.items['arma'+g]=it}}
    inst.ready=true;play(inst,'Idle',0);onReady&&onReady(inst)}).catch(()=>{});
  return inst}
const ONCE=new Set(['Cheer','Jump_Full_Short','Taunt','Spellcast_Raise','Unarmed_Melee_Attack_Punch_A','PickUp','Death_A','Hit_A','1H_Ranged_Shoot','2H_Ranged_Shoot','Dodge_Forward','Interact','Use_Item']);
function play(inst,name,fade=.22,speed=1){if(!inst.ready||!L.anims[name])return;let a=inst.acts[name];
  if(!a){a=inst.acts[name]=inst.mixer.clipAction(L.anims[name]);if(ONCE.has(name)){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true}}
  a.timeScale=speed;if(inst.cur===a)return;a.reset();a.enabled=true;a.setEffectiveWeight(1);a.play();if(inst.cur)inst.cur.crossFadeTo(a,fade,false);inst.cur=a;inst.curName=name;inst.t0=performance.now()}

/* estado do jogo -> animação. s: {sit, moving, sc, vh, cup, gun(-1 sem arma), dead, em:{c,loop,at}} */
function tick(inst,s,dt){if(!inst||!inst.ready)return;let name='Idle',speed=1;
  const em=s.em&&!s.moving&&!s.sit&&!s.sc&&s.gun<0&&!s.dead?s.em:null;
  if(s.dead)name='Death_A';
  else if(s.sit)name=s.sit==='k'?'Lie_Idle':s.sit==='*'?'Sit_Floor_Idle':'Sit_Chair_Idle';
  else if(s.sc)name=s.vh===3&&s.moving?'Walking_A':'Idle';
  else if(s.moving){name='Running_A';speed=1.15}
  else if(s.gun>=0)name=s.gun===0?'1H_Ranged_Aiming':'2H_Ranged_Aiming';
  else if(em){const clip=L.anims[em.c];if(clip&&(em.loop||performance.now()-em.at<clip.duration*1000+150))name=em.c}
  play(inst,name,.2,speed);
  const it=inst.items;const vis=(k,v)=>{if(it[k])it[k].visible=v};
  for(let g=0;g<3;g++)vis('arma'+g,!s.dead&&s.gun===g);
  vis('escudo',!s.dead&&name==='Blocking');vis('caneca',!!s.cup&&s.gun<0&&!s.dead);
  inst.mixer.update(Math.min(.1,dt))}
// arma pronta pra pôr na mão: o cano aponta pra +z (igual às bestas do KayKit) e o cabo fica na origem
const FIT=[{n:'blaster',s:.62,y:-.2,z:.12},{n:'repetidora',s:.62,y:-.2,z:.12},{n:'repetidora',s:.66,y:-.21,z:.12,tint:'#ffa060'}];
function arma(g){const f=FIT[g],src=L.items[f.n];if(!src)return null;const it=src.clone(true);
  if(f.tint)it.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color=new T.Color(f.tint)}});
  const w=new T.Group();it.scale.setScalar(f.s);it.rotation.y=Math.PI/2;it.position.set(0,f.y,f.z);w.add(it);return w}
function item(n){const src=L.items[n];if(!src)return null;const it=src.clone(true);it.traverse(m=>{if(m.isMesh){m.castShadow=false;m.frustumCulled=false}});return it}
window.KKR={item,arma,LIST,EMOTES,idx,make,tick,play,ready,loadChar,HEIGHT,anims:()=>L.anims};
})();
