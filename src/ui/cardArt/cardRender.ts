import type { Rank, Suit } from '../../core/types';
import { CARD_BASE, CARD_PALETTES, type CardPaletteId, type SuitColors } from '../../data/cardArt/cardPalettes';
import { ACE, BACK, CARD_PX_H, CARD_PX_W, CARD_SHAPE, COURT_RES, INDEX_FONT, INDEX_POS, PIP_COL, PIP_LAYOUT, PIP_ROW, SUIT_PIP, SUIT_SMALL } from '../../data/cardArt/cardGlyphs';
import { mirrorEven } from './gridOps';
import { PixelBuffer, mirrorRows, mixColor, type ColorMap } from './pixelBuffer';
import { drawPortrait, type Court } from './portrait';

// Zeichnet Kartenvorderseiten und Rückseiten als Pixel Puffer (ohne DOM, testbar).
// Auflösung 82 mal 114 Pixel, Bildkarten doppelt so fein. Stil: schlichte weiße Karte, flache einfarbige Symbole, kleiner Index,
// Bildkarten mit gespiegelter Doppelfigur im dünnen Rahmen (portrait.ts).

export interface CardRenderOpts {
  /** Grundfarbe der Fläche (Enhancement), der weiße Rand bleibt */
  face?: number;
  /** Karte ohne Rang: statt Index und Pips ein Kristall */
  rankless?: boolean;
}

const COURT_BY_RANK: Partial<Record<Rank, Court>> = { 11: 'J', 12: 'Q', 13: 'K' };
const WHITE = 0xffffff;
const BLACK = 0x000000;

// ───────────────────────────────────────────── Karte und Index

/** Abstand eines Pixelmittelpunkts zum Rand der Karte (negativ innen), abgerundetes Rechteck */
function cardDistance(x: number, y: number): number {
  const W = CARD_PX_W, H = CARD_PX_H, R = CARD_SHAPE.radius;
  const px = x + 0.5 - W / 2, py = y + 0.5 - H / 2;
  const qx = Math.abs(px) - (W / 2 - R), qy = Math.abs(py) - (H / 2 - R);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - R;
}

/** Karten Grundform mit weich gerundeten Ecken, dunkler Kontur und weißem Rand */
export function drawBase(buf: PixelBuffer, face: number) {
  for (let y = 0; y < CARD_PX_H; y++) {
    for (let x = 0; x < CARD_PX_W; x++) {
      const d = cardDistance(x, y);
      if (d > 0) continue;
      if (d > -1) buf.set(x, y, CARD_BASE.outline);
      else if (d > -1 - CARD_SHAPE.border) buf.set(x, y, CARD_BASE.face);
      else buf.set(x, y, face);
    }
  }
}

const glyphMap = (color: number): ColorMap => ({ '#': color });

function indexLabel(rank: Rank): string {
  return rank === 14 ? 'A' : rank === 11 ? 'J' : rank === 12 ? 'Q' : rank === 13 ? 'K' : String(rank);
}

// ───────────────────────────────────────────── Farbsymbole

