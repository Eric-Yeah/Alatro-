import type { Suit } from '../../core/types';
import { COURT_FIGURE as FIG, COURT_WINDOW as WIN } from '../../data/cardArt/cardGlyphs';
import { CARD_BASE, type SuitColors } from '../../data/cardArt/cardPalettes';
import { FIGURES, HEADS, MOTIFS, type Court, type CourtId, type ItemKind } from '../../data/cardArt/courtSprites';
import { PixelBuffer } from './pixelBuffer';

// Doppelfiguren der Bildkarten im Stil klassischer Spielkarten: flache Farben ohne Schattierung (Kartenfarbe, Gold,
// Graublau, Weiß), feine Tintenlinien, gemusterte Gewänder. Die Figur wird um 180 Grad gedreht wiederholt, schräg geteilt.

type Shape = (x: number, y: number) => boolean;

const ell = (cx: number, cy: number, rx: number, ry: number): Shape => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const poly = (...p: number[]): Shape => (x, y) => {
  let on = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) on = !on;
  }
  return on;
};
const any = (...s: Shape[]): Shape => (x, y) => s.some((f) => f(x, y));
const cut = (a: Shape, b: Shape): Shape => (x, y) => a(x, y) && !b(x, y);

/** Form in einer Farbe (oder Farbe je Pixel) mit Tintenkontur */
function draw(buf: PixelBuffer, s: Shape, color: number | ((x: number, y: number) => number)) {
  // Maske einmal berechnen (ein Pixel Rand), dann nur noch nachschlagen. Unterhalb der Teilung wird nichts gebraucht.
  const W = buf.w + 2, H = Math.min(buf.h, FIG.bottom) + 2, m = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (s(x - 0.5, y - 0.5)) m[y * W + x] = 1;
  for (let y = 0; y < H - 2; y++) for (let x = 0; x < buf.w; x++) {
    const i = (y + 1) * W + x + 1;
    if (m[i]) buf.set(x, y, typeof color === 'number' ? color : color(x, y));
    else if (m[i - 1] || m[i + 1] || m[i - W] || m[i + W]) buf.set(x, y, CARD_BASE.ink);
  }
}

/** Liegt die Kartenfarbe nah am Gold, braucht die Stickerei ein helleres Gold */
const nearGold = (c: number) => [16, 8, 0].reduce((n, k) => n + Math.abs(((c >> k) & 255) - ((CARD_BASE.courtGold >> k) & 255)), 0) < 110;

interface Inks { ink: number; white: number; main: number; gold: number; steel: number }

/** Gewand: Mittelbahn, Borten und Ärmel mit Stickerei des Elements */
function robe(buf: PixelBuffer, court: Court, suit: Suit, c: Inks) {
  const T = FIG.shoulder, cx = FIG.x, motif = MOTIFS[suit];
  const body: Shape = (x, y) => y > T && Math.abs(x - cx) < Math.min(FIG.half, 8 + (y - T) * 2.6);
  const stitched = (x: number, y: number, on: number, off: number) => (motif[((y % 9) + 9) % 9]?.[(((x + (Math.floor(y / 9) % 2) * 4) % 9) + 9) % 9] === '#' ? on : off);
  draw(buf, body, (x, y) => {
    const dx = x + 0.5 - cx, u = Math.floor(Math.abs(dx)), v = y - T;
    // Mittelbahn: Rauten zwischen Tintenlinien
    const mid = court === 'Q' ? 6 : 4;
    if (u < mid) {
      if (court === 'Q') return (u + v) % 4 === 0 || (u - v + 80) % 4 === 0 ? c.ink : (u + v) % 8 < 4 ? c.gold : c.white;
      const k = Math.abs(((v + 60) % 10) - 5) + u;
      return k === 5 ? c.ink : k < 3 ? c.main : k < 5 ? c.gold : c.white;
    }
    if (u === mid) return c.ink;
    // Borte, die schräg nach außen läuft
    const b = u - mid - Math.floor(v * 0.35);
    if (b <= 4) {
      if (court === 'K') return b === 4 ? c.ink : (y + (u >> 1) * 3) % 5 === 0 && u % 2 === 0 ? c.ink : c.white; // Hermelin
      if (court === 'Q') return b === 4 || b === 0 ? c.ink : y % 4 < 2 ? c.gold : c.main;
      return b === 4 || b === 1 ? c.ink : b < 1 ? ((x + y) % 5 === 0 ? c.gold : c.main) : y % 6 < 3 ? c.white : c.steel;
    }
    // Ärmelsaum außen: Streifen
    const e = FIG.half - 1 - u;
    if (v > 7 && e < 5) return e === 4 ? c.ink : (y + (court === 'J' ? 0 : e)) % 4 < 1 ? c.ink : court === 'Q' ? c.steel : c.gold;
    // Ärmel: Jack zweifarbig geteilt wie ein Wappenrock
    if (court === 'J' && dx > 0) return stitched(x, y, c.gold, c.steel);
    return stitched(x, y, court === 'Q' ? c.white : c.gold, c.main);
  });
  // Kragen
  if (court === 'J') draw(buf, (x, y) => Math.abs(y - T - 1) < 2 && Math.abs(x - cx) < 9, (x) => (x % 3 === 0 ? c.ink : c.white));
}

