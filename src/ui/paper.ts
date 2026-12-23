import { JOKER_PAPER } from '../data/jokerArt';
import { Pix, type Color } from './jokerPix';

// Papier Bausteine für alle Karten im neuen Stil (Jokers, Consumables, Packs, Vouchers): runde Flächen und eingesetzte Motive.

/** Liegt der Bildpunkt in einem Rechteck mit runden Ecken? */
export function roundInside(i: number, j: number, w: number, h: number, r: number): boolean {
  const cx = i < r ? r - 0.5 - i : i >= w - r ? i - (w - r) + 0.5 : 0;
  const cy = j < r ? r - 0.5 - j : j >= h - r ? j - (h - r) + 0.5 : 0;
  return cx * cx + cy * cy <= r * r;
}

export function roundRect(p: Pix, x: number, y: number, w: number, h: number, r: number, c: Color) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (roundInside(i, j, w, h, r)) p.set(x + i, y + j, c);
}

/** Weiße Karte mit feiner Außenkante (Maße in Bildpunkten) */
export function paperCard(p: Pix, w: number, h: number, r: number) {
  roundRect(p, 0, 0, w, h, r, JOKER_PAPER.edge);
  roundRect(p, 1, 1, w - 2, h - 2, r - 1, JOKER_PAPER.face);
}

/** Motiv mit runden Ecken in einer farbigen Linie auf das Papier setzen */
export function insetArt(p: Pix, art: Pix, x: number, y: number, r: number, line: number, color: Color) {
  roundRect(p, x - line, y - line, art.w + 2 * line, art.h + 2 * line, r + line, color);
  for (let j = 0; j < art.h; j++) for (let i = 0; i < art.w; i++) if (roundInside(i, j, art.w, art.h, r)) p.set(x + i, y + j, art.data[j * art.w + i]);
}
