// Run state: the branching map of rooms, rewards, the merchant and strange events.
// A run is fifteen floors up a drowned lighthouse, ending at the Drowned Bell.

import { Rng, seedWord } from './rng.js';
import { HEROES, DRAFTABLE } from './data-cards.js';
import { ENCOUNTERS, RELICS, POTIONS, EVENTS } from './data-foes.js';

let uidCounter = 1;
export const makeCard = (id, up = false) => ({ uid: uidCounter++, id, up });

export function newRun(heroId, seedText, tempest = false) {
  const hero = HEROES.find((h) => h.id === heroId) ?? HEROES[0];
  const rng = new Rng(seedText || seedWord(new Rng(Date.now())));
  const run = {
    hero, seed: seedText || 'saltbound', tempest, rng,
    hp: hero.hp, maxHp: hero.hp, gold: 99,
    deck: hero.deck.map((id) => makeCard(id)),
    relics: [hero.relic], potions: [null, null, null],
    floor: 0, map: buildMap(rng), pos: null, visited: [],
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, elites: 0, resonanceBursts: 0 },
    oath: null, oathChoices: [],
    combat: null, over: null,
  };
  return run;
}

export function buildMap(rng) {
  const rows = 15;
  const cols = 7;
  const nodes = [];
  const byRow = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    if (r === rows - 1) {
      row.push({ id: `${r}-3`, row: r, col: 3, type: 'boss', next: [] });
    } else {
      // Each row keeps a wandering subset of columns so paths cross and choices matter.
      const keep = new Set();
      const startCol = rng.int(1, 5);
      keep.add(startCol);
      const want = r === 0 ? 4 : rng.int(3, 5);
      while (keep.size < want) keep.add(Math.max(0, Math.min(cols - 1, rng.pick([...keep]) + rng.int(-2, 2))));
      for (const col of [...keep].sort((a, b) => a - b)) {
        row.push({ id: `${r}-${col}`, row: r, col, type: nodeType(rng, r), next: [] });
      }
    }
    byRow.push(row);
    nodes.push(...row);
  }
  // Fixed beats: a treasure halfway, a rest before the boss.
  for (const n of byRow[7]) n.type = 'treasure';
  for (const n of byRow[13]) n.type = rng.chance(0.6) ? 'rest' : 'shop';
  for (const n of byRow[0]) n.type = 'battle';
  // Edges: every node reaches the nearest nodes in the next row; every next node is reachable.
  for (let r = 0; r < rows - 1; r++) {
    for (const n of byRow[r]) {
      const sorted = [...byRow[r + 1]].sort((a, b) => Math.abs(a.col - n.col) - Math.abs(b.col - n.col));
      n.next = sorted.filter((m) => Math.abs(m.col - n.col) <= 2).slice(0, 2).map((m) => m.id);
      if (!n.next.length) n.next = [sorted[0].id];
    }
    for (const m of byRow[r + 1]) {
      if (!byRow[r].some((n) => n.next.includes(m.id))) {
        const nearest = [...byRow[r]].sort((a, b) => Math.abs(a.col - m.col) - Math.abs(b.col - m.col))[0];
        nearest.next.push(m.id);
      }
    }
  }
  return { rows, cols, nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}

function nodeType(rng, row) {
  if (row < 2) return rng.weighted([['battle', 8], ['event', 2]]);
  return rng.weighted([
    ['battle', 46], ['event', 16], ['elite', row >= 3 ? 13 : 0],
    ['rest', 12], ['shop', 9], ['treasure', 4],
  ]);
}

export function availableNodes(run) {
  if (!run.pos) return run.map.nodes.filter((n) => n.row === 0);
  return run.map.byId[run.pos].next.map((id) => run.map.byId[id]);
}

export function encounterFor(run, node) {
  const { rng } = run;
  if (node.type === 'boss') return ENCOUNTERS.boss[0];
  if (node.type === 'elite') return rng.pick(ENCOUNTERS.elite);
  const pool = node.row < 4 ? ENCOUNTERS.early : node.row < 9 ? ENCOUNTERS.mid : ENCOUNTERS.late;
  return rng.pick(pool);
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function randomRelic(run) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  return pool.length ? run.rng.pick(pool) : null;
}

export function gainRelic(run, relic) {
  if (!relic || hasRelic(run, relic.id)) return null;
  run.relics.push(relic.id);
  if (relic.id === 'whale-heart') { run.maxHp += 14; run.hp = Math.min(run.maxHp, run.hp + 14); }
  if (relic.id === 'brass-compass') run.gold += 25;
  return relic;
}

export function rollCardRewards(run, kind) {
  const count = hasRelic(run, 'tide-glass') ? 4 : 3;
  const rareChance = kind === 'elite' ? 0.16 : kind === 'boss' ? 0.4 : 0.05;
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = run.rng.next();
    const rarity = roll < rareChance ? 'rare' : roll < rareChance + 0.34 ? 'uncommon' : 'common';
    const pool = DRAFTABLE.filter((c) => c.rarity === rarity && !picks.includes(c.id));
    if (pool.length) picks.push(run.rng.pick(pool).id);
  }
  return picks;
}

export function combatRewards(run, kind) {
  const gold = kind === 'boss' ? 120 : kind === 'elite' ? run.rng.int(38, 55) : run.rng.int(14, 28);
  return {
    gold: gold + (hasRelic(run, 'drowned-coin') ? 8 : 0),
    cards: rollCardRewards(run, kind),
    relic: kind === 'elite' || kind === 'boss' ? randomRelic(run) : null,
    potion: run.rng.chance(kind === 'battle' ? 0.35 : 0.7) ? run.rng.pick(POTIONS).id : null,
  };
}

export function buildShop(run) {
  const discount = (hasRelic(run, 'brass-compass') ? 0.85 : 1) * (run.oath === 'deep-purse' ? 0.8 : 1);
  const price = (base) => Math.round(base * discount * run.rng.next() * 0.3 + base * discount * 0.85);
  const cards = rollCardRewards(run, 'elite').concat(rollCardRewards(run, 'battle')).slice(0, 5)
    .map((id) => ({ kind: 'card', id, price: price(58), sold: false }));
  const relic = randomRelic(run);
  const items = [...cards];
  if (relic) items.push({ kind: 'relic', id: relic.id, price: price(155), sold: false });
  items.push({ kind: 'potion', id: run.rng.pick(POTIONS).id, price: price(48), sold: false });
  items.push({ kind: 'potion', id: run.rng.pick(POTIONS).id, price: price(48), sold: false });
  items.push({ kind: 'remove', id: 'remove', price: price(75), sold: false });
  return items;
}

export function pickEvent(run) {
  return run.rng.pick(EVENTS);
}

export function heal(run, n) {
  run.hp = Math.min(run.maxHp, run.hp + n);
}

export function scoreRun(run, won) {
  return run.floor * 100 + run.stats.kills * 25 + run.stats.elites * 150
    + (run.stats.resonanceBursts ?? 0) * 15
    + run.deck.length * 5 + run.relics.length * 40 + (won ? 1000 + run.hp * 10 : 0)
    + (run.tempest ? 500 : 0);
}
