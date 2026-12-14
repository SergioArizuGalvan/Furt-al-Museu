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
import {
  PANTALLA_INICI,
  PANTALLA_JOC,
  PANTALLA_PAUSA,
  PANTALLA_FI,
  transicionarPantalla,
} from "./pantalles.js";
import { dibuixarConeVisio, dibuixarOnaSoroll } from "./dibuix.js";
import {
  MONEDES_INICIALS,
  llancarMoneda,
  aplicarSoroll,
  esSorollActiu,
} from "./monedes.js";
import { validarEntradaRanking, formatarRanking } from "./ranking.js";

const MIDA_CASELLA = 40;
const INTERVAL_MOVIMENT_JUGADOR = 130;
const INTERVAL_MOVIMENT_VIGILANT = 420;
const NIVELL_MAXIM = 3;

const canvas = document.getElementById("joc");
const ctx = canvas.getContext("2d");

const elementsHud = {
  obres: document.getElementById("hud-obres"),
  temps: document.getElementById("hud-temps"),
  punts: document.getElementById("hud-punts"),
  monedes: document.getElementById("hud-monedes"),
};

const elementsPantalles = {
  contenidor: document.getElementById("pantalles"),
  inici: document.getElementById("pantalla-inici"),
  pausa: document.getElementById("pantalla-pausa"),
  fi: document.getElementById("pantalla-fi"),
  selectorNivells: document.getElementById("selector-nivells"),
  detallNivell: document.getElementById("detall-nivell"),
  botoIniciar: document.getElementById("boto-iniciar"),
  botoReprendre: document.getElementById("boto-reprendre"),
  botoReiniciarPausa: document.getElementById("boto-reiniciar-pausa"),
  botoIniciPausa: document.getElementById("boto-inici-pausa"),
  botoReiniciarFi: document.getElementById("boto-reiniciar-fi"),
  botoSeguent: document.getElementById("boto-seguent"),
  botoIniciFi: document.getElementById("boto-inici-fi"),
  etiquetaFi: document.getElementById("etiqueta-fi"),
  titolFi: document.getElementById("titol-fi"),
  textFi: document.getElementById("text-fi"),
  fiObres: document.getElementById("fi-obres"),
  fiTemps: document.getElementById("fi-temps"),
  fiDeteccions: document.getElementById("fi-deteccions"),
  fiPunts: document.getElementById("fi-punts"),
  formulariRanking: document.getElementById("formulari-ranking"),
  nomRanking: document.getElementById("nom-ranking"),
  botoDesarRanking: document.getElementById("boto-desar-ranking"),
  estatRanking: document.getElementById("estat-ranking"),
  rankingLlista: document.getElementById("ranking-llista"),
  rankingBuit: document.getElementById("ranking-buit"),
};

const estatPartida = {
  nivellId: 1,
  nomNivell: "",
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
  pantalla: PANTALLA_INICI,
  inici: 0,
  instantFi: null,
  iniciPausa: null,
  últimMovimentJugador: 0,
  últimMovimentVigilants: 0,
  teclesPremudes: new Set(),
  puntuacioFinal: 0,
  rankingDesat: false,
  desantRanking: false,
};

let bucleIniciat = false;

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

function reiniciarTemps({ congelat = false } = {}) {
  const ara = performance.now();
  estatPartida.inici = ara;
  estatPartida.instantFi = congelat ? ara : null;
  estatPartida.iniciPausa = null;
  estatPartida.últimMovimentJugador = ara;
  estatPartida.últimMovimentVigilants = ara;
}

function obtenirNivellInicial() {
  const parametres = new URLSearchParams(window.location.search);
  const valor = Number.parseInt(parametres.get("nivell") ?? "1", 10);
  return Number.isInteger(valor) && valor > 0
    ? Math.min(valor, NIVELL_MAXIM)
    : 1;
}

function actualitzarSelectorNivell(nivellId) {
  const botons = elementsPantalles.selectorNivells.querySelectorAll(
    "[data-nivell]"
  );
  for (const boto of botons) {
    const actiu = Number(boto.dataset.nivell) === nivellId;
    boto.classList.toggle("boto--actiu", actiu);
    boto.setAttribute("aria-pressed", String(actiu));
  }
}

