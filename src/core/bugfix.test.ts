import './index';
import { describe, expect, it } from 'vitest';
import {
  buyCard, canBuyAndUse, canBuyCard, createRun, openPack, openShop, pickFromPack, reroll, rerollCost, selectBlind, settleRound,
  swapJokerFromPack, useConsumable,
} from './game';
import { addConsumable } from './consumables';
import { addJoker, type RunState } from './run';
import { JOKER_DEFS } from '../data/jokers';

const shopRun = (seed: string): RunState => {
  const run = createRun({ seed });
  openShop(run);
  return run;
};

/** Runde, in der nur noch zwei Karten auf der Hand sind und ein Consumable sie zerstören kann */
const twoCardRound = (seed: string, keepPile: boolean): RunState => {
  const run = createRun({ seed });
  selectBlind(run);
  const r = run.round!;
  const rest = r.hand.splice(2);
  r.drawPile = keepPile ? [...rest, ...r.drawPile] : [];
  addConsumable(run, 'elixier_aufloesung');
  return run;
};
const destroyHand = (run: RunState) => useConsumable(run, run.consumables[0].uid, run.round!.hand.map((c) => c.id));

describe('leere Hand durch Consumables', () => {
  it('zieht nach, solange der Stapel Karten hat', () => {
    const run = twoCardRound('LEER', true);
    expect(destroyHand(run)).toBeTruthy();
    expect(run.phase).toBe('round');
    expect(run.round!.hand).toHaveLength(run.round!.handSize);
  });

  it('zieht nicht nach, wenn noch Karten auf der Hand sind', () => {
    const run = createRun({ seed: 'REST' });
    selectBlind(run);
    addConsumable(run, 'elixier_aufloesung');
    const before = run.round!.hand.length;
    useConsumable(run, run.consumables[0].uid, run.round!.hand.slice(0, 2).map((c) => c.id));
    expect(run.round!.hand).toHaveLength(before - 2);
  });

  it('ohne Stapel ist die Runde verloren, außer ein Joker rettet sie', () => {
    const lost = twoCardRound('WEG', false);
    destroyHand(lost);
    expect(lost.phase).toBe('gameOver');

    const saved = twoCardRound('WEG', false);
    addJoker(saved, 'schutzengel');
    saved.round!.score = saved.round!.target - 1;
    destroyHand(saved);
    expect(saved.phase).toBe('roundWon');
    expect(saved.jokers).toHaveLength(0);
  });
});

describe('settleRound', () => {
  it('löst Stände auf, die mitten in einer Hand gespeichert wurden', () => {
    const won = createRun({ seed: 'S1' });
    selectBlind(won);
    won.round!.score = won.round!.target;
    settleRound(won);
    expect(won.phase).toBe('roundWon');

    const lost = createRun({ seed: 'S2' });
    selectBlind(lost);
    lost.round!.handsLeft = 0;
    settleRound(lost);
    expect(lost.phase).toBe('gameOver');
  });

  it('lässt eine normale Runde unverändert', () => {
    const run = createRun({ seed: 'S3' });
    selectBlind(run);
    const before = JSON.stringify(run);
    settleRound(run);
    expect(JSON.stringify(run)).toBe(before);
  });
});

describe('Shop bei Schulden', () => {
  it('Kostenloses geht, Bezahltes nicht', () => {
    const run = createRun({ seed: 'SCHULD' });
    run.money = -2;
    run.pendingTags = ['wuerfelglueck', 'komet'];
    openShop(run);
    const free = run.shop!.cards.findIndex((c) => c?.price === 0);
    expect(free).toBeGreaterThanOrEqual(0);
    run.shop!.cards.forEach((_, i) => {
      expect(canBuyCard(run, i)).toBe(i === free);
      expect(canBuyAndUse(run, i)).toBe(false);
    });
    expect(rerollCost(run)).toBe(0);
    expect(reroll(run)).toBe(true);
    expect(buyCard(run, run.shop!.cards.findIndex((c) => c?.price === 0))).toBe(true);
    expect(run.money).toBe(-2);
    while (rerollCost(run) === 0) reroll(run);
    expect(reroll(run)).toBe(false);
  });
});

describe('offener Shop folgt neuen Jokers aus Packs', () => {
  const pickJoker = (run: RunState, defId: string) => {
    openPack(run, 'joker_normal', 'shop');
    run.pack!.options[0] = { kind: 'joker', defId };
  };
  const prices = (run: RunState) => run.shop!.packs.reduce((a, p) => a + (p?.price ?? 0), 0) + run.shop!.cards.reduce((a, c) => a + (c?.price ?? 0), 0);

  it('Kundenkarte senkt die Preise sofort', () => {
    const run = shopRun('RABATT');
    // teure Karte zum normalen Preis, damit der Rabatt trotz Rundung sichtbar ist
    const dear = JOKER_DEFS.reduce((a, b) => (b.cost > a.cost ? b : a));
    run.shop!.cards[0] = { kind: 'joker', defId: dear.id, price: dear.cost };
    const before = prices(run);
    pickJoker(run, 'kundenkarte');
    pickFromPack(run, 0);
    expect(prices(run)).toBeLessThan(before);
  });

  it('Marktschreier bringt sofort einen Platz, beim Tausch gegen sich selbst keinen zweiten', () => {
    const run = shopRun('PLATZ');
    const n = run.shop!.cards.length;
    pickJoker(run, 'marktschreier');
    pickFromPack(run, 0);
    expect(run.shop!.cards).toHaveLength(n + 1);
    while (run.jokers.length < run.jokerSlots) addJoker(run, 'funke');
    if (run.pack) { run.pack = null; run.phase = 'shop'; }
    pickJoker(run, 'marktschreier');
    expect(swapJokerFromPack(run, 0, run.jokers[0].uid)).toBe(true);
    expect(run.shop!.cards).toHaveLength(n + 1);
  });
});
