import { describe, expect, it } from 'vitest';
import { cspContent } from './csp';
import { SYNC } from './data/sync';
import page from '../index.html?raw';
import main from './main.ts?raw';

describe('Content Security Policy', () => {
  const rules = Object.fromEntries(cspContent().split('; ').map((r) => [r.split(' ')[0], r.split(' ').slice(1)]));

  it('lässt nur eigene Skripte und den eigenen Sync Server zu', () => {
    expect(rules['script-src']).toEqual(["'self'"]);
    expect(rules['connect-src']).toEqual(["'self'", SYNC.cloudUrl]);
    expect(rules['object-src']).toEqual(["'none'"]);
  });

  it('hat einen Platz in der Seite, und PixiJS läuft ohne eval', () => {
    expect(page).toContain('<meta charset="UTF-8" />');
    expect(main).toContain("import 'pixi.js/unsafe-eval'");
  });
});
