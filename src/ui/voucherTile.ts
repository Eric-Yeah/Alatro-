import { FINE, JOKER_PAPER } from '../data/jokerArt';
import { VOUCHER_ART as V } from '../data/voucherArt';
import { FinePix } from './finePix';
import { NONE, Pix, ramp } from './jokerPix';
import { PAL as P, glow, starPts } from './jokerKit';
import { insetArt, paperCard, roundRect } from './paper';

// Voucher als Ticket im Stil der weißen Karten: Kopfstreifen, Kristallkugel im Fenster, Abrisslinie mit Kerben, darunter
// der Abschnitt mit dem Namen. Rein und ohne DOM. Die Texte stehen darüber (VoucherView).

/** Kristallkugel mit goldenem Stern */
function crystal(): Pix {
  const p = new FinePix(V.artW, V.artH, V.k);
  const cx = V.artW / 2 - 0.5, cy = V.artH / 2 - 2, r = V.ballR;
  p.vgrad(0, 0, V.artW, V.artH, V.sky);
  p.rays(cx, cy, 11, V.sky[1], V.sky[0]);
  glow(p, cx, cy, r + 7, 0xb49aff, 0.9);
  p.fig((q) => {
    q.poly([cx - 8, cy + r + 4, cx - 5, cy + r - 2, cx + 6, cy + r - 2, cx + 9, cy + r + 4], P.gold[2]);
    q.poly([cx - 8, cy + r + 4, cx - 5, cy + r - 2, cx - 1, cy + r - 2, cx - 2, cy + r + 4], P.gold[4]);
    q.ball(cx, cy, r, ramp(0x6a5ae0));
  });
  p.poly(starPts(cx + 0.5, cy + 0.8, r - 2, (r - 2) * 0.45, 5), P.gold[2]);
  p.poly(starPts(cx + 0.5, cy + 0.4, r - 4, (r - 4) * 0.45, 5), P.gold[4]);
  p.path([cx - 6, cy - 1.5, cx - 5, cy - 4, cx - 3, cy - 5.6], 0xffffff, 0.7);
  p.sparkle(5, 6, 0xffffff, true);
  p.sparkle(V.artW - 6, 9, 0xffe27a);
  p.sparkle(V.artW - 9, V.artH - 6, 0xcfd8ff);
  return p.fine;
}

export function voucherTilePix(): Pix {
  const k = V.k, W = V.w * k, H = V.h * k;
  const t = new Pix(W, H);
  paperCard(t, W, H, V.corner * k);
  roundRect(t, 4 * k, V.headY * k, (V.w - 8) * k, V.headH * k, 2 * k, V.base);
  insetArt(t, crystal(), V.artX * k, V.artY * k, FINE.artR, FINE.line, V.base);
  // Kerben und Abrisslinie
  const ty = V.tearY * k, r = V.notchR * k;
  for (let y = Math.floor(ty - r - 2); y <= ty + r + 2; y++) for (const side of [0, 1]) for (let i = 0; i < r + 2; i++) {
    const d = Math.hypot(i, y - ty), x = side ? W - 1 - i : i;
    if (d <= r) t.data[y * W + x] = NONE;
    else if (d <= r + 1.2) t.set(x, y, JOKER_PAPER.edge);
  }
  for (let x = 5 * k; x < W - 5 * k; x += 7) t.rect(x, ty, 4, 1, JOKER_PAPER.edge);
  return t;
}
