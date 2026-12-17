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
// 1) Crie uma conta grátis em https://dashboard.metered.ca/signup (Open Relay, 20 GB/mês grátis).
// 2) No painel: TURN Server → Add Credential. Copie o link "API" que aparece (termina em ?apiKey=...).
// 3) Cole entre as aspas abaixo, salve e publique. Pronto: voz e compartilhamento de tela já usam.
window.CW_TURN_URL = "";
