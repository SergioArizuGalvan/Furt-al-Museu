import { calcularConeVisio, potDetectarJugador } from "./npc.js";
import { dibuixarConeVisio } from "./dibuix.js";

const mapa = [
  "#######",
  "#.....#",
  "#..#..#",
  "#.....#",
  "#######",
];
const vigilant = { x: 1, y: 3 };
const clau = (casella) => `${casella.x},${casella.y}`;

const caselles = calcularConeVisio(mapa, vigilant);
const conjunt = new Set(caselles.map(clau));
const totesDetectables = caselles.every((casella) =>
  potDetectarJugador(mapa, vigilant, casella)
);
const rang2 = calcularConeVisio(mapa, { x: 1, y: 1 }, 2);

const ctx = {
  crides: [],
  save() {
    this.crides.push("save");
  },
  restore() {
    this.crides.push("restore");
  },
  fillRect(x, y, amplada, alcada) {
    this.crides.push({ tipus: "fillRect", x, y, amplada, alcada });
  },
};

const dibuixades = dibuixarConeVisio(ctx, mapa, vigilant, 10);
const fillRects = ctx.crides.filter(
  (crida) => typeof crida === "object" && crida.tipus === "fillRect"
);

const resultats = {
  caselles: caselles.map(clau).sort(),
  totesDetectables,
  teMur: conjunt.has("3,2"),
  teDiagonal: conjunt.has("2,2"),
  rang2: rang2.map(clau).sort(),
  dibuix: {
    caselles: dibuixades.length,
    fillRects: fillRects.length,
    primera: fillRects[0] ?? null,
    primeraCrida: ctx.crides[0],
    ultimaCrida: ctx.crides[ctx.crides.length - 1],
  },
};

console.log(JSON.stringify(resultats));
