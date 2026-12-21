import './index';
import { describe, expect, it } from 'vitest';
import { BOSSES } from '../data/bosses';
import { TWIST_BY_ID } from '../data/daily';
import { VOUCHERS } from '../data/vouchers';
import { migrateRun } from '../save';
import {
  VOUCHER_BY_ID, applyMods, buyCard, buyVoucher, closePack, createRun, enterAnte, openShop, selectBlind, sellJoker, skipBlind, useConsumable,
} from './game';
import { addConsumable } from './consumables';
import { initialHandLevels } from './hands';
import { jokerDescription, getJoker } from './jokers';
import {
  addJoker, currentTarget, discardCards, finishRound, isJokerDebuffed, playCards, previewPlay, runJokerHook, type RunState,
} from './run';
import { scoreHand } from './scoring';
import { blindTarget } from './blinds';
import type { Card, Rank, Suit } from './types';

let id = 5000;
const card = (rank: number, suit: Suit, extra: Partial<Card> = {}): Card => ({ id: id++, rank: rank as Rank, suit, ...extra });

/** Run in einer Runde mit festem Boss und fester Hand */
function inRound(jokers: string[], o: { boss?: string; hand?: Card[] } = {}): RunState {
  const run = createRun({ seed: 'LOGIK001' });
  run.jokerSlots = 10;
  jokers.forEach((j) => addJoker(run, j));
  if (o.boss) {
    run.blindIndex = 2;
    run.anteBoss = o.boss;
  }
  selectBlind(run);
  if (o.hand) run.round!.hand = o.hand;
  return run;
}
const vars = (run: RunState, defId: string) => run.jokers.find((j) => j.defId === defId)!.vars;

describe('Kopierende Jokers', () => {
  it.each([['lawine', 'chips', 4], ['windhose', 'mult', 1]])('%s wächst neben beiden Kopierern pro Discard nur einmal', (j, key, gain) => {
    const run = inRound([j, 'spiegelbild', j === 'lawine' ? 'windhose' : 'lawine', 'urbild']);
    discardCards(run, [run.round!.hand[0].id]);
    expect(vars(run, j)[key]).toBe(gain);
  });

  it.each([['gezeiten', 'mult', 2], ['kreidestriche', 'mult', 3], ['trophaeensammler', 'x', 1.2]])('%s wächst am Rundenende nur einmal', (j, key, value) => {
    const run = inRound(['spiegelbild', j], { boss: 'ebbe' });
    finishRound(run);
    expect(vars(run, j)[key]).toBe(value);
  });

  it('Geld wird weiter kopiert', () => {
    const run = inRound(['spiegelbild', 'kartenhaendler']);
    expect(runJokerHook(run, 'discard', { discarded: [card(13, 'S')] }).money).toBe(2);
  });

  it('Schleifstein, Kupferschmied und Gefolgschaft lassen sich kopieren', () => {
    const hand = [card(9, 'S'), card(9, 'H'), card(2, 'C')];
    const run = inRound(['spiegelbild', 'schleifstein'], { hand });
    const r = playCards(run, [hand[0].id, hand[1].id]);
    expect(r.cardEdits.filter((e) => e.cardId === hand[0].id).reduce((s, e) => s + (e.extraChips ?? 0), 0)).toBe(6);
    const smith = inRound(['spiegelbild', 'kupferschmied'], { hand: [card(9, 'S'), card(9, 'H')] });
    expect(playCards(smith, smith.round!.hand.map((c) => c.id)).cardEdits.filter((e) => e.enhancement)).toHaveLength(2);
    const plain = (js: string[]) => { const x = inRound(js, { hand: [card(9, 'S')] }); return playCards(x, [x.round!.hand[0].id]).mult; };
    expect(plain(['funke', 'spiegelbild', 'gefolgschaft']) - plain(['funke', 'gefolgschaft'])).toBe(3);
  });

  it('Die Kopie brennt nicht mit der Wachskerze ab', () => {
    const run = inRound(['spiegelbild', 'wachskerze'], { hand: [card(9, 'S')] });
    vars(run, 'wachskerze').x = 1.5;
    playCards(run, [run.round!.hand[0].id]);
    expect(run.jokers.map((j) => j.defId)).toEqual(['spiegelbild']);
  });
});

