/* ============================================================
   Pets animados (Quaternius, CC0): Animated Animal Pack e Farm Animals.
   Cada pet tem esqueleto e animações próprias dentro do .glb (parado, andando,
   correndo, comendo...). O jogo usa os índices de pet a partir de 9 pra estes.
   ============================================================ */
(function(){
const T=window.THREE;if(!T||!T.GLTFLoader)return;
// h = altura no mundo (m); idle/walk/run = nome das animações; extra = animação de vez em quando parado
const LIST=[
  {f:'shiba',h:.6,walk:'Walk',run:'Gallop',extra:'Eating'},
  {f:'husky',h:.64,walk:'Walk',run:'Gallop',extra:'Eating'},
  {f:'raposa',h:.56,walk:'Walk',run:'Gallop',extra:'Eating'},
  {f:'lobo',h:.66,walk:'Walk',run:'Gallop',extra:'Eating'},
  {f:'alpaca',h:.9,walk:'Walk',run:'Gallop',extra:'Eating'},
  {f:'cervo',h:.86,walk:'Walk',run:'Gallop',extra:'Eating'},
  {f:'galinha',h:.46,walk:'Walk',run:'Walk',extra:'Dance'},
  {f:'porco',h:.5,walk:'Walk',run:'Run',extra:'Idle_Eating'},
  {f:'ovelha',h:.55,walk:'Walk',run:'Run',extra:'Idle_Eating'}];
const L={};let loader=null;
const ld=()=>{if(!loader){loader=new T.GLTFLoader();if(T.MeshoptDecoder)loader.setMeshoptDecoder(T.MeshoptDecoder)}return loader};
function load(i){const c=LIST[i];if(!c)return Promise.reject();if(!L[c.f])L[c.f]=ld().loadAsync('assets/pets/'+c.f+'.glb?v=1').then(g=>{const o=g.scene;
    o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;const mt=m.material;if(mt){mt.roughness=Math.max(.6,mt.roughness??.7);mt.metalness=0;mt.envMapIntensity=.6}}});
    const b=new T.Box3().setFromObject(o);const clips={};for(const a of g.animations)clips[a.name]=a;return{o,h:Math.max(.01,b.max.y-b.min.y),clips}});return L[c.f]}
/* uma instância: grupo que vai dentro do grupo do pet do jogo (que já tem escala 1,35) */
function make(i,parentScale=1.35,onReady){const c=LIST[i],inst={i,root:new T.Group(),ready:false,acts:{},cur:null,t0:performance.now(),last:performance.now(),nextExtra:performance.now()+6000+Math.random()*8000,extraUntil:0};
  load(i).then(m=>{const o=T.SkeletonUtils.clone(m.o);o.scale.setScalar(c.h/(m.h*parentScale));inst.root.add(o);inst.model=o;inst.mixer=new T.AnimationMixer(o);inst.clips=m.clips;inst.ready=true;play(inst,'Idle',0);onReady&&onReady(inst)}).catch(()=>{});
  return inst}
function play(inst,name,fade=.25,speed=1){if(!inst.ready||!inst.clips[name])return;let a=inst.acts[name];if(!a){a=inst.mixer.clipAction(inst.clips[name]);inst.acts[name]=a}
  a.timeScale=speed;if(inst.cur===a)return;a.reset().setEffectiveWeight(1).fadeIn(fade).play();if(inst.cur)inst.cur.fadeOut(fade);inst.cur=a}
// mv: 0 parado, 0..1 andando; fast: correndo
function tick(inst,mv,fast){if(!inst||!inst.ready)return;const now=performance.now(),dt=Math.min(.1,(now-inst.last)/1000);inst.last=now;const c=LIST[inst.i];
  if(mv>.1){inst.extraUntil=0;play(inst,fast?c.run:c.walk,.2,fast?1:1.15)}
  else if(now<inst.extraUntil)play(inst,c.extra,.35);
  else{if(now>inst.nextExtra&&inst.clips[c.extra]){inst.extraUntil=now+inst.clips[c.extra].duration*1000*(c.extra==='Dance'?1:2);inst.nextExtra=now+9000+Math.random()*12000}play(inst,'Idle',.3)}
  inst.mixer.update(dt)}
/* miniatura pro editor */
const TH={};let TR=null;
function thumb(i){if(TH[i])return TH[i];return TH[i]=load(i).then(m=>{if(!TR){TR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TR.outputColorSpace=T.SRGBColorSpace}
  const sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x444455,2.4));const dl=new T.DirectionalLight(0xffffff,2);dl.position.set(2,3,3);sc.add(dl);
  const o=T.SkeletonUtils.clone(m.o);o.scale.setScalar(1/m.h);o.rotation.y=.7;sc.add(o);const mx=new T.AnimationMixer(o);if(m.clips.Idle){mx.clipAction(m.clips.Idle).play();mx.update(.3)}
  const b=new T.Box3().setFromObject(o),ctr=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3());const d=Math.max(sz.x,sz.y,sz.z);
  const cam=new T.PerspectiveCamera(30,1,.05,50);cam.position.set(ctr.x+d*.2,ctr.y+d*.45,ctr.z+d*2.3);cam.lookAt(ctr);TR.setSize(128,128,false);TR.setClearColor(0,0);TR.render(sc,cam);return TR.domElement.toDataURL()}).catch(()=>null)}
window.PET3D={LIST,make,tick,thumb,load};
})();
