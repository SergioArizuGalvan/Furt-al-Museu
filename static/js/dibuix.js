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

export function dibuixarOnaSoroll(ctx, soroll, ara, midaCasella) {
  if (!soroll) {
    return 0;
  }

  const transcorregut = Math.min(
    1,
    Math.max(0, (ara - soroll.inici) / soroll.duracio)
  );
  const centreX = (soroll.x + 0.5) * midaCasella;
  const centreY = (soroll.y + 0.5) * midaCasella;
  const radi = soroll.radi * midaCasella * (0.25 + 0.75 * transcorregut);

  ctx.save();
  ctx.globalAlpha = 1 - transcorregut;
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radi, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  return radi;
}