function actualitzarDetallNivell(nivell) {
  elementsPantalles.detallNivell.textContent =
    `${nivell.nom}: ${nivell.obres.length} obres, ` +
    `${nivell.vigilants.length} vigilants i dificultat ${nivell.dificultat}.`;
}

function reiniciarFormulariRanking() {
  estatPartida.rankingDesat = false;
  estatPartida.desantRanking = false;
  elementsPantalles.formulariRanking.hidden = true;
  elementsPantalles.nomRanking.value = "";
  elementsPantalles.nomRanking.disabled = false;
  elementsPantalles.botoDesarRanking.disabled = false;
  elementsPantalles.estatRanking.textContent = "";
  elementsPantalles.estatRanking.dataset.tipus = "";
}

function mostrarFormulariRanking(visible) {
  elementsPantalles.formulariRanking.hidden = !visible;
}

function renderitzarRanking(entrades) {
  const ranking = formatarRanking(entrades);
  elementsPantalles.rankingLlista.innerHTML = "";
  elementsPantalles.rankingBuit.hidden = ranking.length > 0;

  for (const entrada of ranking) {
    const item = document.createElement("li");
    item.className = "panell-ranking__item";

    const posicio = document.createElement("span");
    posicio.className = "panell-ranking__posicio";
    posicio.textContent = String(entrada.posicio);

    const nom = document.createElement("span");
    nom.className = "panell-ranking__nom";
    nom.textContent = entrada.nom;

    const punts = document.createElement("span");
    punts.className = "panell-ranking__punts";
    punts.textContent = String(entrada.puntuacio);

    item.append(posicio, nom, punts);
    elementsPantalles.rankingLlista.appendChild(item);
  }
}

async function carregarRanking() {
  try {
    const resposta = await fetch("/api/ranking");
    if (!resposta.ok) {
      throw new Error("No s'ha pogut carregar el rànquing");
    }
    const dades = await resposta.json();
    renderitzarRanking(dades);
  } catch (error) {
    console.error(error);
    renderitzarRanking([]);
  }
}

function mostrarPantalla(pantalla) {
  const seccions = {
    [PANTALLA_INICI]: elementsPantalles.inici,
    [PANTALLA_PAUSA]: elementsPantalles.pausa,
    [PANTALLA_FI]: elementsPantalles.fi,
  };

  for (const [nom, seccio] of Object.entries(seccions)) {
    seccio.hidden = nom !== pantalla;
  }
  elementsPantalles.contenidor.hidden = pantalla === PANTALLA_JOC;

  if (pantalla === PANTALLA_FI) {
    elementsPantalles.botoSeguent.hidden =
      estatPartida.nivellId >= NIVELL_MAXIM;
  }

  const seccioVisible = seccions[pantalla];
  if (seccioVisible) {
    const focus =
      pantalla === PANTALLA_FI && !elementsPantalles.formulariRanking.hidden
        ? elementsPantalles.nomRanking
        : seccioVisible.querySelector("button");
    if (focus) {
      focus.focus();
    }
  }
}

async function carregarPartida({
  nivellId = obtenirNivellInicial(),
  iniciar = false,
} = {}) {
  elementsPantalles.botoIniciar.disabled = true;
  try {
    const resposta = await fetch(`/api/nivell/${nivellId}`);
    if (!resposta.ok) {
      throw new Error("No s'ha pogut carregar el nivell");
    }
    const nivell = await resposta.json();

    estatPartida.nivellId = nivell.id;
    estatPartida.nomNivell = nivell.nom;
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
    estatPartida.pantalla = iniciar ? PANTALLA_JOC : PANTALLA_INICI;
    estatPartida.teclesPremudes.clear();
    estatPartida.puntuacioFinal = 0;
    reiniciarFormulariRanking();

    canvas.width = nivell.ample * MIDA_CASELLA;
    canvas.height = nivell.alt * MIDA_CASELLA;

    actualitzarSelectorNivell(nivell.id);
    actualitzarDetallNivell(nivell);
    reiniciarTemps({ congelat: !iniciar });
    mostrarPantalla(estatPartida.pantalla);
    actualitzarHudPartida(performance.now());

    if (!bucleIniciat) {
      bucleIniciat = true;
      requestAnimationFrame(buclePrincipal);
    }
  } catch (error) {
    console.error(error);
    elementsPantalles.detallNivell.textContent =
      "No s'ha pogut carregar el nivell. Torna-ho a provar.";
  } finally {
    elementsPantalles.botoIniciar.disabled = false;
  }
}