describe('Vorschau und Wertung', () => {
  const flush = () => [2, 5, 7, 9].map((r) => card(r, 'H')).concat(card(13, 'S'));

  it('stimmt bei jedem Boss mit der Basis der Wertung überein', () => {
    for (const boss of BOSSES) {
      for (const n of [1, 2, 4, 5]) {
        const run = inRound(['schnellgriff'], { boss: boss.id, hand: flush() });
        run.handLevels = { ...run.handLevels, flush: 3, highCard: 2 };
        run.round!.playedTypes = ['highCard'];
        const cards = run.round!.hand.slice(0, n);
        const before = JSON.stringify(run);
        const p = previewPlay(run, cards);
        expect(JSON.stringify(run)).toBe(before);
        const r = playCards(run, cards.map((c) => c.id));
        expect(p.type, boss.id).toBe(r.handType);
        if (p.nullified) expect(r.total, boss.id).toBe(0);
        else expect([p.chips, p.mult], boss.id).toEqual([r.events[0].chipsTotal, r.events[0].multTotal]);
        expect(p.nullified, boss.id).toBe(r.events.some((e) => e.phase === 'debuff' && e.source.kind === 'rule' && !e.money));
      }
    }
  });

  it('Die Stille schwächt nur den Joker ganz rechts und schaltet seine Regel ab', () => {
    const run = inRound(['funke', 'schnellgriff'], { boss: 'stille', hand: flush() });
    expect(run.jokers.map((j) => isJokerDebuffed(run, j.uid))).toEqual([false, true]);
    expect(previewPlay(run, run.round!.hand.slice(0, 4)).type).toBe('highCard');
  });

  it('Der Dieb nimmt sein Geld sichtbar', () => {
    const run = inRound([], { boss: 'dieb' });
    const money = run.money;
    const r = playCards(run, [run.round!.hand[0].id]);
    expect(run.money).toBe(money - 2);
    expect(r.events.filter((e) => e.money === -2)).toHaveLength(1);
  });
});

describe('Hand, die 0 zählt', () => {
  it('gilt als gespielt, aber keine Karte als gewertet', () => {
    const run = inRound(['schneeball', 'sternuhr', 'wachskerze', 'staubwolke', 'kerzenlicht', 'zwillingsring', 'schleifstein'], { boss: 'gier', hand: [card(9, 'S'), card(9, 'H')] });
    const r = playCards(run, run.round!.hand.map((c) => c.id));
    expect(r.total).toBe(0);
    expect(r.cardEdits).toEqual([]);
    expect(vars(run, 'schneeball').mult).toBe(1);
    expect(vars(run, 'sternuhr').x).toBe(1.05);
    expect(vars(run, 'wachskerze').x).toBe(2.5);
    expect(vars(run, 'zwillingsring').x).toBe(1.15);
    expect(vars(run, 'staubwolke').chips).toBe(0);
  });
});

