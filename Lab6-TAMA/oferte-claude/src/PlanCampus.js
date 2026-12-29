import { Alert, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { programText } from './logica';

// Plan local la scară pentru Android fără cheie Maps SDK. Nordul este în sus.
export default function PlanCampus({ centru, parteneri, pozitie }) {
  const { width, height } = useWindowDimensions();
  const scara = Math.min((width - 26) / 920, Math.max(130, height - 420) / 850);
  const x = p => (p.longitude - centru.longitude) * 111320 * Math.cos(centru.latitude * Math.PI / 180) * scara;
  const y = p => (centru.latitude - p.latitude) * 111320 * scara;
  const inCadru = pozitie && Math.abs(x(pozitie)) < width / 2 - 12 && Math.abs(y(pozitie)) < 420 * scara;
  return (
    <View style={s.plan}>
      <Text style={s.titlu}>PLAN CAMPUS   ·   UVT TIMIȘOARA     ↑ N</Text>
      <View style={{ width, height: scara * 850 }}>
        <View style={s.axa} />
        <View style={[s.axa, { width: 1, height: '100%', left: '50%', top: 0 }]} />
        {parteneri.map(p => {
          const r = p.raza * scara;
          return <View key={p.id} pointerEvents="none" style={[s.zona, {
            left: width / 2 + x(p) - r, top: 425 * scara + y(p) - r,
            width: 2 * r, height: 2 * r, borderRadius: r,
          }]} />;
        })}
        {parteneri.map(p => (
          <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={p.nume}
            style={[s.punct, { left: width / 2 + x(p) - 33, top: 425 * scara + y(p) - 14 }]}
            onPress={() => Alert.alert(p.nume, p.oferta + '\n' + programText(p))}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={s.label}>{p.nume.split(' ')[0]}</Text>
          </Pressable>
        ))}
        {inCadru && <View pointerEvents="none" style={[s.tu, {
          left: width / 2 + x(pozitie) - 7, top: 425 * scara + y(pozitie) - 7,
        }]} />}
      </View>
      <Text style={s.indiciu}>{pozitie && !inCadru ? 'Ești în afara planului campusului.' : 'Rază 150 m · Apasă un partener pentru detalii.'}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  plan: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 52, backgroundColor: '#edf5f5' },
  titlu: { color: '#315f69', fontWeight: '700', fontSize: 12, letterSpacing: 1 },
  axa: { position: 'absolute', top: '50%', height: 1, width: '100%', backgroundColor: '#cedfdf' },
  zona: { position: 'absolute', borderColor: '#77a5c2', backgroundColor: '#237aba17', borderWidth: 1 },
  punct: { position: 'absolute', width: 66, height: 28, borderRadius: 12, justifyContent: 'center', backgroundColor: '#124c85' },
  label: { color: 'white', textAlign: 'center', fontWeight: '600', fontSize: 11 },
  tu: { position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: '#db4600', borderColor: 'white', borderWidth: 2 },
  indiciu: { color: '#284552', fontSize: 12 },
});
