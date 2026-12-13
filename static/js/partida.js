import { ESTAT_PERSECUCIO } from "./npc.js";

export const ESTAT_JUGANT = "JUGANT";
export const ESTAT_VICTORIA = "VICTORIA";
export const ESTAT_DERROTA = "DERROTA";

export const DURADA_GRACIA_INICIAL_MS = 2000;

export function hiHaPeriodeGracia(inici, ara, durada = DURADA_GRACIA_INICIAL_MS) {
  if (!Number.isFinite(inici) || !Number.isFinite(ara)) {
    return false;
  }
  return ara - inici < durada;
}

export function mateixaCasella(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function recollirObres(jugador, obresPendents) {
  return obresPendents.filter((obra) => !mateixaCasella(jugador, obra));
}

export function hiHaContacte(jugador, vigilant, rang = 0) {
  return (
    Math.abs(jugador.x - vigilant.x) <= rang &&
    Math.abs(jugador.y - vigilant.y) <= rang
  );
}

export function hiHaContacteAmbAlgunVigilant(jugador, vigilants, rang = 0) {
  return vigilants.some((vigilant) => hiHaContacte(jugador, vigilant, rang));
}

export function comptarDeteccions(vigilantsAnteriors, vigilantsActuals) {
  const idsPerseguint = new Set(
    vigilantsActuals
      .filter((vigilant) => vigilant.estat === ESTAT_PERSECUCIO)
      .map((vigilant) => vigilant.id)
  );

  return vigilantsAnteriors.filter(
    (vigilant) =>
      vigilant.estat !== ESTAT_PERSECUCIO && idsPerseguint.has(vigilant.id)
  ).length;
}

export function avaluarFiPartida(
  jugador,
  obresPendents,
  sortida,
  vigilants,
  opcions = {}
) {
  const { periodeGracia = false } = opcions;

  if (!periodeGracia && hiHaContacteAmbAlgunVigilant(jugador, vigilants)) {
    return ESTAT_DERROTA;
  }
  if (obresPendents.length === 0 && mateixaCasella(jugador, sortida)) {
    return ESTAT_VICTORIA;
  }
  return ESTAT_JUGANT;
}