/** Gegenstand am Rand mit Hand darüber */
function drawItem(buf: PixelBuffer, kind: ItemKind, x: number, c: Inks) {
  const T = FIG.shoulder, handY = T + 11, rod = (w: number, top: number, col: number) => draw(buf, poly(x - w, top, x + w, top, x + w, handY + 9, x - w, handY + 9), col);
  const ring = (y: number, r: number, n: number, depth: number): Shape => (px, py) => Math.hypot(px - x, py - y) <= r * (1 - depth + depth * Math.cos(Math.atan2(py - y, px - x) * n));
  switch (kind) {
    case 'schwert':
      draw(buf, poly(x - 2, 13, x, 9, x + 2, 13, x + 2, handY, x - 2, handY), (px) => (px < x ? c.white : c.steel));
      draw(buf, poly(x - 6, handY - 6, x + 6, handY - 6, x + 6, handY - 3, x - 6, handY - 3), c.gold);
      break;
    case 'axt':
      rod(1, 11, c.gold);
      draw(buf, cut(ell(x, 20, 8, 7), any(ell(x, 9.5, 6.5, 6), ell(x, 30.5, 6.5, 6))), (px) => ((px - x) % 4 === 0 ? c.white : c.steel));
      draw(buf, poly(x - 1, 11, x + 1, 11, x + 1, 30, x - 1, 30), c.gold);
      break;
    case 'flammenstab':
      rod(1, 20, c.gold);
      draw(buf, poly(x, 9, x + 3, 14, x + 5, 12, x + 5, 19, x + 2, 23, x - 2, 23, x - 5, 19, x - 4, 13, x - 2, 15), c.main);
      draw(buf, poly(x, 15, x + 2, 19, x, 22, x - 2, 19), c.gold);
      break;
    case 'hirschstab':
      rod(1, 18, c.gold);
      draw(buf, any(poly(x - 1, 21, x - 6, 15, x - 6, 9, x - 4, 9, x - 4, 14, x + 1, 19), poly(x + 1, 21, x + 6, 15, x + 6, 9, x + 4, 9, x + 4, 14, x - 1, 19), poly(x - 1, 11, x + 1, 11, x + 1, 20, x - 1, 20)), c.steel);
      draw(buf, ell(x, 22, 2.6, 2.6), c.main);
      break;
    case 'nachtlilie':
      rod(0.6, 20, c.steel);
      draw(buf, poly(x - 5, 10, x - 2, 14, x, 9, x + 2, 14, x + 5, 10, x + 4, 19, x, 23, x - 4, 19), (px) => (Math.abs(px + 0.5 - x) < 1 ? c.gold : c.main));
      draw(buf, poly(x, 34, x + 5, 28, x + 4, 33), c.steel);
      break;
    case 'rose':
      rod(0.6, 20, c.steel);
      draw(buf, ring(16, 6.5, 5, 0.12), c.main); draw(buf, ring(16, 3.4, 5, 0.12), c.white); draw(buf, ell(x, 16, 1, 1), c.gold);
      draw(buf, poly(x, 34, x - 5, 28, x - 4, 33), c.steel);
      break;
    case 'farn':
      rod(0.6, 12, c.steel);
      for (const [y, r] of [[25, 6], [19, 5], [13, 3]]) draw(buf, any(poly(x, y + 3, x - r, y - 1, x - r, y - 3, x, y), poly(x, y + 3, x + r, y - 1, x + r, y - 3, x, y)), c.main);
      break;
    case 'sonnenblume':
      rod(0.6, 20, c.steel);
      draw(buf, ring(17, 7, 8, 0.16), c.gold); draw(buf, ell(x, 17, 2.8, 2.8), (px, py) => ((px + py) % 2 ? c.ink : c.main));
      draw(buf, poly(x, 34, x - 5, 28, x - 4, 33), c.steel);
      break;
    case 'hellebarde':
      rod(1, 16, c.gold);
      draw(buf, any(poly(x, 8, x + 2, 15, x - 2, 15), poly(x - 1, 17, x + 6, 15, x + 6, 26, x - 1, 24), poly(x + 1, 18, x - 5, 20.5, x + 1, 23)), c.steel);
      break;
    case 'fackel':
      rod(1, 22, c.steel);
      draw(buf, poly(x - 3, 20, x + 3, 20, x + 1.5, 27, x - 1.5, 27), c.gold);
      draw(buf, poly(x + 1, 8, x + 4, 15, x + 3, 19, x - 3, 19, x - 4, 14, x - 1, 13), c.main);
      break;
    case 'blattstab':
      rod(1, 16, c.gold);
      draw(buf, poly(x, 8, x + 5, 14, x + 3, 20, x, 23, x - 3, 20, x - 5, 14), (px, py) => (Math.abs(px + 0.5 - x) < 1 || (py + Math.abs(px - x)) % 4 === 0 ? c.ink : c.main));
      break;
    case 'schluessel':
      rod(1, 18, c.gold);
      draw(buf, cut(ell(x, 14, 5, 5), ell(x, 14, 2.2, 2.2)), c.gold);
      draw(buf, poly(x, 26, x + 5, 26, x + 5, 29, x, 29), c.gold); draw(buf, poly(x, 31, x + 4, 31, x + 4, 33, x, 33), c.gold);
      break;
  }
  // Faust mit Manschette
  draw(buf, poly(x - 4, handY + 4, x + 4, handY + 4, x + 5, handY + 8, x - 5, handY + 8), c.gold);
  draw(buf, any(ell(x, handY + 1, 4, 3.4), poly(x - 3, handY, x + 3, handY, x + 3, handY + 4, x - 3, handY + 4)), (px, py) => (py === handY + 1 && px > x - 2 ? c.ink : c.white));
}

