import { esParet, esTransitable } from "./map.js";

export const ESTAT_PATRULLA = "PATRULLA";
export const ESTAT_PERSECUCIO = "PERSECUCIÓ";

export const RANG_DETECCIO = 5;

export function crearVigilant(definicio) {
  const ruta = definicio.ruta.map((punt) => ({ x: punt.x, y: punt.y }));
  const inici = ruta[0];
  return {
    id: definicio.id,
    x: inici.x,
    y: inici.y,
    ruta,
    indexRuta: 0,
    direccio: 1,
    estat: ESTAT_PATRULLA,
  };
}

export function estaAProp(origen, desti, rang = RANG_DETECCIO) {
  return (
    Math.abs(origen.x - desti.x) <= rang &&
    Math.abs(origen.y - desti.y) <= rang
  );
}

export function teLiniaVisio(mapa, origen, desti) {
  if (origen.x === desti.x && origen.y === desti.y) {
    return true;
  }

  if (origen.x === desti.x) {
    const pas = Math.sign(desti.y - origen.y);
    for (let y = origen.y + pas; y !== desti.y; y += pas) {
      if (esParet(mapa, origen.x, y)) {
        return false;
      }
    }
    return true;
  }

  if (origen.y === desti.y) {
    const pas = Math.sign(desti.x - origen.x);
    for (let x = origen.x + pas; x !== desti.x; x += pas) {
      if (esParet(mapa, x, origen.y)) {
        return false;
      }
    }
    return true;
  }

  return false;
}

export function potDetectarJugador(mapa, vigilant, jugador, rang = RANG_DETECCIO) {
  return estaAProp(vigilant, jugador, rang) && teLiniaVisio(mapa, vigilant, jugador);
}

export function mourePatrulla(vigilant) {
  if (vigilant.ruta.length === 1) {
    return { ...vigilant, x: vigilant.ruta[0].x, y: vigilant.ruta[0].y };
  }

  let index = vigilant.indexRuta + vigilant.direccio;
  let direccio = vigilant.direccio;
  if (index >= vigilant.ruta.length) {
    direccio = -1;
    index = vigilant.ruta.length - 2;
  } else if (index < 0) {
    direccio = 1;
    index = 1;
  }

  const desti = vigilant.ruta[index];
  return {
    ...vigilant,
    x: desti.x,
    y: desti.y,
    indexRuta: index,
    direccio,
  };
}

export function pasCapAlJugador(mapa, vigilant, jugador) {
  const diferenciaX = jugador.x - vigilant.x;
  const diferenciaY = jugador.y - vigilant.y;

  let desti;
  if (Math.abs(diferenciaX) >= Math.abs(diferenciaY)) {
    desti = { x: vigilant.x + Math.sign(diferenciaX), y: vigilant.y };
  } else {
    desti = { x: vigilant.x, y: vigilant.y + Math.sign(diferenciaY) };
  }

  if (esTransitable(mapa, desti.x, desti.y)) {
    return desti;
  }
  return { x: vigilant.x, y: vigilant.y };
}

export function actualitzarVigilant(mapa, vigilant, jugador, rang = RANG_DETECCIO) {
  const detecta = potDetectarJugador(mapa, vigilant, jugador, rang);

  if (detecta) {
    const desti = pasCapAlJugador(mapa, vigilant, jugador);
    return {
      ...vigilant,
      x: desti.x,
      y: desti.y,
      estat: ESTAT_PERSECUCIO,
    };
  }

  if (vigilant.estat === ESTAT_PERSECUCIO) {
    return { ...mourePatrulla(vigilant), estat: ESTAT_PATRULLA };
  }

  return { ...mourePatrulla(vigilant), estat: ESTAT_PATRULLA };
}
