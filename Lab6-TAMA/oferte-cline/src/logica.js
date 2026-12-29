// Funcții pure de logică de afacere (fără importuri React / Expo).
// Toate distanțele sunt în metri.

const R_TERRA = 6371000; // rază medie a Pământului, metri

function toRad(grade) {
  return grade * (Math.PI / 180);
}

/**
 * Distanța Haversine dintre două puncte geografice (în metri).
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {number}
 */
export function distantaMetri(lat1, lon1, lat2, lon2) {
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R_TERRA * c;
}

/**
 * Verifică dacă un partener se află în raza proprie după o poziție dată.
 * `pozitie` are { latitude, longitude }; `partener` are { latitude, longitude, raza }.
 * @param {{latitude:number, longitude:number}} pozitie
 * @param {{latitude:number, longitude:number, raza:number}} partener
 * @returns {boolean}
 */
export function partenerInZona(pozitie, partener) {
  const d = distantaMetri(
    pozitie.latitude,
    pozitie.longitude,
    partener.latitude,
    partener.longitude
  );
  return d <= partener.raza;
}

/**
 * Returnează partenerii care se află în zona (raza) după o poziție dată.
 * @param {{latitude:number, longitude:number}} pozitie
 * @param {Array<{latitude:number, longitude:number, raza:number}>} parteneri
 * @returns {Array<{latitude:number, longitude:number, raza:number}>}
 */
export function parteneriInZona(pozitie, parteneri) {
  return parteneri.filter((partener) => partenerInZona(pozitie, partener));
}

/**
 * Returnează partenerul cel mai apropiat de o poziție, împreună cu distanța.
 * Returnează null dacă lista e goală.
 * @param {{latitude:number, longitude:number}} pozitie
 * @param {Array<{latitude:number, longitude:number, raza:number, nume:string}>} parteneri
 * @returns {{partener:Object, distanta:number} | null}
 */
export function celMaiApropiatPartener(pozitie, parteneri) {
  if (!parteneri || parteneri.length === 0) return null;

  let rezultat = null;
  for (const partener of parteneri) {
    const d = distantaMetri(
      pozitie.latitude,
      pozitie.longitude,
      partener.latitude,
      partener.longitude
    );
    if (rezultat === null || d < rezultat.distanta) {
      rezultat = { partener, distanta: d };
    }
  }
  return rezultat;
}

const PROGRAM_NORMAL = { start: 8, sfarsit: 20 };

export function programText(partener) {
  const { start, sfarsit } = partener?.program ?? PROGRAM_NORMAL;
  const ora = n => String(n).padStart(2, '0') + ':00';
  return ora(start) + '–' + ora(sfarsit);
}

// Ora de deschidere este inclusă, ora de închidere este exclusă.
export function ofertaActiva(date, partener) {
  const { start, sfarsit } = partener?.program ?? PROGRAM_NORMAL;
  const h = date.getHours();
  return h >= start && h < sfarsit;
}

export function pozitiePrecisa(acuratete) {
  return acuratete == null || acuratete <= 150;
}

export function oferteDisponibile(pozitie, vizibili, data, ignoraProgramul) {
  if (!pozitie) return [];
  return parteneriInZona(pozitie, vizibili)
    .filter(p => ignoraProgramul || ofertaActiva(data, p));
}

export function parteneriDinCategorie(parteneri, categorie) {
  return categorie === 'Toate' ? parteneri : parteneri.filter(p => p.categorie === categorie);
}
