import { INK, rng } from './jokerPix';
import { PAL as P, arcPts, flame, glow, type Sprite } from './jokerKit';

// Motive Gruppe F: Handwerk, Gefolge und die drei legendären Jokers.

export const SPRITES_F: Record<string, Sprite> = {
  // Kupferschmied: Hammer schlägt auf glühendes Kupfer am Amboss
  kupferschmied(p) {
    p.vgrad(0, 0, 46, 52, [0x2a1410, 0x5a2414, 0x9a3a1a, 0xd8702a]);
    glow(p, 23, 34, 20, 0xffa040, 0.9);
    p.rect(0, 47, 46, 5, P.iron[0]); p.rect(0, 47, 46, 1, P.iron[2]);
    // Amboss
    p.fig((q) => {
      q.poly([4, 30, 36, 30, 44, 35, 36, 38, 30, 38, 28, 47, 18, 47, 16, 38, 10, 38, 8, 33, 2, 33], P.steel[2]);
      q.poly([4, 30, 36, 30, 44, 35, 8, 35, 2, 33], P.steel[4]);
      q.poly([16, 38, 30, 38, 28, 47, 18, 47], P.steel[1]);
    });
    p.rect(4, 30, 32, 1, 0xffffff);
    p.rect(16, 39, 1, 7, P.steel[3]);
    // glühendes Kupferblech
    p.fig((q) => { q.poly([10, 26, 30, 26, 34, 30, 8, 30], P.copper[3]); }, null);
    p.rect(12, 26, 18, 1, 0xffc070); p.rect(10, 28, 22, 1, P.orange[3]);
    // Kupferkessel links
    p.fig((q) => {
      q.shadedEll(8, 44, 6, 4, P.copper, 0.1);
    });
    // Hammer
    p.fig((q) => {
      q.line(40, 4, 24, 20, P.wood[3], 3);
      q.poly([14, 12, 26, 12, 28, 22, 16, 24], P.steel[2]);
      q.poly([14, 12, 26, 12, 25, 15, 15, 15], P.steel[4]);
      q.rect(14, 22, 14, 2, P.steel[1]);
    });
    // Funken
    for (const [x, y] of [[8, 20], [30, 19], [4, 28], [36, 24], [20, 10], [42, 30]] as [number, number][]) p.sparkle(x, y, x % 2 ? 0xffc43a : 0xff8a2a);
    p.line(33, 25, 40, 20, 0xffe27a); p.line(10, 25, 4, 21, 0xffe27a);
  },

  // Schleifstein: Klinge am drehenden Stein, Funken sprühen
  schleifstein(p) {
    p.vgrad(0, 0, 46, 52, [0x2a2a38, 0x4a4252, 0x6a5a58]);
    p.rect(0, 44, 46, 8, P.wood[0]); p.rect(0, 44, 46, 1, P.wood[2]);
    // Gestell
    p.fig((q) => {
      q.rect(8, 20, 4, 28, P.wood[2]); q.rect(34, 20, 4, 28, P.wood[2]);
      q.rect(8, 20, 1, 28, P.wood[4]); q.rect(34, 20, 1, 28, P.wood[4]);
      q.rect(6, 46, 8, 2, P.wood[1]); q.rect(32, 46, 8, 2, P.wood[1]);
    });
    // Stein
    p.fig((q) => { q.ball(23, 29, 13, P.stone, 0.1); }, INK);
    p.ring(23, 29, 11, P.stone[1], 1);
    p.ring(23, 29, 6, P.stone[3], 1);
    p.disc(23, 29, 3, P.iron[3]); p.set(22, 28, P.steel[4]);
    for (const [x, y] of [[17, 20], [29, 22], [14, 33], [30, 36], [24, 39]] as [number, number][]) p.set(x, y, P.stone[0]);
    // Kurbel
    p.fig((q) => { q.line(23, 29, 40, 40, P.iron[2], 2); q.rect(39, 38, 4, 8, P.wood[3]); });
    // Klinge
    p.fig((q) => {
      q.poly([0, 24, 4, 20, 14, 22, 18, 25, 4, 25], P.steel[3]);
      q.poly([0, 24, 4, 20, 14, 22, 4, 22], P.steel[4]);
      q.rect(0, 25, 2, 4, P.wood[2]);
    });
    p.line(5, 24, 17, 25, 0xffffff);
    // Funken
    const r = rng(19);
    for (let i = 0; i < 12; i++) {
      const a = -2.9 + r() * 1.6, d = 4 + r() * 10;
      const x = 18 + Math.cos(a) * d * 0.9, y = 24 + Math.sin(a) * d;
      p.set(x, y, i % 3 ? 0xffd060 : 0xfff0b0);
      p.set(x + 1, y + 1, 0xff8a2a);
    }
    p.sparkle(9, 10, 0xffe27a); p.sparkle(26, 6, 0xffc43a);
    p.line(14, 22, 6, 12, 0xffd060);
  },

  // Ewiges Licht: ein reich verzierter Öllampe Kelch, dessen Flamme nie erlischt
  ewiges_licht(p) {
    p.rays(23, 22, 12, 0xffe9a0, 0xffd870, 0.1);
    p.vgrad(0, 38, 46, 14, [0xffd870, 0xe8a030]);
    glow(p, 23, 22, 22, 0xffffff, 1);
    glow(p, 23, 22, 14, 0xffffff, 1);
    // Kette
    p.rect(23, 0, 1, 14, P.gold[0]);
    for (let y = 1; y < 14; y += 3) { p.rect(22, y, 3, 1, P.gold[2]); }
    // Lampe
    p.fig((q) => {
      q.shadedEll(23, 38, 15, 8, P.gold, 0.08);
      q.rect(11, 30, 24, 4, P.gold[2]);
      q.poly([35, 34, 44, 28, 45, 31, 36, 38], P.gold[2]);
      q.poly([11, 34, 6, 28, 3, 30, 5, 34, 10, 38], P.gold[2]);
      q.rect(15, 44, 16, 3, P.gold[1]);
      q.rect(18, 47, 10, 3, P.gold[2]);
    });
    p.rect(11, 30, 24, 1, P.gold[4]);
    p.ellRing(23, 38, 15, 8, P.gold[1], 1);
    p.rect(14, 38, 18, 1, P.gold[1]);
    p.disc(23, 39, 2, P.red[3]); p.set(22, 38, 0xffffff);
    p.rect(17, 41, 1, 1, P.gold[4]); p.rect(29, 41, 1, 1, P.gold[4]);
    // große Flamme
    flame(p, 23, 8, 22, true);
    p.poly([21, 24, 25, 24, 23, 30], 0xfff6c8);
    p.sparkle(8, 12, 0xffffff, true); p.sparkle(39, 8, 0xffffff, true); p.sparkle(6, 34, 0xffffff); p.sparkle(41, 42, 0xffffff);
    // Strahlenkranz
    p.path(arcPts(23, 20, 18, 18, -150, -30, 14), 0xffffff, 1);
  },

};
