import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  setDoc,
  serverTimestamp,
  query,
  orderBy,
  where,
  limit,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { inicioDoDia, fimDoDia } from '../utils/datas';

const env = import.meta.env;

// A apiKey do Firebase Web não é segredo: quem protege os dados são as regras (firestore.rules).
// Os valores abaixo são o fallback do projeto atual; use .env para sobrescrever.
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyDpR1_yAjPWgYrgVZ-kVPC6DJLfe7g2Pag',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'oikawa-flores.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'oikawa-flores',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'oikawa-flores.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '334822423683',
  appId: env.VITE_FIREBASE_APP_ID || '1:334822423683:web:7897aa6538ed26056cafb6'
};

const SHEETS_URL =
  env.VITE_SHEETS_URL ||
  'https://script.google.com/macros/s/AKfycbzMdUy3R9PRhf92oSGsAph7l1De_38GeEE5S1-EGuNBlJFzoNveQLHU8HcULmlyG18A/exec';

const app = initializeApp(firebaseConfig);

// Cache local: o app abre e salva lotes mesmo sem internet; sincroniza quando voltar.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});

const lotesCollection = collection(db, 'lotes');
const auth = getAuth(app);

let authPromise;

// Login anônimo (precisa estar ativado no console do Firebase). Se falhar, segue sem login
// e as regras do Firestore decidem se o acesso é permitido.
export function garantirAuth() {
  authPromise ??= auth
    .authStateReady()
    .then(() => auth.currentUser || signInAnonymously(auth))
    .then(() => undefined)
    .catch(error => {
      console.warn('Login anônimo indisponível:', error?.code || error);
      authPromise = undefined;
    });
  return authPromise;
}

const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function salvarLote(lote) {
  await Promise.race([garantirAuth(), esperar(4000)]);

  const ref = doc(lotesCollection);
  // Não damos await aqui: offline, a promessa só resolve quando o servidor confirmar.
  const confirmado = setDoc(ref, { ...lote, timestamp: serverTimestamp() });

  return { id: ref.id, confirmado };
}

export function notificarPlanilha() {
  return fetch(SHEETS_URL, { mode: 'no-cors' }).catch(error =>
    console.warn('Não foi possível avisar a planilha:', error)
  );
}

// Observa os lotes de um dia (AAAA-MM-DD, horário local).
export function observarHistorico(dia, onData, onError) {
  const q = query(
    lotesCollection,
    where('timestamp', '>=', Timestamp.fromDate(inicioDoDia(dia))),
    where('timestamp', '<', Timestamp.fromDate(fimDoDia(dia))),
    orderBy('timestamp', 'desc'),
    limit(200)
  );

  let cancelado = false;
  let cancelar = () => {};

  garantirAuth().then(() => {
    if (cancelado) return;

    cancelar = onSnapshot(
      q,
      { includeMetadataChanges: true },
      snapshot => {
        const lotes = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data({ serverTimestamps: 'estimate' }),
          pendente: item.metadata.hasPendingWrites
        }));
        onData(lotes, { fromCache: snapshot.metadata.fromCache });
      },
      onError
    );
  });

  return () => {
    cancelado = true;
    cancelar();
  };
}
