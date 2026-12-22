import { INK, ramp, type Color, type Pix, type Ramp } from './jokerPix';
import { PAL as P, arcPts, flame, glow, hills, moon, sky, starPts, type Sprite } from './jokerKit';

// Motive Gruppe K: Figuren mit Gesicht und Tiere, neu gezeichnet passend zu den klassischen Bildkarten
// (blasse Gesichter mit Tuschelinien, schwere Lider, gemusterte Gewänder). Zeichenfläche 46 mal 52.
// Halbe Einheiten sind auf der feinen Zeichenfläche einzelne Bildpunkte.

const PALE = ramp(0xf0cba6);
const DUSK = ramp(0xcf9a72);
const WHITEHAIR = ramp(0xc9cedd);
const GREY = ramp(0x8b90a4);
const BROWN = ramp(0x6b3d22);
const BLACK = ramp(0x3a3550);

interface Face {
  skin?: Ramp;
  hair?: Ramp | null;
  /** Haar: kurz an den Schläfen, lang bis zur Schulter */
  long?: boolean;
  beard?: 'full' | 'long' | 'goatee' | 'none';
  mustache?: boolean;
  /** Lider geschlossen */
  asleep?: boolean;
  /** Falten auf Stirn und Wangen */
  old?: boolean;
  /** Blickrichtung waagerecht (Einheiten) */
  look?: number;
  brow?: Color;
}

/** Ernstes Gesicht von vorn, Mitte (cx, cy), rund 15 breit und 21 hoch, Licht von links */
function face(p: Pix, cx: number, cy: number, o: Face = {}) {
  const s = o.skin ?? PALE, hair = o.hair === undefined ? BROWN : o.hair, at = (a: number[]) => a.map((v, i) => v + (i % 2 ? cy : cx));
  if (hair && o.long) p.fig((q) => {
    q.poly(at([-8, -9, 8, -9, 10, 2, 9.5, 13, 5, 12, -5, 12, -9.5, 13, -10, 2]), hair[1]);
    for (let i = 0; i < 4; i++) { q.line(cx - 9 + i, cy - 4, cx - 9 + i * 0.8, cy + 11, hair[i % 2 ? 2 : 0], 0.5); q.line(cx + 6 + i, cy - 4, cx + 6 + i * 0.8, cy + 11, hair[i % 2 ? 2 : 0], 0.5); }
  });
  p.fig((q) => {
    q.poly(at([-3.5, 6, 3.5, 6, 4.5, 14, -4.5, 14]), s[1]);
    q.poly(at([-6.5, -10, 6.5, -10, 7.5, -5, 7.3, 1, 6, 6, 3, 9.5, 0, 10.5, -3, 9.5, -6, 6, -7.3, 1, -7.5, -5]), s[3]);
    // Schattenseite
    q.poly(at([3.5, -10, 6.5, -10, 7.5, -5, 7.3, 1, 6, 6, 3, 9.5, 0, 10.5, 2.5, 7, 4.5, 3, 5, -3]), s[2]);
    q.poly(at([5.8, -4, 7.5, -5, 7.3, 1, 6, 6, 3.4, 9, 5.4, 4]), s[1]);
  });
  // Augenhöhlen, Nase
  p.poly(at([-5.6, -2.6, -1, -2.6, -1.4, 0.4, -5, 0.6]), s[2]); p.poly(at([1.2, -2.6, 5.8, -2.6, 5.2, 0.6, 1.6, 0.4]), s[1]);
  p.poly(at([-0.4, -2.5, 1, -2.5, 2.4, 4, -0.2, 4.6]), s[1]);
  p.poly(at([-1, -2, 0.2, -2, 0, 4, -1.6, 4]), s[4]);
  p.line(cx - 2, cy + 4, cx - 1, cy + 4.5, s[0], 0.5); p.line(cx - 1, cy + 4.5, cx + 2, cy + 4.5, INK, 0.5); p.line(cx + 2, cy + 3.5, cx + 2, cy + 4, INK, 0.5);
  const brow = o.brow ?? (hair ? hair[0] : INK);
  for (const m of [-1, 1]) {
    const ex = cx + m * 3.4 - 0.5, ey = cy - 0.8;
    if (o.asleep) p.path(arcPts(ex + 0.5, ey - 0.4, 2, 1.3, 20, 160, 6), INK, 0.5);
    else {
      p.ell(ex, ey, 1.7, 0.8, 0xfdf6e8);
      const lx = ex + (o.look ?? 0);
      p.rect(lx, ey - 0.5, 1, 1.5, INK);
      p.line(ex - 2, ey - 0.5, ex - 1, ey - 1, INK, 0.5); p.line(ex - 1, ey - 1, ex + 1.5, ey - 1, INK, 0.5); p.line(ex + 1.5, ey - 1, ex + 2.5, ey - 0.5, INK, 0.5);
      p.line(ex - 1, ey + 1.5, ex + 1.5, ey + 1.5, s[1], 0.5);
    }
    p.line(cx + m * 1.6, cy - 3, cx + m * 5.6, cy - 3.5, brow, 1);
  }
  if (o.old) {
    p.line(cx - 3, cy - 6, cx + 3, cy - 6, s[1], 0.5); p.line(cx - 2, cy - 7.5, cx + 2.5, cy - 7.5, s[1], 0.5);
    p.line(cx - 3, cy + 4, cx - 4.5, cy + 6.5, s[1], 0.5); p.line(cx + 3.5, cy + 4, cx + 4.5, cy + 6.5, s[0], 0.5);
  }
  // Mund
  p.line(cx - 2, cy + 6.5, cx + 2, cy + 6.5, 0x8a2f3a, 0.5); p.line(cx - 1, cy + 7.5, cx + 1, cy + 7.5, s[1], 0.5);
  if (hair) {
    p.poly(at([-8, -9, -5.5, -9, -6.5, -3, -7, 1, -8, 1]), hair[2]); p.poly(at([8, -9, 5.5, -9, 6.5, -3, 7, 1, 8, 1]), hair[1]);
    const b = o.beard ?? 'none';
    if (b !== 'none') {
      const l = b === 'long' ? 24 : b === 'full' ? 15 : 13;
      p.fig((q) => {
        if (b === 'goatee') q.poly(at([-2.5, 8, 2.5, 8, 1.8, 11, 0, l, -1.8, 11]), hair[2]);
        else {
          q.poly(at([-7.8, 0, -6, 4.5, -3, 5, 3, 5, 6, 4.5, 7.8, 0, 8, 8, 5.5, l * 0.7, 0, l, -5.5, l * 0.7, -8, 8]), hair[3]);
          q.poly(at([3, 5, 6, 4.5, 7.8, 0, 8, 8, 5.5, l * 0.7, 0, l, 2.5, 10]), hair[2]);
          for (let i = -3; i <= 3; i++) q.line(cx + i * 2, cy + 8, cx + i * 1.1, cy + l * (0.86 - Math.abs(i) * 0.06), hair[i % 2 ? 1 : 2], 0.5);
          q.line(cx - 2, cy + 6.8, cx + 2, cy + 6.8, 0x8a2f3a, 1);
        }
      });
    }
    if (o.mustache || b === 'long' || b === 'full') {
      p.poly(at([0, 4.8, -2.5, 4.8, -6, 7.5, -2, 6.6, 0, 6]), hair[4]); p.poly(at([0, 4.8, 2.5, 4.8, 6, 7.5, 2, 6.6, 0, 6]), hair[2]);
    }
  }
}

/** Schultern und Gewand bis zum unteren Rand, mit Falten und breitem Mittelstreifen */
function robe(p: Pix, cx: number, y: number, w: number, r: Ramp, trim: Ramp, pattern: 'dots' | 'chevron' | 'none' = 'chevron') {
  p.fig((q) => {
    q.poly([cx - 5, y, cx + 5, y, cx + w * 0.75, y + 4, cx + w, y + 10, cx + w + 1, 53, cx - w - 1, 53, cx - w, y + 10, cx - w * 0.75, y + 4], r[2]);
    q.poly([cx + 5, y, cx + w * 0.75, y + 4, cx + w, y + 10, cx + w + 1, 53, cx + 6, 53, cx + 4, y + 6], r[1]);
    q.poly([cx - w * 0.75, y + 4, cx - 6, y + 1.5, cx - w * 0.6, y + 9, cx - w + 1, 53, cx - w, y + 10], r[3]);
    for (const [a, b] of [[-0.62, -0.7], [-0.42, -0.4], [0.5, 0.55], [0.76, 0.82]] as const) q.line(cx + w * a, y + 8, cx + w * b, 53, r[0], 0.5);
    q.poly([cx - 4, y, cx + 4, y, cx + 3.5, 53, cx - 3.5, 53], trim[2]);
    q.line(cx - 4, y, cx - 3.5, 52, trim[4], 0.5); q.line(cx + 3.5, y, cx + 3, 52, trim[0], 0.5);
    for (let j = y + 3; j < 52; j += 4) {
      if (pattern === 'dots') q.disc(cx - 0.5, j, 0.8, r[0]);
      if (pattern === 'chevron') { q.line(cx - 3, j, cx, j + 2, r[1], 0.5); q.line(cx, j + 2, cx + 3, j, r[1], 0.5); }
    }
  });
}

