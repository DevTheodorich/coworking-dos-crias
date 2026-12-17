/* ============================================================
   Moderação do chat
   - cwMod.hate(texto): true se tiver ofensa racista ou xenofóbica clara (vai pra Custódia)
   - cwMod.show(texto): troca palavrão por ★★★★, a não ser que a pessoa ligou o "Modo sem restrição"
   A lista pega escrita disfarçada: acento, número no lugar de letra (m4c4c0), letra repetida
   (crioooulo) e letra separada (c r i o u l o / c.r.i.o.u.l.o).
   Algumas palavras dão prisão sozinhas (lista do dono do jogo); outras (preto, baiano...) só contam junto com ofensa.
   ============================================================ */
(function(){
const LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s','!':'i'};
function normWord(w){w=w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let o='';for(const c of w)o+=LEET[c]||c;o=o.replace(/[^a-z]/g,'');return o.replace(/(.)\1+/g,'$1')}
function tokens(t){const raw=String(t||'').split(/[\s.,;:!?¡¿"'`´()\[\]{}<>\/\\|*_+=~^#%&-]+/).filter(Boolean);const out=[];let run=[];
  const flush=()=>{if(run.length>=3)out.push(normWord(run.join('')));else for(const r of run)out.push(normWord(r));run=[]};
  for(const r of raw){const n=normWord(r);if(n.length===1&&r.length<=2)run.push(r);else{flush();if(n)out.push(n)}}flush();return out.filter(Boolean)}

/* ---------- ofensas racistas e xenofóbicas (sem ambiguidade) ---------- */
const NS=a=>new Set(a.map(normWord));   // guarda já no formato normalizado (sem acento e sem letra repetida)
const HATE_WORDS=NS(['criolo','crioulo','crioula','criola','tiziu','ticao',
  // lista do dono do jogo: essas palavras sozinhas já dão prisão
  'macaco','macaca','macacos','macacas','macacada','macaquinho','macaquinha','negro','negra','negros','negras','neguin','neguinho','neguinha','negao','negona','nordestino','nordestina','nordestinos','nordestinas','paraiba','paraibas','escravo','escrava','escravos','escravas','escravinho','escravinha',
  'estupro','estupros','estuprador','estupradora','estupradores','estuprar','estuprou','estrupo','estrupos','estrupador','estrupadora','estrupar','estrupou','epstein','epistein','epsteins','pedofilo','pedofila','pedofilos','pedofilia','pedo',
'nigga','niggas','chink','chinks','gook','gooks','kike','kikes','spic','spics','wetback','wetbacks','beaner','beaners']);
const RAW_HATE=/n+[i1!|]+g{2,}[e3]+r/;   // n-word com os dois g (sem confundir com Níger, o país)
const HATE_PHRASES=['picole de asfalto','cabelo de bombril','cabelo de esponja de aco','volta pra senzala','volta para senzala','lugar de preto','servico de preto','coisa de preto','so podia ser preto','tinha que ser preto','preto quando nao suja','negro de alma branca','volta pra sua terra','volta para sua terra','volta pro seu pais','volta para o seu pais','vai embora pro seu pais','volta pra africa','volta pro nordeste','pau de arara','nordestino e tudo','paraiba e tudo','baiano e tudo','raca inferior','raca ruim','raca podre','macaco imundo','macaca imunda','sua macaca','seu macaco','seus macacos','suas macacas','bando de macaco','cara de macaco','volta pra jaula'];
const GROUPS=NS(['preto','preta','pretos','pretas','pretinho','pretinha','negro','negra','negros','negras','negrinho','negrinha','neguinho','neguinha','nordestino','nordestina','nordestinos','nordestinas','baiano','baiana','baianos','baianas','paraiba','paraibas','paraibano','paraibana','cearense','pernambucano','maranhense','piauiense','japa','japas','japones','japonesa','chines','chinesa','chineses','coreano','coreana','judeu','judia','judeus','cigano','cigana','ciganos','haitiano','haitiana','haitianos','venezuelano','venezuelana','venezuelanos','boliviano','boliviana','bolivianos','peruano','paraguaio','paraguaia','angolano','africano','africana','africanos','indio','indios','imigrante','imigrantes','refugiado','refugiados','estrangeiro','gringo','gringa','nortista','favelado','favelada']);
const INSULTS=NS(['macaco','macaca','macacos','macacas','burro','burra','burros','imundo','imunda','imundos','sujo','suja','sujos','lixo','lixos','praga','pragas','inferior','inferiores','fedido','fedida','fedorento','fedorenta','nojento','nojenta','vagabundo','vagabunda','ladrao','ladra','escravo','escrava','escravos','verme','vermes','selvagem','selvagens','porco','porca','porcos','preguicoso','preguicosa','desgracado','desgracada','safado','safada','miseravel','retardado','retardada','primitivo','primitiva','imprestavel','parasita','parasitas','escoria']);
function hate(t){const tk=tokens(t);if(!tk.length)return false;const joined=' '+tk.join(' ')+' ';
  for(const w of tk)if(HATE_WORDS.has(w))return true;
  {let raw='';for(const c of String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''))raw+=LEET[c]||c;if(RAW_HATE.test(raw.replace(/[^a-z!|]/g,'')))return true}
  for(const p of HATE_PHRASES){const q=' '+p.split(' ').map(normWord).join(' ')+' ';if(joined.includes(q))return true}
  for(let i=0;i<tk.length;i++)if(GROUPS.has(tk[i]))for(let j=Math.max(0,i-4);j<=Math.min(tk.length-1,i+4);j++)if(j!==i&&INSULTS.has(tk[j]))return true;
  return false}

/* ---------- palavrões (só censura, não prende) ---------- */
const BAD=NS(['porra','poha','caralho','carai','caraio','krl','crl','merda','bosta','puta','putas','puto','putos','putaria','fdp','pqp','vsf','vtnc','tnc','foda','fodas','foder','fode','fodase','fodasse','fodido','fodida','fudido','fudida','fudeu','fodeu','fuder','buceta','boceta','bct','cu','cuzao','cuzinho','arrombado','arrombada','cacete','piranha','viado','viadinho','xota','xoxota','punheta','siririca','babaca','escroto','escrota','corno','corna','fuck','fucking','fucker','motherfucker','shit','bitch','bitches','asshole','dick','cunt']);
function isBad(w){return BAD.has(normWord(w))}
const semRestr=()=>{try{return localStorage.getItem('cw.semRestricao')==='1'}catch(e){return false}};
function censor(t){return String(t).replace(/[\p{L}\p{N}@$!]+/gu,w=>isBad(w)?'★'.repeat(Math.min(8,Math.max(3,w.length))):w)}
function show(t){t=String(t==null?'':t);return semRestr()?t:censor(t)}
function setSem(v){try{localStorage.setItem('cw.semRestricao',v?'1':'0')}catch(e){}}

/* ---------- Regras da casa (1ª vez e pelo menu) ---------- */
function regras(force){try{if(!force&&localStorage.getItem('cw.regrasVistas')==='1')return}catch(e){}
  let ov=document.getElementById('regrasOv');if(!ov){ov=document.createElement('div');ov.className='ov';ov.id='regrasOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Regras da casa');
    ov.innerHTML=`<div class="card" style="max-width:560px"><h2>Regras da casa</h2>
<p>É um lugar de trabalho e de amizade. Vale o que você faria num escritório de verdade.</p>
<p>🚫 <b>Racismo, xenofobia, estupro e pedofilia dão prisão.</b> Palavras como macaco, negro, neguin, negão, nordestino, paraíba, criolo, escravo, estupro, pedófilo e Epstein, mesmo disfarçadas com número ou espaço, mandam quem escreveu direto pra <b>Sala de Custódia</b> por 10 minutos: a mensagem não chega pra ninguém, e o preso fica sem chat, sem voz e sem mensagem privada. Os admins veem o que foi escrito e podem soltar antes ou aumentar a pena.</p>
<p>🤬 <b>Palavrões aparecem como ★★★★.</b> Se quiser ver do jeito que foi escrito, ligue o <b>Modo sem restrição</b> no Menu, em Chat. Vale só pra você.</p>
<p>🔒 Seu nome, visual e perfil ficam visíveis pra todo mundo que entra. Não ponha dados sigilosos do trabalho nas telas.</p>
<div style="text-align:right;margin-top:14px"><button type="button" id="regrasOk" style="background:#ffcb3d;color:#1b1b22;border:2px solid #1b1b22;border-radius:10px;padding:9px 18px;font:800 15px Nunito,system-ui,sans-serif;cursor:pointer">Entendi</button></div></div>`;
    document.body.append(ov);ov.querySelector('#regrasOk').onclick=()=>{ov.classList.remove('on');try{localStorage.setItem('cw.regrasVistas','1')}catch(e){}if(window.CWI)CWI.busy=false}}
  ov.classList.add('on');if(window.CWI)CWI.busy=true;setTimeout(()=>ov.querySelector('#regrasOk').focus(),50)}
window.cwOnboarding=regras;
window.cwMod={hate,show,censor,semRestr,setSem,tokens};
})();
