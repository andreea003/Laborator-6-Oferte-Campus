// Parteneri fictivi aproape de punctul de referință 45.7472, 21.2310 (Timișoara).
// Fiecare partener este situat la 100–400 m de punctul de referință.

export const PARTENERI = [
  {
    id: 'p1',
    nume: 'Caffeina Campus',
    categorie: 'cafea',
    latitude: 45.7485,
    longitude: 21.2297,
    raza: 150,
    oferta: 'O cafea gratuită la orice preparat din meniu',
    cod: 'CAF-001',
  },
  {
    id: 'p2',
    nume: 'Copy & Print Studențesc',
    categorie: 'copiere',
    latitude: 45.7459,
    longitude: 21.2295,
    raza: 150,
    oferta: '10% reducere la fotocopii și printări',
    cod: 'COP-002',
  },
  {
    id: 'p3',
    nume: 'Librăria Universitară',
    categorie: 'carti',
    latitude: 45.7449,
    longitude: 21.2310,
    raza: 150,
    oferta: '5% reducere la cărți de curs și teme',
    cod: 'CAR-003',
  },
  {
    id: 'p4',
    nume: 'Dulce Tentare',
    categorie: 'patiserie',
    program: { start: 7, sfarsit: 11 },
    latitude: 45.7457,
    longitude: 21.2330,
    raza: 150,
    oferta: 'O prăjitură cadou cumpărând peste 25 lei de produse',
    cod: 'PAT-004',
  },
  {
    id: 'p5',
    nume: 'Espresso Lab',
    categorie: 'cafea',
    latitude: 45.7472,
    longitude: 21.2346,
    raza: 150,
    oferta: 'A doua cafea la jumătate de preț',
    cod: 'CAF-005',
  },
  {
    id: 'p6',
    nume: 'Bistro Studențesc',
    categorie: 'mancare',
    latitude: 45.7492,
    longitude: 21.2340,
    raza: 150,
    oferta: '25% reducere la meniul zilei.',
    cod: 'BISTRO25',
  },
];

export default PARTENERI;
