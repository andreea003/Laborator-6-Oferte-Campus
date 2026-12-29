import * as SecureStore from 'expo-secure-store';

const OFERTE = 'campus.claude.oferte';
const INFORMARE = 'campus.claude.informare';
const LIMITA = 10;
const optiuni = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

function minim(lista) {
  if (!Array.isArray(lista)) return [];
  return lista.filter(o => o && typeof o.partenerId === 'string' && o.partenerId.length > 0 &&
    typeof o.cod === 'string' && o.cod.length > 0 && Number.isFinite(o.ora) && o.ora > 0)
    .slice(0, LIMITA)
    .map(({ partenerId, cod, ora }) => ({ partenerId, cod, ora }));
}

export async function incarcaOferte() {
  const text = await SecureStore.getItemAsync(OFERTE);
  if (!text) return [];
  try {
    return minim(JSON.parse(text));
  } catch {
    return [];
  }
}

// O ștergere trebuie să fie ultima operație, chiar când au sosit mai multe oferte.
let coada = Promise.resolve();
function inOrdine(operatie) {
  const rezultat = coada.then(operatie);
  coada = rezultat.catch(() => {});
  return rezultat;
}

export function salveazaOferte(lista) {
  const text = JSON.stringify(minim(lista));
  return inOrdine(() => SecureStore.setItemAsync(OFERTE, text, optiuni));
}

export async function informareCitita() {
  return (await SecureStore.getItemAsync(INFORMARE)) === 'da';
}

export function acceptaInformarea() {
  return inOrdine(() => SecureStore.setItemAsync(INFORMARE, 'da', optiuni));
}

export function stergeDatele() {
  return inOrdine(async () => {
    await SecureStore.deleteItemAsync(OFERTE);
    await SecureStore.deleteItemAsync(INFORMARE);
  });
}
