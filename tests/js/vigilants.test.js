import {
  crearVigilant,
  actualitzarVigilant,
  potDetectarJugador,
  teLiniaVisio,
  ESTAT_PATRULLA,
  ESTAT_PERSECUCIO,
} from "./npc.js";

const mapa = [
  "#######",
  "#.....#",
  "#..#..#",
  "#.....#",
  "#######",
];
const ruta = [
  { x: 1, y: 1 },
  { x: 3, y: 1 },
  { x: 5, y: 1 },
];
const jugadorLluny = { x: 5, y: 3 };

const vigilantInicial = crearVigilant({ id: "vigilant_1", ruta });
const desplacamentPatrulla = actualitzarVigilant(mapa, vigilantInicial, jugadorLluny);

const vigilantProper = { ...crearVigilant({ id: "vigilant_1", ruta }), x: 1, y: 1 };
const detecta = potDetectarJugador(mapa, vigilantProper, { x: 5, y: 1 });
const persecucio = actualitzarVigilant(mapa, vigilantProper, { x: 5, y: 1 });

const persecucioActiva = { ...persecucio, estat: ESTAT_PERSECUCIO };
const perdua = actualitzarVigilant(mapa, persecucioActiva, { x: 100, y: 100 });

const resultats = {
  estatInicial: vigilantInicial.estat,
  desplacamentPatrulla: { x: desplacamentPatrulla.x, y: desplacamentPatrulla.y },
  estatPatrulla: desplacamentPatrulla.estat,
  detecta,
  visioLliure: teLiniaVisio(mapa, { x: 1, y: 1 }, { x: 5, y: 1 }),
  visioBloquejada: teLiniaVisio(mapa, { x: 3, y: 1 }, { x: 3, y: 3 }),
  estatPersecucio: persecucio.estat,
  posicioPersecucio: { x: persecucio.x, y: persecucio.y },
  estatPerdua: perdua.estat,
  objectiuPerdua: perdua.objectiu,
  constants: { patrulla: ESTAT_PATRULLA, persecucio: ESTAT_PERSECUCIO },
};

console.log(JSON.stringify(resultats));
