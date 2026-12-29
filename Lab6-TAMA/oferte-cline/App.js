import PlanCampus from './src/PlanCampus';
import { Protectie, ControlDate } from './src/Protectie';
import { useCoduri } from './src/useCoduri';
import React, { useState, useRef, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  Platform,
  Switch,
  Linking,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import { permiteNotificari, useOferte } from './src/useOferte';
import { PARTENERI } from './src/parteneri';
import {
  parteneriDinCategorie,
  programText,
  pozitiePrecisa,
  celMaiApropiatPartener,
  ofertaActiva,
} from './src/logica';

const CAMPUS = { latitude: 45.7472, longitude: 21.2310 };

const CATEGORII = [
  { valoare: 'Toate', label: 'Toate' },
  { valoare: 'cafea', label: 'Cafea' },
  { valoare: 'copiere', label: 'Copiere' },
  { valoare: 'carti', label: 'Cărți' },
  { valoare: 'patiserie', label: 'Patiserie' },
  { valoare: 'mancare', label: 'Mâncare' },
];

export default function App() {
  return <Protectie Harta={Harta} />;
}

function Harta({ laStergere }) {
  const coduri = useCoduri();
  const [watching, setWatching] = useState(false);
  const [denied, setDenied] = useState(false);
  const [locatieUtilizator, setLocatieUtilizator] = useState(null);
  const [notificariActive, setNotificariActive] = useState(false);
  const [pornire, setPornire] = useState(false);
  const [isPanelExpanded, setIsPanelExpanded] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [simulatedPosition, setSimulatedPosition] = useState(null);
  const [categorieSelectata, setCategorieSelectata] = useState('Toate');
  const [ignorProgramul, setIgnorProgramul] = useState(false);
  const subscriptionRef = useRef(null);
  useEffect(() => () => subscriptionRef.current?.remove(), []);

  const activate = async () => {
    setPornire(true);
    setDenied(false);
    try {
      if (!__DEV__ || !simulating) {
        const { granted } = await Location.requestForegroundPermissionsAsync();
        if (!granted) {
          setDenied(true);
          return;
        }
      }
      if (!await permiteNotificari()) return;
      setNotificariActive(true);
      if (__DEV__ && simulating) return;
      subscriptionRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 10, timeInterval: 5000 },
        ({ coords }) => {
          setLocatieUtilizator(pozitiePrecisa(coords.accuracy)
            ? { latitude: coords.latitude, longitude: coords.longitude } : null);
        }
      );
      setWatching(true);
    } catch {
      setNotificariActive(false);
      Alert.alert('Activare nereușită', 'Verifică permisiunile sau folosește modul simulare.');
    } finally {
      setPornire(false);
    }
  };

  const deactivate = () => {
    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
    setWatching(false);
    setDenied(false);
    setNotificariActive(false);
    setLocatieUtilizator(null);
    setSimulatedPosition(null);
  };

  const parteneriVizibili = parteneriDinCategorie(PARTENERI, categorieSelectata);

  const activePosition = __DEV__ && simulating ? simulatedPosition : locatieUtilizator;
  const celMaiApropiat = activePosition
    ? celMaiApropiatPartener(activePosition, parteneriVizibili) : null;
  const { oferte, acum } = useOferte(PARTENERI, parteneriVizibili, activePosition,
    notificariActive, ignorProgramul);

  const onMapLongPress = async (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSimulating(true);
    setSimulatedPosition({ latitude, longitude });
    setDenied(false);
    if (!notificariActive && !pornire) {
      setPornire(true);
      try {
        setNotificariActive(await permiteNotificari());
      } catch {
        Alert.alert('Eroare', 'Notificările nu au putut fi activate.');
      } finally {
        setPornire(false);
      }
    }
  };

  const navigateaza = (lat, lng) => {
    Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    ).catch(() => Alert.alert('Eroare', 'Nu se poate deschide navigarea.'));
  };

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      {Platform.OS === 'android' && !__DEV__ ? (
        <PlanCampus centru={CAMPUS} parteneri={parteneriVizibili} pozitie={locatieUtilizator} />
      ) : (
      <MapView
        style={styles.map}
        initialRegion={{
          ...CAMPUS,
          latitudeDelta: 0.014,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={watching && !simulating}
        onLongPress={__DEV__ ? onMapLongPress : undefined}
      >
        {parteneriVizibili.map((partner) => (
          <React.Fragment key={partner.id}>
            <Marker
              coordinate={{
                latitude: partner.latitude,
                longitude: partner.longitude,
              }}
              title={partner.nume}
              description={programText(partner) + ' · ' + partner.oferta}
            />
            <Circle
              center={{
                latitude: partner.latitude,
                longitude: partner.longitude,
              }}
              radius={partner.raza}
              fillColor="rgba(0, 120, 255, 0.2)"
              strokeColor="rgba(0, 80, 200, 0.7)"
              strokeWidth={2}
            />
          </React.Fragment>
        ))}
        {simulating && simulatedPosition && (
          <Marker
            key="simulat"
            coordinate={simulatedPosition}
            title="Tu (simulat)"
            description="Poziție setată prin lungă apăsare pe hartă"
            pinColor="blue"
          />
        )}
      </MapView>
      )}
      <SafeAreaView style={styles.safeAreaOverlay} pointerEvents="box-none">
        <View style={styles.header} pointerEvents="none">
          <Text style={styles.headerText}>Oferte în campus</Text>
        </View>
        <View style={styles.chipsRow}>
          {CATEGORII.map((cat) => (
            <TouchableOpacity
              key={cat.valoare}
              style={[
                styles.chip,
                categorieSelectata === cat.valoare && styles.chipSelectat,
              ]}
              onPress={() => setCategorieSelectata(cat.valoare)}
            >
              <Text style={[{ fontSize: 14, fontWeight: '600' }, categorieSelectata === cat.valoare ? { color: '#fff' } : { color: '#0078FF' }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.bottomContainer} pointerEvents="box-none">
            <View style={styles.panel}>
              <TouchableOpacity
                style={styles.panelHandle}
                onPress={() => { coduri.ascunde(); setIsPanelExpanded(!isPanelExpanded); }}
              >
                <Text style={styles.panelHeader}>
                  Ofertele mele ({oferte.length})
                </Text>
                <Text style={styles.panelChevron}>
                  {isPanelExpanded ? '▲' : '▼'}
                </Text>
              </TouchableOpacity>
              {isPanelExpanded && (
                <ScrollView
                  style={styles.panelLista}
                  showsVerticalScrollIndicator={false}
                >
                  {oferte.length === 0 ? (
                    <Text style={styles.emptyText}>
                      Nu ai oferte primite încă.
                    </Text>
                  ) : (
                    oferte.map(({ partener: oferta, ora, cod }, index) => (
                      <View key={oferta.id + index} style={styles.ofertaItem}>
                        <View style={styles.ofertaInfo}>
                          <Text style={styles.ofertaNume}>{oferta.nume}</Text>
                          <Text style={styles.ofertaText}>{oferta.oferta}</Text>
                          <Text style={styles.ofertaCod}>
                            Cod: {coduri.vizibile ? cod : '••••••'}
                          </Text>
                          <Text style={styles.ofertaTimp}>
                            {ora} · {ofertaActiva(acum, oferta) ? 'Activă' : 'În afara programului'} · {programText(oferta)}
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={styles.btnNavigate}
                          onPress={() =>
                            navigateaza(oferta.latitude, oferta.longitude)
                          }
                        >
                          <Text style={styles.btnNavigateText}>Navighează</Text>
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </ScrollView>
              )}
            </View>
          {!isPanelExpanded && celMaiApropiat && (
            <View style={styles.distantaCard}>
              <Text style={styles.distantaLabel}>Cel mai apropiat partener</Text>
              <Text style={styles.distantaValoare}>
                {celMaiApropiat.partener.nume} — {Math.round(celMaiApropiat.distanta)} m
              </Text>
              {celMaiApropiat.distanta <= celMaiApropiat.partener.raza ? (
                <Text style={styles.distantaZona}>Ești în zona ofertei!</Text>
              ) : null}
            </View>
          )}
          <ControlDate coduri={coduri} areOferte={isPanelExpanded && oferte.length > 0} laStergere={() => { deactivate(); laStergere(); }} />
          {__DEV__ && !isPanelExpanded && <>
          {simulating && !simulatedPosition && <Text style={styles.hint}>Apasă lung în cercul unui partener.</Text>}
          <View style={styles.switchRow}>
            <View style={styles.switchItem}>
              <Switch value={simulating} onValueChange={v => {
                if (!v && !watching) deactivate();
                setSimulating(v);
              }} />
              <Text style={styles.switchLabel}>Mod simulare</Text>
            </View>
            <View style={styles.switchItem}>
              <Switch value={ignorProgramul} onValueChange={setIgnorProgramul} />
              <Text style={styles.switchLabel}>Ignoră programul (test)</Text>
            </View>
          </View>
          </>}
          {!ignorProgramul && !isPanelExpanded && (
            <View style={styles.oreContainer}>
              <Text style={styles.oreText}>
                Oferte 08:00–20:00 · Patiserie 07:00–11:00
              </Text>
            </View>
          )}
          {notificariActive ? (
            <TouchableOpacity style={styles.button} onPress={deactivate}>
              <Text style={styles.buttonText}>Dezactivează</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.button} disabled={pornire} onPress={activate}>
              <Text style={styles.buttonText}>Activează ofertele</Text>
            </TouchableOpacity>
          )}
          {denied && (
            <Text style={styles.deniedText}>
              Permisiunea de locație a fost refuzată. Poți folosi simularea.
            </Text>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    zIndex: 10,
  },
  headerText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  bottomContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 8,
    paddingHorizontal: 12,
    gap: 8,
  },
  panelLista: {
    maxHeight: 160,
  },
  hint: { textAlign: 'center', backgroundColor: 'white', padding: 5 },
  switchRow: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 12,
    paddingVertical: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 8,
    rowGap: 6,
  },
  switchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  switchLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#0078FF',
    backgroundColor: '#fff',
  },
  chipSelectat: {
    backgroundColor: '#0078FF',
  },
  chipText: {
    fontSize: 14,
    color: '#0078FF',
    fontWeight: '600',
  },
  safeAreaOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flex: 1,
    zIndex: 20,
  },
  panel: {
    width: '100%',
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    zIndex: 20,
  },
  panelHandle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  panelHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  panelChevron: {
    fontSize: 18,
    color: '#6b7280',
  },
  ofertaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  ofertaInfo: {
    flex: 1,
    marginRight: 12,
  },
  ofertaNume: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  ofertaText: {
    fontSize: 14,
    color: '#4b5563',
  },
  ofertaCod: {
    fontSize: 12,
    color: '#0078FF',
    fontWeight: '600',
    marginTop: 2,
  },
  ofertaTimp: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
  },
  btnNavigate: {
    backgroundColor: '#0078FF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  btnNavigateText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  emptyText: {
    padding: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#0078FF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    marginBottom: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  deniedText: {
    color: '#fff',
    backgroundColor: 'rgba(190, 30, 45, 0.9)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    fontSize: 14,
    textAlign: 'center',
  },
  distantaCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    minWidth: 220,
    alignItems: 'center',
  },
  distantaLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  distantaValoare: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  distantaZona: {
    marginTop: 4,
    fontSize: 12,
    color: '#15803d',
    fontWeight: '700',
  },
  zonaText: {
    fontSize: 14,
    color: '#15803d',
    fontWeight: '600',
  },
  oreText: {
    fontSize: 13,
    color: '#b45309',
    fontWeight: '600',
  },
  oreContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 10,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
});
