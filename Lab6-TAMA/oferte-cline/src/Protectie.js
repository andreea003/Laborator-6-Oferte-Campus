import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { acceptaInformarea, informareCitita, stergeDatele } from './stocare';
import { curataNotificari } from './useOferte';

export function Protectie({ Harta }) {
  const [pas, setPas] = useState('citire');
  const blocat = useRef(false);

  useEffect(() => {
    let activ = true;
    informareCitita().then(citita => {
      if (activ) setPas(citita ? 'harta' : 'start');
    }).catch(() => {
      if (activ) setPas('start');
    });
    return () => { activ = false; };
  }, []);

  async function continua() {
    if (blocat.current) return;
    blocat.current = true;
    try {
      await acceptaInformarea();
      setPas('harta');
    } catch {
      Alert.alert('Salvare nereușită', 'Nu am putut salva opțiunea pe acest telefon.');
    } finally {
      blocat.current = false;
    }
  }

  async function sterge() {
    if (blocat.current) return;
    blocat.current = true;
    setPas('stergere');
    try {
      await stergeDatele();
      await curataNotificari().catch(() => Alert.alert('Notificări', 'Elimină manual alertele vechi din centrul de notificări.'));
      setPas('start');
    } catch {
      setPas('eroare');
    } finally {
      blocat.current = false;
    }
  }

  if (pas === 'harta') return <Harta laStergere={sterge} />;
  if (pas === 'citire' || pas === 'stergere') return <ActivityIndicator style={s.centru} />;
  const eroare = pas === 'eroare';
  return (
    <ScrollView contentContainerStyle={s.centru}>
      <Text style={s.marca}>OFERTE ÎN CAMPUS</Text>
      <Text style={s.titlu}>{eroare ? 'Ștergere incompletă' : 'Bine ai venit!'}</Text>
      {eroare ? <Text style={s.text}>Nu am putut elimina toate datele. Deblochează telefonul și reîncearcă.</Text> : (
        <>
          <Text style={s.text}>Descoperă reduceri la mai puțin de 150 m de partenerii campusului.</Text>
          <Text style={s.text}>Locația pornește numai când apeși „Activează ofertele”. O folosim doar cât aplicația este deschisă și nu salvăm traseul sau poziția ta.</Text>
          <Text style={s.text}>Păstrăm criptat pe telefon ultimele 10 oferte și confirmarea acestui ecran. Notificările locale arată partenerul și oferta, fără cod.</Text>
          <Text style={s.text}>Poți șterge istoricul și confirmarea din „Datele mele”. Permisiunile se pot retrage din setările telefonului.</Text>
        </>
      )}
      <Pressable accessibilityRole="button" style={s.buton} onPress={eroare ? sterge : continua}>
        <Text style={s.alb}>{eroare ? 'Reîncearcă ștergerea' : 'Am înțeles, continuă'}</Text>
      </Pressable>
    </ScrollView>
  );
}

export function ControlDate({ coduri, areOferte, laStergere }) {
  function dateleMele() {
    coduri.ascunde();
    Alert.alert('Datele mele', 'Pe telefon sunt păstrate criptat ofertele primite și confirmarea informării.', [
      { text: 'Închide', style: 'cancel' },
      { text: 'Șterge datele mele', style: 'destructive', onPress: () =>
        Alert.alert('Ștergi toate datele?', 'Istoricul și confirmarea vor fi șterse. Vei reveni la ecranul de bun venit.', [
          { text: 'Anulează', style: 'cancel' },
          { text: 'Șterge', style: 'destructive', onPress: laStergere },
        ]) },
    ]);
  }
  return (
    <View style={s.rand}>
      {areOferte && <Pressable accessibilityRole="button" style={s.link} onPress={coduri.comuta}>
        <Text style={s.actiune}>{coduri.vizibile ? 'Ascunde codurile' : 'Arată codurile'}</Text>
      </Pressable>}
      <Pressable accessibilityRole="button" style={s.link} onPress={dateleMele}>
        <Text style={s.actiune}>Datele mele</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  centru: { flexGrow: 1, justifyContent: 'center', backgroundColor: '#f1f6fc', paddingHorizontal: 26, paddingVertical: 56 },
  marca: { color: '#155ea7', fontWeight: '700', letterSpacing: 2, fontSize: 13 },
  titlu: { color: '#102d50', fontSize: 34, fontWeight: '800', marginVertical: 14 },
  text: { color: '#324b65', fontSize: 16, lineHeight: 23, marginBottom: 14 },
  buton: { backgroundColor: '#145cb0', padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 10 },
  alb: { color: 'white', fontSize: 16, fontWeight: '700' },
  rand: { flexDirection: 'row', justifyContent: 'space-around', flexWrap: 'wrap', backgroundColor: 'white', borderRadius: 12 },
  link: { paddingVertical: 10, paddingHorizontal: 8 },
  actiune: { fontWeight: '700', color: '#145cb0' },
});
