export const MAX_ENTRADES_RANKING = 10;
export const NOM_MAXIM_RANKING = 20;

export function normalitzarNom(nom) {
  if (typeof nom !== "string") {
    return "";
  }
  return nom.trim();
}

export function esNomValid(nom) {
  const normalitzat = normalitzarNom(nom);
  return normalitzat.length > 0 && normalitzat.length <= NOM_MAXIM_RANKING;
}

export function normalitzarPuntuacio(puntuacio) {
  if (
    typeof puntuacio !== "number" ||
    !Number.isFinite(puntuacio) ||
    !Number.isInteger(puntuacio) ||
    puntuacio < 0
  ) {
    return null;
  }
  return puntuacio;
}

export function validarEntradaRanking(entrada) {
  const nom = normalitzarNom(entrada?.nom);
  const puntuacio = normalitzarPuntuacio(entrada?.puntuacio);
  const errors = [];

  if (nom.length === 0) {
    errors.push("El nom és obligatori.");
  } else if (nom.length > NOM_MAXIM_RANKING) {
    errors.push(`El nom no pot superar ${NOM_MAXIM_RANKING} caràcters.`);
  }

  if (puntuacio === null) {
    errors.push("La puntuació ha de ser un enter no negatiu.");
  }

  return {
    valid: errors.length === 0,
    errors,
    valor: errors.length === 0 ? { nom, puntuacio } : null,
  };
}

export function ordenarIRetallarRanking(entrades) {
  return [...entrades]
    .filter((entrada) => validarEntradaRanking(entrada).valid)
    .map((entrada) => validarEntradaRanking(entrada).valor)
    .sort((a, b) => b.puntuacio - a.puntuacio)
    .slice(0, MAX_ENTRADES_RANKING);
}

export function formatarEntradaRanking(entrada, index) {
  const validacio = validarEntradaRanking(entrada);
  if (!validacio.valid || !Number.isInteger(index) || index < 0) {
    return null;
  }

  return {
    posicio: index + 1,
    nom: validacio.valor.nom,
    puntuacio: validacio.valor.puntuacio,
  };
}

export function formatarRanking(entrades) {
  if (!Array.isArray(entrades)) {
    return [];
  }
  return ordenarIRetallarRanking(entrades).map((entrada, index) =>
    formatarEntradaRanking(entrada, index)
  );
}
