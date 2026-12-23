import { ART_H, ART_W, ART_X, ART_Y, FINE, RARITY_FRAME, TILE_CORNER, TILE_H, TILE_W } from '../data/jokerArt';
import { FinePix } from './finePix';
import type { Sprite } from './jokerKit';
import { Pix, ramp } from './jokerPix';
import { SPRITES } from './jokerSprites';
import { insetArt, paperCard } from './paper';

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

/**
 * Ganze Karte in feinen Bildpunkten: weißes Papier wie bei den Spielkarten, Motiv mit runden Ecken in einer Linie in der
 * Farbe der Seltenheit, darunter freies Papier für den Namen.
 */
export function jokerTilePix(defId: string, rarity: string): Pix {
  const fr = RARITY_FRAME[rarity] ?? RARITY_FRAME.common, k = FINE.k;
  const W = TILE_W * k, H = TILE_H * k, R = TILE_CORNER * k;
  const t = new Pix(W, H);
  paperCard(t, W, H, R);
  insetArt(t, fineArt(defId), ART_X * k, ART_Y * k, FINE.artR, FINE.line, fr.base);
  return t;
}