/** Maske eines Farbsymbols in der Größe w mal h (true = Pixel gehört zur Form) */
export function suitMask(suit: Suit, w: number, h: number): boolean[][] {
  const heart = (x: number, y: number) => (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0;
  const rows: boolean[][] = [];
  const bodyH = Math.round(h * 0.74);
  for (let j = 0; j < h; j++) {
    const row: boolean[] = [];
    for (let i = 0; i < w; i++) {
      const ux = ((i + 0.5) / w - 0.5) * 2; // -1 bis 1
      const vy = ((j + 0.5) / h - 0.5) * 2;
      let on = false;
      if (suit === 'D') {
        on = Math.abs(ux) + Math.abs(vy) <= 1;
      } else if (suit === 'H') {
        on = heart(ux * 1.17, 1.22 - ((j + 0.5) / h) * 2.3);
      } else if (suit === 'S') {
        if (j < bodyH) on = heart(ux * 1.3, -1.0 + ((j + 0.5) / bodyH) * 2.22);
        const t0 = bodyH * 0.68;
        if (!on && j >= t0) {
          const t = (j - t0) / (h - t0);
          on = Math.abs(ux) <= 0.09 + 0.6 * t ** 2.2;
        }
      } else {
        const r = 0.4;
        const disc = (cx: number, cy: number) => Math.hypot(ux - cx, vy - cy) <= r;
        on = disc(0, -0.44) || disc(-0.5, 0.14) || disc(0.5, 0.14) || (Math.abs(ux) <= 0.22 && vy > -0.2 && vy < 0.45);
        if (!on && vy > 0.3) {
          const t = (vy - 0.3) / 0.7;
          on = Math.abs(ux) <= 0.11 + 0.52 * t ** 2.4;
        }
      }
      row.push(on);
    }
    rows.push(row);
  }
  return rows;
}

/** Maske aus einem Zeichenraster (# gehört zur Form) */
function gridMask(rows: readonly string[]): boolean[][] {
  return rows.map((r) => [...r].map((c) => c === '#'));
}

/** Einfarbige Form aus einer Maske */
function flatShape(mask: boolean[][], color: number): PixelBuffer {
  const buf = new PixelBuffer(mask[0].length, mask.length);
  mask.forEach((r, y) => r.forEach((on, x) => { if (on) buf.set(x, y, color); }));
  return buf;
}

/** Große Form in drei harten Tönen (hell oben links, dunkel unten rechts) mit doppelter Kontur und Glanz */
function boldShape(mask: boolean[][], main: number, light: number, dark: number, outline: number, glint: readonly [number, number]): PixelBuffer {
  const h = mask.length, w = mask[0].length;
  const at = (x: number, y: number) => !!mask[y]?.[x];
  const buf = new PixelBuffer(w + 4, h + 4);
  for (let y = -2; y < h + 2; y++) for (let x = -2; x < w + 2; x++) {
    if (at(x, y)) buf.set(x + 2, y + 2, !at(x + 5, y + 3) ? dark : !at(x - 2, y - 2) ? light : main);
    else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) || at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) || at(x - 1, y - 1) || at(x + 1, y + 1) || at(x + 1, y - 1) || at(x - 1, y + 1)) buf.set(x + 2, y + 2, outline);
  }
  const gx = Math.round(w * glint[0]), gy = Math.round(h * glint[1]);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) if ((j < 5 || i < 2) && at(gx + i - (j >> 1), gy + j)) buf.set(gx + i - (j >> 1) + 2, gy + j + 2, WHITE);
  return buf;
}

/** Index oben links (Rang und kleines Farbsymbol) in einen eigenen Puffer */
function drawIndex(rank: Rank, suit: Suit, s: SuitColors): PixelBuffer {
  const b = new PixelBuffer(CARD_PX_W, CARD_PX_H);
  const m = glyphMap(s.main);
  const label = indexLabel(rank);
  if (label === '10') {
    b.blit(INDEX_FONT['1t'], INDEX_POS.rankX10, INDEX_POS.rankY, m);
    b.blit(INDEX_FONT['0t'], INDEX_POS.rankX10 + 4, INDEX_POS.rankY, m);
  } else {
    b.blit(INDEX_FONT[label], INDEX_POS.rankX, INDEX_POS.rankY, m);
  }
  b.blitBuffer(flatShape(gridMask(mirrorRows(SUIT_SMALL[suit])), s.main), INDEX_POS.suitX, INDEX_POS.suitY);
  return b;
}

function drawPips(buf: PixelBuffer, rank: Rank, suit: Suit, s: SuitColors) {
  const up = flatShape(gridMask(mirrorEven(SUIT_PIP[suit])), s.main), down = up.rotated180();
  for (const [col, row] of PIP_LAYOUT[rank] ?? []) buf.blitBuffer(row > PIP_ROW.mid ? down : up, PIP_COL[col], row);
}

// ───────────────────────────────────────────── Ass und Kristall

/** Ass: ein einzelnes großes Symbol in der Mitte */
function drawAce(buf: PixelBuffer, suit: Suit, s: SuitColors) {
  buf.blitBuffer(flatShape(suitMask(suit, ACE.w, ACE.h), s.main), (CARD_PX_W - ACE.w) >> 1, (CARD_PX_H - ACE.h) >> 1);
}

/** Kristall für Karten ohne Rang */
function drawGem(buf: PixelBuffer, color: number) {
  const mask = suitMask('D', ACE.w + 6, ACE.h + 20);
  const shape = boldShape(mask, color, mixColor(color, WHITE, 0.45), mixColor(color, BLACK, 0.25), mixColor(color, BLACK, 0.6), [0.34, 0.28]);
  const x = (CARD_PX_W - shape.w) >> 1, y = (CARD_PX_H - shape.h) >> 1;
  buf.blitBuffer(shape, x, y);
  const mid = x + (shape.w >> 1);
  for (let j = 6; j < shape.h - 6; j++) buf.set(mid, y + j, mixColor(color, WHITE, 0.5));
  for (let i = 8; i < shape.w - 8; i++) buf.set(x + i, y + (shape.h >> 1), mixColor(color, BLACK, 0.3));
}