describe('Texte und Verhalten', () => {
  const mult = (jokers: string[], played: Card[]) => {
    const jokerInst = jokers.map((defId, i) => ({ uid: i + 1, defId, vars: {} }));
    return scoreHand({ played, held: [], handLevels: initialHandLevels(), jokers: jokerInst, money: 0, handsLeft: 3, discardsLeft: 3 }).mult;
  };

  it('Gefolgschaft zählt nur Common Jokers, deren Effekt gewirkt hat', () => {
    const one = [card(9, 'S')];
    expect(mult(['gefolgschaft', 'pendel', 'treppe'], one)).toBe(1);
    expect(mult(['gefolgschaft', 'funke'], one)).toBe(1 + 4 + 3);
  });

  it('Kleinvieh und Kartenhändler ignorieren Karten ohne Rang', () => {
    expect(mult(['kleinvieh'], [card(3, 'S', { enhancement: 'obsidian' })])).toBe(1);
    expect(mult(['kleinvieh'], [card(3, 'S')])).toBe(4);
    const run = inRound(['kartenhaendler', 'maskenball']);
    expect(runJokerHook(run, 'discard', { discarded: [card(13, 'S', { enhancement: 'obsidian' }), card(4, 'S')] }).money).toBe(1);
  });

  it('Zwillingsring zeigt glatte Zahlen, auch aus alten Spielständen', () => {
    const def = getJoker('zwillingsring')!;
    expect(jokerDescription(def, { uid: 1, defId: def.id, vars: { x: 1.2999999999999998 } })).toContain('X1.3 Mult');
  });

  it('Kometenstaub senkt die Hand Size auch in der laufenden Runde', () => {
    const run = inRound([]);
    const c = addConsumable(run, 'omen_kometenstaub') ?? addConsumable(run, 'kometenstaub');
    expect(c).not.toBeNull();
    useConsumable(run, c!.uid, [run.round!.hand[0].id]);
    expect([run.handSize, run.round!.handSize]).toEqual([7, 7]);
  });
});

describe('Tags', () => {
  it('Doppelstern öffnet beide Packs nacheinander', () => {
    const run = createRun({ seed: 'LOGIK002' });
    run.pendingTags = ['doppelstern'];
    run.anteTags = { small: 'kartenregen', big: 'goldstaub' };
    expect(skipBlind(run).count).toBe(2);
    const first = run.pack;
    closePack(run);
    expect(run.phase).toBe('pack');
    expect(run.pack).not.toBe(first);
    expect(run.pack!.packId).toBe('karten_mega');
    closePack(run);
    expect([run.phase, run.pack, run.packQueue.length]).toEqual(['blindSelect', null, 0]);
  });

  it('zwei Doppelsterne geben das Tag dreimal', () => {
    const run = createRun({ seed: 'LOGIK003' });
    run.pendingTags = ['doppelstern', 'doppelstern'];
    run.anteTags = { small: 'goldstaub', big: 'goldstaub' };
    const money = run.money;
    skipBlind(run);
    expect(run.money).toBe(money + 24);
  });

  it.each(['monolith', 'ereignishorizont'])('Schutzzauber hebt das erhöhte Ziel von %s auf, schon in der Blind Auswahl', (boss) => {
    const run = createRun({ seed: 'LOGIK004' });
    run.ante = 8;
    run.blindIndex = 2;
    run.anteBoss = boss;
    const normal = blindTarget(8, 'boss', { scaling: run.rules.scaling, deckFactor: run.rules.blindTargetFactor });
    expect(currentTarget(run)).toBeGreaterThan(normal);
    run.pendingTags = ['schutzzauber'];
    expect(currentTarget(run)).toBe(normal);
    selectBlind(run);
    expect(run.round!.target).toBe(normal);
    expect(currentTarget(run)).toBe(normal);
  });
});

