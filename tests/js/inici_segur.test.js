import {
  avaluarFiPartida,
  hiHaPeriodeGracia,
  DURADA_GRACIA_INICIAL_MS,
} from "./partida.js";

const obres = [{ id: "obra_1", x: 5, y: 5 }];
const sortida = { x: 5, y: 5 };
const jugador = { x: 1, y: 1 };
const vigilants = [{ x: 1, y: 1 }];

const resultats = {
  durada: DURADA_GRACIA_INICIAL_MS,
  graciaActivaInici: hiHaPeriodeGracia(1000, 1000),
  graciaActivaJustAbans: hiHaPeriodeGracia(
    1000,
    1000 + DURADA_GRACIA_INICIAL_MS - 1
  ),
  graciaAcabada: hiHaPeriodeGracia(1000, 1000 + DURADA_GRACIA_INICIAL_MS),
  senseIniciValid: hiHaPeriodeGracia(Number.NaN, 1000),
  derrotaAmbGracia: avaluarFiPartida(jugador, obres, sortida, vigilants, {
    periodeGracia: true,
  }),
  derrotaSenseGracia: avaluarFiPartida(jugador, obres, sortida, vigilants, {
    periodeGracia: false,
  }),
  derrotaPerDefecte: avaluarFiPartida(jugador, obres, sortida, vigilants),
  victoriaDurantGracia: avaluarFiPartida(sortida, [], sortida, [], {
    periodeGracia: true,
  }),
};

console.log(JSON.stringify(resultats));
