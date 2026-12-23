import { Container, Sprite, Texture } from 'pixi.js';
import { LOGO as L } from '../data/home';
import { SHADOW } from '../data/depth';
import { sfx } from './audio';
import { cardBack, CARD_H } from './CardView';
import { dropShadow } from './depth';
import { haptics } from './haptics';
import { PAL as P, starPts } from './jokerKit';
import { NONE, Pix, ramp } from './jokerPix';
import { roundRect } from './paper';
import { FONT_TITLE } from './theme';
import { easeInOutCubic, easeOutBack, easeOutCubic, juice, loop, tween, wait } from './tween';

// Logo ALATRO: Buchstaben aus der eigenen Titelschrift, grob gerastert und mit Körper, Kontur und Schein versehen,
// in der Mitte das Mond Ass vor einem goldenen Stab mit Mondsichel und Kolben. Alles entsteht im Code, ohne Bilddateien.

const K = L.color;

/** Buchstabe als Raster: weiß mit hellblauen und goldenen Adern, Unterkanten abgesetzt */
function letterPix(ch: string, stretch: number, seed: number, tall: number = L.tall): Pix {
  const h = Math.ceil(L.fontPx * tall), w = Math.ceil(L.fontPx * stretch * 1.1);
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.font = `${L.fontPx}px ${FONT_TITLE}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.setTransform(stretch, 0, 0, tall, w / 2, h * 0.9);
  ctx.fillText(ch, 0, 0);
  const src = ctx.getImageData(0, 0, w, h).data;
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 120;
  const warped = (x: number, y: number) => on(Math.round(x + L.warp * Math.sin(y * 0.13 + seed * 2.1)), Math.round(y + L.warp * Math.sin(x * 0.17 + seed)));
  const p = new Pix(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!warped(x, y)) continue;
    const vein = Math.sin(y * 0.19 - x * 0.05 + seed * 1.7 + 1.3 * Math.sin(x * 0.11 + seed));
    const thin = Math.sin(y * 0.31 + x * 0.09 + seed * 3.1);
    const col = y < h * 0.52 ? K.sky : K.gold;
    p.set(x, y, !warped(x, y + 3) ? K.bevel : vein > 0.94 || thin > 0.985 ? col : K.face);
  }
  return p;
}

/** Kleine Mondsichel mit der Mitte cx, cy */
function crescent(p: Pix, cx: number, cy: number, r: number) {
  p.disc(cx, cy, r, K.ink);
  p.disc(cx + r * 0.45, cy - r * 0.25, r * 0.8, K.face);
}

/** Das Ass: großes A mit goldenem Stern in der Öffnung, Mondsicheln in den Ecken, innen eine feine Linie */
function acePix(): Pix {
  const { w, h, r } = L.card, p = new Pix(w, h);
  roundRect(p, 0, 0, w, h, r, 0x8f97b8);
  roundRect(p, 1, 1, w - 2, h - 3, r - 1, K.face);
  const a = letterPix('A', L.card.stretch, 0, L.card.tall);
  const rows = Array.from({ length: a.h }, (_, y) => y).filter((y) => a.data.subarray(y * a.w, (y + 1) * a.w).some((c) => c !== NONE));
  const ox = Math.round((w - a.w) / 2), oy = Math.round((h - 1 - rows[0] - rows[rows.length - 1]) / 2);
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) if (a.data[y * a.w + x] !== NONE) p.set(x + ox, y + oy, y > a.h * 0.55 ? K.ink : K.inkLight);
  crescent(p, 8, 9, 4.5);
  p.poly(starPts(8, 18, 3, 1.2, 5), K.star);
  for (let y = 0; y < 24; y++) for (let x = 2; x < 15; x++) { const c = p.data[y * w + x]; if (c === K.ink || c === K.star) p.set(w - 1 - x, h - 2 - y, c); }
  return p;
}

/** Goldener Stab: oben Mondsichel mit Stern, unten ein Kolben, darum ein Band */
function staffPix(): Pix {
  const { w, h } = L.staff, p = new Pix(w, h), cx = w / 2;
  const band = (front: boolean) => {
    for (let y = 40; y < h - 34; y++) {
      const a = y * 0.21, x = cx + Math.sin(a) * 9;
      if (Math.cos(a) > 0 !== front) continue;
      const c = y < h / 2 ? [0x7ab6ff, 0x2a6fd8] : [0xff8f9f, 0xd8304a];
      p.rect(Math.round(x - 3), y, 6, 1, c[front ? 0 : 1]);
      if (front) p.set(Math.round(x - 3), y, 0xffffff);
    }
  };
  band(false);
  p.rect(cx - 2, 26, 4, h - 54, P.gold[2]); p.rect(cx - 2, 26, 1, h - 54, P.gold[4]); p.rect(cx + 1, 26, 1, h - 54, P.gold[1]);
  band(true);
  // Mondsichel, nach oben offen, mit Stern
  const moon = new Pix(w, h);
  moon.ball(cx, 21, 17, ramp(0xa9d2ff));
  for (let y = 0; y < 45; y++) for (let x = 0; x < w; x++) if (Math.hypot(x - cx, y - 11) < 14) moon.data[y * w + x] = NONE;
  p.blit(moon);
  p.poly(starPts(cx + 0.5, 14, 10, 4, 5), P.gold[2]);
  p.poly(starPts(cx, 13, 6.5, 2.6, 5), P.gold[4]);
  // Kolben mit rotem Trank
  const by = h - 21;
  p.rect(cx - 4, by - 22, 8, 12, 0xd6ecf6); p.rect(cx - 6, by - 24, 12, 3, P.gold[2]);
  p.ball(cx, by, 15, ramp(0xcfe6f2));
  p.disc(cx, by, 12, 0x5a1226);
  for (let y = by - 2; y <= by + 12; y++) for (let x = cx - 13; x <= cx + 13; x++) if (Math.hypot(x - cx, y - by) <= 12) p.set(x, y, y < by ? 0xff9aa8 : x < cx - 4 ? 0xf0465e : 0xd8304a);
  p.disc(cx - 4, by + 4, 1.5, 0xffc0c8); p.disc(cx + 4, by + 7, 1, 0xffc0c8);
  p.rect(cx - 9, by - 6, 2, 8, 0xffffff);
  return p;
}

/** Aus einem Raster ein Schriftzeichen mit dunklem Körper nach unten, Kontur und hellem Schein machen (scharf vorvergrößert) */
function finish(p: Pix, extrude: number, outline: number, glow: number): Texture {
  const m = outline + glow + 1, W = p.w + 2 * m, H = p.h + 2 * m + extrude;
  // Abstand zur Form: Runde für Runde nach außen wachsen
  const dist = new Uint8Array(W * H).fill(255);
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < p.w && y < p.h ? p.data[y * p.w + x] : NONE);
  let edge: number[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let hit = false;
    for (let e = 0; e <= extrude && !hit; e++) hit = at(x - m, y - m - e) !== NONE;
    if (hit) { dist[y * W + x] = 0; edge.push(y * W + x); }
  }
  for (let d = 1; d <= outline + glow; d++) {
    const next: number[] = [];
    for (const i of edge) {
      const x = i % W, y = (i - x) / W;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        // abwechselnd mit und ohne Diagonale ergibt runde Ecken
        if ((dx && dy && d % 2 === 0) || x + dx < 0 || y + dy < 0 || x + dx >= W || y + dy >= H) continue;
        const j = (y + dy) * W + x + dx;
        if (dist[j] === 255) { dist[j] = d; next.push(j); }
      }
    }
    edge = next;
  }
  const small = document.createElement('canvas');
  small.width = W; small.height = H;
  const sctx = small.getContext('2d')!;
  const img = sctx.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = dist[i], c0 = at(x - m, y - m);
    let c = 0xffffff, a = 0;
    if (c0 !== NONE) { c = c0; a = 1; }
    else if (d === 0) { c = K.body; a = 1; }
    else if (d <= outline) { c = K.line; a = 1; }
    else if (d <= outline + glow) a = L.glowAlpha * (1 - (d - outline - 1) / glow) ** 1.6;
    img.data.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, Math.round(a * 255)], i * 4);
  }
  sctx.putImageData(img, 0, 0);
  const cv = document.createElement('canvas');
  cv.width = W * L.px; cv.height = H * L.px;
  const ctx = cv.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, cv.width, cv.height);
  const tex = Texture.from(cv);
  tex.source.scaleMode = 'linear';
  return tex;
}

interface LogoArt { letters: { tex: Texture; x: number; y: number }[]; card: Texture; cardX: number; staff: Texture }
let art: LogoArt | null = null;

/** Zeichnet das Logo einmal und merkt es sich */
function logoArt(): LogoArt {
  if (art) return art;
  const box = (p: Pix) => {
    let a = p.w, b = 0;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.data[y * p.w + x] !== NONE) { a = Math.min(a, x); b = Math.max(b, x + 1); }
    return { a, b };
  };
  const all = [...L.left, ...L.right].map((l, i) => { const p = letterPix(l.ch, l.stretch, i + 1); return { p, ...box(p), dy: l.dy }; });
  const letters: LogoArt['letters'] = [];
  let x = 0, cardX = 0;
  all.forEach((l, i) => {
    if (i === L.left.length) { x += L.cardGap - L.gap; cardX = x + L.card.w / 2; x += L.card.w + L.cardGap; }
    letters.push({ tex: finish(l.p, L.extrude, L.outline, L.glow), x: x - l.a + l.p.w / 2, y: l.dy });
    x += l.b - l.a + L.gap;
  });
  const mid = (x - L.gap) / 2;
  art = {
    letters: letters.map((l) => ({ ...l, x: (l.x - mid) * L.px, y: l.y * L.px })),
    card: finish(acePix(), 0, 0, 0),
    cardX: (cardX - mid) * L.px,
    staff: finish(staffPix(), 3, 2, L.glow),
  };
  return art;
}

/** Vorderseite des Mond Ass mit Schatten in der Höhe `h`, Mitte im Ursprung (auch für die Blende zwischen den Bildschirmen) */
export function aceCard(h: number): Container {
  const c = new Container(), s = new Sprite(logoArt().card), w = (h * L.card.w) / L.card.h;
  const shadow = dropShadow(w, h, SHADOW.card, { radius: 12 });
  shadow.x -= w / 2;
  shadow.y -= h / 2;
  s.anchor.set(0.5);
  s.scale.set(h / (L.card.h * L.px));
  c.addChild(shadow, s);
  return c;
}

/** Das ganze Logo, Mitte im Ursprung. Die Buchstaben fallen nacheinander herein, die Karte schlägt zuletzt auf. Antippen dreht sie um. */
export function buildLogo(onSlam?: () => void): Container {
  const root = new Container(), a = logoArt(), E = L.enter;
  const sprite = (tex: Texture) => { const s = new Sprite(tex); s.anchor.set(0.5); return s; };

  const staff = sprite(a.staff);
  staff.x = a.cardX;
  staff.alpha = 0;
  staff.scale.set(0.6);
  root.addChild(staff);

  a.letters.forEach((l, i) => {
    const slot = new Container(), s = sprite(l.tex);
    slot.position.set(l.x, l.y + E.dy);
    slot.alpha = 0;
    slot.addChild(s);
    slot.eventMode = 'static';
    slot.cursor = 'pointer';
    slot.on('pointertap', () => { sfx.select(true); haptics.tap(); void juice(slot, 0.7); });
    root.addChild(slot);
    void wait(i * E.staggerMs).then(() => {
      if (slot.destroyed) return;
      sfx.draw();
      void tween(slot, { y: l.y, alpha: 1 }, E.ms, easeOutBack).then(() => { if (!s.destroyed) loop(s, 'y', -L.sway.y, L.sway.y, L.sway.ms + i * 170); });
    });
  });

  const ch = L.card.h * L.px, card = new Container(), front = aceCard(ch);
  const back = new Container(), b = cardBack();
  b.scale.set(ch / CARD_H);
  back.addChild(b);
  back.scale.x = 0;
  card.addChild(front, back);
  card.x = a.cardX;
  card.alpha = 0;
  card.scale.set(E.cardFrom);
  root.addChild(card);
  void wait(E.cardDelayMs).then(() => tween(card, { 'scale.x': 1, 'scale.y': 1, alpha: 1 }, E.cardMs, easeInOutCubic)).then(() => {
    if (card.destroyed) return;
    sfx.click();
    onSlam?.();
    void tween(staff, { 'scale.x': 1, 'scale.y': 1, alpha: 1 }, E.ms, easeOutBack);
    loop(card, 'rotation', -L.sway.cardRot, L.sway.cardRot, L.sway.cardMs);
  });
  let flipped = false, busy = false;
  card.eventMode = 'static';
  card.cursor = 'pointer';
  card.on('pointertap', async () => {
    if (busy) return;
    busy = true;
    sfx.draw();
    haptics.tap();
    flipped = !flipped;
    await tween(flipped ? front : back, { 'scale.x': 0 }, L.flipMs, easeInOutCubic);
    await tween(flipped ? back : front, { 'scale.x': 1 }, L.flipMs, easeOutCubic);
    busy = false;
  });
  return root;
}
