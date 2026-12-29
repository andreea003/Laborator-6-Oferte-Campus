import PlanCampus from './src/PlanCampus';
import { Protectie, ControlDate } from './src/Protectie';
import { useCoduri } from './src/useCoduri';
import { useEffect, useRef, useState } from 'react';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { permiteNotificari, useOferte } from './src/useOferte';
import MapView, { Circle, Marker } from 'react-native-maps';

import {
  ofertaActiva,
  parteneriDinCategorie,
  programText,
  pozitiePrecisa,
} from './src/logica';
import { CENTRU_CAMPUS, parteneri } from './src/parteneri';


const CATEGORII = [
  { id: 'toate', eticheta: 'Toate' },
  { id: 'cafea', eticheta: 'Cafea' },
  { id: 'copiere', eticheta: 'Copiere' },
  { id: 'carti', eticheta: 'Cărți' },
  { id: 'patiserie', eticheta: 'Patiserie' },
  { id: 'mancare', eticheta: 'Mâncare' },
];

const REGIUNE_INITIALA = {
  ...CENTRU_CAMPUS,
  latitudeDelta: 0.014,
  longitudeDelta: 0.010,
};

function navigheaza({ latitude, longitude }) {
  Linking.openURL(
    `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
  ).catch(() => Alert.alert('Eroare', 'Navigarea nu a putut fi deschisă.'));
}

export default function App() {
  return <Protectie Harta={Harta} />;
}

function Harta({ laStergere }) {
  const coduri = useCoduri();
  const [activ, setActiv] = useState(false);
  const [seActiveaza, setSeActiveaza] = useState(false);
  const [gpsPornit, setGpsPornit] = useState(false);
  const [gpsImprecis, setGpsImprecis] = useState(false);
  const [modSimulare, setModSimulare] = useState(false);
  const [ignoraProgramul, setIgnoraProgramul] = useState(false);
  const [pozitieSimulata, setPozitieSimulata] = useState(null);
  const [categorie, setCategorie] = useState('toate');
  const [panouDeschis, setPanouDeschis] = useState(false);
  const [pozitieGps, setPozitieGps] = useState(null);
  const abonamentRef = useRef(null);
  const parteneriVizibili = parteneriDinCategorie(parteneri, categorie);
  const { oferte, acum } = useOferte(parteneri, parteneriVizibili,
    __DEV__ && modSimulare ? pozitieSimulata : pozitieGps, activ, ignoraProgramul);

  useEffect(() => () => abonamentRef.current?.remove(), []);

  function laPozitieGps({ coords }) {
    const precisa = pozitiePrecisa(coords.accuracy);
    setGpsImprecis(!precisa);
    setPozitieGps(precisa ? { latitude: coords.latitude, longitude: coords.longitude } : null);
  }

  async function pornesteGps() {
    try {
      abonamentRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        laPozitieGps,
        () => setGpsImprecis(true)
      );
      setGpsPornit(true);
    } catch {
      Alert.alert(
        'Localizare indisponibilă',
        'Verifică dacă localizarea este pornită pe telefon, apoi dezactivează și reactivează ofertele. Până atunci poți folosi modul simulare.'
      );
    }
  }

  async function activeaza() {
    setSeActiveaza(true);
    try {
      if (!await permiteNotificari()) return;
      if (modSimulare) {
        setActiv(true);
        return;
      }
      // Cerem locația doar dacă putem trimite oferte.
      const locatie = await Location.requestForegroundPermissionsAsync();

      setActiv(true);

      if (locatie.granted) {
        await pornesteGps();
      } else {
        Alert.alert(
          'Localizare refuzată',
          'Nu putem detecta ofertele din apropiere, dar poți folosi modul simulare.'
        );
      }
    } catch {
      Alert.alert('Eroare', 'Ofertele nu au putut fi activate. Încearcă din nou.');
    } finally {
      setSeActiveaza(false);
    }
  }

  function dezactiveaza() {
    abonamentRef.current?.remove();
    abonamentRef.current = null;
    setPozitieGps(null);
    setPozitieSimulata(null);
    setGpsPornit(false);
    setGpsImprecis(false);
    setActiv(false);
  }

  function schimbaModSimulare(valoare) {
    if (!valoare && activ && !gpsPornit) dezactiveaza();
    setModSimulare(valoare);
  }

  function laApasareLunga(eveniment) {
    const { latitude, longitude } = eveniment.nativeEvent.coordinate;
    setModSimulare(true);
    setPozitieSimulata({ latitude, longitude });
  }

  return (
    <View style={styles.container}>
      {Platform.OS === 'android' && !__DEV__ ? (
        <PlanCampus centru={CENTRU_CAMPUS} parteneri={parteneriVizibili} pozitie={pozitieGps} />
      ) : (
      <MapView
        style={styles.harta}
        initialRegion={REGIUNE_INITIALA}
        showsUserLocation={gpsPornit && !modSimulare}
        onLongPress={__DEV__ ? laApasareLunga : undefined}
      >
        {parteneriVizibili.map((partener) => (
          <Marker
            key={`marker-${partener.id}`}
            coordinate={{
              latitude: partener.latitude,
              longitude: partener.longitude,
            }}
            title={partener.nume}
            description={programText(partener) + ' · ' + partener.oferta}
          />
        ))}
        {parteneriVizibili.map((partener) => (
          <Circle
            key={`cerc-${partener.id}`}
            center={{
              latitude: partener.latitude,
              longitude: partener.longitude,
            }}
            radius={partener.raza}
            strokeWidth={1}
            strokeColor="rgba(230, 81, 0, 0.8)"
            fillColor="rgba(255, 152, 0, 0.2)"
          />
        ))}
        {modSimulare && pozitieSimulata && (
          <Marker
            coordinate={pozitieSimulata}
            title="Tu (simulat)"
            pinColor="blue"
          />
        )}
      </MapView>
      )}

      <View style={styles.antet}>
        <Text style={styles.titlu}>Oferte în campus</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtre}
          contentContainerStyle={styles.filtreContinut}
        >
          {CATEGORII.map(({ id, eticheta }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected: categorie === id }}
              onPress={() => setCategorie(id)}
              style={[styles.filtru, categorie === id && styles.filtruSelectat]}
            >
              <Text
                style={[
                  styles.textFiltru,
                  categorie === id && styles.textFiltruSelectat,
                ]}
              >
                {eticheta}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <Text style={styles.program}>
          {ignoraProgramul ? 'Test · Program ignorat' : 'Oferte 08:00–20:00 · Patiserie 07:00–11:00'}
        </Text>
        {gpsImprecis && !modSimulare && (
          <Text style={styles.mesaj}>
            Locație imprecisă. Permite locația exactă în setări.
          </Text>
        )}
      </View>

      <View style={styles.panou}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: panouDeschis }}
          onPress={() => { coduri.ascunde(); setPanouDeschis(!panouDeschis); }}
          style={[styles.rand, styles.antetOferte]}
        >
          <Text style={styles.titluOferte}>Ofertele mele ({oferte.length})</Text>
          <Text style={styles.titluOferte}>{panouDeschis ? '▼' : '▲'}</Text>
        </Pressable>
        {panouDeschis && (
          <ScrollView style={styles.listaOferte}>
            {oferte.length === 0 && (
              <Text style={styles.indiciu}>Nu ai primit încă nicio ofertă.</Text>
            )}
            {oferte.map(({ partener, ora, cod }, index) => (
              <View key={partener.id + index} style={styles.oferta}>
                <View style={styles.detaliiOferta}>
                  <Text style={styles.numeOferta}>{partener.nume}</Text>
                  <Text>{partener.oferta}</Text>
                  <Text>
                    Cod: {coduri.vizibile ? cod : '••••••'} · {ora}
                  </Text>
                  <Text style={styles.program}>{ofertaActiva(acum, partener) ? "Activă" : "În afara programului"} · {programText(partener)}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Navighează la ${partener.nume}`}
                  onPress={() => navigheaza(partener)}
                  style={styles.butonNavigare}
                >
                  <Text style={styles.textNavigare}>Navighează</Text>
                </Pressable>
              </View>
            ))}
          </ScrollView>
        )}
        <ControlDate coduri={coduri} areOferte={panouDeschis && oferte.length > 0} laStergere={() => { dezactiveaza(); laStergere(); }} />
        {__DEV__ && !panouDeschis && <>
        <View style={styles.rand}>
          <Text style={styles.eticheta}>Mod simulare</Text>
          <Switch
            accessibilityLabel="Mod simulare"
            value={modSimulare}
            onValueChange={schimbaModSimulare}
          />
        </View>
        <View style={styles.rand}>
          <Text style={styles.eticheta}>Ignoră programul (test)</Text>
          <Switch
            accessibilityLabel="Ignoră programul (test)"
            value={ignoraProgramul}
            onValueChange={setIgnoraProgramul}
          />
        </View>
        <Text style={styles.indiciu}>
          Apasă lung pe hartă ca să simulezi poziția ta.
        </Text>
        </>}
        <Pressable
          accessibilityRole="button"
          disabled={seActiveaza}
          onPress={activ ? dezactiveaza : activeaza}
          style={[
            styles.buton,
            activ && styles.butonActiv,
            seActiveaza && styles.butonInactiv,
          ]}
        >
          <Text style={styles.textButon}>
            {activ ? 'Dezactivează' : 'Activează ofertele'}
          </Text>
        </Pressable>
      </View>

      <ExpoStatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  program: { fontSize: 12, marginTop: 6, color: '#334C6A' },
  container: {
    flex: 1,
  },
  harta: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  antet: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 8 : 60,
    paddingBottom: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  titlu: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
  },
  filtre: {
    flexGrow: 0,
    alignSelf: 'stretch',
    marginTop: 10,
  },
  filtreContinut: {
    paddingHorizontal: 12,
    gap: 8,
  },
  filtru: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: '#E0E0E0',
  },
  filtruSelectat: {
    backgroundColor: '#1565C0',
  },
  textFiltru: {
    color: '#222',
  },
  textFiltruSelectat: {
    color: '#fff',
  },
  mesaj: {
    marginTop: 10,
    fontWeight: '600',
    color: '#C62828',
  },
  panou: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 32,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  rand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  antetOferte: {
    paddingBottom: 12,
  },
  titluOferte: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
  },
  listaOferte: {
    maxHeight: 175,
    marginBottom: 8,
  },
  oferta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  detaliiOferta: {
    flex: 1,
  },
  numeOferta: {
    fontWeight: '600',
  },
  butonNavigare: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#1565C0',
  },
  textNavigare: {
    fontWeight: '600',
    color: '#fff',
  },
  eticheta: {
    fontSize: 16,
    color: '#222',
  },
  indiciu: {
    marginTop: 4,
    marginBottom: 12,
    fontSize: 13,
    color: '#555',
  },
  buton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#1565C0',
  },
  butonActiv: {
    backgroundColor: '#C62828',
  },
  butonInactiv: {
    opacity: 0.5,
  },
  textButon: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
