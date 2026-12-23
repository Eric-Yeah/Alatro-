// Zugberater für automatische Testläufe: nimmt einen Spielstand (JSON) per POST an und nennt Play oder Discard.
// Aufruf: npx vite-node tools/autoplaySolver.ts (Port über PORT, Standard 7712)
import http from 'node:http';
import '../src/core/index';
import { playHand } from '../src/core/game';
import type { RunState } from '../src/core/run';
import type { Card } from '../src/core/types';

const combos = <T,>(a: T[], k: number): T[][] => {
  const out: T[][] = [];
  const rec = (s: number, cur: T[]) => {
    if (cur.length) out.push([...cur]);
    if (cur.length === k) return;
    for (let i = s; i < a.length; i++) { cur.push(a[i]); rec(i + 1, cur); cur.pop(); }
  };
  rec(0, []);
  return out;
};
let salt = 1;
// Punkte einer Auswahl, mit fremdem Zufall (kein Blick in die Zukunft)
function score(run: RunState, hand: Card[], ids: number[], samples = 1): { total: number; type: string } {
  let sum = 0; let type = '';
  for (let s = 0; s < samples; s++) {
    const c = structuredClone(run);
    c.rng = { seed: 'sim' + salt++, states: {} };
    c.round!.hand = structuredClone(hand);
    const r = playHand(c, ids) as any;
    sum += r.total; type = r.handName ?? r.type ?? r.hand ?? c.round!.playedTypes.at(-1);
  }
  return { total: sum / samples, type };
}
// wenige sinnvolle Kandidaten einer Hand (schnell, für die Vorausschau)
function candidates(hand: Card[]): number[][] {
  const out: Card[][] = [];
  const byRank = new Map<number, Card[]>();
  const bySuit = new Map<string, Card[]>();
  for (const c of hand) {
    (byRank.get(c.rank) ?? byRank.set(c.rank, []).get(c.rank)!).push(c);
    (bySuit.get(c.suit) ?? bySuit.set(c.suit, []).get(c.suit)!).push(c);
  }
  const high = [...hand].sort((a, b) => b.rank - a.rank);
  out.push(high.slice(0, 1));
  const groups = [...byRank.values()].sort((a, b) => b.length - a.length || b[0].rank - a[0].rank);
  for (const g of groups.slice(0, 3)) if (g.length > 1) out.push(g.slice(0, 5));
  if (groups.length > 1 && groups[0].length > 1 && groups[1].length > 1) out.push([...groups[0].slice(0, 3), ...groups[1].slice(0, 2)]);
  for (const g of bySuit.values()) if (g.length >= 5) out.push([...g].sort((a, b) => b.rank - a.rank).slice(0, 5));
  const ranks = [...byRank.keys()];
  if (byRank.has(14)) ranks.push(1);
  for (let lo = 1; lo <= 10; lo++) {
    const seq = [0, 1, 2, 3, 4].map((d) => lo + d);
    if (seq.every((r) => ranks.includes(r))) out.push(seq.map((r) => byRank.get(r === 1 ? 14 : r)![0]));
  }
  out.push(high.slice(0, 5));
  return out.map((s) => s.map((c) => c.id));
}
const quickBest = (run: RunState, hand: Card[]) => Math.max(...candidates(hand).map((ids) => score(run, hand, ids).total));

function advise(run: RunState) {
  const r = run.round!;
  const need = r.target - r.score;
  const plays = combos(r.hand, 5).map((cs) => {
    const ids = cs.map((c) => c.id);
    return { ids, ...score(run, r.hand, ids) };
  });
  // Bei Zufallseffekten die besten Kandidaten mitteln
  plays.sort((a, b) => b.total - a.total);
  for (const p of plays.slice(0, 12)) Object.assign(p, score(run, r.hand, p.ids, 12));
  plays.sort((a, b) => b.total - a.total);
  const best = plays[0];
  const base = { need, handsLeft: r.handsLeft, discardsLeft: r.discardsLeft, bestPlay: { ids: best.ids, total: Math.round(best.total), type: best.type } };
  if (best.total >= need) return { action: 'play', ids: best.ids, ...base };
  // Alles oder Nichts: erst alle Discards verbrauchen, dann zählt X2.5
  const burn = run.jokers.some((j) => j.defId === 'alles_oder_nichts');
  const after = structuredClone(run);
  after.round!.discardsLeft = Math.max(0, r.discardsLeft - 1);
  if (r.discardsLeft > 0 && (burn || best.total < (need / r.handsLeft) * 1.2) && r.drawPile.length) {
    const draw = (ids: number[], n: number) => {
      const keep = r.hand.filter((c) => !ids.includes(c.id));
      let sum = 0; let wins = 0;
      for (let i = 0; i < n; i++) {
        const pile = [...r.drawPile];
        for (let k = pile.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pile[k], pile[j]] = [pile[j], pile[k]]; }
        const v = quickBest(after,[...keep, ...pile.slice(0, r.handSize - keep.length)]);
        sum += Math.min(v, need); if (v >= need) wins++;
      }
      return { ids, ev: sum / n, pWin: wins / n };
    };
    let cand = combos(r.hand, 5).map((cs) => draw(cs.map((c) => c.id), 2)).sort((a, b) => b.ev - a.ev).slice(0, 12);
    cand = cand.map((c) => draw(c.ids, 18)).sort((a, b) => b.ev - a.ev);
    const d = cand[0];
    if (burn || d.ev > Math.min(best.total, need) * 1.08) return { action: 'discard', ids: d.ids, expected: Math.round(d.ev), pWin: d.pWin, ...base };
  }
  return { action: 'play', ids: best.ids, ...base };
}

http.createServer((req, res) => {
  let body = '';
  req.on('data', (d) => (body += d));
  req.on('end', () => {
    try { res.end(JSON.stringify(advise(JSON.parse(body)))); }
    catch (e: any) { res.statusCode = 500; res.end(String(e.stack)); }
  });
}).listen(Number(process.env.PORT ?? 7712));
