import { describe, expect, it } from 'vitest';
import { CONSUMABLES } from './data/consumables';
import { FINE, JOKER_PAPER } from './data/jokerArt';
import { CART_H, CART_W, CART_X, CART_Y, CBAND_Y, CFOOT_H, CFOOT_Y, CMARK_R, CMARK_Y, CONSUMABLE_FRAMES, CT_H, CT_W, RARE_CONSUMABLE_IDS } from './data/consumableArt';
import { consumableArtPix, consumableTilePix, hasConsumableSprite } from './ui/consumableTile';
import { CONSUMABLE_SPRITES } from './ui/consumableSprites';
import { NONE, Pix } from './ui/jokerPix';

// Prüft die Pixel Art der Consumables: jede Karte hat ein eigenes, vollständig gezeichnetes Motiv.

describe('Consumable Pixel Art', () => {
  it('es gibt 65 Consumables, jedes hat ein eigenes Motiv und es gibt keine verwaisten Motive', () => {
    expect(CONSUMABLES.length).toBe(65);
    const ids = new Set(CONSUMABLES.map((d) => d.id));
    for (const d of CONSUMABLES) expect(hasConsumableSprite(d.id), `Motiv fehlt: ${d.id}`).toBe(true);
    for (const id of Object.keys(CONSUMABLE_SPRITES)) expect(ids.has(id), `Motiv ohne Consumable: ${id}`).toBe(true);
    for (const id of RARE_CONSUMABLE_IDS) expect(ids.has(id), `Seltene ID unbekannt: ${id}`).toBe(true);
  });

  it('Motive füllen die ganze Fläche und sind farbenreich', () => {
    for (const d of CONSUMABLES) {
      const p = consumableArtPix(d.id);
      expect(p.w).toBe(CART_W);
      expect(p.h).toBe(CART_H);
      const raw = new Pix(CART_W, CART_H);
      CONSUMABLE_SPRITES[d.id](raw);
      expect(raw.count(), `Lücken im Motiv ${d.id}`).toBe(CART_W * CART_H);
      expect(new Set(p.data).size, `zu wenige Farben: ${d.id}`).toBeGreaterThanOrEqual(10);
    }
  });

  it('kein Motiv gleicht einem anderen (eigene Zeichnung, kein gemeinsames Einfärben)', () => {
    const arts = CONSUMABLES.map((d) => ({ id: d.id, p: consumableArtPix(d.id) }));
    for (let i = 0; i < arts.length; i++) {
      for (let j = i + 1; j < arts.length; j++) {
        let same = 0;
        for (let k = 0; k < arts[i].p.data.length; k++) if (arts[i].p.data[k] === arts[j].p.data[k]) same++;
        expect(same / arts[i].p.data.length, `${arts[i].id} und ${arts[j].id} sind zu ähnlich`).toBeLessThan(0.5);
      }
    }
  });

  it('Karte: weißes Papier, durchsichtige Ecken und je Art eine eigene Farbe um das Motiv', () => {
    const k = FINE.k, lines = new Set<number>(), trims = new Set<number>();
    for (const [id, type] of [['sternbild_pair', 'sternbild'], ['elixier_gold', 'elixier'], ['omen_blutmond', 'omen']] as const) {
      const c = consumableTilePix(id);
      expect(c.w).toBe(CT_W * k);
      expect(c.h).toBe(CT_H * k);
      expect(c.get(0, 0), 'Ecke ist durchsichtig').toBe(NONE);
      expect(c.get(c.w - 1, c.h - 1)).toBe(NONE);
      const mid = Math.floor((CART_Y + CART_H / 2) * k);
      expect(c.get(2, mid)).toBe(JOKER_PAPER.face);
      expect(c.get(4, mid)).toBe(CONSUMABLE_FRAMES[type].trim);
      expect(c.get(CART_X * k - 1, mid)).toBe(CONSUMABLE_FRAMES[type].base);
      // Marke der Art auf der Unterkante des Motivs
      expect(c.get(Math.floor((CT_W / 2 - CMARK_R + 0.5) * k), CMARK_Y * k)).toBe(CONSUMABLE_FRAMES[type].base);
      // Platz für Name und Zuwachs bleibt frei
      for (let y = CBAND_Y * k + k; y < (CFOOT_Y + CFOOT_H) * k; y++) for (let x = CART_X * k; x < (CART_X + CART_W) * k; x++) if (y > (CMARK_Y + CMARK_R + 2) * k) expect(c.get(x, y)).toBe(JOKER_PAPER.face);
      lines.add(CONSUMABLE_FRAMES[type].base); trims.add(CONSUMABLE_FRAMES[type].trim);
    }
    expect(lines.size).toBe(3);
    expect(trims.size).toBe(3);
  });
});
