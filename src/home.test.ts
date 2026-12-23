import { describe, expect, it } from 'vitest';
import { HOME, LOGO } from './data/home';
import { OPTIONS_LAYOUT as O, OPTIONS_TABS } from './data/optionsLayout';

const VIEW_W = 1440;

describe('Hauptmenü', () => {
  it('Logo ergibt mit dem Ass in der Mitte ALATRO', () => {
    expect([...LOGO.left.map((l) => l.ch), 'A', ...LOGO.right.map((l) => l.ch)].join('')).toBe('ALATRO');
  });

  it('Leiste und Felder an den Seiten überdecken sich nicht', () => {
    const B = HOME.bar, w = Object.values(B.widths);
    const barW = w.reduce((s, x) => s + x, 0) + B.gap * (w.length - 1) + 2 * B.pad;
    expect(HOME.corner.margin + HOME.corner.w).toBeLessThanOrEqual((VIEW_W - barW) / 2);
  });

  it('Reiter der Optionen passen in das Fenster', () => {
    const n = OPTIONS_TABS.length;
    expect(n * O.tab.w + (n - 1) * O.tab.gap + 2 * O.tab.pad).toBeLessThan(O.w);
  });
});