/** Kapuze um den Kopf, Mitte (cx, cy) wie beim Gesicht */
function hood(p: Pix, cx: number, cy: number, r: Ramp, front = false) {
  const at = (a: number[]) => a.map((v, i) => v + (i % 2 ? cy : cx));
  if (!front) p.fig((q) => {
    q.poly(at([0, -17, 7, -14, 11, -5, 11, 6, 14, 15, -14, 15, -11, 6, -11, -5, -7, -14]), r[2]);
    q.poly(at([0, -17, 7, -14, 11, -5, 11, 6, 14, 15, 6, 15, 7, 0]), r[1]);
    q.poly(at([0, -11, 6, -9, 8, -2, 7, 10, -7, 10, -8, -2, -6, -9]), INK);
  });
  else {
    // Schatten der Kapuze fällt auf die Stirn
    p.poly(at([-7.5, -10.5, 7.5, -10.5, 7.5, -5, 4, -6.5, 0, -7, -4, -6.5, -7.5, -5]), r[0]);
  }
}

/** Spitzhut mit Krempe, by = Höhe der Krempe */
function hat(p: Pix, cx: number, by: number, r: Ramp, band: Ramp, tilt = 4) {
  p.fig((q) => {
    q.poly([cx - 8, by, cx - 4, by - 10, cx + tilt, by - 20, cx + tilt + 1, by - 13, cx + 8, by], r[2]);
    q.poly([cx + 1, by, cx + tilt - 1, by - 12, cx + tilt, by - 20, cx + tilt + 1, by - 13, cx + 8, by], r[1]);
    q.line(cx - 6, by - 2, cx - 2, by - 11, r[4], 0.5);
    q.poly([cx - 8, by - 3, cx + 7, by - 3, cx + 8, by, cx - 8.5, by], band[2]);
    q.ell(cx - 0.5, by + 0.5, 13, 2.2, r[2]); q.ell(cx - 2, by, 10, 1, r[3]);
  });
}

/** Rundkolben mit leuchtendem Inhalt, Mitte des Bauchs (x, y) */
function flask(p: Pix, x: number, y: number, r: number, rp: Ramp) {
  glow(p, x, y, r * 2.4, rp[3], 0.9);
  p.fig((q) => {
    q.rect(x - 1.5, y - r * 2, 3, r * 1.4, 0xcdeef5); q.rect(x - 2, y - r * 2 - 1, 4, 1.5, P.tan[2]);
    q.disc(x, y, r, 0xd8f2f8); q.ball(x, y + 0.7, r - 1.3, rp);
    q.rect(x - r, y - r, r * 2 + 1, r * 0.8, 0xd8f2f8);
  });
  p.line(x - r * 0.5, y - r * 0.3, x - r * 0.6, y + r * 0.3, 0xffffff, 0.5);
}

/** Hand als kleine Faust mit Fingerlinien */
function hand(p: Pix, x: number, y: number, s: Ramp = PALE) {
  p.fig((q) => { q.rrect(x - 2.5, y - 2, 5, 4.5, s[3], 1); q.rect(x + 1, y - 1, 1, 3, s[2]); });
  for (let i = 0; i < 3; i++) p.line(x - 2, y - 0.5 + i * 1.2, x + 0.5, y - 0.5 + i * 1.2, s[1], 0.5);
}

/** Vierecksmuster im Hintergrund, wie eine Tapete */
function lozenges(p: Pix, c1: Color, c2: Color) {
  p.fill(c1);
  for (let j = -1; j < 6; j++) for (let i = -1; i < 5; i++) {
    const x = i * 12 + (j % 2 ? 6 : 0) + 2, y = j * 11 + 3;
    p.poly([x, y - 7, x + 5, y, x, y + 7, x - 5, y], c2);
  }
}