/** Ganze Bildkarte ohne Index: Rahmen, obere Figur, gedrehte untere Figur, schräge Teilung */
export function drawPortrait(buf: PixelBuffer, court: Court, suit: Suit, s: SuitColors) {
  const f = FIGURES[`${suit}${court}` as CourtId];
  const c: Inks = { ink: CARD_BASE.ink, white: CARD_BASE.face, main: s.main, gold: nearGold(s.main) ? CARD_BASE.courtGoldLight : CARD_BASE.courtGold, steel: CARD_BASE.courtSteel };
  const half = new PixelBuffer(buf.w, buf.h);
  robe(half, court, suit, c);
  const grid = HEADS[court].map((r) => (f.flip ? [...r].reverse().join('') : r));
  const hair = { gold: c.gold, steel: c.steel, white: c.white, wood: CARD_BASE.courtWood }[f.hair];
  half.blit(grid, FIG.x - 11 - (f.flip ? 1 : 0), FIG.y, { k: c.ink, w: c.white, h: hair, g: c.gold, a: s.main, s: c.steel, m: CARD_BASE.courtMouth });
  drawItem(half, f.item, FIG.x + FIG.itemX * (f.flip ? -1 : 1), c);

  buf.strokeRect(WIN.x, WIN.y, WIN.w, WIN.h, c.ink);
  const cx = buf.w / 2, cy = buf.h / 2, turned = half.rotated180();
  for (let y = 0; y < buf.h; y++) for (let x = 0; x < buf.w; x++) {
    const side = y + 0.5 - cy + (x + 0.5 - cx) * FIG.slope * (f.flip ? -1 : 1);
    const px = (side < 0 ? half : turned).get(x, y);
    if (px !== null) buf.set(x, y, px);
    // Schärpe an der Teilung
    if (Math.abs(x + 0.5 - cx) < FIG.half && Math.abs(side) < 3) buf.set(x, y, Math.abs(side) > 2 ? c.ink : (side < 0 ? x : buf.w - 1 - x) % 6 < 2 ? c.main : c.gold);
  }
}
