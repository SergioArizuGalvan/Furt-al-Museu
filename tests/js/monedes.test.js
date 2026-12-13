import {
  MONEDES_INICIALS,
  RADI_SOROLL,
  calcularPuntImpacte,
  llancarMoneda,
  esSorollActiu,
  vigilantsAtrets,
  aplicarSoroll,
} from "./monedes.js";
import { actualitzarVigilant } from "./npc.js";
import { dibuixarOnaSoroll } from "./dibuix.js";

const mapa = [
  "#########",
  "#.......#",
  "#.......#",
  "#.......#",
  "#.......#",
  "#########",
];
const mapaAmbMur = [
  "#########",
  "#..#....#",
  "#.......#",
  "#.......#",
  "#.......#",
  "#########",
];

const impacteDreta = calcularPuntImpacte(mapa, { x: 2, y: 2 }, { dx: 1, dy: 0 });
const impacteAmbMur = calcularPuntImpacte(
  mapaAmbMur,
  { x: 1, y: 1 },
  { dx: 1, dy: 0 }
);
const impacteBloquejat = calcularPuntImpacte(
  mapaAmbMur,
  { x: 1, y: 1 },
  { dx: -1, dy: 0 }
);

const llancament = llancarMoneda(
  mapa,
  { x: 2, y: 2 },
  { dx: 1, dy: 0 },
  MONEDES_INICIALS,
  1000
);
const soroll = llancament.soroll;

const vigilantProper = { id: "vigilant_1", x: 2, y: 2, estat: "PATRULLA" };
const vigilantLlunya = { id: "vigilant_2", x: 8, y: 7, estat: "PATRULLA" };
const atrets = vigilantsAtrets([vigilantProper, vigilantLlunya], soroll);
const aplicat = aplicarSoroll([vigilantProper, vigilantLlunya], soroll);
const mogut = actualitzarVigilant(mapa, aplicat[0], { x: 8, y: 4 });

const ctx = {
  crides: [],
  save() {
    this.crides.push("save");
  },
  restore() {
    this.crides.push("restore");
  },
  beginPath() {
    this.crides.push("beginPath");
  },
  arc(x, y, radi) {
    this.crides.push({ tipus: "arc", x, y, radi });
  },
  stroke() {
    this.crides.push("stroke");
  },
};
const radi = dibuixarOnaSoroll(ctx, soroll, 2500, 10);
const arc = ctx.crides.find((crida) => crida.tipus === "arc");

const ctxBuit = {
  crides: [],
  save() {
    this.crides.push("save");
  },
  restore() {
    this.crides.push("restore");
  },
  beginPath() {},
  arc() {},
  stroke() {},
};
const radiSenseSoroll = dibuixarOnaSoroll(ctxBuit, null, 0, 10);

const resultats = {
  monedesInicials: MONEDES_INICIALS,
  radiSoroll: RADI_SOROLL,
  impacteDreta,
  impacteAmbMur,
  impacteBloquejat,
  llancament,
  senseMonedes: llancarMoneda(mapa, { x: 2, y: 2 }, { dx: 1, dy: 0 }, 0, 1000),
  sorollActiuDins: esSorollActiu(soroll, 2500),
  sorollActiuLimit: esSorollActiu(soroll, 4000),
  sorollExpirat: esSorollActiu(soroll, 4001),
  atrets,
  aplicat: {
    proper: { estat: aplicat[0].estat, objectiu: aplicat[0].objectiu },
    llunya: { estat: aplicat[1].estat },
  },
  posicioAproximacio: { x: mogut.x, y: mogut.y },
  ona: {
    radi,
    arc,
    primeraCrida: ctx.crides[0],
    ultimaCrida: ctx.crides[ctx.crides.length - 1],
  },
  radiSenseSoroll,
};

console.log(JSON.stringify(resultats));
