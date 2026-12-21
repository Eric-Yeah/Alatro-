import type { Suit } from '../../core/types';
import { COURT_FIGURE as FIG, COURT_WINDOW as WIN } from '../../data/cardArt/cardGlyphs';
import { CARD_BASE, type SuitColors } from '../../data/cardArt/cardPalettes';
import { FIGURES, SKIN_TONES, type Court, type CourtId } from '../../data/cardArt/courtSprites';
import { PixelBuffer, mixColor } from './pixelBuffer';

// Doppelfiguren der Bildkarten: Brustbild in einem dünnen Rahmen, um 180 Grad gedreht wiederholt, schräg geteilt.
// Wenige flache Farben (Kartenfarbe, Gold, Graublau, Weiß), harte Schattenseite, dunkle Kontur.
// Formen sind Funktionen (x, y) nach innen oder außen, gezeichnet wird von hinten nach vorn.

type Shape = (x: number, y: number) => boolean;
const WHITE = CARD_BASE.face, BLACK = 0;

export const ell = (cx: number, cy: number, rx: number, ry: number): Shape => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
export const poly = (...p: number[]): Shape => (x, y) => {
  let on = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) on = !on;
  }
  return on;
};
const any = (...s: Shape[]): Shape => (x, y) => s.some((f) => f(x, y));
const both = (...s: Shape[]): Shape => (x, y) => s.every((f) => f(x, y));
const cut = (a: Shape, b: Shape): Shape => (x, y) => a(x, y) && !b(x, y);
/** Form an der Mitte des Gesichts spiegeln und dazunehmen */
const CX = 42;
const twin = (s: Shape): Shape => (x, y) => s(x, y) || s(2 * CX - x, y);
const rays = (cx: number, cy: number, n: number): Shape => (x, y) => Math.floor((Math.atan2(y - cy, x - cx) / (Math.PI * 2) + 1.02) * n * 2) % 2 === 0;
export const star = (cx: number, cy: number, r: number): Shape => (x, y) => { const dx = Math.abs(x - cx), dy = Math.abs(y - cy); return dx + dy <= r && Math.min(dx, dy) * 2.6 + Math.max(dx, dy) <= r; };

/** Entwurfsmaß der Köpfe und Hüte auf Kartenpixel: x und y im Entwurf aus Kartenpixeln */
const K = FIG.scale;
const small = (s: Shape): Shape => (x, y) => s((x - FIG.x) / K + CX, (y - FIG.y) / K + 8);

interface PaintOpts { shade?: number; light?: number; ink?: number | null; depth?: number }

/** Form malen (Entwurfsmaß): Grundton, harter Schatten rechts, Kontur */
function paint(buf: PixelBuffer, shape: Shape, color: number, o: PaintOpts = {}) { draw(buf, small(shape), color, o); }

/** Form malen (Kartenpixel) */
function draw(buf: PixelBuffer, s: Shape, color: number, o: PaintOpts = {}) {
  const shade = o.shade ?? mixColor(color, BLACK, 0.3), ink = o.ink === undefined ? CARD_BASE.ink : o.ink, d = o.depth === 0 ? 0 : 2;
  // Maske einmal berechnen (ein Pixel Rand), dann nur noch nachschlagen. Unterhalb der Teilung wird nichts gebraucht.
  const W = buf.w + 4, H = Math.min(buf.h, FIG.bottom) + 3, m = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (s(x - 0.5, y - 0.5)) m[y * W + x] = 1;
  for (let y = 0; y < H - 3; y++) for (let x = 0; x < buf.w; x++) {
    const i = (y + 1) * W + x + 1;
    if (m[i]) buf.set(x, y, d > 0 && !m[i + W + d] ? shade : color);
    else if (ink !== null && (m[i - 1] || m[i + 1] || m[i - W] || m[i + W])) buf.set(x, y, ink);
  }
}
const flat = (buf: PixelBuffer, s: Shape, color: number) => paint(buf, s, color, { depth: 0, ink: null });

