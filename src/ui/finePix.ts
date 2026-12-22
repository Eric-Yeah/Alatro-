import { FINE } from '../data/jokerArt';
import { NONE, Pix, type Color, type Ramp } from './jokerPix';

/** Mischt zwei Farben, t = 0 ergibt a, t = 1 ergibt b */
export function mix(a: Color, b: Color, t: number): Color {
  const f = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
}

/**
 * Feine Zeichenfläche: nimmt dieselben Aufrufe und Koordinaten wie `Pix` an, rechnet Formen aber mit `k` Bildpunkten
 * je Einheit. Kreise und Schrägen werden glatt, Verläufe zu weichen flachen Farbbahnen (ohne Rasterpunkte), Figuren
 * werfen einen Schatten auf den Hintergrund. Einzelne gesetzte Punkte bleiben Blöcke der Größe k.
 */
export class FinePix extends Pix {
  /** Das eigentliche Bild in feinen Bildpunkten */
  readonly fine: Pix;

  constructor(w: number, h: number, k: number = FINE.k) {
    super(w, h);
    this.k = k;
    this.fine = new Pix(w * k, h * k);
  }

  override layer(): FinePix { return new FinePix(this.w, this.h, this.k); }

  private px(x: number, y: number, c: Color) {
    const f = this.fine;
    if (c !== NONE && x >= 0 && y >= 0 && x < f.w && y < f.h) f.data[y * f.w + x] = c;
  }
  /** Läuft über alle feinen Bildpunkte eines Bereichs (Einheiten), fn bekommt die Mitte des Punkts in Einheiten */
  private each(x0: number, y0: number, x1: number, y1: number, fn: (u: number, v: number) => Color) {
    const k = this.k, f = this.fine;
    const a = Math.max(0, Math.floor(x0 * k)), b = Math.min(f.w, Math.ceil(x1 * k));
    const c = Math.max(0, Math.floor(y0 * k)), d = Math.min(f.h, Math.ceil(y1 * k));
    for (let y = c; y < d; y++) for (let x = a; x < b; x++) this.px(x, y, fn((x + 0.5) / k - 0.5, (y + 0.5) / k - 0.5));
  }

