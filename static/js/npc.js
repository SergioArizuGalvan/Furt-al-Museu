import { esParet, esTransitable } from "./map.js";

export const ESTAT_PATRULLA = "PATRULLA";
export const ESTAT_SOSPITA = "SOSPITA";
export const ESTAT_PERSECUCIO = "PERSECUCIÓ";
export const ESTAT_CERCA = "CERCA";
export const ESTAT_RETORN = "RETORN";

export const RANG_DETECCIO = 5;
export const PASSOS_CERCA = 3;

const DIRECCIONS = [
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: -1 },
];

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
    objectiu: null,
    passosCerca: 0,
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

export function calcularConeVisio(mapa, vigilant, rang = RANG_DETECCIO) {
  const caselles = [];

  for (const direccio of DIRECCIONS) {
    for (let distancia = 1; distancia <= rang; distancia += 1) {
      const x = vigilant.x + direccio.dx * distancia;
      const y = vigilant.y + direccio.dy * distancia;
      if (!esTransitable(mapa, x, y)) {
        break;
      }
      caselles.push({ x, y });
    }
  }

  return caselles;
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

export function pasCapA(mapa, origen, desti) {
  const diferenciaX = desti.x - origen.x;
  const diferenciaY = desti.y - origen.y;

  const opcions =
    Math.abs(diferenciaX) >= Math.abs(diferenciaY)
      ? [
          { x: origen.x + Math.sign(diferenciaX), y: origen.y },
          { x: origen.x, y: origen.y + Math.sign(diferenciaY) },
        ]
      : [
          { x: origen.x, y: origen.y + Math.sign(diferenciaY) },
          { x: origen.x + Math.sign(diferenciaX), y: origen.y },
        ];

  for (const candidat of opcions) {
    const esMateixaPosicio =
      candidat.x === origen.x && candidat.y === origen.y;
    if (!esMateixaPosicio && esTransitable(mapa, candidat.x, candidat.y)) {
      return candidat;
    }
  }

  return { x: origen.x, y: origen.y };
}

export function pasCapAlJugador(mapa, vigilant, jugador) {
  return pasCapA(mapa, vigilant, jugador);
}

export function pasExploracio(mapa, vigilant, passos = 0) {
  const inici = passos % DIRECCIONS.length;
  for (let i = 0; i < DIRECCIONS.length; i += 1) {
    const direccio = DIRECCIONS[(inici + i) % DIRECCIONS.length];
    const desti = {
      x: vigilant.x + direccio.dx,
      y: vigilant.y + direccio.dy,
    };
    if (esTransitable(mapa, desti.x, desti.y)) {
      return desti;
    }
  }
  return { x: vigilant.x, y: vigilant.y };
}

export function activarSospita(
  vigilant,
  posicio = { x: vigilant.x, y: vigilant.y }
) {
  return {
    ...vigilant,
    estat: ESTAT_SOSPITA,
    objectiu: { x: posicio.x, y: posicio.y },
    passosCerca: 0,
  };
}

function iniciarSospita(vigilant) {
  const objectiu = vigilant.objectiu ?? { x: vigilant.x, y: vigilant.y };
  return {
    ...vigilant,
    estat: ESTAT_SOSPITA,
    objectiu: { x: objectiu.x, y: objectiu.y },
    passosCerca: 0,
  };
}

function actualitzarSospita(mapa, vigilant) {
  const objectiu = vigilant.objectiu ?? { x: vigilant.x, y: vigilant.y };

  if (vigilant.x === objectiu.x && vigilant.y === objectiu.y) {
    return { ...vigilant, estat: ESTAT_CERCA, passosCerca: 0 };
  }

  const desti = pasCapA(mapa, vigilant, objectiu);
  return { ...vigilant, x: desti.x, y: desti.y, estat: ESTAT_SOSPITA };
}

function actualitzarCerca(mapa, vigilant) {
  const passos = (vigilant.passosCerca ?? 0) + 1;

  if (passos >= PASSOS_CERCA) {
    const puntRuta = vigilant.ruta[vigilant.indexRuta] ?? vigilant.ruta[0];
    return {
      ...vigilant,
      estat: ESTAT_RETORN,
      objectiu: { x: puntRuta.x, y: puntRuta.y },
      passosCerca: passos,
    };
  }

  const desti = pasExploracio(mapa, vigilant, passos);
  return {
    ...vigilant,
    x: desti.x,
    y: desti.y,
    estat: ESTAT_CERCA,
    passosCerca: passos,
  };
}

function actualitzarRetorn(mapa, vigilant) {
  const puntRuta = vigilant.ruta[vigilant.indexRuta] ?? vigilant.ruta[0];

  if (vigilant.x === puntRuta.x && vigilant.y === puntRuta.y) {
    return {
      ...vigilant,
      estat: ESTAT_PATRULLA,
      objectiu: null,
      passosCerca: 0,
    };
  }

  const desti = pasCapA(mapa, vigilant, puntRuta);
  return { ...vigilant, x: desti.x, y: desti.y, estat: ESTAT_RETORN };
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
      objectiu: { x: jugador.x, y: jugador.y },
      passosCerca: 0,
    };
  }

  switch (vigilant.estat) {
    case ESTAT_PERSECUCIO:
      return iniciarSospita(vigilant);
    case ESTAT_SOSPITA:
      return actualitzarSospita(mapa, vigilant);
    case ESTAT_CERCA:
      return actualitzarCerca(mapa, vigilant);
    case ESTAT_RETORN:
      return actualitzarRetorn(mapa, vigilant);
    default:
      return {
        ...mourePatrulla(vigilant),
        estat: ESTAT_PATRULLA,
        objectiu: null,
        passosCerca: 0,
      };
  }
}
