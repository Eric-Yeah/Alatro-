import { FINE, JOKER_PAPER } from '../data/jokerArt';
import { PACK_DIMS, PACK_K, PACK_PALETTES, type PackPalette } from '../data/packArt';
import type { PackKind, PackSize } from '../data/packs';
import { FinePix, mix } from './finePix';
import { INK, Pix, ramp, rng } from './jokerPix';
import { PACK_MOTIFS, stampGlyph } from './packArtSprites';
import { insetArt, roundRect } from './paper';

// Setzt aus Hülle, weißem Etikett, Motiv und Siegel das ganze Pack zusammen (Folienbeutel mit gezackten Quetschkanten).
// Rein und ohne DOM. Normal, Jumbo und Mega unterscheiden sich in Maßen, Zierrat und Siegel.

/** Ganzes Pack in feinen Bildpunkten (`PACK_K` je Einheit). */
export function packTilePix(kind: PackKind, size: PackSize): Pix {
  const d = PACK_DIMS[size], pal: PackPalette = PACK_PALETTES[kind], k = PACK_K;
  const t = new FinePix(d.w, d.h, k), W = d.w * k, H = d.h * k;
  const bag = new Pix(W, H);
  const zig = (u: number) => { const m = (((u % d.toothPeriod) + d.toothPeriod) % d.toothPeriod) / d.toothPeriod; return (m < 0.5 ? m : 1 - m) * 2 * d.toothDepth; };
  const top = d.crimpTop, bot = d.h - d.crimpBot, mid = (top + bot) / 2, half = (bot - top) / 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + 0.5) / k, v = (y + 0.5) / k, crimp = v < top || v > bot;
    // der Bauch ist leicht gewölbt, die Quetschkanten sind schmaler
    const inset = crimp ? 2 : 0.7 + 1.3 * Math.abs((v - mid) / half) ** 6;
    if (u < inset || u > d.w - inset || v < 0.7 + zig(u) || v > d.h - 0.7 - zig(u)) continue;
    let c = pal.base;
    if (crimp) c = Math.floor(u * 1.5) % 2 ? pal.base : mix(pal.base, pal.dark, 0.6);
    else if (u < inset + 1.2) c = pal.light;
    else if (u > d.w - inset - 1.4) c = pal.dark;
    // schräge Glanzbahnen der Folie
    const s = (((u + v * 0.7) % 21) + 21) % 21;
    if (s < 2.6 || (s > 4 && s < 4.8)) c = mix(c, pal.light, 0.45);
    if (Math.abs(v - top) < 0.5 || Math.abs(v - bot) < 0.5) c = pal.deep;
    bag.set(x, y, c);
  }
  bag.outline(INK); bag.outline(INK, true);
  t.fine.blit(bag);

  // Etikett: weißes Papier mit Motiv, darunter freier Platz für den Namen
  const lx = (d.w - d.iw) / 2 - 2, ly = d.winY, lw = d.iw + 4, lh = d.bandY + d.bandH - d.winY;
  roundRect(t.fine, lx * k - 1, ly * k + 2, lw * k + 2, lh * k + 2, 7, pal.deep);
  roundRect(t.fine, lx * k, ly * k, lw * k, lh * k, 6, JOKER_PAPER.face);
  const win = new FinePix(d.iw, d.ih, k);
  win.fill(INK);
  PACK_MOTIFS[kind](win);
  // Zusätze je Größe: Jumbo und Mega streuen Funken ins Fenster
  const r = rng(kind.length * 31 + size.length);
  if (size !== 'normal') for (let i = 0; i < (size === 'mega' ? 9 : 5); i++) {
    const x = Math.floor(r() * (win.w - 4)) + 2, y = Math.floor(r() * (win.h - 4)) + 2;
    if (Math.abs(x - win.w / 2) > 12 || Math.abs(y - win.h / 2) > 10) win.sparkle(x, y, pal.trimLight);
  }
  insetArt(t.fine, win.fine, (lx + 2) * k, (ly + 2) * k, FINE.artR, FINE.line, pal.trim);

  // Krone bei Mega, Sternreihe bei Jumbo auf der oberen Quetschkante
  const cx = d.w / 2;
  if (size === 'mega') t.fig((q) => {
    q.poly([cx - 8, 7, cx - 9, 1.5, cx - 4, 4, cx, 0.6, cx + 4, 4, cx + 9, 1.5, cx + 8, 7], pal.trim);
    q.poly([cx - 8, 7, cx - 9, 1.5, cx - 4, 4, cx, 0.6, cx, 7], pal.trimLight);
    q.disc(cx - 0.5, 5, 0.8, pal.seal);
  });
  else if (size === 'jumbo') for (const x of [cx - 9, cx - 0.5, cx + 8]) t.sparkle(x, 4, pal.trimLight, false, pal.trimLight);

  // Wachssiegel auf der Unterkante des Motivs
  const rp = ramp(pal.seal), sx = cx - 0.5, R = d.sealR;
  t.fig((q) => {
    q.ball(sx, d.sealY, R, rp);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.3; q.disc(sx + Math.cos(a) * (R - 0.4), d.sealY + Math.sin(a) * (R - 0.4), 1.3, rp[a > 2.4 && a < 5 ? 3 : 2]); }
    q.disc(sx, d.sealY, R - 1.3, rp[1]);
    q.disc(sx, d.sealY + 0.4, R - 1.7, rp[2]);
  });
  stampGlyph(t, kind, Math.round(sx), d.sealY + 0.34, rp[0]);
  stampGlyph(t, kind, Math.round(sx), d.sealY, rp[4]);
  return t.fine;
}
