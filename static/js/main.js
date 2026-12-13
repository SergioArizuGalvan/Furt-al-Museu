import { esParet } from "./map.js";
import { crearJugador, moureJugador, obtenirDesplacament } from "./player.js";
import {
  recollirObres,
  avaluarFiPartida,
  comptarDeteccions,
  hiHaPeriodeGracia,
  ESTAT_JUGANT,
  ESTAT_VICTORIA,
  ESTAT_DERROTA,
} from "./partida.js";
import {
  crearVigilant,
  actualitzarVigilant,
  ESTAT_PERSECUCIO,
  RANG_DETECCIO,
} from "./npc.js";
import { obtenirDadesHud, actualitzarHud } from "./hud.js";
import { dibuixarConeVisio, dibuixarOnaSoroll } from "./dibuix.js";
import {
  MONEDES_INICIALS,
  llancarMoneda,
  aplicarSoroll,
  esSorollActiu,
} from "./monedes.js";

const MIDA_CASELLA = 40;
const INTERVAL_MOVIMENT_JUGADOR = 130;
const INTERVAL_MOVIMENT_VIGILANT = 420;

const canvas = document.getElementById("joc");
const ctx = canvas.getContext("2d");

const elementsHud = {
  obres: document.getElementById("hud-obres"),
  temps: document.getElementById("hud-temps"),
  punts: document.getElementById("hud-punts"),
  monedes: document.getElementById("hud-monedes"),
};

const estatPartida = {
  nivellId: 1,
  parametres: {
    rangDeteccio: RANG_DETECCIO,
    intervalVigilants: INTERVAL_MOVIMENT_VIGILANT,
    monedes: MONEDES_INICIALS,
  },
  mapa: [],
  jugador: null,
  obresPendents: [],
  obresInicials: 0,
  sortida: null,
  vigilants: [],
  monedes: MONEDES_INICIALS,
  soroll: null,
  deteccions: 0,
  direccioJugador: { dx: 1, dy: 0 },
  estat: ESTAT_JUGANT,
  inici: 0,
  instantFi: null,
  últimMovimentJugador: 0,
  últimMovimentVigilants: 0,
  teclesPremudes: new Set(),
};

const TECLES_VALIDES = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "w",
  "a",
  "s",
  "d",
]);

function reiniciarTemps() {
  estatPartida.inici = performance.now();
  estatPartida.instantFi = null;
  estatPartida.últimMovimentJugador = 0;
  estatPartida.últimMovimentVigilants = 0;
}

function obtenirNivellInicial() {
  const parametres = new URLSearchParams(window.location.search);
  const valor = Number.parseInt(parametres.get("nivell") ?? "1", 10);
  return Number.isInteger(valor) && valor > 0 ? valor : 1;
}

async function carregarPartida() {
  const nivellId = obtenirNivellInicial();
  const resposta = await fetch(`/api/nivell/${nivellId}`);
  const nivell = await resposta.json();

  estatPartida.nivellId = nivell.id;
  const parametresNivell = nivell.parametres ?? {};
  estatPartida.parametres = {
    rangDeteccio: parametresNivell.rang_deteccio ?? RANG_DETECCIO,
    intervalVigilants:
      parametresNivell.interval_vigilants_ms ?? INTERVAL_MOVIMENT_VIGILANT,
    monedes: parametresNivell.monedes ?? MONEDES_INICIALS,
  };
  document.title = `Furt al Museu - ${nivell.nom}`;

  estatPartida.mapa = nivell.mapa;
  estatPartida.jugador = crearJugador(
    nivell.inici_jugador.x,
    nivell.inici_jugador.y
  );
  estatPartida.obresPendents = nivell.obres.map((obra) => ({ ...obra }));
  estatPartida.obresInicials = nivell.obres.length;
  estatPartida.sortida = { ...nivell.sortida };
  estatPartida.vigilants = nivell.vigilants.map(crearVigilant);
  estatPartida.monedes = estatPartida.parametres.monedes;
  estatPartida.soroll = null;
  estatPartida.deteccions = 0;
  estatPartida.direccioJugador = { dx: 1, dy: 0 };
  estatPartida.estat = ESTAT_JUGANT;

  canvas.width = nivell.ample * MIDA_CASELLA;
  canvas.height = nivell.alt * MIDA_CASELLA;

  reiniciarTemps();
  requestAnimationFrame(buclePrincipal);
}

