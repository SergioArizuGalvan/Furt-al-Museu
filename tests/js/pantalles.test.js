import {
  PANTALLA_INICI,
  PANTALLA_JOC,
  PANTALLA_PAUSA,
  PANTALLA_FI,
  transicionarPantalla,
  esPantallaJugable,
} from "./pantalles.js";

const accions = [
  "iniciar",
  "pausar",
  "reprendre",
  "finalitzar",
  "inici",
  "iniciar",
];
let pantalla = PANTALLA_INICI;
const flux = [];
for (const accio of accions) {
  pantalla = transicionarPantalla(pantalla, accio);
  flux.push(pantalla);
}

const resultats = {
  flux,
  accioInvalida: transicionarPantalla(PANTALLA_JOC, "accioInvalida"),
  seguentNivell: transicionarPantalla(PANTALLA_FI, "seguent"),
  pantalles: {
    inici: PANTALLA_INICI,
    joc: PANTALLA_JOC,
    pausa: PANTALLA_PAUSA,
    fi: PANTALLA_FI,
  },
  jugableAInici: esPantallaJugable(PANTALLA_INICI),
  jugableAJoc: esPantallaJugable(PANTALLA_JOC),
  jugableAPausa: esPantallaJugable(PANTALLA_PAUSA),
  jugableAFi: esPantallaJugable(PANTALLA_FI),
};

console.log(JSON.stringify(resultats));
