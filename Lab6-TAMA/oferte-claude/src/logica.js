const RAZA_PAMANT_METRI = 6371000;

const inRadiani = (grade) => (grade * Math.PI) / 180;

// Distanța în metri dintre două puncte { latitude, longitude } (formula Haversine).
export function distantaMetri(a, b) {
  const dLat = inRadiani(b.latitude - a.latitude);
  const dLon = inRadiani(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(inRadiani(a.latitude)) *
      Math.cos(inRadiani(b.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * RAZA_PAMANT_METRI * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function partenerInZona(pozitie, partener) {
  return distantaMetri(pozitie, partener) <= partener.raza;
}

export function parteneriInZona(pozitie, parteneri) {
  return parteneri.filter((partener) => partenerInZona(pozitie, partener));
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

export function parteneriDinCategorie(parteneri, categorie) {
  if (categorie === 'toate') return parteneri;
  return parteneri.filter((partener) => partener.categorie === categorie);
}

const EROARE_MAXIMA_METRI = 150;

// O poziție cu eroare mai mare decât raza unei zone ar anunța oferte greșite.
export function pozitiePrecisa(acuratete) {
  return acuratete == null || acuratete <= EROARE_MAXIMA_METRI;
}
export function oferteDisponibile(pozitie, vizibili, data, ignoraProgramul) {
  if (!pozitie) return [];
  return parteneriInZona(pozitie, vizibili)
    .filter(p => ignoraProgramul || ofertaActiva(data, p));
}

