import { expect, test } from '@jest/globals';
import {
  distantaMetri, partenerInZona, parteneriInZona, ofertaActiva,
  oferteDisponibile, parteneriDinCategorie, pozitiePrecisa,
} from '../src/logica';
import { PARTENERI as lista } from '../src/parteneri';

const centru = { latitude: 45.7472, longitude: 21.231, raza: 150 };
const nord = metri => ({ ...centru, latitude: centru.latitude + metri * 180 / (6371000 * Math.PI) });

test('Distanța Haversine în metri', () => {
  const p = nord(100);
  expect(distantaMetri(centru.latitude, centru.longitude, p.latitude, p.longitude)).toBeCloseTo(100, 4);
});
test.each([[100, true], [200, false]])('Apartenență la %i m', (m, inclus) => {
  expect(partenerInZona(nord(m), centru)).toBe(inclus);
});
test('Zona selectează doar partenerii apropiați', () => {
  expect(parteneriInZona(centru, [nord(200), nord(100)])).toEqual([nord(100)]);
});
test.each([[7,59,false],[8,0,true],[19,59,true],[20,0,false]])(
  'Program general %i:%i', (h,m,activ) => expect(ofertaActiva(new Date(2026,1,1,h,m))).toBe(activ)
);
test.each([[7,true],[10,true],[11,false],[18,false]])('Patiseria la ora %i', (h, activ) => {
  const p = lista.find(x => x.categorie === 'patiserie');
  expect(ofertaActiva(new Date(2026,1,1,h), p)).toBe(activ);
});
test('Filtre și partenerul adăugat în laboratorul 5', () => {
  expect(parteneriDinCategorie(lista,'Toate')).toEqual(lista);
  const bistro = parteneriDinCategorie(lista, 'mancare');
  expect(bistro).toHaveLength(1);
  expect(oferteDisponibile(bistro[0], bistro, new Date(2026,1,1,12), false)).toEqual(bistro);
  expect(oferteDisponibile(bistro[0], [], new Date(), true)).toEqual([]);
});
test.each([[100,true],[150,true],[151,false]])('Precizie GPS %i m', (m, admis) => {
  expect(pozitiePrecisa(m)).toBe(admis);
});
