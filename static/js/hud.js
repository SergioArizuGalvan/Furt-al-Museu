export const PUNTS_PER_OBRA = 100;
export const TEMPS_MAXIM_BONUS = 120;
export const PENALITZACIO_PER_DETECCIO = 50;

export function calcularTempsTranscorregut(inici, ara) {
  if (!Number.isFinite(inici) || !Number.isFinite(ara) || ara <= inici) {
    return 0;
  }
  return (ara - inici) / 1000;
}

export function formatejarTemps(tempsSegons) {
  const total = Math.max(0, Math.floor(tempsSegons));
  const minuts = String(Math.floor(total / 60)).padStart(2, "0");
  const segons = String(total % 60).padStart(2, "0");
  return `${minuts}:${segons}`;
}

export function calcularPuntuacio(
  obresRecollides,
  tempsSegons,
  deteccions = 0
) {
  const temps = Math.max(0, Math.floor(tempsSegons));
  const bonus = Math.max(0, TEMPS_MAXIM_BONUS - temps);
  const penalitzacio =
    Math.max(0, Math.floor(deteccions)) * PENALITZACIO_PER_DETECCIO;
  return Math.max(0, obresRecollides * PUNTS_PER_OBRA + bonus - penalitzacio);
}

export function obtenirDadesHud({
  obresRecollides,
  totalObres,
  inici,
  ara,
  monedes = 0,
  deteccions = 0,
}) {
  const tempsSegons = calcularTempsTranscorregut(inici, ara);
  return {
    obres: `${obresRecollides}/${totalObres}`,
    temps: formatejarTemps(tempsSegons),
    punts: calcularPuntuacio(obresRecollides, tempsSegons, deteccions),
    monedes: String(monedes),
  };
}

export function actualitzarHud(elements, dades) {
  elements.obres.textContent = dades.obres;
  elements.temps.textContent = dades.temps;
  elements.punts.textContent = dades.punts;
  if (elements.monedes) {
    elements.monedes.textContent = dades.monedes;
  }
}
