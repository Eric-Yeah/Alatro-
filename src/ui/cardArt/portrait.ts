import type { Suit } from '../../core/types';
import { COURT_ART, COURT_ART_H, COURT_ART_W, type CourtId } from '../../data/cardArt/courtArt';
import { CARD_BASE, type SuitColors } from '../../data/cardArt/cardPalettes';
import { COURT_WINDOW as WIN } from '../../data/cardArt/cardGlyphs';
import type { PixelBuffer } from './pixelBuffer';

// Bildkarten J, Q, K: klassisches Spielkartenmuster (gemeinfreie Vorlage, siehe courtArt.ts) in den Farben der Palette.

export type Court = 'J' | 'Q' | 'K';

/** Liegt die Kartenfarbe nah am Gold, braucht die Stickerei ein helleres Gold */
const nearGold = (c: number) => [16, 8, 0].reduce((n, k) => n + Math.abs(((c >> k) & 255) - ((CARD_BASE.courtGold >> k) & 255)), 0) < 110;

/** Zeichnet Rahmen und Doppelfigur in einen Puffer mit COURT_RES facher Auflösung */
export function drawPortrait(buf: PixelBuffer, court: Court, suit: Suit, s: SuitColors) {
  const colors = [CARD_BASE.face, CARD_BASE.ink, s.main, CARD_BASE.courtSteel, nearGold(s.main) ? CARD_BASE.courtGoldLight : CARD_BASE.courtGold];
  const art = COURT_ART[`${suit}${court}` as CourtId];
  buf.strokeRect(WIN.x - 1, WIN.y - 1, COURT_ART_W + 2, COURT_ART_H + 2, CARD_BASE.ink);
  for (let i = 0; i < art.length; i++) {
    const v = art.charCodeAt(i) - 97, y = Math.floor(i / (COURT_ART_W / 2)), x = (i % (COURT_ART_W / 2)) * 2;
    [Math.floor(v / 5), v % 5].forEach((c, k) => {
      buf.set(WIN.x + x + k, WIN.y + y, colors[c]);
      buf.set(WIN.x + COURT_ART_W - 1 - x - k, WIN.y + COURT_ART_H - 1 - y, colors[c]);
    });
  }
}
