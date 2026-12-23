import { Container, Graphics } from 'pixi.js';
import type { HandType } from '../core/types';
import type { RunState } from '../core/run';
import { HAND_DATA } from '../data/hands';
import { REPORT_NEW_MAX, REPORT_VIEW as R } from '../data/report';
import { t } from '../i18n';
import { drawInset } from './depth';
import { JokerView } from './JokerView';
import { C, fmt } from './theme';
import { easeOutBack, easeOutCubic, tween, wait } from './tween';
import { label, wrapText } from './widgets';

export interface RunReportInput {
  run: RunState;
  /** Neue Rekorde dieses Runs */
  records: { hand: boolean; ante: boolean };
  /** Namen der neu entdeckten Einträge und der neuen Erfolge */
  fresh: string[];
  unlocked: string[];
}

/** Rückschau eines Runs als Bild: Zahlen zählen hoch, die Jokers kommen nacheinander, darunter was neu ist. */
export function buildRunReport(input: RunReportInput, w: number): { view: Container; h: number } {
  const { run, records } = input;
  const view = new Container();
  const played = Object.values(run.handsPlayed).reduce((a, b) => a + b, 0);
  const top = (Object.entries(run.handsPlayed) as [HandType, number][]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])[0];

  // Vier Zahlen
  const best = run.stats.bestHandType ? HAND_DATA[run.stats.bestHandType].name : '';
  const stats: { cap: string; n: number; color: number; note?: string; rec?: boolean }[] = [
    { cap: t('Beste Hand'), n: run.stats.bestHand, color: C.chips, note: best, rec: records.hand },
    { cap: t('Ante'), n: run.ante, color: C.money, note: t('{n} Hand gespielt|{n} Hands gespielt', { n: played }), rec: records.ante },
    { cap: t('Meistgespielt'), n: top?.[1] ?? 0, color: C.text, note: top ? `${HAND_DATA[top[0]].name}, Level ${run.handLevels[top[0]]}` : '' },
  ];
  const sw = (w - R.gap * (stats.length - 1)) / stats.length;
  stats.forEach((s, i) => {
    const x = i * (sw + R.gap), mid = x + sw / 2;
    view.addChild(drawInset(new Graphics(), x, 0, sw, R.statH, R.well, { radius: 10, outline: 0 }));
    const cap = label(s.rec ? t('Neuer Rekord') : s.cap, 17, s.rec ? C.money : C.textDim);
    cap.position.set(mid, 18);
    const num = label('0', R.numSize, s.color);
    num.position.set(mid, 50);
    const note = label(s.note ?? '', 16, C.textDim);
    note.position.set(mid, 82);
    for (const l of [cap, note]) if (l.width > sw - 16) l.scale.set((sw - 16) / l.width);
    view.addChild(cap, num, note);
    const count = { v: 0, get n() { return this.v; }, set n(v: number) { this.v = v; if (!num.destroyed) { num.text = fmt(Math.round(v)); num.scale.set(1); if (num.width > sw - 16) num.scale.set((sw - 16) / num.width); } } };
    void wait(R.delayMs + i * R.staggerMs).then(() => tween(count, { n: s.n }, R.countMs, easeOutCubic)).then(() => {
      if (!num.destroyed && s.rec) void tween(cap, { rotation: -0.05 }, 200, easeOutBack);
    });
  });
  let y = R.statH + R.gap;

  // Jokers des Runs
  view.addChild(drawInset(new Graphics(), 0, y, w, R.jokerH, R.well, { radius: 10, outline: 0 }));
  const n = run.jokers.length;
  if (!n) {
    const none = label(t('Jokers: keine'), 18, C.textDim);
    none.position.set(w / 2, y + R.jokerH / 2);
    view.addChild(none);
  }
  const step = Math.min(R.jokerStep, (w - R.jokerStep - 20) / Math.max(1, n - 1));
  run.jokers.forEach((j, i) => {
    const v = new JokerView(j, false);
    v.eventMode = 'none';
    v.position.set(w / 2 + (i - (n - 1) / 2) * step, y + R.jokerH / 2);
    v.scale.set(0);
    view.addChild(v);
    void wait(R.delayMs + R.countMs * 0.5 + i * R.staggerMs).then(() => { if (!v.destroyed) void tween(v, { 'scale.x': R.jokerScale, 'scale.y': R.jokerScale }, 260, easeOutBack); });
  });
  y += R.jokerH + R.gap;

  // Was dieser Run freigeschaltet hat
  const lines: string[] = [];
  if (input.unlocked.length) lines.push(t('Neue Erfolge ({n}): {list}', { n: input.unlocked.length, list: input.unlocked.join(', ') }));
  if (input.fresh.length) {
    lines.push(t('Neu im Atlas ({n}): {shown}', { n: input.fresh.length, shown: input.fresh.slice(0, REPORT_NEW_MAX).join(', ') })
      + (input.fresh.length > REPORT_NEW_MAX ? t(' und {n} weitere', { n: input.fresh.length - REPORT_NEW_MAX }) : ''));
  }
  if (lines.length) {
    const tx = wrapText(lines.join('\n'), w - 20, 17, C.text);
    tx.position.set(w / 2, y);
    view.addChild(tx);
    y += tx.height + R.gap;
  }
  return { view, h: y - R.gap };
}