describe('Vouchers', () => {
  const daily = (twistId: string) => createRun({ seed: 'LOGIK005', daily: { date: '2026-12-21', twistId } });
  const buy = (run: RunState, voucherId: string) => {
    openShop(run);
    run.money = 100;
    run.shop!.voucher = { voucherId, price: 10 };
    expect(buyVoucher(run)).toBe(true);
  };

  it('machen nach keiner Tageswandlung etwas schlechter', () => {
    for (const twist of Object.keys(TWIST_BY_ID)) {
      for (const v of VOUCHERS) {
        const run = daily(twist);
        const old = structuredClone(run.rules);
        buy(run, v.id);
        expect(run.rules.discount, `${twist} ${v.id}`).toBeLessThanOrEqual(old.discount);
        for (const k of ['interestCap', 'editionRate', 'sternbildXMult'] as const) expect(run.rules[k], `${twist} ${v.id}`).toBeGreaterThanOrEqual(old[k]);
        for (const k of Object.keys(old.typeWeights) as (keyof typeof old.typeWeights)[]) expect(run.rules.typeWeights[k]).toBeGreaterThanOrEqual(old.typeWeights[k]);
      }
    }
  });

  it('wirkungslose werden nie angeboten, ihr Upgrade schon', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const run = createRun({ seed: `VOUCH${i}`, daily: { date: '2026-12-21', twistId: 'goldregen' } });
      seen.add(run.anteVoucher!);
    }
    expect(seen.has('sparbuch')).toBe(false);
    expect(seen.has('tresor')).toBe(true);
  });

  it('ohne Wandlung bleibt der Voucher Pool unverändert', () => {
    const run = createRun({ seed: 'LOGIK006' });
    const base = VOUCHERS.filter((v) => !v.requires).map((v) => v.id);
    const seen = new Set<string>();
    for (let i = 0; i < 600; i++) { enterAnte(run); seen.add(run.anteVoucher!); }
    expect([...seen].sort()).toEqual([...base].sort());
  });

  it('Rabatt und Karten Slot wirken im offenen Shop, der Einkaufspreis stimmt', () => {
    const run = createRun({ seed: 'LOGIK007' });
    buy(run, 'grosshaendler');
    for (const p of run.shop!.packs) expect(p!.price).toBeLessThanOrEqual(4);
    run.shop!.cards = [{ kind: 'joker', defId: 'schneeball', price: 6 }];
    run.shop!.voucher = { voucherId: 'lagerhaus', price: 10 };
    buyVoucher(run);
    expect(run.shop!.cards).toHaveLength(2);
    expect(run.shop!.cards[0]!.price).toBe(3);
  });

  it('Kundenkarte senkt die Preise nur, solange sie im Besitz ist, gratis bleibt gratis', () => {
    const run = createRun({ seed: 'LOGIK008' });
    openShop(run);
    run.money = 100;
    run.shop!.cards = [{ kind: 'joker', defId: 'kundenkarte', price: 5 }, { kind: 'joker', defId: 'hehler', price: 7 }, { kind: 'joker', defId: 'funke', price: 0, free: true }];
    buyCard(run, 0);
    expect(run.shop!.cards.map((c) => c?.price)).toEqual([undefined, 5, 0]);
    sellJoker(run, run.jokers[0].uid);
    expect(run.shop!.cards.map((c) => c?.price)).toEqual([undefined, 7, 0]);
  });
});

describe('Shop und späte Runden', () => {
  it('kein Consumable liegt doppelt im selben Shop', () => {
    for (let i = 0; i < 400; i++) {
      const run = createRun({ seed: `DOPP${i}` });
      applyMods(run, { ...VOUCHER_BY_ID.sternenmagnat.mods, shopSlotsDelta: 2 });
      openShop(run);
      const ids = run.shop!.cards.flatMap((c) => (c?.kind === 'consumable' ? [c.defId] : []));
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('Ziele bleiben endlich, wachsend und speicherbar', () => {
    let last = 0;
    for (let ante = 1; ante <= 200; ante++) {
      const v = blindTarget(ante, 'boss', { scaling: 3, bossFactor: 5, deckFactor: 2 });
      expect(Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
  });

  it('Spielstand Version 5 bekommt die Pack Warteschlange', () => {
    const raw = JSON.parse(JSON.stringify(createRun({ seed: 'LOGIK009' })));
    delete raw.packQueue;
    raw.version = 5;
    expect(migrateRun(raw)).toMatchObject({ version: 6, packQueue: [] });
  });
});
