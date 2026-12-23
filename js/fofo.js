/* ============================================================
   Tema "fofo" da interface: creme, rosa, menta e lilás, cantos
   bem redondos, botões que afundam ao clicar e títulos com fonte
   arredondada. Fica por último, por cima dos estilos dos módulos.
   ============================================================ */
(function(){
const css=`
:root{--px:"Fredoka",Nunito,system-ui,sans-serif!important;--f-cream:#fbfaf6;--f-ink:#2e3440;--f-dim:#6b7280;--f-pink:#4f8cff;--f-pinkd:#2f6fe0;--f-mint:#7fdcc0;--f-mintd:#3fb595;--f-lilac:#c4b2ff;--f-butter:#ffe08a;--f-sky:#9fd4ff;--f-line:#e2e0da;--f-sh:#cfccc4;--f-title:"Fredoka",Nunito,system-ui,sans-serif}
/* fundo das janelas */
body .ov{background:rgba(74,44,94,.38)!important;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
body .ov.on .card{animation:fofoPop .28s cubic-bezier(.2,1.6,.4,1)}
@keyframes fofoPop{from{transform:scale(.9) translateY(10px);opacity:0}to{transform:none;opacity:1}}
/* cartões (todas as janelas) */
body .card,body .card.avcard,body .card.cvcard{background:var(--f-cream)!important;color:var(--f-ink)!important;border:3px solid var(--f-line)!important;border-radius:26px!important;box-shadow:0 8px 0 var(--f-sh),0 26px 60px rgba(70,30,90,.3)!important}
body .card h2,body .avhead h2,body .vit-h h2{font-family:var(--f-title)!important;font-weight:600!important;color:var(--f-pinkd)!important;letter-spacing:.2px!important;text-transform:none!important}
body .card h3,body .card h4{font-family:var(--f-title);color:var(--f-ink)}
body .card p,body .avhead p,body .avnote,body .cvs,body .cvbio,body .cvempty{color:var(--f-dim)!important}
body .card label,body .cvl{color:#7a5f8f!important;font-weight:700}
body .card input[type=text],body .card input[type=url],body .card input[type=password],body .card input:not([type]),body .card textarea,body .card select,body #cwMenu select,body #cwMenu input[type=text],body #cwMenu textarea{background:#fff!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-radius:14px!important;box-shadow:none!important}
body .card input:focus,body .card textarea:focus,body #cwMenu input:focus{border-color:var(--f-pink)!important;box-shadow:0 0 0 4px #ffd9d6!important;outline:none}
/* botões fofinhos */
body .card button:not([style*="background"]):not(.avsw button),body .avrow button,body .avfoot button,body .avchips button,body .cvact button,body .avtabs button,body #cwMenu .mbtn,body #cwMenu .hbtn,body .vit-b{background:#fff!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-bottom-width:4px!important;border-radius:999px!important;font-family:var(--f-title)!important;font-weight:600!important;box-shadow:none!important;transition:transform .12s,border-bottom-width .08s,background .15s}
body .card button:hover,body .avtabs button:hover,body .avchips button:hover,body #cwMenu .mbtn:hover,body .cwchip:hover{transform:translateY(-2px)}
body .card button:active,body .avtabs button:active,body #cwMenu .mbtn:active,body .cwchip:active{transform:translateY(2px);border-bottom-width:2px!important}
html body .card button.go:not(#_),html body .card .go:not(#_),html body .avfoot .go:not(#_),html body .cvact .go:not(#_),html body .vit-go:not(#_),html body #goBtn:not(#_),html body #lgBtn:not(#_){background:linear-gradient(90deg,#ff5f5f,#ffa53d,#f5c400,#3fc46f,#3b9bff,#8f63ff)!important;color:#fff!important;text-shadow:0 1px 0 rgba(0,0,0,.25);border-color:var(--f-pinkd)!important;text-shadow:0 1px 0 #2a5bb8}
html body .card .avtabs button.on:not(#_),html body #cwMenu .mt button.on:not(#_),html body #cwMenu .mbtn.on:not(#_),html body .card .cvtabs button.on:not(#_),html body #cvTabs button.on:not(#_){background:var(--f-pink)!important;color:#fff!important;border-color:var(--f-pinkd)!important;outline:none!important}
html body .card .avchips button.on:not(#_){background:#fff2c4!important;border-color:#f3c64f!important;color:#8a5a00!important}
body .avsw button{border:3px solid #fff!important;border-radius:12px!important;box-shadow:0 2px 0 var(--f-sh)}
body .avsw button.on{outline:3px solid var(--f-pink)!important}
body .card .x,body .avx,body #cwMenu .mx{background:#eef1f6!important;color:var(--f-pinkd)!important;border:2px solid var(--f-line)!important;border-radius:999px!important;font-family:var(--f-title)!important}
body .card button[style*="background"]:not(.avsw button):not(.go){border:2px solid var(--f-line)!important;border-bottom-width:4px!important;border-radius:999px!important;font-family:var(--f-title)!important;font-weight:600!important;color:var(--f-ink)!important;box-shadow:none!important}
html body .card .go:not(#_){box-shadow:none!important;border-bottom-color:#2a5bb8!important}
/* tela de personagem e perfil */
body .avhead,body .avfoot,body .cvact{border-color:var(--f-line)!important}
body .avleft,body .cvproj{background:#f7f8fa!important;border:2px solid var(--f-line)!important;border-radius:20px!important}
body .avcv,body .cvav{background:radial-gradient(ellipse at 50% 30%,#ffffff 0%,#eef4ff 55%,#eaf8ef 100%)!important;border:2px solid var(--f-line)!important;border-radius:20px!important}
body .cvleft{border-color:var(--f-line)!important}
body .cvv,body .cvt,body .cvproj b{color:var(--f-ink)!important}body a.cvv{color:#2f86d6!important}
body .avopts h4,body #avOpts h4{color:var(--f-pinkd)!important;font-family:var(--f-title)}
/* menu M */
body #cwMenu{background:rgba(74,44,94,.3)!important}
body #cwMenu .mm{background:rgba(255,250,243,.96)!important;color:var(--f-ink)!important;border:3px solid var(--f-line)!important;border-radius:26px!important;box-shadow:0 8px 0 var(--f-sh),0 26px 60px rgba(70,30,90,.3)!important}
body #cwMenu .mh{border-color:var(--f-line)!important}body #cwMenu .mh h2{font-family:var(--f-title)!important;color:var(--f-pinkd)!important;font-size:20px!important}
body #cwMenu .mt button{background:#fff!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-radius:999px!important;font-family:var(--f-title)!important}
body #cwMenu h3{color:var(--f-pinkd)!important;font-family:var(--f-title)!important;letter-spacing:.3px}
body #cwMenu .mnote,body #cwMenu label,body #cwMenu .tg2{color:var(--f-dim)!important}body #cwMenu .chip{background:#fff!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important}
body #cwMenu table.sc td{border-color:var(--f-line)!important;color:var(--f-ink)!important}
/* botões do canto (PvP, perfil, voz, gestos, amigos, luz) */
body .cwchip{background:#fffaf3!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-bottom-width:4px!important;border-radius:999px!important;font-family:var(--f-title)!important;font-weight:600!important;box-shadow:0 6px 16px rgba(70,30,90,.18)!important;transition:transform .12s}
body .cwchip.on{background:linear-gradient(90deg,#ff5f5f,#ffa53d,#f5c400,#3fc46f,#3b9bff,#8f63ff)!important;color:#fff!important;text-shadow:0 1px 0 rgba(0,0,0,.25);border-color:var(--f-pinkd)!important}
/* contador de online, dica do menu, bolinha do chat */
body #cwOnl{background:rgba(255,250,243,.9)!important;color:var(--f-ink)!important;border:2px solid var(--f-line);border-radius:18px!important;opacity:.9!important;box-shadow:0 6px 16px rgba(70,30,90,.15)}
body #cwOnl ul{border-color:var(--f-line)!important}body #cwOnl .hd{font-family:var(--f-title);font-weight:600}
body #cwMHint,body #cwChatB,body #cwAdmStar{background:rgba(255,250,243,.94)!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-bottom-width:4px!important;border-radius:999px!important;font-family:var(--f-title)!important;font-weight:600}
body #cwMHint kbd,body #cwMHint b{background:var(--f-pink)!important;color:#fff!important;border-radius:8px}
/* nomes em cima dos bonecos e balões de fala */
body .tg .nm{background:rgba(255,250,243,.95)!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-radius:999px!important;font-family:var(--f-title)!important;font-weight:600!important;box-shadow:0 3px 0 var(--f-sh)!important}
body .tg .nm.me{color:var(--f-pinkd)!important;border-color:#cfdcf2!important}
body .tg .bub{background:#fff!important;color:var(--f-ink)!important;border:3px solid var(--f-line)!important;border-radius:18px!important;box-shadow:0 4px 0 var(--f-sh)}
body .tg .bub::after{border-top-color:var(--f-line)!important}
/* chat */
body .chathd{color:var(--f-ink)!important;font-family:var(--f-title)!important}body .chathd small{color:var(--f-dim)!important}body .chathd button{background:#eef1f6!important;color:var(--f-pinkd)!important;border:2px solid var(--f-line)!important;border-radius:999px!important}
body .msg{background:#fff!important;color:var(--f-ink)!important;text-shadow:none!important;border:2px solid var(--f-line);border-radius:16px!important}body .msg.sys{background:none!important;border:0;color:var(--f-dim)!important}body .msg time{color:var(--f-dim)!important}
body #cwOnl{z-index:8!important}body .cwchips{z-index:8!important}
body aside :is(h1,h2,h3,header,strong,small,p,em,span,div,label){color:inherit}body aside .sys,body aside em{color:var(--f-dim)!important}
body aside{background:var(--f-cream)!important;color:var(--f-ink)!important;border-color:var(--f-line)!important}
body aside input,body aside textarea{background:#fff!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-radius:999px!important}
/* avisos (toasts) e mensagens privadas */
body .cwToast,body #cwDM{background:rgba(255,250,243,.97)!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-radius:20px!important;box-shadow:0 6px 0 var(--f-sh),0 16px 40px rgba(70,30,90,.25)!important}
body .cwToast b{color:var(--f-pinkd)!important}
/* janela do cinema */
body #cineOv .card{position:relative;overflow:visible;background:linear-gradient(#fffaf3,#f5f6f8)!important}
body #cineOv .card::before{content:"";position:absolute;inset:-10px;border-radius:32px;pointer-events:none;
  background:radial-gradient(circle,#ffe08a 0 3px,transparent 4px) 0 0/22px 22px;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;padding:6px;animation:fofoBulb 1.2s steps(2) infinite;filter:drop-shadow(0 0 3px #ffcf4a)}
@keyframes fofoBulb{50%{background-position:11px 0}}
body #cineOv h2::before{content:"🍿";-webkit-text-fill-color:initial;color:initial;background:none;margin-right:6px}html body #cineOv h2:not(#_){background:none!important;-webkit-background-clip:border-box!important;background-clip:border-box!important;color:#ff7a2e!important}
body #cineOv .tvnow{background:linear-gradient(135deg,#6aa8ff,#c4b2ff)!important;color:#fff!important;border:3px solid #fff!important;border-radius:20px!important;box-shadow:0 5px 0 var(--f-sh)}
body #cineOv .tvnow .live{background:#fff!important;color:var(--f-pinkd)!important;border-radius:999px}
body #cineOv .empty{background:#fff;border:2px dashed var(--f-line);border-radius:18px;padding:14px;text-align:center}
`;
const st=document.createElement('style');st.id='cwFofo';st.textContent=css;
const put=()=>{document.head.append(st)};          // sempre por último
if(!document.querySelector('link[href*="Fredoka"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap';document.head.append(l)}
put();setTimeout(put,1500);setTimeout(put,5000);
})();

/* ============================================================
   Interface fofa, parte 2: mais viva e interativa
   - barra de botões embaixo com ícones grandes, cores e dica ao passar o mouse
   - tela de entrada com céu pastel animado, nuvens e corações de pixel
   - título pulando letra por letra
   - estourinho de corações e estrelas ao clicar em botão
   - "plim" baixinho nos cliques (dá pra desligar no Menu > Áudio)
   ============================================================ */
(function(){
const css=`
@keyframes fJelly{0%{transform:scale(1)}30%{transform:scale(1.18,.86)}50%{transform:scale(.9,1.1)}70%{transform:scale(1.05,.96)}100%{transform:scale(1)}}
@keyframes fFloat{0%{transform:translateY(0)}50%{transform:translateY(-10px)}100%{transform:translateY(0)}}
@keyframes fWave{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-9px)}}
@keyframes fSky{0%{background-position:0 0,0 0}100%{background-position:600px 0,0 0}}
@keyframes fCloud{from{transform:translateX(-30vw)}to{transform:translateX(130vw)}}
@keyframes fUp{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:1}100%{transform:translateY(-110vh) scale(1.1);opacity:0}}
@keyframes fBurst{0%{transform:translate(0,0) scale(.4);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0}}
@keyframes fPop2{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}
/* barra de botões (computador) */
@media (min-width:900px) and (min-height:520px){
 html body #cwChips.cwchips{top:auto!important;right:16px!important;bottom:16px;flex-direction:row!important;align-items:flex-end!important;gap:8px!important;padding:8px 10px!important;background:rgba(255,250,243,.94)!important;border:3px solid var(--f-line)!important;border-radius:24px!important;box-shadow:0 6px 0 var(--f-sh),0 14px 30px rgba(40,45,60,.2)!important;backdrop-filter:blur(6px)}
 html body #cwChips .cwchip[data-ico]:not(#_){font-size:0!important;width:50px;height:50px;padding:0!important;border-radius:17px!important;position:relative;text-align:center;line-height:46px!important;border:2px solid rgba(74,59,92,.12)!important;border-bottom-width:5px!important;transition:transform .18s cubic-bezier(.3,1.6,.5,1),border-bottom-width .08s!important}
 html body #cwChips .cwchip[data-ico]::before{content:attr(data-ico);font-size:25px;line-height:44px;display:inline-block}
 html body #cwChips .cwchip[data-ico]::after{content:attr(data-lb);position:absolute;bottom:64px;left:50%;transform:translateX(-50%) scale(.6) translateY(8px);opacity:0;pointer-events:none;background:var(--f-ink);color:#fff;font:600 13px var(--f-title),system-ui;line-height:1.2;padding:6px 11px;border-radius:12px;white-space:nowrap;transition:all .18s cubic-bezier(.3,1.6,.5,1);box-shadow:0 4px 0 rgba(0,0,0,.15)}
 html body #cwChips .cwchip[data-ico]:hover{transform:translateY(-7px) rotate(-3deg) scale(1.08)}
 html body #cwChips .cwchip[data-ico]:hover::before{animation:fJelly .5s}
 html body #cwChips .cwchip[data-ico]:hover::after,html body #cwChips .cwchip[data-ico]:focus-visible::after{opacity:1;transform:translateX(-50%) scale(1) translateY(0)}
 html body #cwChips .cwchip[data-ico]:active{transform:translateY(-2px) scale(.94);border-bottom-width:2px!important}
 html body #cwChips .cwchip:nth-child(6n+1):not(#_){background:#ffd9d6!important}
 html body #cwChips .cwchip:nth-child(6n+2):not(#_){background:#ffe6c7!important}
 html body #cwChips .cwchip:nth-child(6n+3):not(#_){background:#fff3b8!important}
 html body #cwChips .cwchip:nth-child(6n+4):not(#_){background:#d6f5df!important}
 html body #cwChips .cwchip:nth-child(6n+5):not(#_){background:#d6ecff!important}
 html body #cwChips .cwchip:nth-child(6n+6):not(#_){background:#e7dcff!important}
 html body #cwChips .cwchip[data-on="1"]:not(#_){box-shadow:0 0 0 3px #fff,0 0 0 6px var(--f-pink)!important}
 html body #cwChips .cwchip[data-on="1"]::before{animation:fFloat 1.6s ease-in-out infinite}
}
/* caixa de diálogo (placas e avisos) */
html body .dlg:not(#_){background:#fffaf3!important;color:var(--f-ink)!important;border:3px solid var(--f-line)!important;border-radius:22px!important;box-shadow:0 6px 0 var(--f-sh),0 14px 30px rgba(40,45,60,.18)!important;font-family:var(--f-title)!important;font-weight:500!important}
html body .dlg.on{animation:fPop2 .3s cubic-bezier(.3,1.5,.5,1)}
html body .dlg::after{color:var(--f-pink)}
@media (min-width:900px) and (min-height:520px){html body .dlg:not(#_){bottom:92px!important}}
/* tela de entrada */
html body #loginOv:not(#_){background:linear-gradient(160deg,#ffd9d6 0%,#ffe9c7 20%,#fff6c2 40%,#d8f5df 60%,#d6ecff 80%,#e6dcff 100%)!important;overflow:hidden}
#loginOv .fsky{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#loginOv .fcl{position:absolute;width:150px;height:44px;background:#fff;border-radius:40px;opacity:.85;animation:fCloud linear infinite;image-rendering:pixelated;box-shadow:0 6px 0 rgba(120,130,150,.18)}
#loginOv .fcl::before,#loginOv .fcl::after{content:"";position:absolute;background:#fff;border-radius:50%}
#loginOv .fcl::before{width:62px;height:62px;left:24px;top:-30px}#loginOv .fcl::after{width:46px;height:46px;left:74px;top:-20px}
#loginOv .fht{position:absolute;bottom:-40px;font-size:22px;animation:fUp linear infinite;filter:drop-shadow(0 3px 0 rgba(0,0,0,.08))}
#loginOv .card{position:relative;z-index:2;border-width:4px!important;box-shadow:0 10px 0 var(--f-sh),0 30px 60px rgba(40,45,60,.25)!important}
#loginOv .card h2{font-size:30px!important;margin-bottom:6px!important}
.fttl span{display:inline-block;animation:fWave 2.4s ease-in-out infinite}
.fttl span:nth-child(6n+1){color:#ff5f5f}.fttl span:nth-child(6n+2){color:#ff9a2e}.fttl span:nth-child(6n+3){color:#e0b000}.fttl span:nth-child(6n+4){color:#3fc46f}.fttl span:nth-child(6n+5){color:#3b9bff}.fttl span:nth-child(6n){color:#8f63ff}.x{color:#ff6f9f}
.fmasc{display:block;margin:-6px auto 2px;width:64px;height:64px;image-rendering:pixelated;animation:fFloat 2.2s ease-in-out infinite;filter:drop-shadow(0 5px 0 rgba(40,45,60,.18))}
/* estourinho de clique */
.fbst{position:fixed;z-index:9999;pointer-events:none;font-size:16px;animation:fBurst .7s ease-out forwards}
/* janelas e cartões ganham vida */
html body .ov.on .card{animation:fPop2 .35s cubic-bezier(.3,1.5,.5,1)}
html body .card h2{background:linear-gradient(90deg,#ff5f5f,#ffa53d,#e0b000,#3fc46f,#3b9bff,#8f63ff);-webkit-background-clip:text;background-clip:text;color:transparent!important}
html body .card h2 .fttl,html body .card h2 .fttl span{-webkit-text-fill-color:initial}
html body .card{background-image:radial-gradient(circle at 100% 0,rgba(255,214,120,.35),transparent 40%),radial-gradient(circle at 0 100%,rgba(200,240,225,.6),transparent 45%)!important}
html body .card input:focus,html body .card select:focus,html body .card textarea:focus{transform:scale(1.015);transition:transform .15s}
html body #cwOnl:hover,html body main aside:hover{box-shadow:0 6px 0 var(--f-sh),0 12px 26px rgba(40,45,60,.18)!important}
`;
const st=document.createElement('style');st.id='fofo2';st.textContent=css;document.head.append(st);
const keep=()=>document.head.append(st);setTimeout(keep,1600);setTimeout(keep,5200);

/* ---- ícone + dica nos botões da barra ---- */
const seg=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter():null;
function dress(b){const t=(b.textContent||'').trim();if(!t||b.dataset.fsrc===t)return;b.dataset.fsrc=t;
  let first=t,rest='';if(seg){const it=seg.segment(t)[Symbol.iterator]().next();first=it.value?it.value.segment:t[0]}else first=Array.from(t)[0];
  rest=t.slice(first.length).trim();if(/[\p{L}\p{N}]/u.test(first)){b.dataset.ico='✨';b.dataset.lb=t}else{b.dataset.ico=first;b.dataset.lb=rest}
  if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',t);
  b.dataset.on=/Ligad[oa](?!.*Deslig)|: Sessão|aria/.test(t)&&!/Deslig/.test(t)?'1':(b.getAttribute('aria-pressed')==='true'?'1':'0')}
function watch(){const c=document.getElementById('cwChips');if(!c)return setTimeout(watch,600);
  const all=()=>c.querySelectorAll('.cwchip').forEach(dress);all();
  new MutationObserver(all).observe(c,{subtree:true,childList:true,characterData:true})}
watch();

/* ---- tela de entrada ---- */
function dressLogin(){const ov=document.getElementById('loginOv');if(!ov)return setTimeout(dressLogin,500);if(ov.querySelector('.fsky'))return;
  const sky=document.createElement('div');sky.className='fsky';sky.setAttribute('aria-hidden','true');
  for(let i=0;i<6;i++){const c=document.createElement('div');c.className='fcl';c.style.top=(5+i*15)+'%';c.style.animationDuration=(38+i*9)+'s';c.style.animationDelay=(-i*11)+'s';c.style.transform=`scale(${.6+(i%3)*.3})`;sky.append(c)}
  const em=['❤️','🧡','💛','💚','💙','💜','⭐','🌈'];for(let i=0;i<16;i++){const h=document.createElement('div');h.className='fht';h.textContent=em[i%em.length];h.style.left=(Math.random()*96)+'%';h.style.animationDuration=(9+Math.random()*9)+'s';h.style.animationDelay=(-Math.random()*16)+'s';h.style.fontSize=(14+Math.random()*16)+'px';sky.append(h)}
  ov.prepend(sky);
  const h2=ov.querySelector('.card h2');if(h2&&!h2.querySelector('.fttl')){const s=document.createElement('span');s.className='fttl';[...h2.textContent].forEach((ch,i)=>{const e=document.createElement('span');e.textContent=ch===' '?'\u00a0':ch;e.style.animationDelay=(i*.07)+'s';s.append(e)});h2.setAttribute('aria-label',h2.textContent);h2.textContent='';h2.append(s);h2.style.background='none';h2.style.color='inherit'}
  // mascote de pixel (desenhado à mão aqui mesmo, 16x16)
  const card=ov.querySelector('.card');if(card&&!card.querySelector('.fmasc')){const cv=document.createElement('canvas');cv.width=16;cv.height=16;cv.className='fmasc';cv.setAttribute('aria-hidden','true');
    const g=cv.getContext('2d'),P={k:'#4a3b5c',s:'#ffd9b8',h:'#6b4a3a',w:'#ffffff',p:'#4f8cff',g:'#7fd6b5',e:'#2a1f33',c:'#ff6f9f'};
    const art=['.....hhhhhh.....', '...hhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhsssssssshh..', '..hssssssssssh..', '..sseesssseesss.', '..swesssssewss..', '..ssssssssssss..', '..ccsssssssscc..', '...ssssksssss...', '....ssssssss....', '.....gggggg.....', '...gggggggggg...', '...gg.gggg.gg...', '....pp....pp....', '....kk....kk....'];
    art.forEach((r,y)=>[...r].forEach((ch,x)=>{if(P[ch]){g.fillStyle=P[ch];g.fillRect(x,y,1,1)}}));card.prepend(cv)}}
dressLogin();

/* ---- som de clique (bem baixinho) ---- */
let AC=null;const sndOn=()=>{try{return localStorage.getItem('cw.uisnd')!=='0'}catch(e){return true}};
function plim(f){if(!sndOn())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime;
  o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.9,t+.08);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.05,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+.18)}catch(e){}}
window.cwPlim=plim;
const EMO=['❤️','🧡','💛','💚','💙','💜','⭐','✨'];
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,.cwchip,[role="button"]');if(!b||b.disabled)return;
  plim(520+Math.random()*260);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const x=e.clientX||0,y=e.clientY||0;if(!x&&!y)return;
  for(let i=0;i<6;i++){const s=document.createElement('span');s.className='fbst';s.textContent=EMO[(Math.random()*EMO.length)|0];const a=Math.random()*Math.PI*2,r=30+Math.random()*34;
    s.style.left=(x-8)+'px';s.style.top=(y-10)+'px';s.style.setProperty('--dx',Math.cos(a)*r+'px');s.style.setProperty('--dy',(Math.sin(a)*r-18)+'px');document.body.append(s);setTimeout(()=>s.remove(),760)}},true);
})();