/** Teile hinter dem Kopf */
function backHat(buf: PixelBuffer, id: CourtId, s: SuitColors) {
  const f = FIGURES[id], [hair, hairDark] = f.hair, h = { shade: hairDark };
  if (f.long) {
    paint(buf, any(ell(CX, 48, 21, 24), poly(21, 48, 63, 48, 67, 94, 56, 100, 28, 100, 17, 94)), hair, h);
  }
  if (f.hat === 'geweih') {
    const horn = twin(any(poly(29, 32, 33, 30, 27, 20, 25, 8, 22, 8, 23, 20), poly(25, 23, 26, 19, 17, 17, 15, 11, 12.5, 12, 15, 20), poly(27, 15, 28, 18, 33, 12, 33, 8, 31, 8)));
    paint(buf, horn, 0xe8c890, { shade: 0xa87840, depth: 1 });
  }
  if (f.hat === 'sonnenkranz') {
    paint(buf, both(ell(CX, 42, 34, 34), any(ell(CX, 42, 24, 24), rays(CX, 42, 10))), 0xfff0a0, { shade: 0xf08a1c, light: WHITE, depth: 2 });
  }
  if (f.hat === 'flammenhaar') {
    paint(buf, any(ell(CX, 42, 20, 18), poly(22, 44, 19, 24, 27, 30, 28, 11, 37, 23, 43, 7, 48, 22, 58, 12, 57, 29, 66, 24, 62, 46)), hair, { ...h, light: 0xffd65a });
    flat(buf, poly(30, 34, 32, 20, 38, 29, 43, 15, 47, 28, 54, 21, 54, 36), 0xffd65a);
  }
  if (f.hat === 'kapuze') paint(buf, any(ell(CX, 48, 24, 27), poly(30, 28, 36, 14, 50, 9, 46, 17, 56, 30), poly(19, 54, 65, 54, 70, 90, 14, 90)), s.main, { shade: s.dark, light: s.light });
}

/** Gewand: Mantel in der Kartenfarbe, Futter mit Rauten, goldene Schärpe */
function torso(buf: PixelBuffer, court: Court, s: SuitColors) {
  const T = FIG.shoulder, cx = FIG.x, steel = CARD_BASE.steel, gold = s.trim;
  const body: Shape = (x, y) => y > T && Math.abs(x - cx) < Math.min(24, 11 + (y - T) * 2.4);
  draw(buf, body, s.main, { shade: s.dark });
  const lining: Shape = (x, y) => body(x, y) && Math.abs(x - cx) < 9 - (y - T) * 0.1;
  draw(buf, lining, court === 'J' ? steel : WHITE, { shade: CARD_BASE.whiteShade });
  for (let y = Math.ceil(T) + 1; y < buf.h; y++) for (let x = cx - 9; x < cx + 9; x++) if (lining(x + 0.5, y + 0.5)) {
    const k = (Math.abs(x - cx + 0.5) + y) % 6;
    if (k < 1.6) buf.set(x, y, gold); else if (k > 3 && k < 4) buf.set(x, y, s.main);
  }
  // Ärmel mit Streifen
  for (let y = 0; y < buf.h; y++) for (let x = 0; x < buf.w; x++) if (body(x, y) && body(x + 3, y) && body(x - 3, y) && Math.abs(x + 0.5 - cx) > 12) {
    const k = (Math.abs(x + 0.5 - cx) * 1.0 + y) % 9;
    if (k < 2) buf.set(x, y, gold); else if (k < 3) buf.set(x, y, CARD_BASE.ink); else if (k > 5.4 && k < 7) buf.set(x, y, steel);
  }
  const collar: Shape = (x, y) => Math.abs(y - T - 2 - Math.abs(x - cx) * 0.12) < 2.4 && Math.abs(x - cx) < 13;
  draw(buf, collar, court === 'K' ? WHITE : gold, { shade: court === 'K' ? CARD_BASE.whiteShade : s.trimDark });
  if (court === 'K') for (const x of [-9, -5, 4, 8]) buf.set(cx + x, Math.round(T + 2 + Math.abs(x) * 0.12), CARD_BASE.ink);
}

