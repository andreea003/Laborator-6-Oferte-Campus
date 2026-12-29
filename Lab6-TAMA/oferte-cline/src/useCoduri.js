import { useEffect, useRef, useState } from 'react';
import { Alert, AppState, Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export const DURATA = 30000;

export function useCoduri() {
  const [vizibile, setVizibile] = useState(false);
  const temporizator = useRef(null);
  const inLucru = useRef(false);
  const generatie = useRef(0);

  function ascunde() {
    clearTimeout(temporizator.current);
    setVizibile(false);
  }

  useEffect(() => {
    const sesiune = generatie;
    const stare = AppState.addEventListener('change', urmatoare => {
      if (urmatoare !== 'active') ascunde();
      if (urmatoare === 'background' && !inLucru.current) sesiune.current++;
    });
    const blur = Platform.OS === 'android' ? AppState.addEventListener('blur', ascunde) : null;
    return () => {
      sesiune.current++;
      clearTimeout(temporizator.current);
      stare.remove();
      blur?.remove();
    };
  }, []);

  async function comuta() {
    if (vizibile) return ascunde();
    if (inLucru.current) return;
    inLucru.current = true;
    const cerere = generatie.current;
    try {
      const raspuns = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Confirmă identitatea pentru a vedea codurile',
        cancelLabel: 'Anulează',
        fallbackLabel: 'Folosește codul telefonului',
        disableDeviceFallback: false,
      });
      if (cerere !== generatie.current) return;
      if (raspuns.success) {
        if (AppState.currentState === 'background') return;
        setVizibile(true);
        temporizator.current = setTimeout(ascunde, DURATA);
      } else if (['not_enrolled', 'passcode_not_set', 'not_available'].includes(raspuns.error)) {
        Alert.alert('Telefon neprotejat', 'Configurează un PIN, amprenta sau Face ID în setările telefonului.');
      } else if (!['user_cancel', 'app_cancel', 'system_cancel'].includes(raspuns.error)) {
        Alert.alert('Verificare nereușită', 'Codurile rămân ascunse. Încearcă din nou.');
      }
    } catch {
      Alert.alert('Verificare indisponibilă', 'Verifică blocarea ecranului și încearcă din nou.');
    } finally {
      inLucru.current = false;
    }
  }

  return { vizibile, comuta, ascunde };
}
