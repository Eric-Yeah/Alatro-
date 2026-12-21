import { Graphics } from 'pixi.js';
import { EMBLEM as E, EMBLEM_COLORS, type EmblemKind } from '../data/emblems';

/** Gehört der Punkt (Abstand zur Mitte) zum Motiv? */
function motif(kind: EmblemKind, x: number, y: number): boolean {
  const r = Math.hypot(x, y);
  switch (kind) {
    case 'small': return r < E.moon && Math.hypot(x - 3, y + 1.5) > 5.2;
    case 'big': return r < E.moon && x >= -0.5;
    // Finsternis: Ring mit Strahlen
    case 'boss': return r < E.moon ? r > 4.2 : Math.abs(x) < 1 || Math.abs(y) < 1;
    // Kolben: Hals und Bauch
    case 'shop': return (y > -6.5 && y < -0.5 && Math.abs(x) < 2) || (y >= -0.5 && y < 5.5 && Math.abs(x) < (y + 3) * 0.8);
  }
}

/** Zeichnet das Emblem mit der Mitte im Ursprung in ein Graphics */
export function drawEmblem(g: Graphics, kind: EmblemKind, size: number): Graphics {
  const c = EMBLEM_COLORS[kind], cell = size / E.px, mid = (E.px - 1) / 2;
  g.clear();
  for (let j = 0; j < E.px; j++) for (let i = 0; i < E.px; i++) {
    const x = i - mid, y = j - mid, r = Math.hypot(x, y);
    if (r > E.rim) continue;
    const color = r > E.ring ? E.rimColor : r > E.field ? c.light : motif(kind, x, y) ? (y > 0.5 ? c.extra : c.light) : c.field;
    g.rect((i - E.px / 2) * cell, (j - E.px / 2) * cell, cell + 0.3, cell + 0.3).fill(color);
  }
  return g;
}
