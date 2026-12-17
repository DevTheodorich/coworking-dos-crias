// Configuração pública do projeto Firebase "gym-rats" (o mesmo do Gym Rats).
// O Gym Rats usa o Firestore; este jogo usa o Realtime Database. Um não mexe no outro.
// Esses valores não são senha: quem protege os dados são as regras em database.rules.json.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyD3LEDYZJwsTMVJGj1k4phasbLiCeoWNZw",
  authDomain: "gym-rats-f893c.firebaseapp.com",
  databaseURL: "https://gym-rats-f893c-default-rtdb.firebaseio.com",
  projectId: "gym-rats-f893c",
  storageBucket: "gym-rats-f893c.firebasestorage.app",
  messagingSenderId: "659581729145",
  appId: "1:659581729145:web:61e0525d842aa7b80017a8"
};

// Voz e tela: servidor TURN. Sem ele, quem está em 4G ou em rede de empresa às vezes não conecta.
// Cole aqui o endereço do "porteiro" (Cloudflare Worker da pasta turn-worker/, passo a passo no README).
// Ele guarda a chave secreta da Metered e só entrega credencial temporária pra quem está logado e não está banido.
// NÃO cole aqui o link da Metered com ?apiKey=: esse fica público e qualquer um gasta a sua franquia.
window.CW_TURN_URL = "https://cw-turn.migueldietrich.workers.dev";
