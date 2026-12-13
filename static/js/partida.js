export const ESTAT_JUGANT = "JUGANT";
export const ESTAT_VICTORIA = "VICTORIA";
export const ESTAT_DERROTA = "DERROTA";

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

export function avaluarFiPartida(jugador, obresPendents, sortida, vigilants) {
  if (hiHaContacteAmbAlgunVigilant(jugador, vigilants)) {
    return ESTAT_DERROTA;
  }
  if (obresPendents.length === 0 && mateixaCasella(jugador, sortida)) {
    return ESTAT_VICTORIA;
  }
  return ESTAT_JUGANT;
}
