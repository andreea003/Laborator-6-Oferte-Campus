import { expect, jest, test, beforeEach, afterEach } from '@jest/globals';
import React, { act } from 'react';
import { createRoot } from 'test-renderer';
import { AppState, Alert } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useCoduri } from '../src/useCoduri';

jest.mock('expo-local-authentication', () => ({ authenticateAsync: jest.fn() }));

let root, evenimente;
const coduri = React.createRef();
function Proba() {
  const stare = useCoduri();
  React.useImperativeHandle(coduri, () => stare, [stare]);
  return null;
}

beforeEach(async () => {
  jest.useFakeTimers();
  evenimente = {};
  jest.spyOn(AppState, 'addEventListener').mockImplementation((tip, functie) => {
    evenimente[tip] = functie;
    return { remove: jest.fn() };
  });
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  root = createRoot();
  await act(async () => { root.render(<Proba />); });
});
afterEach(async () => {
  await act(async () => { root.unmount(); });
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function arata() {
  LocalAuthentication.authenticateAsync.mockResolvedValueOnce({ success: true });
  await act(async () => { await coduri.current.comuta(); });
  expect(coduri.current.vizibile).toBe(true);
}

test('Mascare exact după 30 de secunde', async () => {
  expect(coduri.current.vizibile).toBe(false);
  await arata();
  await act(async () => { jest.advanceTimersByTime(29999); });
  expect(coduri.current.vizibile).toBe(true);
  await act(async () => { jest.advanceTimersByTime(1); });
  expect(coduri.current.vizibile).toBe(false);
});
test('Fundalul ascunde codurile imediat', async () => {
  await arata();
  await act(async () => { evenimente.change('background'); });
  expect(coduri.current.vizibile).toBe(false);
});
test.each(['user_cancel','authentication_failed','not_enrolled'])('Codurile rămân ascunse la %s', async error => {
  LocalAuthentication.authenticateAsync.mockResolvedValueOnce({ success: false, error });
  await act(async () => { await coduri.current.comuta(); });
  expect(coduri.current.vizibile).toBe(false);
  if (error === 'not_enrolled') expect(Alert.alert).toHaveBeenCalled();
});
