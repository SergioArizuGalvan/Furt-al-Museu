import { calcularConeVisio, ESTAT_PERSECUCIO } from "./npc.js";

export function dibuixarConeVisio(ctx, mapa, vigilant, midaCasella, rang) {
  const caselles = calcularConeVisio(mapa, vigilant, rang);

  ctx.save();
  ctx.fillStyle =
    vigilant.estat === ESTAT_PERSECUCIO
      ? "rgba(220, 38, 38, 0.18)"
      : "rgba(249, 115, 22, 0.14)";

  for (const casella of caselles) {
    ctx.fillRect(
      casella.x * midaCasella,
      casella.y * midaCasella,
      midaCasella,
      midaCasella
    );
  }

  ctx.restore();
  return caselles;
}
