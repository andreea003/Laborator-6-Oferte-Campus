import { expect, jest, test, beforeEach } from '@jest/globals';
import * as SecureStore from 'expo-secure-store';
import {
  salveazaOferte, incarcaOferte, acceptaInformarea, informareCitita, stergeDatele,
} from '../src/stocare';

jest.mock('expo-secure-store', () => {
  const memorie = new Map();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 6,
    setItemAsync: jest.fn(async (k, v) => { memorie.set(k, v); }),
    getItemAsync: jest.fn(async k => memorie.get(k) ?? null),
    deleteItemAsync: jest.fn(async k => { memorie.delete(k); }),
  };
});

const oferta = { partenerId: 'exemplu', cod: 'TEST', ora: 12345 };

beforeEach(async () => {
  await stergeDatele();
  jest.clearAllMocks();
});

test('Prima pornire nu are istoric și nici confirmare', async () => {
  expect(await incarcaOferte()).toEqual([]);
  expect(await informareCitita()).toBe(false);
});

test('Se salvează doar cele trei câmpuri, fără coordonate', async () => {
  await salveazaOferte([{ ...oferta, latitude: 45, longitude: 21, user: 'test' }]);
  const [, json, optiuni] = SecureStore.setItemAsync.mock.calls[0];
  expect(JSON.parse(json)).toEqual([oferta]);
  expect(optiuni.keychainAccessible).toBe(SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY);
  expect(await incarcaOferte()).toEqual([oferta]);
});

test('Cele mai recente 10 oferte au prioritate', async () => {
  const lista = Array.from({ length: 14 }, (_, i) => ({ ...oferta, ora: 100 - i }));
  await salveazaOferte(lista);
  expect(await incarcaOferte()).toEqual(lista.slice(0, 10));
});

test('Date deteriorate', async () => {
  SecureStore.getItemAsync.mockResolvedValueOnce('{');
  expect(await incarcaOferte()).toEqual([]);
  await salveazaOferte([null, {}, oferta]);
  expect(await incarcaOferte()).toEqual([oferta]);
});

test('Ștergerea elimină și informarea, inclusiv după o salvare în curs', async () => {
  await acceptaInformarea();
  expect(await informareCitita()).toBe(true);
  await Promise.all([salveazaOferte([oferta]), stergeDatele()]);
  expect(await incarcaOferte()).toEqual([]);
  expect(await informareCitita()).toBe(false);
});

test('O eroare de scriere nu blochează operațiile următoare', async () => {
  SecureStore.setItemAsync.mockRejectedValueOnce(new Error('indisponibil'));
  await expect(salveazaOferte([oferta])).rejects.toThrow('indisponibil');
  await salveazaOferte([oferta]);
  expect(await incarcaOferte()).toEqual([oferta]);
});
