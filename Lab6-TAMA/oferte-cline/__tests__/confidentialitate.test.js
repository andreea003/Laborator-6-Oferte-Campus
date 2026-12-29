import { beforeEach, afterEach, expect, jest, test } from '@jest/globals';
import React, { act } from 'react';
import { createRoot } from 'test-renderer';
import { Protectie } from '../src/Protectie';
import { useOferte } from '../src/useOferte';
import { informareCitita, incarcaOferte, salveazaOferte, stergeDatele } from '../src/stocare';
import { scheduleNotificationAsync } from 'expo-notifications';

jest.mock('../src/stocare', () => ({
  informareCitita: jest.fn(), incarcaOferte: jest.fn(async () => []),
  salveazaOferte: jest.fn(async () => {}), stergeDatele: jest.fn(async () => {}),
}));
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(), scheduleNotificationAsync: jest.fn(async () => 'id'),
  getPresentedNotificationsAsync: jest.fn(async () => []),
}));

// Prima randare include inițializarea componentelor native simulate de jest-expo.
jest.setTimeout(60000);
let root;
beforeEach(() => {
  jest.clearAllMocks();
  root = createRoot();
});
afterEach(async () => {
  await act(async () => { root.unmount(); });
});

test('Prima pornire nu montează harta înainte de informare', async () => {
  informareCitita.mockResolvedValueOnce(false);
  const Harta = jest.fn(() => null);
  await act(async () => { root.render(<Protectie Harta={Harta} />); });
  expect(Harta).not.toHaveBeenCalled();
});

test('La repornire harta se montează, iar ștergerea o demontează', async () => {
  informareCitita.mockResolvedValueOnce(true);
  const curata = jest.fn();
  const porneste = jest.fn();
  function Harta({ laStergere }) {
    React.useEffect(() => {
      porneste(laStergere);
      return curata;
    }, [laStergere]);
    return null;
  }
  await act(async () => { root.render(<Protectie Harta={Harta} />); });
  expect(porneste).toHaveBeenCalledTimes(1);
  await act(async () => { await porneste.mock.calls[0][0](); });
  expect(stergeDatele).toHaveBeenCalledTimes(1);
  expect(curata).toHaveBeenCalledTimes(1);
});

test('O singură notificare, fără cod și fără coordonate, la intrarea în zonă', async () => {
  const partener = {
    id: 'unic', nume: 'Partener', oferta: 'Reducere', cod: 'DEMO_UNIC',
    latitude: 45.7, longitude: 21.2, raza: 150,
  };
  const lista = [partener];
  function Proba({ activ }) {
    useOferte(lista, lista, partener, activ, true);
    return null;
  }
  await act(async () => { root.render(<Proba activ={false} />); });
  expect(incarcaOferte).toHaveBeenCalledTimes(1);
  expect(scheduleNotificationAsync).not.toHaveBeenCalled();
  await act(async () => { root.render(<Proba activ />); });
  await act(async () => { root.render(<Proba activ />); });
  expect(scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  const alerta = scheduleNotificationAsync.mock.calls[0][0].content;
  expect(alerta.body).toContain('Deschide aplicația pentru cod.');
  expect(JSON.stringify(alerta)).not.toContain(partener.cod);
  expect(Object.keys(alerta.data)).toEqual(['sursa']);
  expect(salveazaOferte).toHaveBeenCalledWith([
    { partenerId: partener.id, cod: partener.cod, ora: expect.any(Number) },
  ]);
});
