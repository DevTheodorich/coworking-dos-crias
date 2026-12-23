/* ============================================================
   Tema "fofo" da interface: creme, rosa, menta e lilás, cantos
   bem redondos, botões que afundam ao clicar e títulos com fonte
   arredondada. Fica por último, por cima dos estilos dos módulos.
   ============================================================ */
(function(){
const css=`
:root{--px:"Fredoka",Nunito,system-ui,sans-serif!important;--f-cream:#fffaf3;--f-ink:#4a3b5c;--f-dim:#8f7aa3;--f-pink:#ff8fb1;--f-pinkd:#e8618f;--f-mint:#7fdcc0;--f-mintd:#3fb595;--f-lilac:#c4b2ff;--f-butter:#ffe08a;--f-sky:#9fd4ff;--f-line:#f4d3e2;--f-sh:#efbfd3;--f-title:"Fredoka",Nunito,system-ui,sans-serif}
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
body .card input:focus,body .card textarea:focus,body #cwMenu input:focus{border-color:var(--f-pink)!important;box-shadow:0 0 0 4px #ffd6e4!important;outline:none}
/* botões fofinhos */
body .card button:not([style*="background"]):not(.avsw button),body .avrow button,body .avfoot button,body .avchips button,body .cvact button,body .avtabs button,body #cwMenu .mbtn,body #cwMenu .hbtn,body .vit-b{background:#fff!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-bottom-width:4px!important;border-radius:999px!important;font-family:var(--f-title)!important;font-weight:600!important;box-shadow:none!important;transition:transform .12s,border-bottom-width .08s,background .15s}
body .card button:hover,body .avtabs button:hover,body .avchips button:hover,body #cwMenu .mbtn:hover,body .cwchip:hover{transform:translateY(-2px)}
body .card button:active,body .avtabs button:active,body #cwMenu .mbtn:active,body .cwchip:active{transform:translateY(2px);border-bottom-width:2px!important}
html body .card button.go:not(#_),html body .card .go:not(#_),html body .avfoot .go:not(#_),html body .cvact .go:not(#_),html body .vit-go:not(#_),html body #goBtn:not(#_),html body #lgBtn:not(#_){background:linear-gradient(#ff9dbb,#ff7fa6)!important;color:#fff!important;border-color:var(--f-pinkd)!important;text-shadow:0 1px 0 #c94a76}
html body .card .avtabs button.on:not(#_),html body #cwMenu .mt button.on:not(#_),html body #cwMenu .mbtn.on:not(#_),html body .card .cvtabs button.on:not(#_),html body #cvTabs button.on:not(#_){background:var(--f-pink)!important;color:#fff!important;border-color:var(--f-pinkd)!important;outline:none!important}
html body .card .avchips button.on:not(#_){background:#fff2c4!important;border-color:#f3c64f!important;color:#8a5a00!important}
body .avsw button{border:3px solid #fff!important;border-radius:12px!important;box-shadow:0 2px 0 var(--f-sh)}
body .avsw button.on{outline:3px solid var(--f-pink)!important}
body .card .x,body .avx,body #cwMenu .mx{background:#ffe6ef!important;color:var(--f-pinkd)!important;border:2px solid var(--f-line)!important;border-radius:999px!important;font-family:var(--f-title)!important}
body .card button[style*="background"]:not(.avsw button):not(.go){border:2px solid var(--f-line)!important;border-bottom-width:4px!important;border-radius:999px!important;font-family:var(--f-title)!important;font-weight:600!important;color:var(--f-ink)!important;box-shadow:none!important}
html body .card .go:not(#_){box-shadow:none!important;border-bottom-color:#c94a76!important}
/* tela de personagem e perfil */
body .avhead,body .avfoot,body .cvact{border-color:var(--f-line)!important}
body .avleft,body .cvproj{background:#fff4f8!important;border:2px solid var(--f-line)!important;border-radius:20px!important}
body .avcv,body .cvav{background:radial-gradient(ellipse at 50% 30%,#ffffff 0%,#ffe9f1 55%,#f3e6ff 100%)!important;border:2px solid var(--f-line)!important;border-radius:20px!important}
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
body .cwchip.on{background:linear-gradient(#ff9dbb,#ff7fa6)!important;color:#fff!important;border-color:var(--f-pinkd)!important}
/* contador de online, dica do menu, bolinha do chat */
body #cwOnl{background:rgba(255,250,243,.9)!important;color:var(--f-ink)!important;border:2px solid var(--f-line);border-radius:18px!important;opacity:.9!important;box-shadow:0 6px 16px rgba(70,30,90,.15)}
body #cwOnl ul{border-color:var(--f-line)!important}body #cwOnl .hd{font-family:var(--f-title);font-weight:600}
body #cwMHint,body #cwChatB,body #cwAdmStar{background:rgba(255,250,243,.94)!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-bottom-width:4px!important;border-radius:999px!important;font-family:var(--f-title)!important;font-weight:600}
body #cwMHint kbd,body #cwMHint b{background:var(--f-pink)!important;color:#fff!important;border-radius:8px}
/* nomes em cima dos bonecos e balões de fala */
body .tg .nm{background:rgba(255,250,243,.95)!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-radius:999px!important;font-family:var(--f-title)!important;font-weight:600!important;box-shadow:0 3px 0 var(--f-sh)!important}
body .tg .nm.me{color:var(--f-pinkd)!important;border-color:#ffc2d6!important}
body .tg .bub{background:#fff!important;color:var(--f-ink)!important;border:3px solid var(--f-line)!important;border-radius:18px!important;box-shadow:0 4px 0 var(--f-sh)}
body .tg .bub::after{border-top-color:var(--f-line)!important}
/* chat */
body .chathd{color:var(--f-ink)!important;font-family:var(--f-title)!important}body .chathd small{color:var(--f-dim)!important}body .chathd button{background:#ffe6ef!important;color:var(--f-pinkd)!important;border:2px solid var(--f-line)!important;border-radius:999px!important}
body .msg{background:#fff!important;color:var(--f-ink)!important;text-shadow:none!important;border:2px solid var(--f-line);border-radius:16px!important}body .msg.sys{background:none!important;border:0;color:var(--f-dim)!important}body .msg time{color:var(--f-dim)!important}
body #cwOnl{z-index:8!important}body .cwchips{z-index:8!important}
body aside :is(h1,h2,h3,header,strong,small,p,em,span,div,label){color:inherit}body aside .sys,body aside em{color:var(--f-dim)!important}
body aside{background:var(--f-cream)!important;color:var(--f-ink)!important;border-color:var(--f-line)!important}
body aside input,body aside textarea{background:#fff!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-radius:999px!important}
/* avisos (toasts) e mensagens privadas */
body .cwToast,body #cwDM{background:rgba(255,250,243,.97)!important;color:var(--f-ink)!important;border:2px solid var(--f-line)!important;border-radius:20px!important;box-shadow:0 6px 0 var(--f-sh),0 16px 40px rgba(70,30,90,.25)!important}
body .cwToast b{color:var(--f-pinkd)!important}
/* janela do cinema */
body #cineOv .card{position:relative;overflow:visible;background:linear-gradient(#fffaf3,#fff1f6)!important}
body #cineOv .card::before{content:"";position:absolute;inset:-10px;border-radius:32px;pointer-events:none;
  background:radial-gradient(circle,#ffe08a 0 3px,transparent 4px) 0 0/22px 22px;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;padding:6px;animation:fofoBulb 1.2s steps(2) infinite;filter:drop-shadow(0 0 3px #ffcf4a)}
@keyframes fofoBulb{50%{background-position:11px 0}}
body #cineOv h2::before{content:"🍿 "}
body #cineOv .tvnow{background:linear-gradient(135deg,#ff9dbb,#c4b2ff)!important;color:#fff!important;border:3px solid #fff!important;border-radius:20px!important;box-shadow:0 5px 0 var(--f-sh)}
body #cineOv .tvnow .live{background:#fff!important;color:var(--f-pinkd)!important;border-radius:999px}
body #cineOv .empty{background:#fff;border:2px dashed var(--f-line);border-radius:18px;padding:14px;text-align:center}
`;
const st=document.createElement('style');st.id='cwFofo';st.textContent=css;
const put=()=>{document.head.append(st)};          // sempre por último
if(!document.querySelector('link[href*="Fredoka"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap';document.head.append(l)}
put();setTimeout(put,1500);setTimeout(put,5000);
})();
