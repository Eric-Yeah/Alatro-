import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import type { RunState } from '../core/run';
import { DECKS } from '../data/decks';
import { scaleName } from '../data/difficulty';
import { HOME as H, HOME_COLOR as HC } from '../data/home';
import { STAKES } from '../data/stakes';
import { t } from '../i18n';
import { sfx } from './audio';
import { cardBack } from './CardView';
import { drawInset, drawMeter, drawPlate } from './depth';
import { haptics } from './haptics';
import { badge, fitWidth } from './HomeView';
import { homeIcon, type HomeIcon } from './homeIcons';
import { JokerView } from './JokerView';
import { BEVEL } from '../data/depth';
import { C, fmt } from './theme';
import { easeOutBack, tween } from './tween';
import { Button, label } from './widgets';

// Die drei Fenster hinter den Knöpfen des Hauptmenüs: Spielen (mit gespeichertem Run), Sammlung und Hilfe.

/** Oranger Zurück Balken über die ganze Breite, unten in jedem Fenster des Menüs */
export function backBar(w: number, h: number, onBack: () => void): Button {
  const b = new Button(t('Zurück'), w - 2 * H.padding, H.backH, C.accent, onBack, 28);
  b.position.set(w / 2, h - H.padding - H.backH / 2);
  return b;
}

function left(text: string, size: number, color: number, x: number, y: number, max: number) {
  const l = label(text, size, color);
  l.anchor.set(0, 0.5);
  l.position.set(x, y);
  return fitWidth(l, max);
}

/** Spielen: Stand des laufenden Runs mit seinen Jokers, Fortsetzen groß, Neuer Run darunter */
export function buildPlay(box: Container, run: RunState, a: { resume: () => void; newRun: () => void; back: () => void }) {
  const { w, h } = H.play, p = H.padding, tx = 206, maxW = w - tx - p;
  const deck = DECKS.find((d) => d.id === run.deckId);
  for (const [dx, rot] of [[9, 0.09], [0, -0.04]]) {
    const b = cardBack(deck?.color);
    b.position.set(104 + dx, 130);
    b.rotation = rot;
    b.scale.set(H.deckScale);
    box.addChild(b);
  }
  const stake = run.difficulty !== null ? scaleName(run.difficulty) : STAKES.find((s) => s.id === run.stakeId)?.name ?? '';
  const money = label(`$${fmt(run.money)}`, 40, C.money);
  money.anchor.set(1, 0.5);
  money.position.set(w - p, 56);
  box.addChild(money, left(t('Ante {n}', { n: run.ante }), 46, C.text, tx, 54, maxW - money.width - 20));
  box.addChild(left(`${deck?.name ?? ''}  ·  ${stake}${run.daily ? t(', Tageslauf') : ''}`, 20, C.textDim, tx, 98, maxW));
  box.addChild(drawInset(new Graphics(), tx, 122, maxW, 116, HC.well, { radius: 10, outline: 0 }));
  const n = run.jokers.length, mid = tx + maxW / 2;
  if (!n) {
    const none = label(t('Noch keine Jokers'), 19, C.textDim);
    none.position.set(mid, 180);
    box.addChild(none);
  }
  const step = Math.min(H.mini.step, (H.mini.maxW - H.mini.step) / Math.max(1, n - 1));
  run.jokers.forEach((j, i) => {
    const v = new JokerView(j, false);
    v.eventMode = 'none';
    v.scale.set(H.mini.scale);
    v.position.set(mid + (i - (n - 1) / 2) * step, 180);
    box.addChild(v);
  });
  const go = new Button(t('Fortsetzen'), w - 2 * p, 96, HC.play, a.resume, 42);
  go.position.set(w / 2, 318);
  const fresh = new Button(t('Neuer Run'), w - 2 * p, 64, HC.daily, a.newRun, 28);
  fresh.position.set(w / 2, 418);
  box.addChild(go, fresh, backBar(w, h, a.back));
}

export interface CollectionTile { icon: HomeIcon; name: string; note: string; noteColor: number; color: number; have: number; total: number; mark?: string; open: () => void }

export function collectionHeight(n: number): number {
  return 92 + n * (H.collection.tileH + H.collection.gap) + H.backH + 2 * H.padding - 8;
}

/** Sammlung: je Bereich eine Kachel mit Zeichen, Zähler und Balken */
export function buildCollectionMenu(box: Container, tiles: CollectionTile[], back: () => void) {
  const { w, tileH, icon, gap } = H.collection, p = H.padding, tw = w - 2 * p;
  const head = label(t('Sammlung'), 44);
  head.position.set(w / 2, 50);
  box.addChild(head);
  tiles.forEach((s, i) => {
    const c = new Container();
    c.pivot.set(tw / 2, tileH / 2);
    c.position.set(w / 2, 92 + i * (tileH + gap) + tileH / 2);
    const iy = (tileH - icon) / 2, tx = iy + icon + 20, mw = tw - tx - 22;
    const ic = new Sprite(homeIcon(s.icon));
    ic.anchor.set(0.5);
    ic.setSize(icon - 18, icon - 18);
    ic.position.set(iy + icon / 2, tileH / 2);
    const count = label(`${fmt(s.have)} / ${fmt(s.total)}`, 20, s.color);
    count.anchor.set(1, 0.5);
    count.position.set(tx + mw, 32);
    c.addChild(drawPlate(new Graphics(), 0, 0, tw, tileH, C.panel, { edge: 5, outline: 0 }), drawInset(new Graphics(), iy, iy - 2, icon, icon, HC.well, { radius: 10, outline: 0 }), ic, count,
      left(s.name, 28, C.text, tx, 30, mw - count.width - 12), left(s.note, 18, s.noteColor, tx, 60, mw), drawMeter(new Graphics(), tx, 80, mw, 18, s.total ? s.have / s.total : 0, s.color));
    if (s.mark) c.addChild(badge(s.mark, tw - 8, 6));
    c.eventMode = 'static';
    c.cursor = 'pointer';
    c.hitArea = new Rectangle(0, 0, tw, tileH);
    const to = (k: number, ms: number) => void tween(c, { 'scale.x': k, 'scale.y': k }, ms, easeOutBack);
    c.on('pointerdown', () => to(BEVEL.pressScale, 50));
    c.on('pointerup', () => to(1, 200));
    c.on('pointerupoutside', () => to(1, 200));
    c.on('pointertap', () => { sfx.click(); haptics.tap(); s.open(); });
    box.addChild(c);
  });
  box.addChild(backBar(w, collectionHeight(tiles.length), back));
}

export function helpHeight(n: number): number {
  return 92 + n * (H.help.buttonH + H.help.gap) + H.backH + 2 * H.padding;
}

/** Hilfe: Einführung, Anleitung und Neuigkeiten */
export function buildHelp(box: Container, items: { icon: HomeIcon; text: string; color: number; open: () => void }[], back: () => void) {
  const { w, buttonH, gap } = H.help;
  const head = label(t('Hilfe'), 44);
  head.position.set(w / 2, 50);
  box.addChild(head);
  items.forEach((it, i) => {
    const b = new Button(it.text, w - 2 * H.padding, buttonH, it.color, it.open, 30);
    b.setIcon(homeIcon(it.icon), 48);
    b.position.set(w / 2, 92 + i * (buttonH + gap) + buttonH / 2);
    box.addChild(b);
  });
  box.addChild(backBar(w, helpHeight(items.length), back));
}
