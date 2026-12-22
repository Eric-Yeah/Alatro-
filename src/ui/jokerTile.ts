import { ART_H, ART_W, ART_X, ART_Y, FINE, JOKER_PAPER, RARITY_FRAME, TILE_CORNER, TILE_H, TILE_W } from '../data/jokerArt';
import { FinePix } from './finePix';
import type { Sprite } from './jokerKit';
import { Pix, ramp } from './jokerPix';
import { SPRITES } from './jokerSprites';

// Setzt aus Motiv, Rahmen und Namensband die ganze Joker Karte zusammen.
// Rein und ohne DOM, die Textur daraus baut jokerArt.ts, Vorschaubilder baut tools/jokersheet.ts.

/** Platzhalter für Jokers ohne eigenes Motiv: Sternkarte mit Fragezeichen. */
const FALLBACK: Sprite = (p) => {
  p.vgrad(0, 0, p.w, p.h, [0x1c2352, 0x3a2a78, 0x1c2352]);
  p.ball(23, 24, 10, ramp(0x8a52d0));
  p.text('?', 21, 21, 0xfff3d1);
};

export function hasJokerSprite(defId: string): boolean {
  return defId in SPRITES;
}

/** Motiv eines Jokers allein (46 mal 52). */
export function jokerArtPix(defId: string): Pix {
  const p = new Pix(ART_W, ART_H).fill(0x14122a);
  (SPRITES[defId] ?? FALLBACK)(p);
  return p;
}

/** Motiv in feinen Bildpunkten, so wie es auf der Karte steht. */
export function fineArt(defId: string): Pix {
  const p = new FinePix(ART_W, ART_H);
  p.fill(0x14122a);
  (SPRITES[defId] ?? FALLBACK)(p);
  return p.fine;
}

/** Liegt der Bildpunkt in einem Rechteck mit runden Ecken? */
function roundInside(i: number, j: number, w: number, h: number, r: number): boolean {
  const cx = i < r ? r - 0.5 - i : i >= w - r ? i - (w - r) + 0.5 : 0;
  const cy = j < r ? r - 0.5 - j : j >= h - r ? j - (h - r) + 0.5 : 0;
  return cx * cx + cy * cy <= r * r;
}

function roundRect(p: Pix, x: number, y: number, w: number, h: number, r: number, c: number) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (roundInside(i, j, w, h, r)) p.set(x + i, y + j, c);
}

/**
 * Ganze Karte in feinen Bildpunkten: weißes Papier wie bei den Spielkarten, Motiv mit runden Ecken in einer Linie in der
 * Farbe der Seltenheit, darunter freies Papier für den Namen.
 */
export function jokerTilePix(defId: string, rarity: string): Pix {
  const fr = RARITY_FRAME[rarity] ?? RARITY_FRAME.common, k = FINE.k;
  const W = TILE_W * k, H = TILE_H * k, R = TILE_CORNER * k;
  const t = new Pix(W, H);
  roundRect(t, 0, 0, W, H, R, JOKER_PAPER.edge);
  roundRect(t, 1, 1, W - 2, H - 2, R - 1, JOKER_PAPER.face);
  const x = ART_X * k, y = ART_Y * k, w = ART_W * k, h = ART_H * k, line = FINE.line;
  roundRect(t, x - line, y - line, w + 2 * line, h + 2 * line, FINE.artR + line, fr.base);
  const art = fineArt(defId);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (roundInside(i, j, w, h, FINE.artR)) t.set(x + i, y + j, art.data[j * w + i]);
  return t;
}