/** Gesicht in Kartenpixeln, damit Augen und Mund klare Pixel bleiben */
function face(buf: PixelBuffer, court: Court, id: CourtId) {
  const f = FIGURES[id], tone = SKIN_TONES[f.skin], [hair, hairDark] = f.hair, x0 = FIG.x, y0 = FIG.eye, ink = CARD_BASE.ink;
  draw(buf, poly(x0 - 4, y0 + 7, x0 + 4, y0 + 7, x0 + 4, y0 + 15, x0 - 4, y0 + 15), tone.shade, { depth: 0 });
  draw(buf, court === 'K' ? any(ell(x0, y0 - 1, 9, 9), poly(x0 - 9, y0, x0 + 9, y0, x0 + 7, y0 + 9, x0 - 7, y0 + 9)) : any(ell(x0, y0 - 1, 8.6, 9), poly(x0 - 8, y0 + 1, x0 + 8, y0 + 1, x0 + 3, y0 + 10, x0 - 3, y0 + 10)), tone.skin, { shade: tone.shade });
  const dot = (x: number, y: number, c: number) => { buf.set(x0 + x, y0 + y, c); buf.set(x0 - 1 - x, y0 + y, c); };
  // Lid, Auge, Braue
  for (const x of [2, 3, 4, 5]) dot(x, -1, ink);
  dot(3, 0, ink); dot(4, 0, WHITE); dot(2, 0, WHITE); dot(3, 1, ink); dot(2, 1, tone.shade); dot(4, 1, tone.shade);
  if (court === 'Q') { dot(6, -2, ink); dot(5, 3, mixColor(tone.skin, 0xe8485a, 0.5)); dot(6, 3, mixColor(tone.skin, 0xe8485a, 0.5)); } else for (const x of [2, 3, 4, 5]) dot(x, court === 'K' && x === 2 ? -2 : -3, hairDark);
  for (const y of [1, 2, 3]) buf.set(x0, y0 + y, tone.shade);
  buf.set(x0 - 1, y0 + 3, tone.shade);
  const mouth = court === 'Q' ? 0xd22c4c : 0x7a2028;
  if (f.beard) {
    draw(buf, cut(any(ell(x0, y0 + 7, 9.5, 7), poly(x0 - 8, y0 + 9, x0 + 8, y0 + 9, x0 + 1, y0 + 20, x0 - 1, y0 + 20)), ell(x0, y0, 7.6, 5)), hair, { shade: hairDark });
    dot(4, 9, hairDark); dot(4, 10, hairDark); dot(1, 12, hairDark); dot(1, 13, hairDark);
    dot(0, 7, mouth); dot(1, 7, mouth);
  } else { dot(0, 6, mouth); dot(1, 6, mouth); if (court === 'Q') dot(0, 7, mouth); else dot(2, 5, mouth); }
}

