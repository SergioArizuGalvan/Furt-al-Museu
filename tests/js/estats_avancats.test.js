import {
  crearVigilant,
  actualitzarVigilant,
  activarSospita,
  ESTAT_PATRULLA,
  ESTAT_SOSPITA,
  ESTAT_PERSECUCIO,
  ESTAT_CERCA,
  ESTAT_RETORN,
  PASSOS_CERCA,
} from "./npc.js";

const mapa = [
  "#########",
  "#.......#",
  "#.......#",
  "#.......#",
  "#.......#",
  "#########",
];
const ruta = [
  { x: 1, y: 1 },
  { x: 3, y: 1 },
  { x: 5, y: 1 },
];
const jugadorSegur = { x: 7, y: 4 };

const vigilantPatrulla = crearVigilant({ id: "vigilant_1", ruta });
const ambIndici = activarSospita(vigilantPatrulla, { x: 1, y: 3 });

let vigilant = actualitzarVigilant(mapa, ambIndici, jugadorSegur);
const posicioSospita = { x: vigilant.x, y: vigilant.y };
vigilant = actualitzarVigilant(mapa, vigilant, jugadorSegur);
vigilant = actualitzarVigilant(mapa, vigilant, jugadorSegur);

let cerca = vigilant;
for (let i = 0; i < PASSOS_CERCA; i += 1) {
  cerca = actualitzarVigilant(mapa, cerca, jugadorSegur);
}

let retorn = cerca;
for (let i = 0; i < 3; i += 1) {
  retorn = actualitzarVigilant(mapa, retorn, jugadorSegur);
}

const vigilantPersecucio = actualitzarVigilant(
  mapa,
  crearVigilant({ id: "vigilant_2", ruta }),
  { x: 5, y: 1 }
);
const perdua = actualitzarVigilant(mapa, vigilantPersecucio, { x: 7, y: 4 });

const enCerca = {
  ...crearVigilant({ id: "vigilant_3", ruta }),
  estat: ESTAT_CERCA,
};
const cercaDetecta = actualitzarVigilant(mapa, enCerca, { x: 3, y: 1 });

const enRetorn = {
  ...crearVigilant({ id: "vigilant_4", ruta }),
  estat: ESTAT_RETORN,
};
const retornDetecta = actualitzarVigilant(mapa, enRetorn, { x: 3, y: 1 });

const resultats = {
  estatAmbIndici: ambIndici.estat,
  posicioSospita,
  estatCerqueda: vigilant.estat,
  estatRetorn: cerca.estat,
  objectiuRetorn: cerca.objectiu,
  estatDespresRetorn: retorn.estat,
  posicioDespresRetorn: { x: retorn.x, y: retorn.y },
  estatPerdua: perdua.estat,
  objectiuPerdua: perdua.objectiu,
  estatCercaDetecta: cercaDetecta.estat,
  estatRetornDetecta: retornDetecta.estat,
  constants: {
    patrulla: ESTAT_PATRULLA,
    sospita: ESTAT_SOSPITA,
    persecucio: ESTAT_PERSECUCIO,
    cerca: ESTAT_CERCA,
    retorn: ESTAT_RETORN,
  },
};

console.log(JSON.stringify(resultats));
