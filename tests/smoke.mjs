// Headless smoke + balance test for Saltbound Verses (no browser needed).
//   node tests/smoke.mjs
// 1) Unit checks: Oaths apply their boon/bane, Resonance alternation, burst
//    riders, per-Resonance scaling, the boss Second Toll.
// 2) A greedy bot plays full seeded runs (all wardens x all Oaths) through
//    the real engine — map, combat, rewards, rest, shop, events — asserting
//    nothing crashes, bursts actually fire, and wins are reachable.

import assert from 'node:assert';
import { newRun, availableNodes, encounterFor, combatRewards, buildShop, pickEvent, gainRelic, randomRelic, heal, makeCard } from '../game/src/run.js';
import { startCombat, playCard, endTurn, usePotion, gainResonance, canPlay } from '../game/src/combat.js';
import { cardView } from '../game/src/data-cards.js';
import { OATHS, rollOathChoices, applyOath, burstForecast } from '../game/src/oaths.js';

// ---------- unit: oath choice is seeded, distinct, and applies ----------
{
  const a = newRun('mira', 'oath-seed-1');
  const b = newRun('mira', 'oath-seed-1');
  const ca = rollOathChoices(a);
  assert.equal(ca.length, 3);
  assert.equal(new Set(ca).size, 3, 'oath choices distinct');
  assert.deepEqual(ca, rollOathChoices(b), 'same seed, same oath offer');

  const purse = newRun('cask', 'purse-1');
  const goldBefore = purse.gold, hpBefore = purse.maxHp;
  applyOath(purse, 'deep-purse');
  assert.equal(purse.gold, goldBefore + 110);
  assert.equal(purse.maxHp, hpBefore - 4);
  assert.equal(applyOath(purse, 'embers'), null, 'second oath refused');

  const reef = newRun('ondine', 'reef-1');
  applyOath(reef, 'reef');
  assert.equal(reef.gold, 59, 'reef tithe');
}

// ---------- unit: resonance alternation + burst ----------
{
  const run = newRun('mira', 'res-1');
  applyOath(run, 'embers');
  startCombat(run, ['barnacle-husk'], 'battle');
  const c = run.combat;
  assert.equal(c.player.str, 1, 'embers Might at combat start');
  c.hand = ['strike', 'guard', 'strike', 'guard'].map((id) => makeCard(id));
  const handAfterBurst = 1; // burst draws 1
  c.energy = 9;
  const foeHp = c.enemies[0].hp;
  playCard(run, c.hand[0].uid, 0); // attack: first card, no pip
  assert.equal(c.resonance, 0);
  playCard(run, c.hand[0].uid, 0); // skill after attack: pip
  assert.equal(c.resonance, 1);
  playCard(run, c.hand[0].uid, 0); // attack after skill: pip
  assert.equal(c.resonance, 2);
  const energyBefore = c.energy;
  c.hand.push(makeCard('strike'));
  playCard(run, c.hand[0].uid, 0); // skill: third pip
  assert.equal(c.resonance, 3);
  playCard(run, c.hand[0].uid, 0); // attack: fourth pip -> burst
  assert.equal(c.resonance, 0, 'burst consumed pips');
  assert.equal(run.stats.resonanceBursts, 1);
  assert.equal(c.energy, energyBefore - 2 + 1, 'burst refunds 1 Breath');
  assert.ok(c.enemies[0].hp < foeHp - 12, 'burst damage landed (embers 6+5)');
  assert.match(burstForecast(run), /11 damage to ALL/);
}

// ---------- unit: per-resonance scaling + spend ----------
{
  const run = newRun('mira', 'res-2');
  applyOath(run, 'lantern');
  startCombat(run, ['barnacle-husk'], 'battle');
  const c = run.combat;
  c.enemies[0].block = 0;
  gainResonance(run, 2);
  assert.equal(c.resonance, 2);
  c.hand = [makeCard('perfect-cadence')];
  c.energy = 3;
  const hp = c.enemies[0].hp;
  playCard(run, c.hand[0].uid, 0); // 8 + 6*2 + tide 2 = 22, then spend
  assert.equal(hp - c.enemies[0].hp, 22, 'cadence scales with pips');
  assert.equal(c.resonance, 0, 'cadence spent pips (first card, no alternation pip)');
}

// ---------- unit: boss Second Toll ----------
{
  const run = newRun('cask', 'boss-1');
  applyOath(run, 'chains');
  run.floor = 14;
  startCombat(run, ['the-drowned-bell'], 'boss');
  const c = run.combat;
  assert.equal(c.player.frail, 1, 'chains bane');
  assert.equal(c.enemies[0].weak, 1, 'chains boon');
  c.enemies[0].poison = 9;
  c.enemies[0].vuln = 3;
  c.hand = [makeCard('leviathan-call')];
  c.energy = 3;
  c.enemies[0].hp = Math.floor(c.enemies[0].maxHp * 0.55);
  playCard(run, c.hand[0].uid, 0); // crosses 50%: enrage + second toll
  const boss = c.enemies[0];
  assert.ok(boss.enraged, 'boss enraged');
  assert.equal(boss.vuln, 0, 'second toll sheds Exposed');
  assert.equal(boss.poison, 4, 'second toll halves Brine');
  assert.ok(boss.block >= 18, 'second toll gains block');
  assert.ok(c.enemies.some((e) => e.id === 'echo-wraith' && e.hp > 0), 'echo summoned');
}