/** Haaransatz und Kopfschmuck vor dem Gesicht */
function frontHat(buf: PixelBuffer, id: CourtId, s: SuitColors) {
  const f = FIGURES[id], [hair, hairDark] = f.hair, h = { shade: hairDark }, gold = { shade: 0xd08416, light: 0xfff2a8 }, G = 0xffc832;
  const fringe = both(ell(CX, 48, 18, 20), any((_x, y) => y < 40, twin(poly(23, 38, 32, 38, 27.4, 58, 23, 60))));
  const parted = both(ell(CX, 48, 19, 21), any(cut((_x, y) => y < 45, poly(41, 34, 30, 47, 56, 47)), twin(poly(22, 40, 30, 40, 26, 66, 21, 66))));
  const crown = (y: number, tips: number[]): Shape => { const p = [24, y, 60, y, 62, tips[0]]; const n = tips.length - 1; tips.forEach((t, i) => { if (i) { p.push(62 - ((i - 0.5) * 40) / n, y - 8, 62 - (i * 40) / n, t); } }); return poly(...p); };
  switch (f.hat) {
    case 'spitzhut':
      paint(buf, fringe, hair, h);
      paint(buf, poly(25, 36, 31, 20, 44, 8, 62, 13, 53, 19, 59, 36), s.sec, { shade: s.secDark, light: s.secLight, depth: 5 });
      paint(buf, ell(CX, 37, 29, 5.5), s.sec, { shade: s.secDark, light: s.secLight });
      paint(buf, poly(27, 29, 57, 29, 58, 35, 26, 35), G, gold);
      flat(buf, star(41, 21, 5), 0xfff2a8); paint(buf, ell(62, 14, 3, 3), G, gold);
      break;
    case 'mondkrone':
      paint(buf, parted, hair, h);
      paint(buf, cut(ell(CX, 21, 15, 13), ell(CX, 15, 12, 11)), G, gold);
      paint(buf, star(CX, 17, 8), 0xffffff, { shade: 0xbfd0ff, depth: 1 });
      paint(buf, ell(CX, 36, 3.2, 3.2), 0x7fe8ff, { depth: 1 });
      break;
    case 'sternkrone':
      paint(buf, fringe, hair, h);
      paint(buf, crown(36, [16, 14, 8, 14, 16]), G, { ...gold, depth: 3 });
      paint(buf, poly(23, 31, 61, 31, 61, 37, 23, 37), s.sec, { shade: s.secDark, light: s.secLight });
      flat(buf, star(CX, 24, 7), WHITE); for (const x of [30, 36, 48, 54]) flat(buf, star(x, 34.4, 2.4), G);
      break;
    case 'flammenhaar':
      paint(buf, both(ell(CX, 47, 18, 19), poly(24, 28, 60, 28, 60, 48, 54, 40, 48, 44, 42, 38, 35, 44, 30, 40, 24, 50)), hair, h);
      // Schutzbrille
      paint(buf, poly(23, 33, 61, 33, 61, 37, 23, 37), 0x5a3a2a);
      for (const x of [33.5, 50.5]) { paint(buf, ell(x, 34.5, 7, 6), G, { ...gold, depth: 2 }); paint(buf, ell(x, 34.5, 4.6, 3.8), 0x5fd8f0, { shade: 0x2a8ab8, light: WHITE, depth: 2 }); }
      break;
    case 'flammenkrone':
      paint(buf, parted, hair, h);
      paint(buf, poly(23, 34, 21, 20, 28, 25, 31, 12, 37, 22, 42, 7, 47, 22, 53, 12, 56, 25, 63, 20, 61, 34, 42, 39), 0xff8a1c, { shade: 0xd8401c, light: 0xffd65a });
      flat(buf, poly(30, 32, 32, 21, 37, 28, 42, 16, 47, 28, 52, 21, 54, 32, 42, 35), 0xffe27a);
      paint(buf, ell(CX, 34, 3.4, 4), 0xff3a5a, { depth: 2 });
      break;
    case 'glutkrone':
      paint(buf, fringe, hair, h);
      paint(buf, crown(37, [12, 17, 9, 17, 12]), G, gold);
      paint(buf, poly(23, 31, 61, 31, 61, 38, 23, 38), s.main, { shade: s.dark, light: s.light });
      for (const x of [31, CX, 53]) paint(buf, ell(x, 34.5, 2.4, 2.4), 0xffb02a, { light: WHITE, depth: 1 });
      for (const [x, y] of [[62, 11], [42, 8], [22, 11]]) paint(buf, ell(x, y + 1, 3, 3), 0xff6a2a, { light: 0xffe27a, depth: 1 });
      break;
    case 'kapuze':
      paint(buf, both(ell(CX, 48, 17, 18), poly(24, 28, 60, 28, 60, 44, 50, 39, 45, 43, 38, 38, 32, 43, 24, 46)), hair, h);
      paint(buf, both(cut(ell(CX, 48, 24, 27), any(ell(CX, 53, 17, 21), (_x, y) => y > 66)), (_x, y) => y > 20), s.main, { shade: s.dark, light: s.light });
      paint(buf, poly(50, 24, 58, 10, 68, 7, 66, 18, 55, 28), CARD_BASE.leaf, { shade: CARD_BASE.leafDark });
      flat(buf, poly(52, 25, 65, 9, 54, 26), 0xd8ffb0);
      break;
    case 'bluetenkranz':
      paint(buf, parted, hair, h);
      for (const [x, y, k] of [[24, 34, -1], [60, 34, 1], [32, 27, -1], [52, 27, 1]] as const) paint(buf, poly(x, y + 5, x - 5 * k, y, x + 6 * k, y - 8, x + 7 * k, y), CARD_BASE.leaf, { shade: CARD_BASE.leafDark, depth: 1 });
      for (const [x, y, r, c] of [[27, 31, 5.5, 0xff8ab0], [57, 31, 5.5, 0xff8ab0], [42, 24, 7.5, 0xffffff]] as const) {
        const petals: Shape = (px, py) => Math.hypot(px - x, py - y) <= r * (0.78 + 0.22 * Math.cos(Math.atan2(py - y, px - x) * 5 + 1.57));
        paint(buf, petals, c, { shade: mixColor(c, 0xb04880, 0.4), depth: 2 }); paint(buf, ell(x, y, r * 0.32, r * 0.32), G, { depth: 0 });
      }
      break;
    case 'geweih':
      paint(buf, fringe, hair, h);
      paint(buf, crown(37, [26, 24, 18, 24, 26]), G, gold);
      paint(buf, poly(42, 36, 36, 31, 42, 23, 48, 31), CARD_BASE.leaf, { shade: CARD_BASE.leafDark, light: 0xd8ffb0 });
      break;
    case 'stirnlampe':
      paint(buf, fringe, hair, h);
      paint(buf, both(ell(CX, 36, 21, 24), (_x, y) => y < 35), G, { ...gold, depth: 6 });
      paint(buf, poly(18, 33, 66, 33, 69, 38, 15, 38), 0xe89a1c, gold);
      paint(buf, ell(CX, 24, 8.5, 8.5), 0x5c6880, { depth: 2 });
      paint(buf, ell(CX, 24, 6, 6), 0xfff6b0, { shade: 0xffd040, light: WHITE, depth: 3 });
      break;
    case 'sonnenkranz':
      paint(buf, parted, hair, { ...h, light: 0xfff2a8 });
      paint(buf, poly(24, 35, 42, 29, 60, 35, 60, 39, 42, 34, 24, 39), s.sec, { shade: s.secDark, light: s.secLight, depth: 2 });
      paint(buf, ell(CX, 30, 5, 5.5), 0xff5a3a, { light: 0xffd0b0, depth: 2 });
      break;
    case 'zinnenkrone': {
      paint(buf, fringe, hair, h);
      paint(buf, any(poly(22, 24, 62, 24, 60, 38, 24, 38), poly(21, 13, 29, 13, 29, 26, 22, 26), poly(37, 11, 47, 11, 47, 26, 37, 26), poly(55, 13, 63, 13, 62, 26, 55, 26)), G, gold);
      paint(buf, ell(CX, 29, 6, 6), 0xfff2a8, { shade: 0xe0a020, light: WHITE, depth: 2 });
      flat(buf, poly(42, 25.4, 45.4, 29, 42, 32.6, 38.6, 29), s.dark);
      for (const x of [29, 55]) paint(buf, ell(x, 31, 2.6, 2.6), s.sec, { light: s.secLight, depth: 1 });
      break;
    }
  }
}

