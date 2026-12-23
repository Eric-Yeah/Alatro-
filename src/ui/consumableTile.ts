import { CONSUMABLE_BY_ID, type ConsumableType } from '../data/consumables';
import { CART_H, CART_W, CART_X, CART_Y, CMARK_R, CMARK_Y, CONSUMABLE_FRAMES, CT_CORNER, CT_H, CT_W } from '../data/consumableArt';
import { FINE, JOKER_PAPER } from '../data/jokerArt';
import { FinePix } from './finePix';
import { starPts } from './jokerKit';
import { insetArt, paperCard, roundRect } from './paper';
import { Pix, type Color } from './jokerPix';
import { CONSUMABLE_SPRITES } from './consumableSprites';

// Setzt aus Motiv und Papier die ganze Consumable Karte zusammen. Rein und ohne DOM, je Karte eine eigene Zeichnung.

export function hasConsumableSprite(defId: string): boolean {
  return defId in CONSUMABLE_SPRITES;
}

/** Motiv einer Karte allein (40 mal 40). */
export function consumableArtPix(defId: string): Pix {
  const p = new Pix(CART_W, CART_H).fill(0x14122a);
  const fn = CONSUMABLE_SPRITES[defId];
  if (fn) fn(p);
  else {
    p.vgrad(0, 0, p.w, p.h, [0x1c2352, 0x3a2a78, 0x1c2352]);
    p.text('?', 19, 17, 0xfff3d1);
  }
  return p;
}

/** Motiv in feinen Bildpunkten, so wie es auf der Karte steht */
function fineConsumableArt(defId: string): Pix {
  const p = new FinePix(CART_W, CART_H);
  p.fill(0x14122a);
  CONSUMABLE_SPRITES[defId]?.(p);
  return p.fine;
}

/** Zeichen der Art auf der runden Marke: Stern, Kolben, Mond */
function markGlyph(p: Pix, type: ConsumableType, cx: number, cy: number, base: Color) {
  const c = 0xffffff;
  if (type === 'sternbild') p.poly(starPts(cx + 0.5, cy + 0.6, 3.3, 1.4, 5), c);
  else if (type === 'elixier') {
    p.poly([cx - 0.5, cy - 2.5, cx + 1.5, cy - 2.5, cx + 1.5, cy - 0.5, cx + 3.5, cy + 3.5, cx - 2.5, cy + 3.5, cx - 0.5, cy - 0.5], c);
    p.line(cx - 1.5, cy - 3, cx + 2, cy - 3, c, 0.5);
  } else {
    p.disc(cx, cy, 2.9, c);
    p.disc(cx + 1.4, cy - 0.9, 2.4, base);
  }
}

/**
 * Ganze Karte in feinen Bildpunkten: weißes Papier wie bei den Jokers, dazu eine feine Zierlinie am Rand und eine runde
 * Marke mit dem Zeichen der Art auf der Unterkante des Motivs. Der Name steht als Text darunter (ConsumableView).
 */
export function consumableTilePix(defId: string): Pix {
  const type: ConsumableType = CONSUMABLE_BY_ID[defId]?.type ?? 'sternbild';
  const f = CONSUMABLE_FRAMES[type], k = FINE.k;
  const card = new FinePix(CT_W, CT_H), t = card.fine;
  paperCard(t, t.w, t.h, CT_CORNER * k);
  roundRect(t, 4, 4, t.w - 8, t.h - 8, CT_CORNER * k - 4, f.trim);
  roundRect(t, 5, 5, t.w - 10, t.h - 10, CT_CORNER * k - 5, JOKER_PAPER.face);
  insetArt(t, fineConsumableArt(defId), CART_X * k, CART_Y * k, FINE.artR, FINE.line, f.base);
  const cx = CT_W / 2 - 0.5;
  card.disc(cx, CMARK_Y, CMARK_R + 0.9, JOKER_PAPER.face);
  card.disc(cx, CMARK_Y, CMARK_R, f.base);
  markGlyph(card, type, cx, CMARK_Y, f.base);
  return t;
}