// ---------- balance bot: full runs through the real engine ----------
function incoming(run) {
  return run.combat.enemies.filter((e) => e.hp > 0 && e.intent?.kind === 'attack')
    .reduce((sum, e) => sum + e.intent.dmg * (e.intent.hits ?? 1), 0);
}

function playCombat(run) {
  let guard = 0;
  while (!run.combat.over && guard++ < 200) {
    const c = run.combat;
    if (run.hp <= 14) {
      const slot = run.potions.findIndex((p) => p === 'ward' || p === 'fire' || p === 'resonance');
      if (slot >= 0) { usePotion(run, slot, 0); continue; }
    }
    const playable = c.hand.filter((card) => canPlay(run, card));
    if (!playable.length) { endTurn(run); continue; }
    const threat = incoming(run) - c.player.ward;
    playable.sort((x, y) => {
      const vx = cardView(x), vy = cardView(y);
      const score = (v) => {
        let s = 0;
        if (c.lastCardType && v.type !== c.lastCardType) s += 3; // chase resonance
        if (threat > 6 && v.fx.block) s += 5;
        if (v.type === 'power') s += 2;
        if (v.fx.dmg) s += Math.min(4, v.fx.dmg / 5);
        if (v.cost === 0) s += 1;
        return s;
      };
      return score(vy) - score(vx);
    });
    const target = c.enemies.findIndex((e) => e.hp > 0);
    if (!playCard(run, playable[0].uid, Math.max(0, target))) endTurn(run);
  }
  assert.ok(guard < 200, 'combat terminates');
  return run.combat.over === 'won';
}

function playRun(heroId, oathId, seed) {
  const run = newRun(heroId, seed);
  run.oathChoices = rollOathChoices(run);
  applyOath(run, oathId);
  let guard = 0;
  while (guard++ < 40) {
    const options = availableNodes(run);
    assert.ok(options.length, 'map always offers a next room');
    const pick = options.find((n) => n.type === 'boss')
      || (run.hp < run.maxHp * 0.45 && options.find((n) => n.type === 'rest'))
      || (run.hp > run.maxHp * 0.75 && options.find((n) => n.type === 'elite'))
      || options.find((n) => n.type === 'treasure')
      || options[0];
    run.pos = pick.id;
    run.floor = pick.row;
    run.visited.push(pick.id);
    if (pick.type === 'battle' || pick.type === 'elite' || pick.type === 'boss') {
      startCombat(run, encounterFor(run, pick), pick.type);
      if (!playCombat(run)) return { won: false, floor: pick.row + 1, run };
      if (pick.type === 'boss') return { won: true, floor: 15, run };
      const reward = combatRewards(run, pick.type);
      run.gold += reward.gold;
      if (reward.relic) gainRelic(run, reward.relic);
      if (reward.potion) {
        const slot = run.potions.indexOf(null);
        if (slot >= 0) run.potions[slot] = reward.potion;
      }
      if (reward.cards.length && run.deck.length < 24) run.deck.push(makeCard(reward.cards[0]));
    } else if (pick.type === 'rest') {
      if (run.hp < run.maxHp * 0.7) heal(run, Math.round(run.maxHp * 0.3));
      else {
        const up = run.deck.find((card) => !card.up && cardView(card).rarity !== 'curse');
        if (up) up.up = true;
      }
    } else if (pick.type === 'shop') {
      for (const item of buildShop(run)) {
        if (run.gold >= item.price && item.kind === 'card') {
          run.gold -= item.price;
          run.deck.push(makeCard(item.id));
          break;
        }
      }
    } else if (pick.type === 'event') {
      const ev = pickEvent(run);
      const choice = ev.choices.find((ch) => !ch.needGold || run.gold >= ch.needGold) ?? ev.choices.at(-1);
      if (choice.fx.gold) run.gold = Math.max(0, run.gold + choice.fx.gold);
      if (choice.fx.heal) heal(run, choice.fx.heal);
      if (choice.fx.self) run.hp = Math.max(1, run.hp - choice.fx.self);
      if (choice.fx.relic) gainRelic(run, randomRelic(run));
      if (choice.fx.curse) run.deck.push(makeCard(choice.fx.curse));
    } else if (pick.type === 'treasure') {
      if (!gainRelic(run, randomRelic(run))) run.gold += 60;
    }
  }
  throw new Error('run did not terminate');
}

let wins = 0, runs = 0, bursts = 0, floors = 0;
const byOath = {};
for (const hero of ['mira', 'ondine', 'cask']) {
  for (const oath of OATHS) {
    for (let i = 0; i < 6; i++) {
      const { won, floor, run } = playRun(hero, oath.id, `bot-${hero}-${oath.id}-${i}`);
      runs++;
      wins += won ? 1 : 0;
      floors += floor;
      bursts += run.stats.resonanceBursts;
      byOath[oath.id] = byOath[oath.id] ?? { wins: 0, runs: 0 };
      byOath[oath.id].runs++;
      byOath[oath.id].wins += won ? 1 : 0;
    }
  }
}
console.log(`bot: ${wins}/${runs} wins (${Math.round((wins / runs) * 100)}%), avg floor ${(floors / runs).toFixed(1)}, resonance bursts ${bursts} (${(bursts / runs).toFixed(1)}/run)`);
for (const [id, r] of Object.entries(byOath)) console.log(`  oath ${id}: ${r.wins}/${r.runs}`);
assert.ok(bursts > runs, 'resonance bursts fire regularly');
assert.ok(wins > 0, 'game is winnable by a greedy bot');
console.log('SMOKE OK');