function pausarPartida() {
  if (
    estatPartida.pantalla !== PANTALLA_JOC ||
    estatPartida.estat !== ESTAT_JUGANT
  ) {
    return;
  }

  const ara = performance.now();
  estatPartida.iniciPausa = ara;
  estatPartida.instantFi = ara;
  estatPartida.teclesPremudes.clear();
  estatPartida.pantalla = transicionarPantalla(
    estatPartida.pantalla,
    "pausar"
  );
  mostrarPantalla(PANTALLA_PAUSA);
}

function reprendrePartida() {
  if (estatPartida.pantalla !== PANTALLA_PAUSA) {
    return;
  }

  const ara = performance.now();
  const duradaPausa = ara - (estatPartida.iniciPausa ?? ara);
  estatPartida.inici += duradaPausa;
  if (estatPartida.soroll) {
    estatPartida.soroll.inici += duradaPausa;
  }
  estatPartida.iniciPausa = null;
  estatPartida.instantFi = null;
  estatPartida.últimMovimentJugador = ara;
  estatPartida.últimMovimentVigilants = ara;
  estatPartida.teclesPremudes.clear();
  estatPartida.pantalla = transicionarPantalla(
    estatPartida.pantalla,
    "reprendre"
  );
  mostrarPantalla(PANTALLA_JOC);
}

function actualitzarPantallaFi() {
  const dades = obtenirDadesActuals(
    estatPartida.instantFi ?? performance.now()
  );
  const victoria = estatPartida.estat === ESTAT_VICTORIA;

  estatPartida.puntuacioFinal = dades.punts;
  elementsPantalles.etiquetaFi.textContent = victoria
    ? "Missió complerta"
    : "Fi de la partida";
  elementsPantalles.titolFi.textContent = victoria
    ? "Has escapat amb el botí"
    : "T'han enxampat";
  elementsPantalles.textFi.textContent = victoria
    ? "Has recollit totes les obres i has arribat a la sortida."
    : "Un vigilant t'ha detectat abans de sortir del museu.";
  elementsPantalles.fiObres.textContent = dades.obres;
  elementsPantalles.fiTemps.textContent = dades.temps;
  elementsPantalles.fiDeteccions.textContent = String(estatPartida.deteccions);
  elementsPantalles.fiPunts.textContent = String(dades.punts);

  reiniciarFormulariRanking();
  mostrarFormulariRanking(victoria);
  if (victoria) {
    elementsPantalles.estatRanking.textContent =
      "Escriu el teu nom per desar la puntuació.";
  }
  mostrarPantalla(PANTALLA_FI);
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
    estatPartida.teclesPremudes.clear();
    estatPartida.estat = estat;
    estatPartida.pantalla = transicionarPantalla(
      estatPartida.pantalla,
      "finalitzar"
    );
    actualitzarPantallaFi();
    return;
  }
  estatPartida.estat = estat;
}

async function desarPuntuacioRanking(event) {
  event.preventDefault();
  if (
    estatPartida.estat !== ESTAT_VICTORIA ||
    estatPartida.rankingDesat ||
    estatPartida.desantRanking
  ) {
    return;
  }

  const validacio = validarEntradaRanking({
    nom: elementsPantalles.nomRanking.value,
    puntuacio: estatPartida.puntuacioFinal,
  });
  if (!validacio.valid) {
    elementsPantalles.estatRanking.textContent = validacio.errors[0];
    elementsPantalles.estatRanking.dataset.tipus = "error";
    elementsPantalles.nomRanking.focus();
    return;
  }

  estatPartida.desantRanking = true;
  elementsPantalles.botoDesarRanking.disabled = true;
  elementsPantalles.nomRanking.disabled = true;
  elementsPantalles.estatRanking.textContent = "Desant la puntuació...";
  elementsPantalles.estatRanking.dataset.tipus = "";

  try {
    const resposta = await fetch("/api/ranking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validacio.valor),
    });
    if (!resposta.ok) {
      throw new Error("Error en desar");
    }
    estatPartida.rankingDesat = true;
    elementsPantalles.estatRanking.textContent =
      "Puntuació desada al rànquing.";
    elementsPantalles.estatRanking.dataset.tipus = "ok";
    await carregarRanking();
  } catch (error) {
    console.error(error);
    estatPartida.desantRanking = false;
    elementsPantalles.botoDesarRanking.disabled = false;
    elementsPantalles.nomRanking.disabled = false;
    elementsPantalles.estatRanking.textContent =
      "No s'ha pogut desar la puntuació. Torna-ho a provar.";
    elementsPantalles.estatRanking.dataset.tipus = "error";
    elementsPantalles.nomRanking.focus();
    return;
  }

  estatPartida.desantRanking = false;
}