// ───────────────────────────────────────────── Vorder und Rückseite

/** Rendert die Vorderseite einer Karte. */
export function renderCard(suit: Suit, rank: Rank, paletteId: CardPaletteId, opts: CardRenderOpts = {}): PixelBuffer {
  const s = CARD_PALETTES[paletteId].suits[suit];
  const buf = new PixelBuffer(CARD_PX_W, CARD_PX_H);
  drawBase(buf, opts.face ?? CARD_BASE.face);
  if (opts.rankless) {
    drawGem(buf, CARD_BASE.rankless);
    return buf;
  }
  const court = COURT_BY_RANK[rank];
  if (rank === 14) drawAce(buf, suit, s);
  else if (!court) drawPips(buf, rank, suit, s);
  const idx = drawIndex(rank, suit, s);
  buf.blitBuffer(idx, 0, 0);
  buf.blitBuffer(idx.rotated180(), 0, 0);
  if (!court) return buf;
  const fine = buf.scaled(COURT_RES);
  drawPortrait(fine, court, suit, s);
  return fine;
}

/** Kartenrücken: Deckfarbe, feines Rautengitter, doppelter Rand, Medaillon mit Stern und Ecksternen */
export function renderCardBack(color: number): PixelBuffer {
  const W = CARD_PX_W, H = CARD_PX_H;
  const buf = new PixelBuffer(W, H);
  drawBase(buf, CARD_BASE.face);
  const dark = mixColor(color, BLACK, 0.38);
  const mid = mixColor(color, BLACK, 0.18);
  const light = mixColor(color, WHITE, 0.38);
  const lighter = mixColor(color, WHITE, 0.62);
  const i0 = BACK.inset, w = W - i0 * 2, h = H - i0 * 2;
  buf.fillRect(i0, i0, w, h, color);
  const L = BACK.lattice;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d1 = (x + y) % L, d2 = (x - y + L * 100) % L;
      if (d1 === 0 || d2 === 0) buf.set(i0 + x, i0 + y, mid);
      else if (d1 === L / 2 && d2 === L / 2) buf.set(i0 + x, i0 + y, light);
      else if ((d1 === L / 2 - 1 || d1 === L / 2 + 1) && d2 === L / 2) buf.set(i0 + x, i0 + y, mixColor(color, WHITE, 0.15));
    }
  }
  buf.strokeRect(i0, i0, w, h, light);
  buf.strokeRect(i0 + 1, i0 + 1, w - 2, h - 2, dark);
  buf.strokeRect(i0 + 3, i0 + 3, w - 6, h - 6, mid);
  // Ecksterne
  for (const [sx, sy] of [[i0 + 7, i0 + 7], [W - i0 - 8, i0 + 7], [i0 + 7, H - i0 - 8], [W - i0 - 8, H - i0 - 8]]) {
    buf.set(sx, sy, lighter);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, -2], [0, 2]]) buf.set(sx + dx, sy + dy, light);
  }
  // Medaillon
  const cx = W >> 1, cy = H >> 1, R = BACK.medallion;
  for (let y = -R; y <= R; y++) {
    for (let x = -R; x <= R; x++) {
      const r = Math.hypot(x + 0.5, y + 0.5);
      if (r <= R - 1) buf.set(cx + x, cy + y, color);
      if (r <= R - 1 && r > R - 3) buf.set(cx + x, cy + y, light);
      if (r <= R - 5 && r > R - 6.5) buf.set(cx + x, cy + y, dark);
      if (r <= R - 8 && r > R - 9.2 && (x + y) % 2 === 0) buf.set(cx + x, cy + y, lighter);
      if (r <= R - 10 && (Math.floor(x / 3) + Math.floor(y / 3)) % 2 === 0) buf.set(cx + x, cy + y, mid);
    }
  }
  // Stern mit sechzehn Zacken
  for (let a = 0; a < 16; a++) {
    const ang = (a * Math.PI) / 8;
    const len = a % 4 === 0 ? 14 : a % 2 === 0 ? 10 : 6.5;
    for (let t = 0; t <= len; t += 0.5) buf.set(cx + Math.round(Math.cos(ang) * t - 0.5), cy + Math.round(Math.sin(ang) * t - 0.5), a % 4 === 0 ? WHITE : lighter);
  }
  for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) buf.set(cx + dx, cy + dy, mixColor(color, WHITE, 0.8));
  return buf;
}
