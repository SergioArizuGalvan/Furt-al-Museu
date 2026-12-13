import { esTransitable } from "./map.js";

export const TECLES_MOVIMENT = {
  ArrowUp: { dx: 0, dy: -1 },
  ArrowDown: { dx: 0, dy: 1 },
  ArrowLeft: { dx: -1, dy: 0 },
  ArrowRight: { dx: 1, dy: 0 },
  w: { dx: 0, dy: -1 },
  s: { dx: 0, dy: 1 },
  a: { dx: -1, dy: 0 },
  d: { dx: 1, dy: 0 },
};

export function crearJugador(x, y) {
  return { x, y };
}

export function obtenirDesplacament(tecla) {
  if (typeof tecla !== "string") {
    return null;
  }
  const desplacament =
    TECLES_MOVIMENT[tecla] || TECLES_MOVIMENT[tecla.toLowerCase()];
  return desplacament ? { ...desplacament } : null;
}

export function calcularNovaPosicio(mapa, jugador, dx, dy) {
  const destiX = jugador.x + dx;
  const destiY = jugador.y + dy;
  if (esTransitable(mapa, destiX, destiY)) {
    return { x: destiX, y: destiY };
  }
  return { x: jugador.x, y: jugador.y };
}

export function moureJugador(mapa, jugador, tecla) {
  const desplacament = obtenirDesplacament(tecla);
  if (!desplacament) {
    return { ...jugador };
  }
  return calcularNovaPosicio(mapa, jugador, desplacament.dx, desplacament.dy);
}
