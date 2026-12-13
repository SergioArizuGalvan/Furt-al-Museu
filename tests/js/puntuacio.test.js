import {
  PUNTS_PER_OBRA,
  TEMPS_MAXIM_BONUS,
  PENALITZACIO_PER_DETECCIO,
  calcularPuntuacio,
  obtenirDadesHud,
} from "./hud.js";

const hud = obtenirDadesHud({
  obresRecollides: 3,
  totalObres: 5,
  inici: 0,
  ara: 40000,
  monedes: 2,
  deteccions: 2,
});

const resultats = {
  constants: {
    puntsPerObra: PUNTS_PER_OBRA,
    tempsMaximBonus: TEMPS_MAXIM_BONUS,
    penalitzacioPerDeteccio: PENALITZACIO_PER_DETECCIO,
  },
  puntuacioBase: calcularPuntuacio(3, 40),
  ambDuesDeteccions: calcularPuntuacio(3, 40, 2),
  senseBonusDeTemps: calcularPuntuacio(5, 300, 1),
  penalitzacioSuperaElsPunts: calcularPuntuacio(1, 300, 10),
  hud,
};

console.log(JSON.stringify(resultats));