  override get(x: number, y: number): Color {
    return this.inb(x, y) ? this.fine.get(Math.floor((x + 0.5) * this.k), Math.floor((y + 0.5) * this.k)) : NONE;
  }
  override set(x: number, y: number, c: Color) {
    const k = this.k, a = Math.round(x * k), b = Math.round(y * k);
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) this.px(a + i, b + j, c);
  }
  override dot(x: number, y: number, c: Color) { this.px(Math.round(x * this.k), Math.round(y * this.k), c); }
  override dotAt(x: number, y: number): Color { return this.fine.get(Math.round(x * this.k), Math.round(y * this.k)); }
  override under(x: number, y: number, c: Color) { if (this.get(x, y) === NONE) this.set(x, y, c); }

  override fill(c: Color) { this.fine.fill(c); return this; }
  override clear() { this.fine.clear(); return this; }
  override swap(a: Color, b: Color) { this.fine.swap(a, b); return this; }
  override count() { return this.fine.count(); }
  override toRGBA() { return this.fine.toRGBA(); }

  override rect(x: number, y: number, w: number, h: number, c: Color) {
    const k = this.k, a = Math.round(x * k), b = Math.round(y * k), W = Math.ceil(w) * k, H = Math.ceil(h) * k;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) this.px(a + i, b + j, c);
    return this;
  }
  override rrect(x: number, y: number, w: number, h: number, c: Color, r = 1) {
    const k = this.k, a = Math.round(x * k), b = Math.round(y * k), W = Math.ceil(w) * k, H = Math.ceil(h) * k, R = r * k * 1.2;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const dx = Math.max(0, R - 0.5 - Math.min(i, W - 1 - i)), dy = Math.max(0, R - 0.5 - Math.min(j, H - 1 - j));
      if (dx * dx + dy * dy <= R * R) this.px(a + i, b + j, c);
    }
    return this;
  }

  override line(x0: number, y0: number, x1: number, y1: number, c: Color, th = 1) {
    const k = this.k, t = Math.max(1, Math.round(th * k)), o = Math.round(-Math.floor((th - 1) / 2) * k);
    x0 = Math.round(x0 * k); y0 = Math.round(y0 * k); x1 = Math.round(x1 * k); y1 = Math.round(y1 * k);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) this.px(x0 + o + i, y0 + o + j, c);
      if (x0 === x1 && y0 === y1) return this;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  override disc(cx: number, cy: number, r: number, c: Color) { return this.ell(cx, cy, r, r, c); }
  override ring(cx: number, cy: number, r: number, c: Color, th = 1) { return this.ellRing(cx, cy, r, r, c, th); }
  override ell(cx: number, cy: number, rx: number, ry: number, c: Color) {
    const a = rx + 0.3, b = ry + 0.3;
    this.each(cx - a, cy - b, cx + a + 1, cy + b + 1, (u, v) => (((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1 ? c : NONE));
    return this;
  }
  override ellRing(cx: number, cy: number, rx: number, ry: number, c: Color, th = 1) {
    const a = rx + 0.3, b = ry + 0.3, ai = Math.max(0.2, a - th), bi = Math.max(0.2, b - th);
    this.each(cx - a, cy - b, cx + a + 1, cy + b + 1, (u, v) =>
      (((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1 && ((u - cx) / ai) ** 2 + ((v - cy) / bi) ** 2 > 1 ? c : NONE));
    return this;
  }

  override poly(pts: number[], c: Color | ((x: number, y: number) => Color)) {
    const k = this.k, n = pts.length / 2;
    let miny = Infinity, maxy = -Infinity;
    for (let i = 0; i < n; i++) { miny = Math.min(miny, pts[i * 2 + 1]); maxy = Math.max(maxy, pts[i * 2 + 1]); }
    for (let y = Math.floor(miny * k); y <= Math.ceil(maxy * k); y++) {
      const v = (y + 0.5) / k, xs: number[] = [];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, x0 = pts[i * 2], y0 = pts[i * 2 + 1], x1 = pts[j * 2], y1 = pts[j * 2 + 1];
        if ((y0 <= v && y1 > v) || (y1 <= v && y0 > v)) xs.push(x0 + ((v - y0) / (y1 - y0)) * (x1 - x0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i] * k); x < Math.round(xs[i + 1] * k); x++) this.px(x, y, typeof c === 'function' ? c(Math.floor(x / k), Math.floor(y / k)) : c);
    }
    return this;
  }

  override shadedEll(cx: number, cy: number, rx: number, ry: number, rp: Ramp, _dither = 0, lx = -0.55, ly = -0.65) {
    const a = rx + 0.3, b = ry + 0.3, lz = Math.sqrt(Math.max(0.05, 1 - lx * lx - ly * ly));
    this.each(cx - a, cy - b, cx + a + 1, cy + b + 1, (u, v) => {
      const nx = (u - cx) / a, ny = (v - cy) / b, d2 = nx * nx + ny * ny;
      if (d2 > 1) return NONE;
      const l = nx * lx + ny * ly + Math.sqrt(1 - d2) * lz;
      // halbe Töne zwischen den fünf Stufen: runde Bänder statt Rasterpunkte
      const t = Math.max(0, Math.min(4, Math.round(((l + 0.35) / 1.35) * 4 * FINE.tones) / FINE.tones)), i = Math.min(3, Math.floor(t));
      return mix(rp[i], rp[i + 1], t - i);
    });
    return this;
  }

  /** Verlauf aus flachen Bahnen. Über die ganze Breite (Kulisse) sind die Grenzen gewellt wie der Spieltisch. */
  override vgrad(x: number, y: number, w: number, h: number, colors: Color[]) {
    const n = colors.length - 1, steps = Math.max(2, Math.min(n * FINE.bands, Math.ceil(h / 2)));
    const wave = w >= this.w && h >= this.h / 3 ? h * FINE.wave : 0, ph = (colors[0] % 97) / 9;
    this.each(x, y, x + w, y + h, (u, v) => {
      const s = (v + 0.5 - y) / h + (wave ? (Math.sin(u * 0.13 + ph) + 0.6 * Math.sin(u * 0.29 - v * 0.07 + ph * 2)) * (wave / h) : 0);
      const t = (Math.max(0, Math.min(steps, Math.round(s * steps))) / steps) * n, i = Math.min(n - 1, Math.floor(t));
      return mix(colors[i], colors[i + 1], t - i);
    });
    return this;
  }

  override rays(cx: number, cy: number, n: number, c1: Color, c2: Color, rot = 0) {
    this.each(0, 0, this.w, this.h, (u, v) => (Math.floor(((Math.atan2(v - cy, u - cx) + rot + Math.PI) / (Math.PI * 2)) * n * 2) % 2 ? c2 : c1));
    return this;
  }

  /** Funkeln: schlanker vierzackiger Stern */
  override sparkle(x: number, y: number, c: Color, big = false, core: Color = 0xffffff) {
    const r = big ? 3.2 : 1.9;
    this.each(x - r, y - r, x + r + 1, y + r + 1, (u, v) => {
      const a = Math.abs(u - x), b = Math.abs(v - y), d = Math.sqrt(a / r) + Math.sqrt(b / r);
      return d < 0.72 ? core : d < 1.06 ? c : NONE;
    });
    return this;
  }
  override stars(n: number, x0: number, y0: number, x1: number, y1: number, r: () => number, cols: Color[] = [0xffffff, 0xcfe3ff, 0xfff2b0]) {
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), c = cols[Math.floor(r() * cols.length)], big = r() < 0.14;
      if (big) this.sparkle(x, y, c);
      else this.dot(x, y, c);
    }
    return this;
  }

  override blit(src: Pix, ox = 0, oy = 0) {
    if (!(src instanceof FinePix)) return super.blit(src, ox, oy);
    const k = this.k, f = src.fine;
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) this.px(x + Math.round(ox * k), y + Math.round(oy * k), f.data[y * f.w + x]);
    return this;
  }

  override fig(fn: (p: Pix) => void, outline: Color | null = 0x17102a, diag = false) {
    const l = this.layer();
    fn(l);
    if (outline !== null) l.outline(outline, diag);
    // Schatten der Figur auf dem, was schon da ist
    const f = this.fine, g = l.fine, [dx, dy] = FINE.shadow;
    for (let y = f.h - 1; y >= dy; y--) for (let x = f.w - 1; x >= dx; x--) {
      if (g.data[(y - dy) * f.w + x - dx] === NONE || g.data[y * f.w + x] !== NONE) continue;
      const i = y * f.w + x;
      if (f.data[i] !== NONE) f.data[i] = mix(f.data[i], 0x0c0820, FINE.shadowAlpha);
    }
    return this.blit(l);
  }

  override outline(c: Color, diag = false) {
    for (let i = 0; i < this.k; i++) this.fine.outline(c, diag || i % 2 === 1);
    return this;
  }
}

/** Weiche Leuchtfläche: flache Ringe, die sich mit dem Untergrund mischen */
export function fineGlow(p: Pix, cx: number, cy: number, r: number, c: Color, strength: number) {
  const s = 1 / p.k;
  for (let y = Math.floor(cy - r); y <= cy + r; y += s) for (let x = Math.floor(cx - r); x <= cx + r; x += s) {
    const d = Math.hypot(x - cx, y - cy) / r, bg = p.dotAt(x, y);
    if (d >= 1 || bg === NONE) continue;
    const a = Math.min(1, (Math.ceil((1 - d) * FINE.glowRings) / FINE.glowRings) * strength) * FINE.glowAlpha;
    p.dot(x, y, mix(bg, c, a));
  }
}
