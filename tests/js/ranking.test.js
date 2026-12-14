import {
  MAX_ENTRADES_RANKING,
  NOM_MAXIM_RANKING,
  normalitzarNom,
  esNomValid,
  normalitzarPuntuacio,
  validarEntradaRanking,
  ordenarIRetallarRanking,
  formatarEntradaRanking,
  formatarRanking,
} from "./ranking.js";

const entradaValida = validarEntradaRanking({ nom: "  Laia  ", puntuacio: 450 });
const entradaNomLlarg = validarEntradaRanking({
  nom: "a".repeat(NOM_MAXIM_RANKING + 1),
  puntuacio: 10,
});
const entradaPuntuacioInvalida = validarEntradaRanking({
  nom: "Anna",
  puntuacio: -1,
});
const entradaPuntuacioDecimal = validarEntradaRanking({
  nom: "Anna",
  puntuacio: 1.5,
});

const ranking = formatarRanking([
  { nom: "Biel", puntuacio: 200 },
  { nom: "  Laia  ", puntuacio: 450 },
  { nom: "", puntuacio: 900 },
  { nom: "Pau", puntuacio: 200 },
  { nom: "Anna", puntuacio: 300.5 },
  { nom: "Marta", puntuacio: 300 },
]);

const rankingLlarg = formatarRanking(
  Array.from({ length: 12 }, (_, i) => ({ nom: `J${i + 1}`, puntuacio: (i + 1) * 10 }))
);

const resultats = {
  constants: {
    maxEntrades: MAX_ENTRADES_RANKING,
    nomMaxim: NOM_MAXIM_RANKING,
  },
  normalitzacioNom: normalitzarNom("  Nom  "),
  nomValid: esNomValid("Nom"),
  nomBuitInvalid: esNomValid("   "),
  nomLlargInvalid: esNomValid("a".repeat(21)),
  puntuacioValida: normalitzarPuntuacio(0),
  puntuacioNegativa: normalitzarPuntuacio(-1),
  puntuacioDecimal: normalitzarPuntuacio(2.3),
  entradaValida,
  entradaNomLlargErrors: entradaNomLlarg.errors,
  entradaPuntuacioInvalidaErrors: entradaPuntuacioInvalida.errors,
  entradaPuntuacioDecimalErrors: entradaPuntuacioDecimal.errors,
  ordenat: ordenarIRetallarRanking([
    { nom: "Biel", puntuacio: 200 },
    { nom: "Laia", puntuacio: 450 },
    { nom: "Marta", puntuacio: 300 },
  ]),
  formatEntrada: formatarEntradaRanking({ nom: "  Pau  ", puntuacio: 120 }, 0),
  formatEntradaInvalida: formatarEntradaRanking({ nom: "", puntuacio: 120 }, 0),
  ranking,
  rankingLlargLongitud: rankingLlarg.length,
  rankingLlargPrimer: rankingLlarg[0],
  rankingLlargUltim: rankingLlarg[rankingLlarg.length - 1],
  noArray: formatarRanking(null),
};

console.log(JSON.stringify(resultats));
