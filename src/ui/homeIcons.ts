import type { Texture } from 'pixi.js';
import { pixTexture } from './artFx';
import { FinePix } from './finePix';
import { PAL as P, starPts } from './jokerKit';
import { ramp, type Pix } from './jokerPix';

// Kleine Pixel Zeichen für das Hauptmenü, 24 mal 24 Einheiten. Selbst gezeichnet, gleicher Stil wie die Jokers.

export type HomeIcon = 'pokal' | 'kammer' | 'atlas' | 'erfolge' | 'tag' | 'hut' | 'buch' | 'zahnrad' | 'brief';

const N = 24;

const ICONS: Record<HomeIcon, (p: Pix) => void> = {
  pokal: (p) => {
    p.fig((q) => {
      q.ring(5, 8, 3.4, P.gold[2], 1.5); q.ring(18, 8, 3.4, P.gold[2], 1.5);
      q.poly([5, 3, 19, 3, 18, 11, 14, 15, 10, 15, 6, 11], P.gold[2]);
      q.poly([5, 3, 11, 3, 10, 15, 6, 11], P.gold[3]);
      q.rect(10, 15, 4, 3, P.gold[1]); q.rect(7, 18, 10, 3, P.gold[2]);
    });
    p.rect(7, 4, 2, 5, 0xfff6cf);
    p.poly(starPts(12.5, 9, 3.6, 1.6, 5), P.gold[0]);
  },
  kammer: (p) => {
    // Vitrine mit drei Schätzen
    p.fig((q) => { q.rrect(3, 3, 18, 18, P.purple[1], 2); q.rect(5, 5, 14, 14, 0x241a4a); });
    p.rect(5, 12, 14, 1, P.purple[3]);
    p.ball(8.5, 9, 2.2, P.teal);
    p.poly([15, 6, 18, 9, 15, 12, 12, 9], P.red[3]); p.poly([15, 6, 15, 12, 12, 9], P.red[4]);
    p.rect(7, 15, 4, 4, P.gold[2]); p.rect(7, 15, 4, 1, P.gold[4]);
    p.poly(starPts(15.5, 16.6, 2.6, 1.2, 5), P.gold[3]);
    p.line(6, 7, 7, 6, 0xffffff);
  },
  atlas: (p) => {
    // aufgeschlagenes Buch mit Sternbild
    p.fig((q) => {
      q.poly([2, 5, 11, 7, 11, 21, 2, 19], 0x2f55b8); q.poly([13, 7, 22, 5, 22, 19, 13, 21], 0x2f55b8);
      q.rect(11, 7, 2, 14, 0x1a2f6a);
    });
    p.poly([3.5, 6.5, 11, 8, 11, 19, 3.5, 17.5], 0xfcfcfa); p.poly([13, 8, 20.5, 6.5, 20.5, 17.5, 13, 19], 0xe4ebfa);
    for (const y of [10, 12.5, 15]) p.line(5, y, 9, y + 0.8, 0x9fb2dc, 0.5);
    p.line(15, 15, 17, 11, 0x5a78d8, 0.5); p.line(17, 11, 19, 14, 0x5a78d8, 0.5);
    for (const [x, y] of [[15, 15], [17, 11], [19, 14]]) p.disc(x, y, 0.8, P.gold[2]);
    p.sparkle(12, 3, 0xffe27a, true);
  },
  erfolge: (p) => {
    p.fig((q) => { q.poly([6, 2, 11, 2, 14, 11, 10, 12], P.red[2]); q.poly([18, 2, 13, 2, 10, 11, 14, 12], P.red[3]); });
    p.fig((q) => q.ball(12, 15, 6.4, P.gold));
    p.disc(12, 15, 4.6, P.gold[1]);
    p.poly(starPts(12.5, 15.8, 4.2, 1.9, 5), P.gold[4]);
  },
  tag: (p) => {
    p.fig((q) => { q.rrect(3, 4, 18, 17, 0xfcfcfa, 2); q.rect(3, 5, 18, 5, P.red[2]); });
    p.rect(3, 5, 18, 1, P.red[3]);
    p.rect(7, 2, 2, 5, 0xc8cce8); p.rect(15, 2, 2, 5, 0xc8cce8);
    p.disc(12, 15, 3.2, P.gold[2]);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.line(12 + Math.cos(a) * 4.2, 15 + Math.sin(a) * 4.2, 12 + Math.cos(a) * 5, 15 + Math.sin(a) * 5, P.gold[1], 0.5); }
  },
  hut: (p) => {
    p.fig((q) => { q.poly([12, 2, 17, 17, 7, 17], P.purple[2]); q.ell(12, 18, 9.5, 2.6, P.purple[1]); });
    p.poly([12, 3, 12, 16, 8, 16], P.purple[3]);
    p.rect(7, 15, 10, 2, P.gold[2]);
    p.sparkle(12, 10, 0xffe27a); p.sparkle(19, 6, 0xffffff);
  },
  buch: (p) => {
    p.fig((q) => { q.rrect(5, 2, 14, 19, P.teal[1], 1); q.rect(7, 18, 12, 2, 0xf4efe0); });
    p.rect(5, 3, 2, 17, P.teal[0]);
    p.rect(9, 5, 8, 5, 0xfcfcfa); p.rect(10, 7, 6, 1, P.teal[2]);
    p.poly(starPts(13.4, 14.6, 2.6, 1.2, 5), P.gold[3]);
  },
  zahnrad: (p) => {
    const g = ramp(0xaebbc6);
    p.fig((q) => {
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; q.disc(12 + Math.cos(a) * 7.4, 12 + Math.sin(a) * 7.4, 2, g[2]); }
      q.ball(12, 12, 7.4, g);
    });
    p.disc(12, 12, 3.2, 0x17102a); p.disc(12, 12, 1.8, 0x5fe3ff);
  },
  brief: (p) => {
    p.fig((q) => q.poly([3, 4, 18, 4, 21, 7, 21, 20, 3, 20], 0xfcfcfa));
    p.poly([18, 4, 21, 7, 18, 7], 0xb8c0d4);
    p.rect(5, 7, 9, 2, P.red[2]);
    for (const y of [11, 14, 17]) p.rect(5, y, y === 17 ? 8 : 14, 1, 0x9aa4bc);
  },
};

const cache = new Map<HomeIcon, Texture>();

export function homeIcon(id: HomeIcon): Texture {
  let tex = cache.get(id);
  if (!tex) {
    const p = new FinePix(N, N);
    ICONS[id](p);
    tex = pixTexture(p.fine, true);
    cache.set(id, tex);
  }
  return tex;
}
