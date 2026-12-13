import { esTransitable } from "./map.js";
import { activarSospita } from "./npc.js";

export const MONEDES_INICIALS = 3;
export const RADI_SOROLL = 4;
export const DURADA_SOROLL_MS = 3000;
export const DISTANCIA_LLANCAMENT = 3;

export function distanciaCaselles(a, b) {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

export function calcularPuntImpacte(
  mapa,
  origen,
  direccio,
  distancia = DISTANCIA_LLANCAMENT
) {
  let impacte = { x: origen.x, y: origen.y };

  for (let pas = 1; pas <= distancia; pas += 1) {
    const x = origen.x + direccio.dx * pas;
    const y = origen.y + direccio.dy * pas;
    if (!esTransitable(mapa, x, y)) {
      break;
    }
    impacte = { x, y };
  }

  return impacte;
}

export function llancarMoneda(
  mapa,
  jugador,
  direccio,
  monedesDisponibles,
  ara
) {
  if (monedesDisponibles <= 0) {
    return null;
  }

  const impacte = calcularPuntImpacte(mapa, jugador, direccio);
  return {
    monedesDisponibles: monedesDisponibles - 1,
    soroll: {
      x: impacte.x,
      y: impacte.y,
      radi: RADI_SOROLL,
      inici: ara,
      duracio: DURADA_SOROLL_MS,
    },
  };
}

export function esSorollActiu(soroll, ara) {
  return Boolean(soroll) && ara - soroll.inici <= soroll.duracio;
}

export function vigilantsAtrets(vigilants, soroll) {
  return vigilants
    .filter((vigilant) => distanciaCaselles(vigilant, soroll) <= soroll.radi)
    .map((vigilant) => vigilant.id);
}

export function aplicarSoroll(vigilants, soroll) {
  return vigilants.map((vigilant) =>
    distanciaCaselles(vigilant, soroll) <= soroll.radi
      ? activarSospita(vigilant, soroll)
      : vigilant
  );
}
