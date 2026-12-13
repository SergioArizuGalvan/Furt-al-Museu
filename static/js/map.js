export const SIMBOL_PARET = "#";

export function esDinsDelMapa(mapa, x, y) {
  if (!Number.isInteger(x) || !Number.isInteger(y)) {
    return false;
  }
  if (y < 0 || y >= mapa.length) {
    return false;
  }
  return x >= 0 && x < mapa[y].length;
}

export function obtenirCasella(mapa, x, y) {
  return esDinsDelMapa(mapa, x, y) ? mapa[y][x] : null;
}

export function esParet(mapa, x, y) {
  return obtenirCasella(mapa, x, y) === SIMBOL_PARET;
}

export function esTransitable(mapa, x, y) {
  return esDinsDelMapa(mapa, x, y) && !esParet(mapa, x, y);
}
