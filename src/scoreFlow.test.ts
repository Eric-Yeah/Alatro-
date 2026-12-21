import { describe, expect, it } from 'vitest';
import { SCORE_FLOW } from './data/juice';
import { flameLevel, stepGap, totalSize } from './ui/juiceMath';

describe('Ablauf der Wertung', () => {
  it('Schritte werden immer schneller, aber nie kürzer als die Untergrenze', () => {
    expect(stepGap(0)).toBe(SCORE_FLOW.startGap);
    for (let i = 1; i < 40; i++) expect(stepGap(i)).toBeLessThanOrEqual(stepGap(i - 1));
    expect(stepGap(40)).toBe(SCORE_FLOW.minGap);
  });

  it('Flammen erst ab dem Ziel, dann wachsend bis 1', () => {
    expect(flameLevel(299, 300)).toBe(0);
    expect(flameLevel(300, 300)).toBeGreaterThan(0);
    expect(flameLevel(600, 300)).toBeGreaterThan(flameLevel(300, 300));
    expect(flameLevel(1e12, 300)).toBe(1);
    expect(flameLevel(100, 0)).toBe(0);
  });

  it('Endzahl wächst mit dem Anteil am Ziel und bleibt in den Grenzen', () => {
    expect(totalSize(0, 300)).toBe(SCORE_FLOW.totalMin);
    expect(totalSize(150, 300)).toBeGreaterThan(SCORE_FLOW.totalMin);
    expect(totalSize(9999, 300)).toBe(SCORE_FLOW.totalMax);
  });
});
