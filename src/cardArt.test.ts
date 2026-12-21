import { describe, expect, it } from 'vitest';
import { ACE, CARD_PX_H, CARD_PX_W, COURT_WINDOW, INDEX_FONT, PIP_COL, PIP_LAYOUT, PIP_SIZE, SUIT_PIP, SUIT_SMALL } from './data/cardArt/cardGlyphs';
import { CARD_BASE, CARD_PALETTES, CARD_PALETTE_IDS } from './data/cardArt/cardPalettes';
import { FIGURES, HEADS, MOTIFS, type CourtId } from './data/cardArt/courtSprites';
import { RANKS, SUITS } from './data/cards';
import { DEFAULT_SETTINGS } from './data/juice';
import { parseSettings } from './settings';
import { renderCard, renderCardBack } from './ui/cardArt/cardRender';
import { scale2x } from './ui/cardArt/gridOps';
import { PixelBuffer } from './ui/cardArt/pixelBuffer';

const same = (a: PixelBuffer, b: PixelBuffer) => a.data.every((v, i) => v === b.data[i]);
const ids = Object.keys(FIGURES) as CourtId[];

describe('Pixel Art Karten', () => {
  it('rendert alle 52 Karten in allen Paletten in der festen Größe', () => {
    for (const id of CARD_PALETTE_IDS) {
      for (const suit of SUITS) {
        for (const rank of RANKS) {
          const b = renderCard(suit, rank, id);
          expect(b.w).toBe(CARD_PX_W);
          expect(b.h).toBe(CARD_PX_H);
          // abgerundete Ecken sind durchsichtig, die Mitte ist fest, alle Pixel sind ganz oder gar nicht deckend
          expect(b.solid(0, 0)).toBe(false);
          expect(b.solid(CARD_PX_W - 1, CARD_PX_H - 1)).toBe(false);
          expect(b.solid(CARD_PX_W >> 1, CARD_PX_H >> 1)).toBe(true);
          let bad = 0;
          for (let i = 3; i < b.data.length; i += 4) if (b.data[i] !== 0 && b.data[i] !== 255) bad++;
          expect(bad).toBe(0);
        }
      }
    }
  });

  it('alle 52 Vorderseiten pro Palette sind verschieden, die Paletten unterscheiden sich', () => {
    const seen = new Set<string>();
    for (const id of CARD_PALETTE_IDS) {
      for (const suit of SUITS) for (const rank of RANKS) seen.add(renderCard(suit, rank, id).data.join(','));
    }
    expect(seen.size).toBe(CARD_PALETTE_IDS.length * 52);
  });

  it('Pips liegen frei: Zahl der Pip Pixel passt zur Anzahl der Pips und kein Pip berührt den Index', () => {
    for (const id of CARD_PALETTE_IDS) {
      for (const suit of SUITS) {
        const s = CARD_PALETTES[id].suits[suit];
        const colors = new Set([s.main, s.light, s.dark]);
        const pixels = SUIT_PIP[suit].join('').split('#').length - 1;
        for (const rank of RANKS.filter((r) => r >= 2 && r <= 10)) {
          const b = renderCard(suit, rank, id);
          let n = 0;
          // Pip Zone zwischen den Indexspalten, Glanzpunkte (weiß) gehören nicht zur Farbe und zählen nicht
          for (let y = 0; y < CARD_PX_H; y++) for (let x = 17; x < CARD_PX_W - 17; x++) { const c = b.get(x, y); if (c !== null && colors.has(c)) n++; }
          const spots = PIP_LAYOUT[rank]?.length ?? 0;
          // jeder Pip hat genau 2 mal 'pixels' Pixel (gespiegelte halbe Zeilen), einfarbig ohne Kontur
          expect(n, `${suit}${rank} ${id}`).toBe(spots * pixels * 2);
        }
      }
    }
  });

  it('Pips überlappen nicht und passen in die Karte', () => {
    for (const suit of SUITS) {
      for (const rank of RANKS.filter((r) => r >= 2 && r <= 10)) {
        const spots = PIP_LAYOUT[rank] ?? [];
        const claimed = new Map<string, string>();
        spots.forEach(([col, row], k) => {
          const x0 = PIP_COL[col];
          for (let dy = 0; dy < PIP_SIZE; dy++) {
            for (let dx = 0; dx < PIP_SIZE; dx++) {
              const half = SUIT_PIP[suit][row > 49 ? PIP_SIZE - 1 - dy : dy];
              const mirrored = half + [...half].reverse().join('');
              const px = row > 49 ? PIP_SIZE - 1 - dx : dx;
              if (mirrored[px] !== '#') continue;
              const key = `${x0 + dx},${row + dy}`;
              expect(claimed.has(key), `${suit}${rank} Pip ${k} überlappt ${claimed.get(key)}`).toBe(false);
              claimed.set(key, String(k));
            }
          }
        });
        for (const key of claimed.keys()) {
          const [x, y] = key.split(',').map(Number);
          expect(x).toBeGreaterThan(17);
          expect(x).toBeLessThan(CARD_PX_W - 18);
          expect(y).toBeGreaterThan(6);
          expect(y).toBeLessThan(CARD_PX_H - 7);
        }
      }
    }
  });

  it('Index unten rechts ist der um 180 Grad gedrehte Index oben links', () => {
    const b = renderCard('H', 7, 'standard');
    const main = CARD_PALETTES.standard.suits.H.main;
    const light = CARD_PALETTES.standard.suits.H.light;
    const dark = CARD_PALETTES.standard.suits.H.dark;
    const on = (x: number, y: number) => [main, light, dark].includes(b.get(x, y) ?? -1);
    for (let y = 4; y < 28; y++) for (let x = 3; x < 15; x++) expect(on(x, y)).toBe(on(CARD_PX_W - 1 - x, CARD_PX_H - 1 - y));
  });

  it('Zwölf Bildkarten haben je eine eigene Figur mit eigenem Gegenstand, alle Raster sind gültig', () => {
    expect(ids.length).toBe(12);
    expect(new Set(ids.map((id) => FIGURES[id].name)).size).toBe(12);
    expect(new Set(ids.map((id) => FIGURES[id].item)).size).toBe(12);
    for (const rows of Object.values(HEADS)) rows.forEach((r) => expect(r, r).toMatch(/^[.kwhgasm]{23}$/));
    for (const rows of Object.values(MOTIFS)) { expect(rows.length).toBe(7); rows.forEach((r) => expect(r.length).toBe(7)); }
  });

  it('Scale2x verdoppelt Raster und glättet Schrägen', () => {
    const g = scale2x(['.#.', '###', '.#.']);
    expect(g.length).toBe(6);
    g.forEach((r) => expect(r.length).toBe(6));
    // die Spitze oben bleibt, die Ecken werden durch Glättung abgeschrägt
    expect(g[0].includes('#')).toBe(true);
    const block = scale2x(['###', '###', '###']);
    expect(block[2]).toBe('######');
    expect(block[3]).toBe('######');
  });

  it('Bildkarten: Figur im Rahmen, Kartenfarbe erkennbar, der Index bleibt frei', () => {
    const W = COURT_WINDOW;
    for (const id of CARD_PALETTE_IDS) for (const suit of SUITS) for (const rank of [11, 12, 13] as const) {
      const b = renderCard(suit, rank, id), s = CARD_PALETTES[id].suits[suit];
      const colors = new Map<number, number>();
      let empty = 0;
      for (let y = W.y; y < W.y + W.h; y++) for (let x = W.x; x < W.x + W.w; x++) {
        const c = b.get(x, y)!;
        colors.set(c, (colors.get(c) ?? 0) + 1);
        if (c === CARD_BASE.face) empty++;
      }
      for (let y = 4; y < 28; y++) for (let x = 3; x < 13; x++) expect([CARD_BASE.face, s.main], `${suit}${rank} ${id} Ecke ${x},${y}`).toContain(b.get(x, y));
      expect(colors.size, `${suit}${rank} ${id}`).toBeGreaterThanOrEqual(5); // Tinte, Weiß, Kartenfarbe, Gold, Mund
      expect(colors.get(s.main) ?? 0, `${suit}${rank} ${id} Kartenfarbe`).toBeGreaterThan(300);
      expect(empty / (W.w * W.h), `${suit}${rank} Füllung`).toBeLessThan(0.55);
    }
  });

  it('Bildkarten: Doppelfigur, um 180 Grad gedreht fast gleich (nur der Lichteinfall des Randes nicht)', () => {
    const b = renderCard('S', 13, 'standard'), r = b.rotated180();
    let diff = 0;
    for (let y = 0; y < CARD_PX_H; y++) for (let x = 0; x < CARD_PX_W; x++) if (b.get(x, y) !== r.get(x, y)) diff++;
    expect(diff).toBeLessThan(60);
  });

  it('Bildkarten: Enhancement Farbe füllt die Karte', () => {
    expect(renderCard('S', 13, 'standard', { face: 0xffcc44 }).get(6, 60)).toBe(0xffcc44);
  });

  it('Ass: ein großes einfarbiges Symbol, alle vier verschieden', () => {
    for (const id of CARD_PALETTE_IDS) {
      const seen = new Set<string>();
      for (const suit of SUITS) {
        const b = renderCard(suit, 14, id);
        seen.add(b.data.join(','));
        // Symbol mindestens ACE.w breit in der Mitte
        let w = 0;
        for (let x = 0; x < CARD_PX_W; x++) {
          const c = b.get(x, CARD_PX_H >> 1);
          const s = CARD_PALETTES[id].suits[suit];
          if (c !== null && [s.main, s.light, s.dark].includes(c)) w++;
        }
        expect(w).toBeGreaterThan(ACE.w * 0.4);
      }
      expect(seen.size).toBe(4);
    }
  });

  it('Raster der Symbole und Schrift sind rechteckig', () => {
    for (const suit of SUITS) {
      SUIT_SMALL[suit].forEach((r) => expect(r.length).toBe(5));
      expect(SUIT_SMALL[suit].length).toBe(9);
      SUIT_PIP[suit].forEach((r) => expect(r.length).toBe(PIP_SIZE / 2));
      expect(SUIT_PIP[suit].length).toBe(PIP_SIZE);
    }
    for (const g of Object.values(INDEX_FONT)) {
      expect(g.length).toBe(11);
      g.forEach((r) => expect(r.length).toBe(g[0].length));
    }
  });

  it('Kartenrücken: fest, mit Rand, abhängig von der Deckfarbe', () => {
    const a = renderCardBack(0x5b3fa8);
    const b = renderCardBack(0xa83f3f);
    expect(a.solid(CARD_PX_W >> 1, CARD_PX_H >> 1)).toBe(true);
    expect(a.solid(0, 0)).toBe(false);
    expect(same(a, b)).toBe(false);
    expect(a.get(2, CARD_PX_H >> 1)).toBe(CARD_BASE.face);
  });

  it('Kartenpalette in den Einstellungen: Standard bei fehlendem oder falschem Wert', () => {
    expect(parseSettings(null).cardPalette).toBe(DEFAULT_SETTINGS.cardPalette);
    expect(parseSettings({ cardPalette: 'bunt' }).cardPalette).toBe('standard');
    expect(parseSettings({ cardPalette: 'kontrast' }).cardPalette).toBe('kontrast');
  });
});
