/* ============================================================
   Porteiro do TURN (Cloudflare Worker, plano grátis)
   Só entrega credencial TURN pra quem está logado no Coworking dos crias e não está banido.
   A chave secreta da Metered fica guardada aqui, nunca no site.

   Cada pessoa recebe uma credencial própria (etiqueta = uid) que expira em 4 horas.
   Se alguém copiar a credencial pra usar fora do jogo, ela morre sozinha, e dá pra
   apagar na hora pela etiqueta no painel da Metered.

   Variáveis (Settings → Variables and Secrets):
     METERED_SECRET_KEY  (Secret)  chave secreta da Metered: Dashboard → Developers
     METERED_DOMAIN      (Text)    ex.: seuapp.metered.live
     FIREBASE_PROJECT_ID (Text)    ex.: gym-rats-f893c
     FIREBASE_DB_URL     (Text)    ex.: https://gym-rats-f893c-default-rtdb.firebaseio.com
     ALLOWED_ORIGINS     (Text)    ex.: https://devtheodorich.github.io
   ============================================================ */
const TTL = 4 * 3600;          // a credencial vale 4 h
const REUSE = 3 * 3600;        // reaproveita a mesma credencial por 3 h (a Metered leva até 2 min pra ativar uma nova)
const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : (allowed[0] || ''),
      'Access-Control-Allow-Headers': 'Authorization',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    const out = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'GET') return out(405, { erro: 'método não permitido' });
    if (!okOrigin) return out(403, { erro: 'origem não autorizada' });

    // 1) quem é? (token de login do Firebase)
    const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    let uid;
    try { uid = await verifyFirebaseToken(tok, env.FIREBASE_PROJECT_ID, ctx); }
    catch (e) { return out(401, { erro: 'precisa estar logado' }); }

    // 2) está banido?
    try {
      const r = await fetch(`${env.FIREBASE_DB_URL}/bans/${encodeURIComponent(uid)}.json?auth=${encodeURIComponent(tok)}`);
      if (r.ok && (await r.text()) !== 'null') return out(403, { erro: 'banido' });
    } catch (e) { /* se o banco não responder, segue: o jogo já bloqueia banido na entrada */ }

    // 3) já tem credencial válida? devolve a mesma (evita criar uma a cada recarga de página)
    const cache = caches.default;
    const key = new Request(`https://turn-cache.internal/${encodeURIComponent(uid)}`);
    const hit = await cache.match(key);
    if (hit) return out(200, await hit.json());

    // 4) cria uma credencial própria dessa pessoa, que expira sozinha
    const base = `https://${env.METERED_DOMAIN}/api/v1/turn`;
    const cr = await fetch(`${base}/credential?secretKey=${encodeURIComponent(env.METERED_SECRET_KEY)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expiryInSeconds: TTL, label: ('cw-' + uid).slice(0, 90) }),
    });
    if (!cr.ok) return out(502, { erro: 'a Metered recusou criar a credencial', status: cr.status });
    const c = await cr.json();
    const lr = await fetch(`${base}/credentials?apiKey=${encodeURIComponent(c.apiKey)}`);
    if (!lr.ok) return out(502, { erro: 'não consegui montar a lista de servidores', status: lr.status });
    const ice = await lr.json();
    if (!Array.isArray(ice) || !ice.length) return out(502, { erro: 'lista de servidores vazia' });

    ctx.waitUntil(cache.put(key, new Response(JSON.stringify(ice), { headers: { 'Cache-Control': `max-age=${REUSE}` } })));
    return out(200, ice);
  },
};

/* ---------- verificação do token do Firebase (RS256, chaves públicas do Google) ---------- */
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), ch => ch.charCodeAt(0));
const jdec = s => JSON.parse(new TextDecoder().decode(b64u(s)));

async function googleKeys(ctx) {
  const cache = caches.default, key = new Request(JWKS);
  let r = await cache.match(key);
  if (!r) {
    r = await fetch(JWKS);
    if (!r.ok) throw new Error('jwks');
    const body = await r.text();
    const maxAge = (/max-age=(\d+)/.exec(r.headers.get('Cache-Control') || '') || [0, 3600])[1];
    ctx.waitUntil(cache.put(key, new Response(body, { headers: { 'Cache-Control': `max-age=${maxAge}` } })));
    return JSON.parse(body).keys;
  }
  return (await r.json()).keys;
}

async function verifyFirebaseToken(tok, projectId, ctx) {
  const parts = tok.split('.');
  if (parts.length !== 3 || !projectId) throw new Error('token');
  const head = jdec(parts[0]), pay = jdec(parts[1]), now = Math.floor(Date.now() / 1000);
  if (head.alg !== 'RS256' || !head.kid) throw new Error('alg');
  if (pay.aud !== projectId || pay.iss !== `https://securetoken.google.com/${projectId}`) throw new Error('projeto');
  if (!(pay.exp > now) || !(pay.iat <= now + 300) || typeof pay.sub !== 'string' || !pay.sub || pay.sub.length > 128) throw new Error('validade');
  const jwk = (await googleKeys(ctx)).find(k => k.kid === head.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new Error('assinatura');
  return pay.sub;
}