function obtenirDadesActuals(ara) {
  const instant = estatPartida.instantFi ?? ara;
  return obtenirDadesHud({
    obresRecollides:
      estatPartida.obresInicials - estatPartida.obresPendents.length,
    totalObres: estatPartida.obresInicials,
    inici: estatPartida.inici,
    ara: instant,
    monedes: estatPartida.monedes,
    deteccions: estatPartida.deteccions,
  });
}

function actualitzarHudPartida(ara) {
  actualitzarHud(elementsHud, obtenirDadesActuals(ara));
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
  if (
    estatPartida.pantalla === PANTALLA_JOC &&
    estatPartida.estat === ESTAT_JUGANT
  ) {
    actualitzarJugador(ara);
    if (!hiHaPeriodeGracia(estatPartida.inici, ara)) {
      actualitzarVigilants(ara);
    }
  }
  if (
    estatPartida.pantalla === PANTALLA_JOC &&
    estatPartida.soroll &&
    !esSorollActiu(estatPartida.soroll, ara)
  ) {
    estatPartida.soroll = null;
  }
  actualitzarHudPartida(ara);
  dibuixar();
  requestAnimationFrame(buclePrincipal);
}

window.addEventListener("keydown", (esdeveniment) => {
  const teclaPausa =
    esdeveniment.key === "p" ||
    esdeveniment.key === "P" ||
    esdeveniment.key === "Escape";

  if (teclaPausa) {
    if (
      estatPartida.pantalla === PANTALLA_JOC ||
      estatPartida.pantalla === PANTALLA_PAUSA
    ) {
      esdeveniment.preventDefault();
      if (!esdeveniment.repeat) {
        if (estatPartida.pantalla === PANTALLA_JOC) {
          pausarPartida();
        } else {
          reprendrePartida();
        }
      }
    }
    return;
  }

  if (esdeveniment.code === "Space" || esdeveniment.key === " ") {
    if (estatPartida.pantalla !== PANTALLA_JOC) {
      return;
    }
    esdeveniment.preventDefault();
    if (!esdeveniment.repeat) {
      llançarMonedaPartida(performance.now());
    }
    return;
  }

  if (estatPartida.pantalla !== PANTALLA_JOC) {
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

elementsPantalles.selectorNivells.addEventListener("click", (esdeveniment) => {
  const boto = esdeveniment.target.closest("[data-nivell]");
  if (!boto) {
    return;
  }
  carregarPartida({ nivellId: Number(boto.dataset.nivell) });
});

elementsPantalles.botoIniciar.addEventListener("click", () => {
  carregarPartida({ nivellId: estatPartida.nivellId, iniciar: true });
});

elementsPantalles.botoReprendre.addEventListener("click", reprendrePartida);

elementsPantalles.botoReiniciarPausa.addEventListener("click", () => {
  carregarPartida({ nivellId: estatPartida.nivellId, iniciar: true });
});

elementsPantalles.botoIniciPausa.addEventListener("click", () => {
  carregarPartida({ nivellId: estatPartida.nivellId, iniciar: false });
});

elementsPantalles.botoReiniciarFi.addEventListener("click", () => {
  carregarPartida({ nivellId: estatPartida.nivellId, iniciar: true });
});

elementsPantalles.botoSeguent.addEventListener("click", () => {
  carregarPartida({
    nivellId: Math.min(NIVELL_MAXIM, estatPartida.nivellId + 1),
    iniciar: true,
  });
});

elementsPantalles.botoIniciFi.addEventListener("click", () => {
  carregarPartida({ nivellId: estatPartida.nivellId, iniciar: false });
});

elementsPantalles.formulariRanking.addEventListener(
  "submit",
  desarPuntuacioRanking
);

carregarPartida({ nivellId: obtenirNivellInicial() });
carregarRanking();
