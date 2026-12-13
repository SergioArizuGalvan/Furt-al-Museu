import { moureJugador, crearJugador } from "./player.js";
import { esParet, esTransitable } from "./map.js";

const mapa = [
  "#####",
  "#...#",
  "#.#.#",
  "#...#",
  "#####",
];

const resultats = {
  movimentDreta: moureJugador(mapa, crearJugador(1, 1), "ArrowRight"),
  movimentD: moureJugador(mapa, crearJugador(1, 1), "d"),
  movimentAmunt: moureJugador(mapa, crearJugador(1, 2), "w"),
  movimentAvall: moureJugador(mapa, crearJugador(1, 1), "ArrowDown"),
  movimentEsquerra: moureJugador(mapa, crearJugador(2, 1), "a"),
  colisioDreta: moureJugador(mapa, crearJugador(3, 2), "ArrowRight"),
  colisioD: moureJugador(mapa, crearJugador(3, 2), "d"),
  colisioAvall: moureJugador(mapa, crearJugador(1, 3), "s"),
  foraDelMapa: moureJugador(mapa, crearJugador(0, 0), "ArrowUp"),
  paret: esParet(mapa, 4, 2),
  transitable: esTransitable(mapa, 2, 2),
};

console.log(JSON.stringify(resultats));