export const SPRITES_K: Record<string, Sprite> = {
  // Hochstapler: Zylinder, Monokel und gezwirbelter Bart, eine Karte steckt im Hutband
  hochstapler(p) {
    lozenges(p, 0x5a1730, 0x701f3c);
    robe(p, 23, 36, 20, BLACK, P.cream, 'none');
    p.fig((q) => { q.poly([17, 36, 23, 39, 23, 44, 16, 43], P.crimson[3]); q.poly([29, 36, 23, 39, 23, 44, 30, 43], P.crimson[2]); q.disc(22.5, 40.5, 1.3, P.gold[3]); });
    face(p, 23, 24, { hair: BLACK, look: 0.6 });
    // gezwirbelter Bart
    p.path([23, 29.5, 19, 30, 16, 29, 14.5, 26.5], BLACK[0], 1); p.path([23, 29.5, 27, 30, 30, 29, 31.5, 26.5], BLACK[0], 1);
    p.ellRing(26, 23, 3.2, 3.2, P.gold[3], 0.8); p.path([29, 25, 31, 31, 30, 38], P.gold[2], 0.5);
    p.fig((q) => {
      q.rect(14, 2, 18, 12, BLACK[1]); q.rect(16, 2, 3, 12, BLACK[3]); q.rect(27, 2, 5, 12, BLACK[0]);
      q.rect(14, 10, 18, 3, P.crimson[2]); q.ell(22.5, 14.5, 14, 2, BLACK[1]); q.ell(20, 14, 9, 0.8, BLACK[3]);
    });
    p.fig((q) => { q.poly([26, 1, 33, 3, 30.5, 11, 24, 9.5], 0xfcfcfa); q.poly([28.6, 3, 30.4, 5.8, 28.2, 8.4, 26.6, 5.6], P.red[2]); });
  },

  // Kartenhändler: Gesicht im Schatten der Kapuze, fünf Karten im Fächer
  kartenhaendler(p) {
    p.vgrad(0, 0, 46, 52, [0x0c2a24, 0x145040, 0x0c2a24]);
    glow(p, 23, 12, 22, 0xe8b850, 0.5);
    robe(p, 23, 30, 21, P.purple, P.gold, 'none');
    hood(p, 23, 19, P.purple);
    face(p, 23, 19, { hair: BLACK, beard: 'goatee', look: -0.6, skin: DUSK });
    hood(p, 23, 19, P.purple, true);
    for (let i = -2; i <= 2; i++) p.fig((q) => {
      const a = i * 0.27, c = Math.cos(a), s = Math.sin(a), at = (x: number, y: number) => [23 + x * c - y * s, 62 + x * s + y * c];
      q.poly([...at(-5, -28), ...at(5, -28), ...at(5, -10), ...at(-5, -10)], 0xfcfcfa);
      const [x, y] = at(-2.6, -25), red = i % 2 === 0;
      q.poly([x, y - 1.8, x + 1.5, y, x, y + 1.8, x - 1.5, y], red ? P.red[2] : INK);
      const [u, v] = at(1.5, -19);
      q.poly([u, v - 3.4, u + 2.4, v, u, v + 3.4, u - 2.4, v], red ? P.red[2] : INK);
    });
    hand(p, 15, 48, DUSK); hand(p, 31, 48, DUSK);
  },

  // Rentner: weißer Bart, runde Brille, Taschenuhr an der Kette
  rentner(p) {
    lozenges(p, 0x3b2a1c, 0x4a3524);
    robe(p, 23, 35, 20, P.forest, P.cream, 'dots');
    face(p, 23, 21, { hair: WHITEHAIR, beard: 'full', old: true });
    p.fig((q) => { q.poly([14, 12, 16, 7, 23, 5, 30, 7, 32, 12, 28, 11, 23, 10, 18, 11], WHITEHAIR[3]); q.poly([25, 5.5, 30, 7, 32, 12, 28, 11], WHITEHAIR[2]); });
    p.ellRing(19.2, 20.4, 3.4, 3, P.gold[3], 0.6); p.ellRing(26.2, 20.4, 3.4, 3, P.gold[2], 0.6); p.line(22, 20, 23.5, 20, P.gold[3], 0.5);
    p.path([27, 41, 32, 44, 37, 42], P.gold[3], 0.5);
    p.fig((q) => { q.disc(37, 43, 5.5, P.gold[2]); q.disc(37, 43, 4, 0xfcf6e4); q.rect(36.5, 36, 2, 2, P.gold[3]); });
    p.line(37.2, 43.2, 37.2, 40, INK, 0.5); p.line(37.2, 43.2, 39.5, 44, INK, 0.5);
  },

  // Hehler: Schlapphut, Halbmaske, der Mantel voller Uhren
  hehler(p) {
    p.vgrad(0, 0, 46, 52, [0x0a0e1e, 0x1a2338, 0x263650]);
    glow(p, 5, 8, 14, 0xffc860, 0.9); p.fig((q) => { q.rect(3, 5, 5, 6, 0xffe9a0); q.rect(2, 4, 7, 1.5, P.iron[1]); q.rect(5, 11, 1, 41, P.iron[1]); });
    robe(p, 25, 34, 19, BROWN, P.darkwood, 'none');
    p.poly([25, 38, 38, 42, 39, 52, 26, 52], P.crimson[1]);
    for (const [x, y] of [[29, 43], [34, 45], [30, 49], [36, 50]]) p.fig((q) => { q.disc(x, y, 1.8, P.gold[3]); q.disc(x, y, 0.9, 0xfcf6e4); });
    face(p, 25, 22, { hair: BLACK, skin: DUSK, look: 0.8 });
    // Halbmaske mit Augenschlitzen
    p.poly([17, 18.5, 33, 18.5, 32.5, 23, 28, 24.5, 25, 22.5, 22, 24.5, 17.5, 23], INK);
    p.ell(21.2, 21.2, 1.7, 0.7, 0xfdf6e8); p.ell(28.2, 21.2, 1.7, 0.7, 0xfdf6e8); p.rect(22, 20.8, 1, 1.2, INK); p.rect(29, 20.8, 1, 1.2, INK);
    for (let i = 0; i < 6; i++) { p.dot(20 + i * 2, 30 + (i % 2) * 0.6, BLACK[1]); p.dot(21 + i * 1.6, 31.3, BLACK[1]); }
    p.fig((q) => {
      q.poly([16, 14, 17, 6, 22, 4, 25, 6, 29, 4, 33, 7, 34, 14], BROWN[2]); q.poly([25, 6, 29, 4, 33, 7, 34, 14, 26, 14], BROWN[1]);
      q.rect(16, 11, 18, 2.5, INK); q.ell(24.5, 15, 14, 2.2, BROWN[2]); q.ell(22, 14.4, 9, 0.8, BROWN[3]);
    });
  },

  // Lehrling: junger Alchemist hält seinen ersten gelungenen Trank hoch
  lehrling(p) {
    sky(p, [0x101a44, 0x23407a, 0x3a6aa0], 10, 41);
    robe(p, 20, 37, 17, P.blue, P.cream, 'chevron');
    face(p, 20, 26, { hair: ramp(0xb8682c), long: true, look: 0.9 });
    p.fig((q) => { q.poly([12, 21, 13, 17, 20, 15.5, 27, 17, 28, 21, 24, 18.5, 21, 20.5, 17, 18.5], ramp(0xb8682c)[2]); });
    hat(p, 20, 17, P.blue, P.gold, 5); p.poly(starPts(19, 10, 2.4, 1, 5), P.gold[3]);
    p.fig((q) => { q.poly([33, 52, 30, 44, 34, 35, 38, 36, 38, 52], P.blue[2]); q.rect(33.5, 34, 5, 2, P.cream[3]); });
    flask(p, 37, 24, 5.5, P.green); hand(p, 36.5, 32.5);
    p.sparkle(43, 15, 0xc8ffb0, true); p.sparkle(31, 13, 0xc8ffb0);
  },

  // Sternenkönig: Krone, langer Bart, Hermelin und Sternzepter
  sternenkoenig(p) {
    p.rays(23, 20, 12, 0x3a1f78, 0x4a2b92);
    glow(p, 23, 16, 22, 0xffd878, 0.6); p.stars(12, 0, 0, 46, 30, () => 0.5);
    robe(p, 22, 34, 20, P.navy, P.gold, 'dots');
    p.fig((q) => { q.poly([4, 42, 9, 37, 17, 34, 22, 40, 27, 34, 35, 37, 40, 42, 36, 46, 28, 41, 22, 47, 16, 41, 8, 46], 0xf6f2ea); });
    for (const [x, y] of [[9, 41], [14, 38], [30, 38], [35, 41], [22, 44]]) p.poly([x, y - 1.2, x + 0.8, y + 1.2, x - 0.8, y + 1.2], INK);
    face(p, 22, 23, { hair: WHITEHAIR, beard: 'long', old: true, long: true });
    p.fig((q) => {
      q.poly([12, 15, 10.5, 4, 16, 9, 22, 1, 28, 9, 33.5, 4, 32, 15], P.gold[2]); q.poly([22, 1, 28, 9, 33.5, 4, 32, 15, 24, 15], P.gold[1]);
      q.rect(12, 12.5, 20, 3, P.gold[3]); q.rect(12, 15, 20, 1, P.gold[0]);
      for (const [x, c] of [[14.5, P.red[3]], [21.5, P.cyan[3]], [28.5, P.red[3]]] as [number, Color][]) q.disc(x, 13.5, 1.1, c);
    });
    for (const [x, y] of [[10.5, 3.5], [21.7, 1.5], [33.2, 3.5]]) p.disc(x, y, 1, P.cream[4]);
    p.fig((q) => { q.rect(39, 14, 2, 38, P.gold[2]); q.rect(39, 14, 0.5, 38, P.gold[4]); });
    glow(p, 40, 9, 8, 0xfff0a0, 0.9); p.fig((q) => { q.poly(starPts(40, 9, 6, 2.6, 5), P.gold[3]); });
    p.disc(39.7, 8.8, 1.2, 0xffffff); hand(p, 39.5, 41);
  },

  // Meister der Tinkturen: alter Alchemist, drei Tränke kreisen um ihn
  meister_der_tinkturen(p) {
    p.vgrad(0, 0, 46, 52, [0x3a1420, 0x6a2430, 0x9a3c38]);
    p.ellRing(23, 22, 21, 18, 0xd08a50, 0.5); p.ellRing(23, 22, 18, 21, 0xb06840, 0.5);
    robe(p, 23, 37, 19, P.indigo, P.gold, 'chevron');
    face(p, 23, 25, { hair: ramp(0xd8d2ea), beard: 'long', old: true });
    hat(p, 23, 16, P.indigo, P.gold, -4);
    p.poly([22, 5, 24, 7, 22, 10, 20, 7], P.cyan[3]);
    flask(p, 6, 22, 4, P.red); flask(p, 40, 22, 4, P.cyan); flask(p, 38, 43, 4, P.lime);
    p.sparkle(8, 37, 0xe8c8ff, true); p.sparkle(35, 8, 0xe8c8ff);
  },

  // Verzauberer: eine Karte schwebt leuchtend zwischen seinen Händen
  verzauberer(p) {
    p.vgrad(0, 0, 46, 52, [0x06202c, 0x0c4450, 0x137070]);
    robe(p, 23, 29, 21, P.teal, P.navy, 'none');
    hood(p, 23, 16, P.teal);
    face(p, 23, 16, { hair: GREY, mustache: true, look: 0 });
    hood(p, 23, 16, P.teal, true);
    glow(p, 23, 40, 18, 0x9affea, 1);
    p.fig((q) => { q.rrect(16.5, 30, 13, 19, 0xfcfcfa, 1.5); }, 0x0a3a40);
    p.poly(starPts(23, 39.5, 5.5, 2.3, 5), P.gold[2]); p.poly(starPts(23, 39.5, 3, 1.3, 5), P.gold[4]);
    for (const [x, y] of [[18.2, 32.5], [27, 46]]) p.poly([x, y - 1.5, x + 1.2, y, x, y + 1.5, x - 1.2, y], P.teal[1]);
    hand(p, 10, 41); hand(p, 36, 41);
    for (const a of [200, 235, 305, 340]) { const t = (a * Math.PI) / 180; p.sparkle(23 + Math.cos(t) * 17, 42 + Math.sin(t) * 17, 0xb8fff0); }
  },

  // Weiter Mantel: der geöffnete Mantel zeigt innen den Nachthimmel
  weiter_mantel(p) {
    p.vgrad(0, 0, 46, 52, [0x5a2038, 0x8a3440, 0xc0603c]);
    p.fig((q) => {
      q.poly([23, 20, 34, 24, 45, 32, 46, 52, 0, 52, 1, 32, 12, 24], P.crimson[2]); q.poly([23, 20, 34, 24, 45, 32, 46, 52, 38, 52, 32, 30], P.crimson[1]);
      q.poly([23, 26, 32, 28, 41, 35, 42, 53, 4, 53, 5, 35, 14, 28], 0x101a4a); q.poly([23, 26, 27, 34, 27, 53, 19, 53, 19, 34], 0x1c2c6e);
    });
    p.stars(26, 6, 34, 40, 52, (() => { let i = 7; return () => { i = (i * 16807) % 2147483647; return i / 2147483647; }; })());
    p.path([9, 42, 14, 39, 17, 44], 0x9ab8ff, 0.5); p.path([30, 47, 34, 41, 38, 44], 0x9ab8ff, 0.5);
    for (const [x, y] of [[9, 42], [14, 39], [17, 44], [30, 47], [34, 41], [38, 44]]) p.sparkle(x, y, 0xfff0b0);
    p.fig((q) => { q.poly(arcPts(23, 45, 4.5, 4.5, 60, 300, 12).concat(arcPts(25.5, 45, 3.6, 3.6, 290, 70, 12)), 0xfff0b8); });
    hood(p, 23, 17, P.crimson); face(p, 23, 17, { hair: BLACK, beard: 'goatee' }); hood(p, 23, 17, P.crimson, true);
    p.fig((q) => { q.disc(22.5, 29.5, 1.8, P.gold[3]); });
    hand(p, 4, 34); hand(p, 42, 34);
  },

  // Einsiedler: Kapuze, langer grauer Bart, die Laterne wirft das einzige Licht
  einsiedler(p) {
    p.vgrad(0, 0, 46, 52, [0x0c0f1c, 0x1a2132, 0x2c3448]);
    glow(p, 36, 30, 24, 0xffb840, 0.8);
    robe(p, 19, 33, 18, ramp(0x7a6248), P.darkwood, 'none');
    hood(p, 19, 20, ramp(0x7a6248)); face(p, 19, 20, { hair: GREY, beard: 'long', old: true, look: 0.8 }); hood(p, 19, 20, ramp(0x7a6248), true);
    p.fig((q) => { q.poly([24, 52, 26, 40, 34, 24, 38, 25, 34, 42, 33, 52], ramp(0x7a6248)[2]); });
    p.fig((q) => {
      q.poly([36, 21, 40, 25, 32, 25], P.iron[2]); q.rect(32, 25, 9, 11, 0xffe08a); q.rect(32, 25, 1, 11, P.iron[1]); q.rect(40, 25, 1, 11, P.iron[1]); q.rect(31, 36, 11, 2, P.iron[1]);
    });
    flame(p, 36, 27, 8); hand(p, 36, 19);
    p.stars(8, 0, 0, 44, 10, (() => { let i = 3; return () => { i = (i * 48271) % 2147483647; return i / 2147483647; }; })());
  },

  // Bettelmann: geflickter Mantel, eine einzige Münze fällt in die Schale
  bettelmann(p) {
    p.vgrad(0, 0, 46, 52, [0x2a3040, 0x4a4a58, 0x7a6860]);
    for (let i = 0; i < 9; i++) p.line(3 + i * 5.3, (i * 17) % 23, 1 + i * 5.3, ((i * 17) % 23) + 5, 0x8a94a8, 0.5);
    robe(p, 23, 31, 20, ramp(0x6a6a58), P.darkwood, 'none');
    p.fig((q) => { q.poly([6, 40, 12, 38, 13, 45, 7, 46], P.crimson[2]); }); p.fig((q) => { q.poly([33, 39, 38, 41, 37, 46, 32, 45], P.navy[3]); });
    hood(p, 23, 18, ramp(0x6a6a58)); face(p, 23, 18, { hair: BROWN, beard: 'full', old: true, skin: DUSK }); hood(p, 23, 18, ramp(0x6a6a58), true);
    glow(p, 23, 36, 8, 0xffd860, 0.9); p.fig((q) => { q.disc(22.5, 36, 2.6, P.gold[3]); q.disc(22.5, 36, 1.4, P.gold[2]); });
    p.fig((q) => { q.ell(22.5, 43, 9, 2.5, P.wood[0]); q.poly([13, 43, 32, 43, 28, 50, 17, 50], P.wood[2]); q.poly([24, 45, 32, 43, 28, 50, 23, 50], P.wood[1]); });
    hand(p, 13.5, 46, DUSK); hand(p, 32, 46, DUSK);
  },

  // Zehntner: Steuereintreiber mit Federhut, Waage und Urkunde
  zehntner(p) {
    lozenges(p, 0x1f3328, 0x294434);
    robe(p, 20, 36, 18, P.red, P.gold, 'dots');
    p.fig((q) => { for (let i = 0; i < 5; i++) q.ell(12 + i * 4, 37 + (i === 2 ? 1.5 : 0.6), 2.8, 2.2, i % 2 ? 0xdcd8e4 : 0xf6f2ea); });
    face(p, 20, 25, { hair: BROWN, beard: 'goatee', mustache: true, look: 0.8 });
    p.fig((q) => { q.poly([10, 17, 11, 9, 20, 6, 30, 9, 31, 17], P.crimson[1]); q.poly([10, 17, 11, 9, 19, 6.5, 15, 17], P.crimson[2]); q.rect(9, 15, 23, 3, P.crimson[3]); });
    p.fig((q) => { q.poly([27, 16, 31, 6, 38, 1, 37, 7, 31, 15], 0xf6f2ea); q.line(28, 15, 36, 3, 0xb8b4c8, 0.5); });
    p.fig((q) => { q.rect(38, 19, 1.5, 33, P.gold[2]); q.poly([31, 21, 38.5, 19, 46, 21, 46, 22.5, 38.5, 20.5, 31, 22.5], P.gold[3]); q.disc(38.3, 18, 1.4, P.gold[4]); });
    p.line(32, 22, 30, 29, P.gold[3], 0.5); p.line(32, 22, 35, 29, P.gold[3], 0.5);
    p.fig((q) => { q.disc(32, 28, 1.6, P.gold[3]); q.poly([29, 29, 36, 29, 34, 31.5, 31, 31.5], P.gold[2]); });
    hand(p, 38.5, 43);
  },

  // Weltenwanderer: breitkrempiger Hut, Stab, hinter ihm geht eine Welt auf
  weltenwanderer(p) {
    sky(p, [0x060a22, 0x101a48, 0x1c3470], 26, 63);
    glow(p, 32, 16, 19, 0x7ac8ff, 0.7);
    p.ball(32, 16, 13, P.blue); p.poly([24, 9, 30, 6, 33, 10, 29, 15, 24, 16, 22, 12], P.green[2]); p.poly([34, 15, 41, 13, 43, 18, 38, 26, 35, 22], P.lime[2]);
    p.ellRing(32, 16, 18, 4, 0xcfe8ff, 0.7);
    hills(p, 45, 2, 30, 1, 0x0a1030);
    robe(p, 18, 37, 16, P.forest, P.tan, 'chevron');
    face(p, 18, 26, { hair: BROWN, long: true, beard: 'full', look: 0.9, skin: DUSK });
    p.fig((q) => { q.poly([10, 18, 12, 9, 17, 7, 24, 9, 26, 18], P.wood[2]); q.poly([18, 7, 24, 9, 26, 18, 18, 18], P.wood[1]); q.rect(10.5, 15, 15.5, 2, P.gold[2]); q.ell(17.5, 18.5, 16, 2.4, P.wood[2]); q.ell(14, 17.8, 9, 0.8, P.wood[4]); });
    p.fig((q) => { q.rect(38, 20, 2, 32, P.wood[2]); q.rect(38, 20, 0.5, 32, P.wood[4]); q.ring(38.5, 18, 3.2, P.gold[3], 1.4); });
    hand(p, 38.5, 40, DUSK);
  },

  // Wachposten: Helm, Kettenhaube und Hellebarde auf der Zinne
  wachposten(p) {
    sky(p, [0x0a1030, 0x1c2c5a, 0x40507c], 16, 71);
    p.fig((q) => { q.rect(36, 4, 2, 48, P.wood[2]); q.poly([37, 0, 39, 7, 35, 7], P.steel[3]); q.poly([38, 7, 45, 6, 44, 15, 38, 13], P.steel[2]); q.poly([38, 7, 45, 6, 44.5, 8, 38, 9], P.steel[4]); });
    robe(p, 20, 35, 18, P.steel, P.red, 'none');
    p.fig((q) => { q.poly([12, 35, 28, 35, 29, 52, 11, 52], P.red[2]); q.poly([21, 35, 28, 35, 29, 52, 21, 52], P.red[1]); q.poly(starPts(20, 44, 5, 2.1, 5), P.gold[3]); });
    face(p, 20, 23, { hair: null, brow: BROWN[0] });
    // Kettenhaube
    p.fig((q) => { q.poly([10, 13, 14, 13, 13, 24, 16, 32, 20, 34, 24, 32, 27, 24, 26, 13, 30, 13, 31, 28, 28, 37, 12, 37, 9, 28], P.iron[2]); for (let y = 15; y < 37; y += 2) for (let x = 9; x < 32; x += 2) if (q.get(x, y) !== -1) q.dot(x + (y % 4 ? 1 : 0), y, P.steel[3]); });
    p.fig((q) => { q.poly([10, 17, 11, 10, 15, 5, 20, 3, 25, 5, 29, 10, 30, 17], P.steel[2]); q.poly([20, 3, 25, 5, 29, 10, 30, 17, 23, 17], P.steel[1]); q.line(13, 12, 17, 6, P.steel[4], 1); q.rect(9, 15, 22, 2.5, P.steel[3]); q.rect(19, 15, 2.5, 9, P.steel[2]); q.rect(19, 15, 0.5, 9, P.steel[4]); });
    hand(p, 36.5, 38);
  },

  // Nachtwandler: schläft im Gehen, die Kerze in der Hand, der Mond im Rücken
  nachtwandler(p) {
    sky(p, [0x0c0a30, 0x1c1c58, 0x34408a], 24, 81);
    moon(p, 22, 20, 18);
    robe(p, 21, 37, 17, P.snow, P.blue, 'none');
    face(p, 21, 26, { hair: BROWN, asleep: true });
    p.fig((q) => {
      q.poly([12, 18, 14, 10, 21, 6, 30, 7, 37, 14, 39, 24, 36, 25, 33, 17, 29, 14, 30, 18], P.purple[2]); q.poly([27, 7, 30, 7, 37, 14, 39, 24, 36, 25, 33, 17, 29, 14], P.purple[1]);
      q.rect(11, 16, 20, 3.5, 0xf6f2ea); q.disc(37.5, 26, 2.8, 0xf6f2ea);
      for (const [x, y] of [[17, 12], [23, 10], [28, 12]]) q.poly(starPts(x, y, 1.7, 0.7, 5), P.gold[3]);
    });
    glow(p, 38, 34, 11, 0xffc050, 0.9);
    p.fig((q) => { q.rect(36.5, 37, 3, 7, 0xfcf6e4); q.ell(37.5, 44.5, 5, 1.5, P.gold[2]); }); flame(p, 37.5, 30, 7); hand(p, 37.5, 48);
  },

  // Schutzengel: Gesicht im Strahlenkranz, die Flügel rahmen das Bild
  schutzengel(p) {
    p.rays(23, 21, 14, 0x5a9ad8, 0x74b0e6);
    glow(p, 23, 19, 24, 0xfff6c8, 0.9);
    for (const m of [-1, 1]) p.fig((q) => {
      for (let i = 0; i < 6; i++) {
        const y = 13 + i * 5.5, l = 20 - i * 1.6;
        q.poly([23 + m * 6, 30 + i * 2, 23 + m * l, y, 23 + m * (l + 1.5), y + 5, 23 + m * 8, 38 + i * 2.4], i % 2 ? 0xe4ecf8 : 0xfcfcfa);
        q.line(23 + m * 7, 34 + i * 2.2, 23 + m * l, y + 3, 0xa8bcd8, 0.5);
      }
    }, 0x3a5a8a);
    robe(p, 23, 35, 13, P.snow, P.gold, 'dots');
    face(p, 23, 23, { hair: ramp(0xd8a03c), long: true });
    p.fig((q) => { q.poly([14, 19, 15, 13, 23, 10.5, 31, 13, 32, 19, 28, 15, 23, 14.5, 18, 15], ramp(0xd8a03c)[3]); });
    p.ellRing(23, 6.5, 9, 2.8, 0x7a4a08, 1.8); p.ellRing(23, 6, 9, 2.6, P.gold[4], 1.1);
  },

  // Duo: zwei gekreuzte Lauten, dazwischen steigen Noten auf
  duo(p) {
    p.rays(23, 28, 10, 0x4a1440, 0x5c1c4c);
    glow(p, 23, 24, 20, 0xffb060, 0.6);
    for (const m of [1, -1]) {
      const c = m > 0 ? P.orange : P.teal, wd = m > 0 ? P.wood : P.darkwood;
      const at = (u: number, v: number) => { const a = m * 0.62, x = u * Math.cos(a) - v * Math.sin(a), y = u * Math.sin(a) + v * Math.cos(a); return [23 - m * 2 + x, 27 + y]; };
      const pl = (q: Pix, a: number[], col: Color) => { const o: number[] = []; for (let i = 0; i < a.length; i += 2) o.push(...at(a[i], a[i + 1])); q.poly(o, col); };
      p.fig((q) => {
        pl(q, [-1.5, -20, 1.5, -20, 2, 6, -2, 6], wd[1]); pl(q, [-2.5, -26, 2, -26, 2, -19, -2, -19], wd[3]);
        const b: number[] = []; for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI * 2; b.push(Math.sin(t) * (8.5 - Math.cos(t) * -1.6), 11 - Math.cos(t) * 10.5); }
        pl(q, b, c[2]); pl(q, b.map((v, i) => (i % 2 ? 11 + (v - 11) * 0.82 : v * 0.8)), c[3]);
        const [hx, hy] = at(0, 9); q.disc(hx - 0.5, hy - 0.5, 2.8, INK); q.ring(hx - 0.5, hy - 0.5, 3.6, wd[1], 0.8);
        pl(q, [-4, 16.5, 4, 16.5, 4, 18, -4, 18], INK);
      });
      for (const u of [-1, 0, 1]) { const [a, b] = at(u, -19), [d, e] = at(u, 17); p.line(a, b, d, e, 0xfdf0c8, 0.5); }
    }
    for (const [x, y] of [[21, 9], [27, 4]]) p.fig((q) => { q.ell(x, y + 4, 2, 1.5, 0xffe9a0); q.rect(x + 1.5, y - 3, 1, 7, 0xffe9a0); q.poly([x + 2, y - 3, x + 5, y - 1, x + 5, y + 1, x + 2, y - 0.5], 0xffe9a0); });
  },

  // Vorsprung: geflügelter Stiefel, immer einen Schritt voraus
  vorsprung(p) {
    p.vgrad(0, 0, 46, 52, [0x103a5a, 0x1f78a0, 0x7ac8c8]);
    for (const [x, y, l] of [[0, 14, 12], [2, 22, 8], [0, 31, 13], [3, 39, 9], [1, 46, 14]]) p.rect(x, y, l, 1, 0xd8f4f4);
    glow(p, 26, 28, 20, 0xfff2b0, 0.5);
    p.fig((q) => {
      q.poly([19, 6, 33, 6, 32, 28, 36, 33, 44, 36, 45, 42, 18, 42, 18, 30], P.crimson[2]); q.poly([19, 6, 24, 6, 23, 30, 24, 41, 18, 41, 18, 30], P.crimson[3]);
      q.poly([28, 6, 33, 6, 32, 28, 36, 33, 44, 36, 44.5, 39, 34, 37, 28, 31], P.crimson[1]);
      q.rect(18, 5, 16, 5, P.gold[2]); q.rect(18, 5, 16, 1, P.gold[4]); q.rect(17, 41, 29, 3, P.darkwood[1]); q.rect(17, 44, 8, 3, P.darkwood[0]); q.rect(18, 26, 14, 2, P.gold[2]);
    });
    for (let i = 0; i < 4; i++) { p.line(29, 13 + i * 3.4, 32, 14.5 + i * 3.4, P.gold[4], 0.5); p.line(29, 14.5 + i * 3.4, 32, 13 + i * 3.4, P.gold[4], 0.5); }
    p.fig((q) => {
      for (let i = 0; i < 4; i++) { const y = 10 + i * 5.2; q.poly([24, 26 + i * 1.4, 3 + i * 3.2, y, 5 + i * 3.2, y + 6, 23, 31 + i * 1.4], i % 2 ? 0xdfe8f4 : 0xfcfcfa); q.line(22, 29 + i * 1.4, 6 + i * 3.2, y + 3, 0x9ab0cc, 0.5); }
      q.disc(23.5, 29.5, 2.4, P.gold[3]);
    });
  },

  // Adlerauge: Kopf des Adlers im Profil, der Blick sitzt
  adlerauge(p) {
    p.rays(20, 20, 13, 0xe8a83c, 0xf4bf58);
    const W = 0xfcfaf2, S1 = 0xd8d4dc, S2 = 0xa8a4b8;
    p.fig((q) => {
      q.poly([4, 53, 5, 36, 8, 18, 15, 8, 25, 6, 32, 10, 35, 17, 33, 26, 27, 34, 28, 44, 31, 53], W);
      q.poly([4, 53, 5, 36, 8, 18, 12, 12, 11, 30, 14, 53], S1);
      q.poly([33, 26, 27, 34, 28, 44, 31, 53, 24, 53, 22, 36, 26, 28], S1);
      q.poly([4, 53, 5, 45, 9, 49, 12, 44, 16, 50, 20, 45, 24, 50, 28, 45, 31, 53], BROWN[1]);
      for (const [x, y] of [[13, 28], [18, 32], [12, 37], [17, 41], [22, 38], [8, 32], [23, 44], [9, 42]]) q.path([x, y, x + 1.5, y + 3, x + 3, y], S2, 0.5);
    });
    p.fig((q) => {
      q.poly([31, 14, 38, 15, 44, 20, 45, 28, 42, 33, 40, 26, 34, 25, 29, 24], P.gold[2]); q.poly([31, 14, 38, 15, 44, 20, 42, 20, 36, 18, 30, 18], P.gold[4]);
      q.poly([29, 24, 34, 25, 40, 26, 41, 29, 34, 28, 29, 26.5], P.orange[1]);
    });
    p.disc(36, 19, 0.7, INK);
    p.poly([17, 13, 31, 17, 31, 19, 24, 18, 17, 15.5], INK);
    p.fig((q) => { q.disc(25, 20, 3.2, P.gold[3]); }); p.disc(25.3, 20, 1.7, INK); p.dot(24.5, 19, 0xffffff); p.dot(24, 19, 0xffffff);
    p.poly([18, 13, 31, 16.5, 30, 18, 22, 17], INK);
  },

  // Adlerecho: Adler mit ausgebreiteten Schwingen, darunter hallt sein Ruf nach
  adlerecho(p) {
    p.vgrad(0, 0, 46, 52, [0x1c4a9a, 0x3f8ad0, 0xa8dcf0]);
    for (const r of [12, 17, 22]) p.path(arcPts(23, 34, r, r * 0.7, 25, 155, 24), 0xe4f6ff, 0.7);
    for (const m of [-1, 1]) p.fig((q) => {
      const X = (v: number) => 23 + m * v;
      for (let i = 0; i < 6; i++) q.poly([X(4 + i * 2.6), 20 - i * 1.4, X(7 + i * 2.6), 18 - i * 1.4, X(10 + i * 2.6), 33 - i * 3.4, X(7.5 + i * 2.6), 34 - i * 3.2], i % 2 ? BROWN[1] : BROWN[2]);
      q.poly([X(2), 17, X(8), 10, X(16), 6, X(22), 5, X(20), 11, X(12), 18, X(5), 24], BROWN[2]);
      q.poly([X(2), 17, X(8), 10, X(16), 6, X(22), 5, X(15), 9, X(8), 14, X(3), 20], BROWN[3]);
    });
    p.fig((q) => {
      q.poly([19, 36, 27, 36, 30, 46, 25, 44, 23, 47, 21, 44, 16, 46], 0xfcfaf2); q.poly([18, 17, 28, 17, 28, 30, 25, 38, 21, 38, 18, 30], BROWN[1]);
      for (const [x, y] of [[20, 24], [24, 24], [22, 28], [20, 32], [24, 32]]) q.path([x, y, x + 1, y + 2, x + 2, y], BROWN[3], 0.5);
      q.poly([18, 19, 19, 11, 23, 8, 27, 11, 28, 19, 25.5, 17.5, 23, 20, 20.5, 17.5], 0xfcfaf2);
    });
    p.fig((q) => { q.poly([21, 13, 25, 13, 24, 17, 23, 19, 22, 17], P.gold[3]); });
    p.line(19.5, 12, 21.5, 13, INK, 1); p.line(26, 12, 24.5, 13, INK, 1);
    p.path([20, 38, 19, 41], P.gold[2], 1); p.path([26, 38, 27, 41], P.gold[2], 1);
  },

  // Ruhekissen: besticktes Kissen mit Quasten, darüber ein schlafender Mond
  ruhekissen(p) {
    sky(p, [0x120a34, 0x2c1c66, 0x54368e], 18, 91);
    glow(p, 20, 14, 16, 0xfff0b0, 0.5);
    p.fig((q) => { q.poly(arcPts(21, 14, 10, 10, 50, 310, 20).concat(arcPts(26, 14, 8, 8, 300, 60, 18)), 0xffeeb0); });
    p.path(arcPts(16.5, 13, 1.6, 1.2, 20, 160, 6), INK, 0.5); p.line(17, 18, 19, 17.5, INK, 0.5);
    p.fig((q) => {
      q.poly([4, 29, 12, 28, 23, 26.5, 34, 28, 42, 29, 43.5, 38, 43, 48, 34, 49.5, 23, 50.5, 12, 49.5, 3, 48, 2.5, 38], P.crimson[2]);
      q.poly([4, 29, 12, 28, 23, 26.5, 34, 28, 42, 29, 33, 32, 23, 31, 12, 33, 7, 38, 4, 46, 2.5, 38], P.crimson[3]); q.poly([42, 29, 43.5, 38, 43, 48, 34, 49.5, 23, 50.5, 12, 49.5, 26, 47, 37, 43], P.crimson[1]);
      q.ellRing(22.5, 39.5, 11, 5, P.gold[2], 0.7); q.poly(starPts(22.8, 40, 4, 1.7, 5), P.gold[3]);
    });
    for (const [x, y] of [[4, 30], [42, 30], [3, 48], [43, 48]]) p.fig((q) => { q.disc(x, y, 1.6, P.gold[3]); q.poly([x - 1, y + 1, x + 1.5, y + 1, x + 2, y + 4, x - 1.5, y + 4], P.gold[2]); });
  },

  // Haltegriff: gepanzerte Faust hält eine leuchtende Karte fest
  haltegriff(p) {
    p.rays(23, 18, 12, 0x0e3a44, 0x155260);
    glow(p, 23, 16, 21, 0x8af0ff, 0.8);
    p.fig((q) => { q.poly([13, 5, 31, 2, 34, 29, 16, 32], 0xfcfcfa); });
    p.fig((q) => { q.poly([22, 8, 28.5, 15.5, 23.5, 25, 17, 17], P.cyan[2]); q.poly([22, 8, 23.5, 25, 17, 17], P.cyan[3]); });
    p.fig((q) => {
      q.poly([14, 40, 33, 40, 36, 53, 11, 53], P.steel[1]); q.poly([14, 40, 22, 40, 20, 53, 11, 53], P.steel[2]); q.rect(12, 41, 23, 3, P.gold[2]); q.rect(12, 41, 23, 1, P.gold[4]);
      q.rrect(12, 25, 23, 16, P.steel[2], 3);
    });
    for (let i = 0; i < 4; i++) p.fig((q) => { q.rrect(17, 22.5 + i * 4.2, 17 - i, 4.4, P.steel[3], 1.5); q.rect(18, 23 + i * 4.2, 13 - i, 1, 0xffffff); q.rect(25, 23 + i * 4.2, 0.5, 3.5, P.steel[0]); });
    p.fig((q) => { q.poly([10, 38, 9, 28, 12, 21, 17, 19, 19, 23, 16, 29, 17, 38], P.steel[2]); q.poly([10, 37, 10, 28, 13, 22, 16, 20.5, 13, 29, 13, 37], P.steel[4]); });
  },

  // Schlussecho: Hornbläser auf dem Turm, der letzte Ton zieht über die Abendsonne
  schlussecho(p) {
    sky(p, [0x2a1450, 0x7a2f6a, 0xe06a50, 0xf6b060], 10, 33);
    p.disc(32, 33, 9, 0xffe9a0); p.disc(32, 33, 7, 0xfff8d8);
    hills(p, 40, 3, 20, 1, 0x5a1e50); hills(p, 45, 2, 14, 3, 0x32123c);
    for (const r of [7, 12, 17, 22]) p.path(arcPts(24, 14, r, r, -48, 38, 20), 0xffe6b0, 1);
    p.fig((q) => {
      q.poly([4, 14, 8, 15, 16, 12, 23, 6, 25, 7, 26, 20, 24, 21, 17, 17, 8, 18.5, 4, 17.5], P.gold[2]); q.poly([5, 14.5, 8, 15, 16, 12, 23, 6, 24, 12, 16, 15, 8, 16.5], P.gold[4]);
      q.ell(24.8, 13.5, 2.2, 7.3, P.gold[1]); q.ell(25.2, 13.5, 1.1, 5.4, INK); q.rect(12, 13, 1.5, 5.5, P.crimson[2]);
    });
    p.fig((q) => { q.poly([10, 18, 14, 18, 13, 30, 11, 27, 8, 31], P.crimson[2]); });
    p.fig((q) => { q.poly([1, 36, 1, 31, 5, 31, 5, 34, 9, 34, 9, 31, 13, 31, 13, 34, 17, 34, 17, 31, 21, 31, 21, 37, 19, 39, 19, 53, 3, 53, 3, 39], P.slate[2]); q.poly([13, 39, 19, 39, 19, 53, 13, 53], P.slate[1]); q.rect(9, 42, 3, 6, 0xffd070); });
  },

  // Mutprobe: das Schwert steckt im Runenstein, Licht fällt von oben
  mutprobe(p) {
    p.vgrad(0, 0, 46, 52, [0x140f28, 0x241a44, 0x3a2a60]);
    p.poly([15, 0, 31, 0, 41, 52, 5, 52], 0x4a3a7c); p.poly([19, 0, 27, 0, 33, 52, 13, 52], 0x6452a0);
    p.fig((q) => { q.poly([3, 53, 6, 42, 13, 37, 21, 36, 32, 37, 40, 43, 43, 53], P.slate[2]); q.poly([6, 42, 13, 37, 21, 36, 30, 37, 24, 42, 12, 44], P.slate[4]); q.poly([32, 37, 40, 43, 43, 53, 30, 53, 27, 43], P.slate[1]); });
    p.fig((q) => {
      q.poly([20, 16, 26, 16, 25.5, 40, 20.5, 40], P.steel[2]); q.poly([20, 16, 23, 16, 23, 40, 20.5, 40], P.steel[4]); q.rect(22.6, 18, 0.8, 21, P.steel[1]);
      q.poly([12, 13, 16, 14.5, 30, 14.5, 34, 13, 34, 16, 30, 17.5, 16, 17.5, 12, 16], P.gold[2]); q.line(13, 14, 33, 14.5, P.gold[4], 0.5);
      q.rect(21, 6, 4, 9, P.crimson[2]); for (let i = 0; i < 4; i++) q.line(21, 8 + i * 2, 24.5, 6.5 + i * 2, P.crimson[0], 0.5); q.disc(22.8, 4.5, 2.4, P.gold[3]);
    });
    p.disc(22.7, 4.5, 1, P.red[3]); p.line(19, 40, 27, 40, INK, 1);
    for (const x of [11, 17, 30, 35]) p.path([x, 45, x + 1.5, 48, x, 50, x + 2, 50], P.cyan[3], 0.5);
    p.sparkle(24, 28, 0xffffff, true); p.sparkle(10, 24, 0xe8d8ff); p.sparkle(37, 30, 0xe8d8ff);
  },

  // Sprungbrett: Laubfrosch sitzt sprungbereit auf dem Seerosenblatt
  sprungbrett(p) {
    p.vgrad(0, 0, 46, 52, [0x0c3a5a, 0x14607a, 0x1f8a90]);
    p.disc(35, 9, 6, 0xf4f8e0); for (const [x, y, w] of [[28, 24, 14], [31, 27, 9], [2, 30, 8], [36, 33, 9]]) p.rect(x, y, w, 0.5, 0x9ae0d8);
    p.fig((q) => { q.ell(23, 44, 21, 6, P.green[0]); q.ell(23, 43, 21, 5.5, P.green[2]); q.poly([23, 43, 46, 38, 46, 44], 0x1a7a88); }, 0x0a3040);
    for (const a of [-16, -8, 0, 8]) p.line(23, 43, 23 + a, 47.5, P.green[1], 0.5);
    p.fig((q) => {
      q.poly([5, 43, 7, 32, 13, 26, 19, 30, 18, 40, 14, 44], P.green[2]); q.poly([38, 43, 37, 32, 31, 26, 26, 30, 27, 40, 31, 44], P.green[1]);
      q.poly([13, 24, 32, 24, 33, 34, 29, 43, 16, 43, 12, 34], P.lime[2]); q.poly([17, 30, 28, 30, 28, 39, 26, 43, 19, 43, 17, 39], P.cream[3]);
      q.poly([9, 21, 13, 15, 32, 15, 36, 21, 34, 27, 27, 31, 18, 31, 11, 27], P.lime[2]); q.poly([9, 21, 13, 15, 27, 15, 20, 19, 12, 25], P.lime[4]);
      q.disc(13.5, 14, 4.6, P.lime[3]); q.disc(31, 14, 4.6, P.lime[2]);
    });
    for (const x of [13.5, 31]) { p.disc(x, 14, 3, P.gold[3]); p.ell(x, 14, 2.4, 0.9, INK); p.dot(x - 1, 12.5, 0xffffff); }
    p.path([11, 24, 17, 26.5, 23, 27, 28, 26.5, 34, 24], INK, 0.7); p.dot(21, 21, INK); p.dot(24, 21, INK);
    for (const m of [-1, 1]) p.fig((q) => { const X = (v: number) => 22.7 + m * v; q.poly([X(6), 32, X(9), 32, X(10), 42, X(14), 45, X(10), 44.5, X(9), 46.5, X(7.5), 44.5, X(4), 45, X(6.5), 42], P.lime[2]); });
  },

  // Farbwechsel: Chamäleon auf dem Ast, die Haut läuft durch alle Farben
  farbwechsel(p) {
    p.vgrad(0, 0, 46, 52, [0x0e3a2c, 0x185640, 0x0e3a2c]);
    for (const [x, y, d] of [[2, 6, 1], [42, 4, -1], [44, 20, -1], [4, 48, 1], [40, 49, -1]]) p.poly([x, y, x + d * 7, y - 4, x + d * 13, y + 1, x + d * 7, y + 4], 0x24745a);
    p.fig((q) => { q.poly([0, 39, 20, 37, 46, 40, 46, 44, 20, 41, 0, 43], P.wood[2]); q.line(0, 39.5, 20, 37.5, P.wood[4], 0.5); });
    const skin = p.layer(), hue = [0x2fc6a0, 0x35a8e0, 0x6a78ee, 0xa85fe0, 0xe858a8, 0xf4884a];
    skin.poly([5, 25, 8, 19, 14, 12, 18, 9, 20, 17, 26, 15, 33, 17, 38, 24, 38, 32, 33, 36, 22, 36, 15, 32, 8, 30, 4, 28], 1);
    skin.poly([32, 34, 39, 27, 43, 33, 43, 43, 38, 49, 31, 48, 28, 43, 32, 40, 35, 44, 38, 42, 39, 36, 35, 36], 1);
    skin.rect(15, 32, 4, 7, 1); skin.rect(27, 33, 4, 6, 1);
    const e = 1 / p.k;
    for (let y = 0; y < p.h; y += e) for (let x = 0; x < p.w; x += e) if (skin.dotAt(x, y) !== -1) skin.dot(x, y, hue[Math.max(0, Math.min(5, Math.floor((x - 5 + Math.sin(y * 0.5) * 2) / 6.5)))]);
    skin.outline(INK); p.blit(skin);
    p.path([20, 17, 26, 15, 33, 17, 38, 24], 0xffffff, 0.5); for (const [x, y] of [[22, 22], [27, 20], [32, 23], [24, 28], [30, 29], [35, 28], [20, 30]]) p.disc(x, y, 1, 0xfff0c8);
    p.fig((q) => { q.disc(12, 21, 4, 0x8af0c8); q.disc(11.5, 21, 2.3, P.gold[3]); }); p.disc(11, 21, 1.1, INK); p.dot(10.5, 20, 0xffffff);
    p.path([4.5, 27, 9, 27.5, 14, 26.5], INK, 0.7);
  },

  // Gefolgschaft: Zug aus Kapuzen, vorn der Anführer mit der Laterne
  gefolgschaft(p) {
    sky(p, [0x0a1030, 0x1c2a60, 0x40508a], 18, 44);
    hills(p, 40, 2, 16, 2, 0x101838);
    const cowl = (x: number, y: number, k: number, r: Ramp) => p.fig((q) => {
      const at = (a: number[]) => a.map((v, i) => (i % 2 ? y : x) + v * k);
      q.poly(at([0, -12, 5, -9, 7, -2, 10, 6, 12, 40, -12, 40, -10, 6, -7, -2, -5, -9]), r[2]); q.poly(at([0, -12, 5, -9, 7, -2, 10, 6, 12, 40, 3, 40, 2, 6]), r[1]);
      q.poly(at([0, -8, 4, -5, 4.5, 1, 0, 6, -4.5, 1, -4, -5]), INK);
      q.disc(x - 1.8 * k - 0.5, y - 1.5 * k, 0.6, 0xffe08a); q.disc(x + 1.6 * k, y - 1.5 * k, 0.6, 0xffe08a);
    });
    cowl(6, 22, 0.6, P.navy); cowl(39, 22, 0.6, P.navy); cowl(13, 23, 0.8, P.teal); cowl(33, 23, 0.8, P.crimson); cowl(23, 21, 1.15, P.purple);
    glow(p, 23, 40, 14, 0xffc050, 1);
    p.fig((q) => { q.poly([19, 36, 23, 32, 27, 36], P.iron[2]); q.rect(19, 36, 8, 9, 0xffe9a0); q.rect(19, 36, 1, 9, P.iron[1]); q.rect(26, 36, 1, 9, P.iron[1]); q.rect(18, 45, 10, 2, P.iron[1]); });
    flame(p, 23, 37, 7); hand(p, 23, 31.5);
  },

  // Einzelgänger: Wolfskopf heult den Mond an
  einzelgaenger(p) {
    sky(p, [0x081030, 0x142456, 0x2c4a86], 22, 55);
    glow(p, 31, 14, 20, 0xc8dcff, 0.6); p.disc(31, 14, 11, 0xf2f4ea); for (const [x, y, r] of [[27, 11, 2], [35, 17, 2.4], [32, 7, 1.4]]) p.disc(x, y, r, 0xd4d8dc);
    hills(p, 44, 3, 18, 1, 0x0e1a3e);
    const G = ramp(0x8c97b4);
    p.fig((q) => {
      q.poly([3, 53, 5, 38, 9, 28, 8, 19, 12, 23, 17, 22, 24, 15, 31, 7, 34, 7, 33, 11, 29, 17, 32, 16, 31, 19, 26, 26, 27, 34, 33, 44, 34, 53], G[2]);
      q.poly([12, 23, 17, 22, 24, 15, 31, 7, 26, 15, 20, 24, 12, 30, 8, 42, 5, 50, 5, 38, 9, 28], G[3]);
      q.poly([26, 26, 27, 34, 33, 44, 34, 53, 20, 53, 24, 46, 19, 46, 23, 38, 19, 38, 23, 30], G[4]);
      q.poly([8, 19, 12, 23, 10, 27], G[0]);
    });
    p.poly([33, 7, 34.5, 7, 34, 9, 32.5, 9], INK); p.path([32, 11, 28, 16, 24, 21], INK, 0.7); p.path([18, 22, 20, 21, 21, 19.5], INK, 0.7);
    for (const [x, y] of [[9, 34], [13, 38], [8, 43], [14, 46], [11, 50]]) p.path([x, y, x + 1, y + 3, x + 3, y + 1], G[1], 0.5);
  },

  // Sternwart: Fernrohr aus Messing auf dem Stativ vor dem Sternenhimmel
  sternwart(p) {
    sky(p, [0x060a26, 0x14205c, 0x2c4690], 40, 77);
    p.fig((q) => { q.disc(37, 9, 4.6, P.orange[3]); }); p.ellRing(37, 9, 8.5, 2.2, P.gold[4], 1);
    p.path([4, 8, 11, 5, 16, 11, 24, 7], 0x86a8ff, 0.5); for (const [x, y] of [[4, 8], [11, 5], [16, 11], [24, 7]]) p.sparkle(x, y, 0xffffff);
    p.fig((q) => { q.poly([0, 53, 0, 46, 23, 42, 46, 46, 46, 53], P.slate[1]); q.line(0, 46, 23, 42.5, P.slate[3], 1); });
    p.fig((q) => { q.poly([20, 31, 23, 31, 13, 50, 10, 50], P.wood[2]); q.poly([22, 31, 25, 31, 35, 50, 32, 50], P.wood[1]); q.poly([21.5, 31, 24, 31, 24, 48, 21.5, 48], P.wood[3]); });
    p.fig((q) => {
      q.poly([6, 36, 9, 40, 18, 34.5, 15.5, 30.5], P.darkwood[2]); q.poly([14, 30, 17.5, 36, 31, 27.5, 27, 21], P.gold[2]); q.poly([26, 20, 30.5, 28, 42, 20.5, 37, 12.5], P.gold[2]);
      q.poly([14, 30, 15.2, 32, 28, 23.5, 27, 21], P.gold[4]); q.poly([26, 20, 27.4, 22.4, 38.5, 15, 37, 12.5], P.gold[4]); q.poly([16.5, 34.5, 17.5, 36, 31, 27.5, 30, 26], P.gold[1]); q.poly([29.5, 26.2, 30.5, 28, 42, 20.5, 41, 18.7], P.gold[1]);
      q.poly([36, 12, 41, 21, 43.5, 19.5, 38.5, 10.5], P.crimson[2]); q.poly([25, 20, 30, 29, 31.5, 28, 26.5, 19], P.crimson[2]);
    });
    p.fig((q) => { q.disc(22.5, 31, 2.6, P.gold[3]); });
  },

  // Marktschreier: Ausrufer mit Schalltrichter vor der gestreiften Bude
  marktschreier(p) {
    p.vgrad(0, 0, 46, 52, [0x7a3a5a, 0xc8605a, 0xf0a860]);
    robe(p, 17, 38, 16, P.blue, P.cream, 'dots');
    face(p, 17, 27, { hair: BLACK, mustache: true, look: 0.9, skin: DUSK });
    p.poly([8, 41, 26, 41, 27, 53, 7, 53], P.tan[3]); p.rect(8, 41, 18, 1, P.tan[1]); p.rect(12, 46, 10, 1, P.tan[1]);
    p.fig((q) => { q.poly([8, 20, 9, 15, 17, 13, 25, 15, 26, 20], P.crimson[2]); q.poly([18, 13, 25, 15, 26, 20, 18, 20], P.crimson[1]); q.rect(7.5, 18.5, 19.5, 2, P.gold[2]); });
    p.fig((q) => { for (let i = 0; i < 6; i++) { const x = i * 8 - 1; q.rect(x, 0, 8, 7, i % 2 ? 0xfcfcfa : P.red[2]); q.disc(x + 3.7, 7, 3.7, i % 2 ? 0xfcfcfa : P.red[2]); } });
    p.fig((q) => { q.poly([22, 32, 25, 32, 39, 24, 41, 25, 41, 45, 39, 46, 25, 37, 22, 37], P.gold[2]); q.poly([22, 32, 25, 32, 39, 24, 39.5, 30, 25, 34, 22, 34], P.gold[4]); q.ell(40.5, 35, 2.6, 10.6, P.gold[1]); q.ell(41, 35, 1.4, 8.4, INK); });
    hand(p, 28, 39, DUSK); for (const [a, b, c, d] of [[43, 23, 45.5, 20], [44, 35, 46, 35], [43, 47, 45.5, 50]]) p.line(a, b, c, d, 0xffffff, 1);
  },

  // Nachtschatten: Zweig mit violetten Blüten und schwarzen Beeren
  nachtschatten(p) {
    p.vgrad(0, 0, 46, 52, [0x140a30, 0x281452, 0x40206e]);
    glow(p, 23, 22, 22, 0xb080ff, 0.6);
    const leaf = (x: number, y: number, dx: number, dy: number) => p.fig((q) => {
      const nx = -dy * 0.36, ny = dx * 0.36, mx = x + dx * 0.4, my = y + dy * 0.4;
      q.poly([x, y, mx + nx, my + ny, x + dx, y + dy, mx - nx, my - ny], P.green[1]); q.poly([x, y, mx - nx, my - ny, x + dx, y + dy], P.green[2]); q.line(x, y, x + dx, y + dy, P.green[4], 0.5);
    });
    p.path([22, 52, 24, 42, 21, 32, 24, 22, 23, 12], P.forest[2], 1.5); p.path([21, 33, 13, 27, 11, 21], P.forest[2], 1); p.path([24, 25, 32, 20, 35, 15], P.forest[2], 1);
    leaf(23, 43, -17, -4); leaf(24, 42, 18, 1); leaf(22, 32, 19, -3); leaf(22, 36, -18, 2); leaf(24, 22, -13, -8);
    for (const [x, y, r] of [[11, 17, 7], [35, 12, 7.5], [22, 9, 6.5]]) p.fig((q) => { q.poly(starPts(x, y, r, r * 0.5, 5), P.purple[3]); q.poly(starPts(x, y, r * 0.65, r * 0.3, 5), P.purple[4]); q.poly([x - 1.2, y, x + 1.2, y, x, y + 4], P.gold[3]); });
    for (const [x, y] of [[29, 41], [34, 45], [27, 47]]) { p.fig((q) => { q.ball(x, y, 3.6, ramp(0x3c2a66)); }); p.rect(x - 1.5, y - 2, 1, 1, 0xffffff); p.poly(starPts(x + 0.5, y - 3.4, 2, 0.7, 5), P.green[3]); }
  },

  // Weltenesche: mächtiger Baum trägt eine Weltkugel, die Wurzeln greifen ins Leere
  weltenesche(p) {
    p.vgrad(0, 0, 46, 52, [0x070a26, 0x141c54, 0x2a3a86]);
    p.stars(26, 0, 0, 46, 52, (() => { let i = 11; return () => { i = (i * 16807) % 2147483647; return i / 2147483647; }; })());
    glow(p, 23, 16, 24, 0x9affc8, 0.7);
    p.fig((q) => { for (const [x, y, r] of [[9, 17, 8], [37, 17, 8], [15, 9, 8.5], [31, 9, 8.5], [23, 7, 7], [23, 17, 11]]) { q.disc(x, y, r, P.green[1]); q.disc(x - 1.2, y - 1.4, r - 1.6, P.green[2]); q.disc(x - 2.2, y - 2.6, r * 0.5, P.green[3]); } });
    p.fig((q) => {
      q.poly([19, 23, 14, 18, 16, 17, 21, 20, 22, 13, 24, 13, 25, 20, 30, 16, 32, 17, 27, 23, 27, 33, 32, 38, 42, 41, 45, 47, 38, 44, 32, 43, 34, 51, 28, 44, 24, 42, 23, 52, 20, 43, 13, 51, 15, 43, 8, 44, 1, 48, 4, 41, 14, 38, 19, 33], P.wood[2]);
      q.poly([24, 21, 27, 23, 27, 33, 32, 38, 42, 41, 45, 47, 38, 44, 32, 43, 34, 51, 28, 44, 25, 38], P.wood[1]); q.line(20.5, 24, 20.5, 34, P.wood[4], 0.5); q.line(20.5, 34, 14, 40, P.wood[4], 0.5);
    });
    for (const [x, y] of [[9, 14], [36, 13], [16, 5], [30, 6], [12, 22], [35, 22], [23, 9]]) p.fig((q) => { q.poly(starPts(x, y, 2.4, 1, 5), P.gold[4]); });
    p.fig((q) => { q.disc(23, 29, 2.6, 0xaef4ff); }); glow(p, 23, 29, 6, 0xaef4ff, 0.7);
  },

  // Sedimente: Sanduhr, der Sand legt sich in farbigen Schichten ab
  sedimente(p) {
    p.vgrad(0, 0, 46, 52, [0x2a1440, 0x4a2260, 0x6e3470]);
    glow(p, 23, 26, 24, 0xffc880, 0.5);
    const glass = [13, 9, 33, 9, 33, 15, 31, 20, 25, 26, 31, 32, 33, 37, 33, 44, 13, 44, 13, 37, 15, 32, 21, 26, 15, 20, 13, 15];
    p.fig((q) => { q.poly(glass, 0xc4e6f2); });
    p.poly([14.5, 15, 31.5, 15, 30, 19.5, 24, 25.5, 22, 25.5, 16, 19.5], P.gold[3]); p.poly([14.5, 15, 31.5, 15, 31, 16.5, 15, 16.5], P.gold[4]); p.rect(22.5, 25, 1, 9, P.gold[3]);
    const rows: Color[] = [P.crimson[2], P.orange[2], P.teal[2], P.cream[3], P.gold[3]];
    rows.forEach((c, i) => { const y = 41.8 - i * 2.2; p.rect(14, y, 18, 2.2, c); });
    p.poly([18, 33.2, 23, 31, 28, 33.2], P.gold[4]);
    p.line(15.5, 12, 15.5, 16, 0xffffff, 1); p.line(15.5, 36, 15.5, 41, 0xffffff, 1);
    for (const y of [4, 43]) p.fig((q) => { q.rrect(8, y, 30, 5.5, P.wood[2], 1.5); q.rect(9, y + 0.5, 27, 1, P.wood[4]); q.rect(9, y + 4, 28, 1, P.wood[0]); });
    for (const x of [9.5, 34]) p.fig((q) => { q.rect(x, 9.5, 2.5, 33.5, P.gold[2]); q.rect(x, 9.5, 0.5, 33.5, P.gold[4]); q.disc(x + 0.8, 26, 2, P.gold[3]); });
  },

  // Treppe: Stufen führen hinauf zu einem Tor aus Licht
  treppe(p) {
    sky(p, [0x0c1238, 0x1c2a68, 0x3c4c94], 24, 21);
    glow(p, 23, 15, 22, 0xffe08a, 1);
    p.fig((q) => { q.disc(23, 12, 10, P.stone[2]); q.rect(13, 12, 20, 12, P.stone[2]); q.rect(13, 12, 3, 12, P.stone[4]); q.rect(30, 12, 3, 12, P.stone[1]); q.disc(23, 12, 7, 0xffe9a0); q.rect(16, 12, 14, 12, 0xffe9a0); });
    p.poly(starPts(23, 13, 5.5, 2.3, 5), 0xffffff);
    for (let i = 0; i < 7; i++) {
      const y = 22 + i * 4.3, w = 9 + i * 2.6;
      p.fig((q) => { q.rect(23 - w, y, w * 2, 5, P.stone[1]); q.rect(23 - w, y, w * 2, 1.5, P.stone[4]); q.rect(23 + w * 0.5, y + 1.5, w * 0.5, 3.5, P.stone[0]); });
      p.rect(23 - w * 0.42, y, w * 0.84, 1.5, P.crimson[3]); p.rect(23 - w * 0.42, y + 1.5, w * 0.84, 3.5, P.crimson[2]);
    }
  },
};