/** Gehaltene Gegenstände an der Seite: Fernrohr oder Stab (Jack), Blüte oder Stern (Queen), Schwert oder Szepter (King) */
function held(buf: PixelBuffer, court: Court, suit: Suit, s: SuitColors) {
  const x = FIG.x + (suit === 'S' || suit === 'C' ? 18 : -18), T = FIG.shoulder;
  const rod = (w: number, top: number, c: number) => draw(buf, poly(x - w, top, x + w, top, x + w, T + 14, x - w, T + 14), c, { depth: 0 });
  if (court === 'K') {
    if (suit === 'S' || suit === 'D') { rod(1.6, 14, CARD_BASE.steel); draw(buf, poly(x - 1.6, 14.5, x, 10, x + 1.6, 14.5), CARD_BASE.steel, { depth: 0 }); draw(buf, poly(x - 5, T - 1, x + 5, T - 1, x + 5, T + 1.5, x - 5, T + 1.5), s.trim, { shade: s.trimDark }); }
    else { rod(1, 18, s.trim); draw(buf, ell(x, 17, 4, 4), s.main, { shade: s.dark }); draw(buf, star(x, 11, 4), s.trimLight, { depth: 0 }); }
  } else if (court === 'Q') {
    rod(0.6, 24, CARD_BASE.leafDark);
    const petals: Shape = (px, py) => Math.hypot(px - x, py - 21) <= 5 * (0.76 + 0.24 * Math.cos(Math.atan2(py - 21, px - x) * 5 + 1.57));
    draw(buf, petals, s.main, { shade: s.dark }); draw(buf, ell(x, 21, 1.5, 1.5), s.trimLight, { ink: null, depth: 0 });
  } else {
    rod(1, 17, CARD_BASE.wood); draw(buf, poly(x, 9, x + 4.5, 15, x + 2, 20, x - 2, 20, x - 4.5, 15), CARD_BASE.steel, { shade: CARD_BASE.steelDark });
  }
}

/** Ganze Bildkarte ohne Index: Rahmen, obere Figur, gedrehte untere Figur, schräge Teilung */
export function drawPortrait(buf: PixelBuffer, court: Court, suit: Suit, s: SuitColors) {
  const id = `${suit}${court}` as CourtId;
  const half = new PixelBuffer(buf.w, buf.h);
  held(half, court, suit, s);
  backHat(half, id, s);
  torso(half, court, s);
  face(half, court, id);
  frontHat(half, id, s);
  buf.strokeRect(WIN.x, WIN.y, WIN.w, WIN.h, CARD_BASE.ink);
  const cx = buf.w / 2, cy = buf.h / 2, turned = half.rotated180();
  for (let y = 0; y < buf.h; y++) for (let x = 0; x < buf.w; x++) {
    const side = y + 0.5 - cy + (x + 0.5 - cx) * FIG.slope;
    const inX = x > WIN.x && x < WIN.x + WIN.w - 1;
    const c = (side < 0 ? half : turned).get(x, y);
    if (c !== null) buf.set(x, y, c);
    if (inX && Math.abs(side) < 2.2) buf.set(x, y, Math.abs(side) > 1.2 ? CARD_BASE.ink : (side < 0 ? x : buf.w - 1 - x) % 6 < 3 ? s.trim : s.main);
  }
}