function obtenirTeclaMoviment() {
  const ordre = [
    "ArrowUp",
    "w",
    "ArrowDown",
    "s",
    "ArrowLeft",
    "a",
    "ArrowRight",
    "d",
  ];
  return ordre.find((tecla) => estatPartida.teclesPremudes.has(tecla)) || null;
}

function actualitzarJugador(ara) {
  if (ara - estatPartida.últimMovimentJugador < INTERVAL_MOVIMENT_JUGADOR) {
    return;
  }
  const tecla = obtenirTeclaMoviment();
  if (!tecla) {
    return;
  }

  const desplacament = obtenirDesplacament(tecla);
  if (desplacament) {
    estatPartida.direccioJugador = desplacament;
  }

  estatPartida.jugador = moureJugador(
    estatPartida.mapa,
    estatPartida.jugador,
    tecla
  );
  estatPartida.obresPendents = recollirObres(
    estatPartida.jugador,
    estatPartida.obresPendents
  );
  estatPartida.últimMovimentJugador = ara;
  comprovarFiPartida(ara);
}

function actualitzarVigilants(ara) {
  if (
    ara - estatPartida.últimMovimentVigilants <
    estatPartida.parametres.intervalVigilants
  ) {
    return;
  }

  const vigilantsAnteriors = estatPartida.vigilants;
  const vigilantsActuals = vigilantsAnteriors.map((vigilant) =>
    actualitzarVigilant(
      estatPartida.mapa,
      vigilant,
      estatPartida.jugador,
      estatPartida.parametres.rangDeteccio
    )
  );
  estatPartida.deteccions += comptarDeteccions(
    vigilantsAnteriors,
    vigilantsActuals
  );
  estatPartida.vigilants = vigilantsActuals;
  estatPartida.últimMovimentVigilants = ara;
  comprovarFiPartida(ara);
}

function llançarMonedaPartida(ara) {
  if (estatPartida.estat !== ESTAT_JUGANT) {
    return;
  }

  const resultat = llancarMoneda(
    estatPartida.mapa,
    estatPartida.jugador,
    estatPartida.direccioJugador,
    estatPartida.monedes,
    ara
  );
  if (!resultat) {
    return;
  }

  estatPartida.monedes = resultat.monedesDisponibles;
  estatPartida.soroll = resultat.soroll;
  estatPartida.vigilants = aplicarSoroll(
    estatPartida.vigilants,
    resultat.soroll
  );
}

function comprovarFiPartida(ara) {
  const periodeGracia = hiHaPeriodeGracia(estatPartida.inici, ara);
  const estat = avaluarFiPartida(
    estatPartida.jugador,
    estatPartida.obresPendents,
    estatPartida.sortida,
    estatPartida.vigilants,
    { periodeGracia }
  );
  if (estat !== ESTAT_JUGANT && estatPartida.estat === ESTAT_JUGANT) {
    estatPartida.instantFi = ara;
  }
  estatPartida.estat = estat;
}

function actualitzarHudPartida(ara) {
  const instant = estatPartida.instantFi ?? ara;
  const dades = obtenirDadesHud({
    obresRecollides:
      estatPartida.obresInicials - estatPartida.obresPendents.length,
    totalObres: estatPartida.obresInicials,
    inici: estatPartida.inici,
    ara: instant,
    monedes: estatPartida.monedes,
    deteccions: estatPartida.deteccions,
  });
  actualitzarHud(elementsHud, dades);
}

