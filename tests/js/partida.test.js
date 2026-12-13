import {
  recollirObres,
  avaluarFiPartida,
  comptarDeteccions,
  ESTAT_JUGANT,
  ESTAT_VICTORIA,
  ESTAT_DERROTA,
} from "./partida.js";

const obres = [
  { id: "obra_1", x: 1, y: 1 },
  { id: "obra_2", x: 2, y: 2 },
];
const sortida = { x: 3, y: 3 };

const despresPrimera = recollirObres({ x: 1, y: 1 }, obres);
const despresSegona = recollirObres({ x: 2, y: 2 }, despresPrimera);

const deteccions = {
  nova: comptarDeteccions(
    [{ id: "v1", estat: "PATRULLA" }, { id: "v2", estat: "PERSECUCIÓ" }],
    [{ id: "v1", estat: "PERSECUCIÓ" }, { id: "v2", estat: "PERSECUCIÓ" }]
  ),
  mantinguda: comptarDeteccions(
    [{ id: "v1", estat: "PERSECUCIÓ" }],
    [{ id: "v1", estat: "PERSECUCIÓ" }]
  ),
  senseDeteccio: comptarDeteccions(
    [{ id: "v1", estat: "PATRULLA" }],
    [{ id: "v1", estat: "SOSPITA" }]
  ),
  multiple: comptarDeteccions(
    [{ id: "v1", estat: "SOSPITA" }, { id: "v2", estat: "PATRULLA" }],
    [{ id: "v1", estat: "PERSECUCIÓ" }, { id: "v2", estat: "PERSECUCIÓ" }]
  ),
};

const resultats = {
  deteccions,
  obresPendentsPrimera: despresPrimera.map((obra) => obra.id),
  obresPendentsSegona: despresSegona.length,
  estatInicial: avaluarFiPartida({ x: 1, y: 1 }, obres, sortida, []),
  victoria: avaluarFiPartida({ x: 3, y: 3 }, [], sortida, []),
  senseVictoriaForaSortida: avaluarFiPartida({ x: 2, y: 2 }, [], sortida, []),
  senseVictoriaAmbObres: avaluarFiPartida({ x: 3, y: 3 }, obres, sortida, []),
  derrota: avaluarFiPartida({ x: 1, y: 1 }, obres, sortida, [{ x: 1, y: 1 }]),
  prioritatDerrota: avaluarFiPartida({ x: 3, y: 3 }, [], sortida, [{ x: 3, y: 3 }]),
  constants: { jugant: ESTAT_JUGANT, victoria: ESTAT_VICTORIA, derrota: ESTAT_DERROTA },
};

console.log(JSON.stringify(resultats));
