import { useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { incarcaOferte, salveazaOferte } from './stocare';
import {
  AndroidImportance, dismissNotificationAsync, getPresentedNotificationsAsync, requestPermissionsAsync, scheduleNotificationAsync,
  setNotificationChannelAsync, setNotificationHandler,
} from 'expo-notifications';
import { oferteDisponibile } from './logica';

const SURSA = 'campus-claude-lab6';
const CANAL = 'oferte';

setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function permiteNotificari() {
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync(CANAL, {
      name: 'Oferte în campus',
      importance: AndroidImportance.HIGH,
    });
  }
  const { granted } = await requestPermissionsAsync();
  if (!granted) Alert.alert('Notificări oprite', 'Permite notificările din setările telefonului pentru a primi oferte noi.');
  return granted;
}

const livrari = new Set();

export async function curataNotificari() {
  await Promise.allSettled([...livrari]);
  const alerte = await getPresentedNotificationsAsync();
  await Promise.all(alerte.filter(a => a.request.content.data?.sursa === SURSA)
    .map(a => dismissNotificationAsync(a.request.identifier)));
}

export function useOferte(parteneri, vizibili, pozitie, activ, ignoraProgramul) {
  const [istoric, setIstoric] = useState(null);
  const [acum, setAcum] = useState(() => new Date());
  const anuntati = useRef(new Set());
  const montatRef = useRef(false);

  useEffect(() => {
    let montat = true;
    montatRef.current = true;
    incarcaOferte()
      .then(date => { if (montat) setIstoric(date); })
      .catch(() => {
        if (montat) {
          Alert.alert('Istoric indisponibil', 'Nu s-au putut încărca ofertele salvate.');
          // Nu suprascriem istoricul dacă citirea a eșuat.
        }
      });
    const timer = setInterval(() => setAcum(new Date()), 10000);
    return () => { montat = false; montatRef.current = false; clearInterval(timer); };
  }, [parteneri]);

  useEffect(() => {
    if (!activ || !istoric || !pozitie) return;
    const data = new Date();
    for (const p of oferteDisponibile(pozitie, vizibili, data, __DEV__ && ignoraProgramul)) {
      if (anuntati.current.has(p.id)) continue;
      anuntati.current.add(p.id);
      const livrare = scheduleNotificationAsync({
        content: {
          title: p.nume, body: p.oferta + ' Deschide aplicația pentru cod.',
          data: { sursa: SURSA },
        },
        trigger: Platform.OS === 'android' ? { channelId: CANAL } : null,
      });
      livrari.add(livrare);
      livrare.catch(() => Alert.alert('Notificare indisponibilă', 'Verifică permisiunile din setări.'))
        .finally(() => livrari.delete(livrare));
      const intrare = { partenerId: p.id, cod: p.cod, ora: data.getTime() };
      setIstoric(vechi => [intrare, ...vechi].slice(0, 10));
    }
  }, [activ, istoric, pozitie, vizibili, ignoraProgramul, acum]);

  useEffect(() => {
    if (!istoric?.length || !montatRef.current) return;
    salveazaOferte(istoric).catch(() => Alert.alert('Eroare de salvare', 'Ofertele noi ar putea lipsi la repornire.'));
  }, [istoric]);

  const oferte = (istoric ?? []).map(o => ({
    ...o, partener: parteneri.find(p => p.id === o.partenerId),
    ora: new Date(o.ora).toLocaleString('ro-RO', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    }),
  })).filter(o => o.partener);
  return { oferte, acum };
}
