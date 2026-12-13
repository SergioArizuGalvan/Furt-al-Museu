export const PANTALLA_INICI = "INICI";
export const PANTALLA_JOC = "JOC";
export const PANTALLA_PAUSA = "PAUSA";
export const PANTALLA_FI = "FI";

const TRANSICIONS = {
  [PANTALLA_INICI]: {
    iniciar: PANTALLA_JOC,
  },
  [PANTALLA_JOC]: {
    pausar: PANTALLA_PAUSA,
    finalitzar: PANTALLA_FI,
  },
  [PANTALLA_PAUSA]: {
    reprendre: PANTALLA_JOC,
    reiniciar: PANTALLA_JOC,
    inici: PANTALLA_INICI,
  },
  [PANTALLA_FI]: {
    reiniciar: PANTALLA_JOC,
    seguent: PANTALLA_JOC,
    inici: PANTALLA_INICI,
  },
};

export function transicionarPantalla(pantalla, accio) {
  return TRANSICIONS[pantalla]?.[accio] ?? pantalla;
}

export function esPantallaJugable(pantalla) {
  return pantalla === PANTALLA_JOC;
}
