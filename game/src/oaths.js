// Oaths of the Ninth Bell + Resonance — the round-3 build identity layer.
//
// Before the climb, the lighthouse offers three Oaths (seeded, so a seed is a
// puzzle). Each Oath is a boon welded to a bane: it bends every fight, every
// shop and every draft around one plan, so two runs with the same warden can
// still be different games.
//
// Resonance is the combat rhythm those Oaths play on. Alternate card types —
// attack, then skill, then power — and each change of type earns 1 Resonance.
// At 4 Resonance the verse resolves: a burst that strikes every enemy, refunds
// 1 Breath and draws a card, plus whatever rider your Oath, relics and powers
// have hung on it. Repeating a type earns nothing, so the order you play a
// hand in is a decision, not a formality. combat.js owns the pips; this file
// owns what an Oath is and what its burst does.

export const RESONANCE_THRESHOLD = 4;
export const RESONANCE_BASE_DAMAGE = 6;

export const OATHS = [
  {
    id: 'embers', name: 'Oath of Embers', glyph: 'flame', color: '#ff9a5e',
    creed: '“Burn bright, burn brief. The Bell will hear you either way.”',
    boon: 'Resonance bursts deal +5 damage. Start each combat with 1 Might.',
    bane: '−6 Max HP, now and for the whole climb.',
    burst: 'Burst: +5 damage',
  },
  {
    id: 'reef', name: 'Oath of the Reef', glyph: 'shield', color: '#8fd0ff',
    creed: '“Be the rock the sea apologises to.”',
    boon: 'Resonance bursts grant 12 Ward. Start each combat with 6 Ward.',
    bane: 'The reef takes its tithe: −40 gold.',
    burst: 'Burst: +12 Ward',
  },
  {
    id: 'brine', name: 'Oath of Brine', glyph: 'flask', color: '#4fd8c8',
    creed: '“Everything drowns. You merely set the schedule.”',
    boon: 'Resonance bursts apply 5 Brine to ALL enemies. Enemies start each combat with 2 Brine.',
    bane: 'The salt is in your lungs too: −4 Max HP.',
    burst: 'Burst: 5 Brine to all',
  },
  {
    id: 'lantern', name: 'Oath of the Lantern', glyph: 'lantern', color: '#ffd166',
    creed: '“Keep the light moving and the dark cannot aim.”',
    boon: 'Resonance bursts draw an extra card and heal 3 HP. Draw +1 card on turn 1 of each combat.',
    bane: 'Lamp oil is not free: −30 gold.',
    burst: 'Burst: draw +1, heal 3',
  },
  {
    id: 'chains', name: 'Oath of Chains', glyph: 'anchor', color: '#c8a2ff',
    creed: '“Bind the choir. Sing over the rattling.”',
    boon: 'Resonance bursts apply 1 Exposed and 1 Sapped to ALL enemies. Enemies start each combat Sapped 1.',
    bane: 'You start each combat Frail 1 — your own chains drag.',
    burst: 'Burst: Exposed + Sapped to all',
  },
  {
    id: 'deep-purse', name: 'Oath of the Deep Purse', glyph: 'gem', color: '#ffe98a',
    creed: '“The drowned pay promptly. Spend like it.”',
    boon: '+110 gold now, shops cost 20% less, and Resonance bursts shake loose 8 gold.',
    bane: 'Wealth is heavy on a stair: −4 Max HP.',
    burst: 'Burst: +8 gold',
  },
];

export const OATH_BY_ID = Object.fromEntries(OATHS.map((o) => [o.id, o]));

// Three distinct Oaths, drawn from the run's seeded RNG so the choice itself
// is part of the seed's puzzle (and identical for anyone replaying the seed).
export function rollOathChoices(run) {
  const pool = [...OATHS];
  const picks = [];
  while (picks.length < 3 && pool.length) {
    const i = Math.floor(run.rng.next() * pool.length);
    picks.push(pool.splice(i, 1)[0].id);
  }
  return picks;
}

// Weld the chosen Oath onto the run: immediate boons/banes land here, the
// per-combat and per-burst riders are read by combat.js via run.oath.
export function applyOath(run, oathId) {
  const oath = OATH_BY_ID[oathId];
  if (!oath || run.oath) return null;
  run.oath = oath.id;
  if (oath.id === 'embers') {
    run.maxHp -= 6;
    run.hp = Math.min(run.hp, run.maxHp);
  }
  if (oath.id === 'brine' || oath.id === 'deep-purse') {
    run.maxHp -= 4;
    run.hp = Math.min(run.hp, run.maxHp);
  }
  if (oath.id === 'reef') run.gold = Math.max(0, run.gold - 40);
  if (oath.id === 'lantern') run.gold = Math.max(0, run.gold - 30);
  if (oath.id === 'deep-purse') run.gold += 110;
  return oath;
}

export function oathOf(run) {
  return run && run.oath ? OATH_BY_ID[run.oath] : null;
}

// One-line forecast of what the next burst will do, for the combat meter.
// Mirrors the arithmetic in combat.js resolveResonance().
export function burstForecast(run) {
  const c = run.combat;
  const p = c ? c.player : {};
  let dmg = RESONANCE_BASE_DAMAGE + (p.burstDmg ?? 0);
  if (run.oath === 'embers') dmg += 5;
  if (run.relics.includes('tuning-fork')) dmg += 3;
  const parts = [`${dmg} damage to ALL`, '+1 Breath', 'draw 1'];
  if (run.oath === 'reef') parts.push('+12 Ward');
  if (p.burstWard) parts.push(`+${p.burstWard} Ward`);
  if (run.relics.includes('salt-metronome')) parts.push('+6 Ward');
  if (run.oath === 'brine') parts.push('5 Brine to all');
  if (run.oath === 'lantern') parts.push('draw +1', 'heal 3');
  if (run.relics.includes('duet-ribbon')) parts.push('draw +1');
  if (run.oath === 'chains') parts.push('1 Exposed + 1 Sapped to all');
  if (run.oath === 'deep-purse') parts.push('+8 gold');
  return parts.join(' · ');
}
