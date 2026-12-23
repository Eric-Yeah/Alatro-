import { Container, Graphics } from 'pixi.js';
import { SHADOW } from '../data/depth';
import { HOME as H, HOME_COLOR as HC, LOGO } from '../data/home';
import { t } from '../i18n';
import { drawPlate, dropShadow } from './depth';
import { buildLogo } from './logo';
import { C, VIEW_BLEED, VIEW_H, VIEW_W } from './theme';
import { easeOutBack, loop, tween, wait } from './tween';
import { Button, label } from './widgets';

export interface HomeInput {
  /** Ausgerüsteter Titel (steht über der Leiste), sonst null */
  title: string | null;
  league: { name: string; claimable: number };
  dailyDone: boolean;
  /** Neue Funde im Atlas (Marke am Knopf Sammlung) */
  fresh: number;
  /** Einführungsrunde noch nicht abgeschlossen (Marke am Knopf Hilfe) */
  guidePending: boolean;
  version: string;
  /** Aufschlag der Karte im Logo */
  onSlam: () => void;
  actions: { play: () => void; options: () => void; daily: () => void; collection: () => void; trophies: () => void; help: () => void };
}

/** Schrumpft ein Objekt, wenn es breiter als `max` ist (englische Texte sind oft länger) */
export function fitWidth<T extends Container>(c: T, max: number): T {
  if (c.width > max) c.scale.set(max / c.width);
  return c;
}

/** Pulsierende Marke mit Text oder Zahl an der Ecke eines Knopfs */
export function badge(text: string, x: number, y: number): Container {
  const b = new Container(), n = label(text, 19, C.panelLine), w = Math.max(36, n.width + 18);
  b.addChild(new Graphics().roundRect(-w / 2, -18, w, 36, 10).fill(C.panelLine).roundRect(-w / 2 + 4, -14, w - 8, 28, 7).fill(HC.ready), n);
  b.position.set(x, y);
  b.eventMode = 'none';
  loop(b, 'scale.x', 1, H.pulse.badge, H.pulse.badgeMs);
  loop(b, 'scale.y', 1, H.pulse.badge, H.pulse.badgeMs);
  return b;
}

/** Flache Platte mit Schatten, Ursprung links oben */
function plate(w: number, h: number): Container {
  const c = new Container();
  c.addChild(dropShadow(w, h, SHADOW.plate, { radius: H.radius }), drawPlate(new Graphics(), 0, 0, w, h, C.panel, { radius: H.radius, edge: 6, outline: 0 }));
  return c;
}

/** Hauptmenü: Logo in der Mitte, unten eine Leiste mit vier großen Knöpfen, daneben zwei kleine Felder. Der Hintergrund fließt. */
export function buildHome(input: HomeInput): Container {
  const { actions } = input;
  const root = new Container();
  // Fängt Berührungen ab, damit nichts vom Spieltisch dahinter reagiert
  const blocker = new Graphics().rect(-VIEW_BLEED, -VIEW_BLEED, VIEW_W + 2 * VIEW_BLEED, VIEW_H + 2 * VIEW_BLEED).fill({ color: 0x000000, alpha: 0.001 });
  blocker.eventMode = 'static';
  const logo = buildLogo(input.onSlam);
  logo.position.set(LOGO.x, LOGO.y);
  root.addChild(blocker, logo);

  const low = new Container();
  const B = H.bar, items = [
    { text: t('Spielen'), w: B.widths.play, color: HC.play, fn: actions.play, size: B.playSize },
    { text: t('Optionen'), w: B.widths.options, color: HC.options, fn: actions.options, size: B.size },
    { text: t('Tageslauf'), w: B.widths.daily, color: HC.daily, fn: actions.daily, size: B.size, mark: input.dailyDone ? '' : t('Neu') },
    { text: t('Sammlung'), w: B.widths.collection, color: HC.collection, fn: actions.collection, size: B.size, mark: input.fresh ? String(input.fresh) : '' },
  ];
  const barW = items.reduce((s, i) => s + i.w, 0) + B.gap * (items.length - 1) + 2 * B.pad;
  const bar = plate(barW, B.h + 2 * B.pad + 8);
  bar.position.set((VIEW_W - barW) / 2, B.y);
  let x = B.pad;
  items.forEach((it, i) => {
    const b = new Button(it.text, it.w, B.h, it.color, it.fn, it.size);
    b.position.set(x + it.w / 2, B.pad + B.h / 2);
    if (i === 0) {
      // weißer Rahmen: hier geht es los
      const f = H.frame, g = new Graphics().roundRect(x - f.pad, B.pad - f.pad, it.w + 2 * f.pad, B.h + 7 + 2 * f.pad, 14).stroke({ width: f.width, color: HC.frame });
      loop(g, 'alpha', 1, 0.45, H.pulse.frameMs);
      bar.addChild(b, g);
    } else bar.addChild(b);
    if (it.mark) bar.addChild(badge(it.mark, x + it.w - 14, B.pad + 2));
    x += it.w + B.gap;
  });

  const N = H.corner;
  const corner = (px: number, title: string, text: string, fn: () => void, mark: string) => {
    const c = plate(N.w, N.h);
    c.position.set(px, N.y);
    const head = label(title, N.titleSize);
    head.position.set(N.w / 2, 24);
    const b = new Button(text, N.w - 24, N.buttonH, C.neutral, fn, N.size);
    b.position.set(N.w / 2, 70);
    c.addChild(fitWidth(head, N.w - 20), b);
    if (mark) c.addChild(badge(mark, N.w - 12, 42));
    return c;
  };
  low.addChild(bar,
    corner(N.margin, t('Pokalpfad'), input.league.name, actions.trophies, input.league.claimable ? String(input.league.claimable) : ''),
    corner(VIEW_W - N.margin - N.w, t('Neu hier?'), t('Hilfe'), actions.help, input.guidePending ? '!' : ''));
  if (input.title) {
    const ttl = label(input.title, 24, HC.ready);
    ttl.position.set(VIEW_W / 2, H.titleLineY);
    low.addChild(ttl);
  }
  low.y = H.enter.dy;
  root.addChild(low);
  void wait(H.enter.delayMs).then(() => { if (!low.destroyed) void tween(low, { y: 0 }, H.enter.ms, easeOutBack); });

  const ver = label(t('Version {version}', { version: input.version }), 17);
  ver.anchor.set(1, 0.5);
  ver.position.set(H.version.x, H.version.y);
  root.addChild(ver);
  return root;
}