function dibuixarMapa() {
  const mapa = estatPartida.mapa;
  for (let y = 0; y < mapa.length; y += 1) {
    for (let x = 0; x < mapa[y].length; x += 1) {
      ctx.fillStyle = esParet(mapa, x, y) ? "#4a4a5a" : "#e8e2d0";
      ctx.fillRect(x * MIDA_CASELLA, y * MIDA_CASELLA, MIDA_CASELLA, MIDA_CASELLA);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.08)";
      ctx.strokeRect(x * MIDA_CASELLA, y * MIDA_CASELLA, MIDA_CASELLA, MIDA_CASELLA);
    }
  }
}

function dibuixarConesVisio() {
  for (const vigilant of estatPartida.vigilants) {
    dibuixarConeVisio(
      ctx,
      estatPartida.mapa,
      vigilant,
      MIDA_CASELLA
    );
  }
}

function dibuixarSortida() {
  const { x, y } = estatPartida.sortida;
  ctx.fillStyle = "#2e9e5b";
  ctx.fillRect(x * MIDA_CASELLA + 6, y * MIDA_CASELLA + 6, MIDA_CASELLA - 12, MIDA_CASELLA - 12);
}

function dibuixarObres() {
  ctx.fillStyle = "#d4a017";
  for (const obra of estatPartida.obresPendents) {
    ctx.beginPath();
    ctx.arc(
      obra.x * MIDA_CASELLA + MIDA_CASELLA / 2,
      obra.y * MIDA_CASELLA + MIDA_CASELLA / 2,
      MIDA_CASELLA / 4,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

function dibuixarJugador() {
  const { x, y } = estatPartida.jugador;
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(x * MIDA_CASELLA + 8, y * MIDA_CASELLA + 8, MIDA_CASELLA - 16, MIDA_CASELLA - 16);
}

function dibuixarVigilants() {
  for (const vigilant of estatPartida.vigilants) {
    ctx.fillStyle =
      vigilant.estat === ESTAT_PERSECUCIO ? "#dc2626" : "#f97316";
    ctx.beginPath();
    ctx.arc(
      vigilant.x * MIDA_CASELLA + MIDA_CASELLA / 2,
      vigilant.y * MIDA_CASELLA + MIDA_CASELLA / 2,
      MIDA_CASELLA / 3,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

function dibuixarMissatge(final) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
  ctx.fillRect(0, canvas.height / 2 - 50, canvas.width, 100);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 32px sans-serif";
  ctx.textAlign = "center";
  const text = final === ESTAT_VICTORIA ? "VICTÒRIA!" : "DERROTA";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 11);
}

function dibuixarSoroll() {
  dibuixarOnaSoroll(
    ctx,
    estatPartida.soroll,
    performance.now(),
    MIDA_CASELLA
  );
}

function dibuixar() {
  dibuixarMapa();
  dibuixarConesVisio();
  dibuixarSortida();
  dibuixarObres();
  dibuixarVigilants();
  dibuixarJugador();
  dibuixarSoroll();

  if (estatPartida.estat !== ESTAT_JUGANT) {
    dibuixarMissatge(estatPartida.estat);
  }
}

function buclePrincipal(ara) {
  if (estatPartida.estat === ESTAT_JUGANT) {
    actualitzarJugador(ara);
    if (!hiHaPeriodeGracia(estatPartida.inici, ara)) {
      actualitzarVigilants(ara);
    }
  }
  if (estatPartida.soroll && !esSorollActiu(estatPartida.soroll, ara)) {
    estatPartida.soroll = null;
  }
  actualitzarHudPartida(ara);
  dibuixar();
  requestAnimationFrame(buclePrincipal);
}

window.addEventListener("keydown", (esdeveniment) => {
  if (esdeveniment.code === "Space" || esdeveniment.key === " ") {
    esdeveniment.preventDefault();
    if (!esdeveniment.repeat) {
      llançarMonedaPartida(performance.now());
    }
    return;
  }

  if (TECLES_VALIDES.has(esdeveniment.key)) {
    esdeveniment.preventDefault();
    estatPartida.teclesPremudes.add(esdeveniment.key);
  }
});

window.addEventListener("keyup", (esdeveniment) => {
  estatPartida.teclesPremudes.delete(esdeveniment.key);
});

carregarPartida();
