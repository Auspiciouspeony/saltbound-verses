// The card pool: three wardens, fifty-three verses to draft, upgrade and combine.
// Resonance verses (resonance / perResonance / burstDmg) feed the Oath rhythm in oaths.js.
// Tide verses (tideDmg / tideBlock / flipTide) ride the Turning Tide in tide.js.
// fx is read by combat.js; `up` overrides fields when a card is upgraded at a rest site.

export const HEROES = [
  {
    id: 'mira', name: 'Mira, Lantern-Keeper', hp: 72, color: '#ffb454', glyph: 'lantern',
    blurb: 'Balanced verses of light and iron. Her lantern never quite goes out.',
    passive: 'Kindled: start each combat with 4 Ward.',
    relic: 'storm-lantern',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'lantern-swing', 'kindle'],
  },
  {
    id: 'ondine', name: 'Ondine, Brine-Singer', hp: 64, color: '#4fd8c8', glyph: 'wave',
    blurb: 'Sings the rot into hulls and lungs alike. Weak hits, endless Brine.',
    passive: 'Brineblood: enemies take +1 Brine damage each turn.',
    relic: 'brine-pearl',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'brine-dart', 'brine-dart', 'undertow'],
  },
  {
    id: 'cask', name: 'Brother Cask, Bell-Warden', hp: 82, color: '#c8a2ff', glyph: 'bell',
    blurb: 'A walking belfry. He does not dodge the tide; the tide breaks on him.',
    passive: 'Ironhide: gain 1 Plated at the start of each combat.',
    relic: 'cracked-bell',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'guard', 'bell-toll', 'shoulder'],
  },
];

const C = (id, name, cost, type, rarity, art, fx, text, up, extra = {}) =>
  ({ id, name, cost, type, rarity, art, fx, text, up, ...extra });

export const CARDS = [
  // --- starters & basics ---
  C('strike', 'Strike', 1, 'attack', 'basic', 'blade', { dmg: 6 }, 'Deal 6 damage.', { fx: { dmg: 9 }, text: 'Deal 9 damage.' }),
  C('guard', 'Guard', 1, 'skill', 'basic', 'shield', { block: 5 }, 'Gain 5 Ward.', { fx: { block: 8 }, text: 'Gain 8 Ward.' }),
  C('lantern-swing', 'Lantern Swing', 1, 'attack', 'basic', 'lantern', { dmg: 8, vuln: 1 }, 'Deal 8 damage. Apply 1 Exposed.', { fx: { dmg: 11, vuln: 1 }, text: 'Deal 11 damage. Apply 1 Exposed.' }),
  C('kindle', 'Kindle', 0, 'skill', 'basic', 'flame', { draw: 1, energy: 1 }, 'Gain 1 Breath. Draw 1 card. Exhaust.', { fx: { draw: 2, energy: 1 }, text: 'Gain 1 Breath. Draw 2 cards. Exhaust.' }, { exhaust: true }),
  C('brine-dart', 'Brine Dart', 1, 'attack', 'basic', 'wave', { dmg: 4, poison: 3 }, 'Deal 4 damage. Apply 3 Brine.', { fx: { dmg: 6, poison: 5 }, text: 'Deal 6 damage. Apply 5 Brine.' }),
  C('undertow', 'Undertow', 1, 'skill', 'basic', 'wave', { weak: 2, draw: 1 }, 'Apply 2 Sapped. Draw 1 card.', { fx: { weak: 3, draw: 1 }, text: 'Apply 3 Sapped. Draw 1 card.' }),
  C('bell-toll', 'Bell Toll', 2, 'attack', 'basic', 'bell', { dmg: 7, aoe: true }, 'Deal 7 damage to ALL enemies.', { fx: { dmg: 10, aoe: true }, text: 'Deal 10 damage to ALL enemies.' }),
  C('shoulder', 'Shoulder the Tide', 1, 'skill', 'basic', 'shield', { block: 7, thorns: 1 }, 'Gain 7 Ward and 1 Thorns.', { fx: { block: 10, thorns: 2 }, text: 'Gain 10 Ward and 2 Thorns.' }),

  // --- common attacks ---
  C('harpoon', 'Harpoon', 1, 'attack', 'common', 'blade', { dmg: 9 }, 'Deal 9 damage.', { fx: { dmg: 13 }, text: 'Deal 13 damage.' }),
  C('twin-hooks', 'Twin Hooks', 1, 'attack', 'common', 'hook', { dmg: 4, hits: 2 }, 'Deal 4 damage twice.', { fx: { dmg: 6, hits: 2 }, text: 'Deal 6 damage twice.' }),
  C('salt-lash', 'Salt Lash', 0, 'attack', 'common', 'wave', { dmg: 3, poison: 1 }, 'Deal 3 damage. Apply 1 Brine.', { fx: { dmg: 5, poison: 2 }, text: 'Deal 5 damage. Apply 2 Brine.' }),
  C('gull-dive', 'Gull Dive', 1, 'attack', 'common', 'feather', { dmg: 7, draw: 1 }, 'Deal 7 damage. Draw 1 card.', { fx: { dmg: 10, draw: 1 }, text: 'Deal 10 damage. Draw 1 card.' }),
  C('reef-breaker', 'Reef Breaker', 2, 'attack', 'common', 'hammer', { dmg: 14, vuln: 2 }, 'Deal 14 damage. Apply 2 Exposed.', { fx: { dmg: 18, vuln: 3 }, text: 'Deal 18 damage. Apply 3 Exposed.' }),
  C('verse-of-iron', 'Verse of Iron', 1, 'attack', 'common', 'verse', { dmg: 5, block: 5 }, 'Deal 5 damage. Gain 5 Ward.', { fx: { dmg: 8, block: 8 }, text: 'Deal 8 damage. Gain 8 Ward.' }),
  C('choir-strike', 'Choir Strike', 1, 'attack', 'common', 'verse', { dmg: 4, perVerse: 2 }, 'Deal 4 damage, +2 for each card played this turn.', { fx: { dmg: 6, perVerse: 3 }, text: 'Deal 6 damage, +3 for each card played this turn.' }),
  C('drown', 'Drown', 2, 'attack', 'common', 'wave', { dmg: 6, poison: 6 }, 'Deal 6 damage. Apply 6 Brine.', { fx: { dmg: 8, poison: 9 }, text: 'Deal 8 damage. Apply 9 Brine.' }),

  // --- common skills ---
  C('tide-wall', 'Tide Wall', 1, 'skill', 'common', 'shield', { block: 8 }, 'Gain 8 Ward.', { fx: { block: 12 }, text: 'Gain 12 Ward.' }),
  C('second-wind', 'Second Wind', 1, 'skill', 'common', 'feather', { draw: 2 }, 'Draw 2 cards.', { fx: { draw: 3 }, text: 'Draw 3 cards.' }),
  C('oilskin', 'Oilskin Coat', 1, 'skill', 'common', 'shield', { block: 6, artifact: 1 }, 'Gain 6 Ward and 1 Aegis.', { fx: { block: 9, artifact: 1 }, text: 'Gain 9 Ward and 1 Aegis.' }),
  C('expose', 'Expose the Keel', 0, 'skill', 'common', 'eye', { vuln: 2 }, 'Apply 2 Exposed. Exhaust.', { fx: { vuln: 3 }, text: 'Apply 3 Exposed. Exhaust.' }, { exhaust: true }),
  C('sap', 'Sap the Oars', 1, 'skill', 'common', 'eye', { weak: 3 }, 'Apply 3 Sapped.', { fx: { weak: 4 }, text: 'Apply 4 Sapped.' }),
  C('rations', 'Salt Rations', 1, 'skill', 'common', 'flame', { heal: 4 }, 'Heal 4 HP. Exhaust.', { fx: { heal: 7 }, text: 'Heal 7 HP. Exhaust.' }, { exhaust: true }),
  C('anchor', 'Drop Anchor', 2, 'skill', 'common', 'anchor', { block: 14 }, 'Gain 14 Ward.', { fx: { block: 19 }, text: 'Gain 19 Ward.' }),
  C('hold-fast', 'Hold Fast', 1, 'skill', 'common', 'anchor', { block: 4, retainWard: true }, 'Gain 4 Ward. Ward is kept next turn.', { fx: { block: 7, retainWard: true }, text: 'Gain 7 Ward. Ward is kept next turn.' }),

  // --- uncommon ---
  C('storm-choir', 'Storm Choir', 2, 'attack', 'uncommon', 'storm', { dmg: 6, hits: 3 }, 'Deal 6 damage 3 times.', { fx: { dmg: 8, hits: 3 }, text: 'Deal 8 damage 3 times.' }),
  C('maelstrom', 'Maelstrom', 2, 'attack', 'uncommon', 'storm', { dmg: 9, aoe: true, weak: 1 }, 'Deal 9 damage to ALL enemies. Apply 1 Sapped to all.', { fx: { dmg: 12, aoe: true, weak: 2 }, text: 'Deal 12 damage to ALL enemies. Apply 2 Sapped to all.' }),
  C('blood-tide', 'Blood Tide', 1, 'attack', 'uncommon', 'wave', { dmg: 16, self: 3 }, 'Lose 3 HP. Deal 16 damage.', { fx: { dmg: 22, self: 3 }, text: 'Lose 3 HP. Deal 22 damage.' }),
  C('riptide', 'Riptide', 1, 'attack', 'uncommon', 'wave', { dmg: 8, energy: 1 }, 'Deal 8 damage. Gain 1 Breath.', { fx: { dmg: 11, energy: 1 }, text: 'Deal 11 damage. Gain 1 Breath.' }),
  C('crescendo', 'Crescendo', 1, 'attack', 'uncommon', 'verse', { dmg: 3, perVerse: 3 }, 'Deal 3 damage, +3 for each card played this turn.', { cost: 0, fx: { dmg: 3, perVerse: 3 }, text: 'Deal 3 damage, +3 for each card played this turn.' }),
  C('brine-bloom', 'Brine Bloom', 1, 'skill', 'uncommon', 'wave', { poison: 5, aoe: true }, 'Apply 5 Brine to ALL enemies.', { fx: { poison: 8, aoe: true }, text: 'Apply 8 Brine to ALL enemies.' }),
  C('catalyse', 'Catalyse', 1, 'skill', 'uncommon', 'flask', { doublePoison: true }, 'Double an enemy\'s Brine.', { cost: 0, fx: { doublePoison: true }, text: 'Double an enemy\'s Brine.' }),
  C('iron-verse', 'Iron Verse', 1, 'power', 'uncommon', 'verse', { str: 2 }, 'Gain 2 Might.', { fx: { str: 3 }, text: 'Gain 3 Might.' }),
  C('nimble-verse', 'Nimble Verse', 1, 'power', 'uncommon', 'feather', { dex: 2 }, 'Gain 2 Grace.', { fx: { dex: 3 }, text: 'Gain 3 Grace.' }),
  C('barnacle-armour', 'Barnacle Armour', 1, 'power', 'uncommon', 'shield', { plated: 3 }, 'Gain 3 Plated (Ward each turn).', { fx: { plated: 5 }, text: 'Gain 5 Plated (Ward each turn).' }),
  C('thorn-psalm', 'Thorn Psalm', 1, 'power', 'uncommon', 'verse', { thorns: 3 }, 'Gain 3 Thorns.', { fx: { thorns: 5 }, text: 'Gain 5 Thorns.' }),
  C('deep-breath', 'Deep Breath', 0, 'skill', 'uncommon', 'feather', { energy: 2 }, 'Gain 2 Breath. Exhaust.', { fx: { energy: 2, draw: 1 }, text: 'Gain 2 Breath. Draw 1 card. Exhaust.' }, { exhaust: true }),
  C('chart-the-deep', 'Chart the Deep', 1, 'skill', 'uncommon', 'eye', { draw: 3, self: 2 }, 'Lose 2 HP. Draw 3 cards.', { fx: { draw: 4, self: 2 }, text: 'Lose 2 HP. Draw 4 cards.' }),
  C('ward-of-ashes', 'Ward of Ashes', 1, 'skill', 'uncommon', 'flame', { block: 6, perExhaust: 2 }, 'Gain 6 Ward, +2 per card Exhausted this combat.', { fx: { block: 9, perExhaust: 3 }, text: 'Gain 9 Ward, +3 per card Exhausted this combat.' }),
  C('offering', 'Offering to the Deep', 0, 'skill', 'uncommon', 'flame', { self: 4, energy: 2, draw: 2 }, 'Lose 4 HP. Gain 2 Breath. Draw 2 cards. Exhaust.', { fx: { self: 4, energy: 2, draw: 3 }, text: 'Lose 4 HP. Gain 2 Breath. Draw 3 cards. Exhaust.' }, { exhaust: true }),
  C('regrowth', 'Regrowth', 1, 'power', 'uncommon', 'leaf', { regen: 3 }, 'Gain 3 Regen.', { fx: { regen: 5 }, text: 'Gain 5 Regen.' }),

  // --- tide verses: ride the Turning Tide (see tide.js) ---
  C('low-water-psalm', 'Low-Water Psalm', 1, 'skill', 'common', 'wave', { block: 6, tideBlock: 6 }, 'Gain 6 Ward. LOW TIDE: +6 more.', { fx: { block: 8, tideBlock: 8 }, text: 'Gain 8 Ward. LOW TIDE: +8 more.' }),
  C('moonlit-verse', 'Moonlit Verse', 1, 'attack', 'uncommon', 'eye', { dmg: 7, tideDmg: 7 }, 'Deal 7 damage. HIGH TIDE: +7 more.', { fx: { dmg: 9, tideDmg: 9 }, text: 'Deal 9 damage. HIGH TIDE: +9 more.' }),
  C('tidecaller', 'Tidecaller', 1, 'skill', 'uncommon', 'compass', { flipTide: true, draw: 2 }, 'Turn the tide now. Draw 2 cards.', { cost: 0, fx: { flipTide: true, draw: 2 }, text: 'Turn the tide now. Draw 2 cards.' }),

  // --- rare ---
  C('leviathan-call', 'Leviathan Call', 3, 'attack', 'rare', 'storm', { dmg: 26, aoe: true }, 'Deal 26 damage to ALL enemies.', { fx: { dmg: 34, aoe: true }, text: 'Deal 34 damage to ALL enemies.' }),
  C('final-verse', 'The Final Verse', 2, 'attack', 'rare', 'verse', { dmg: 12, perVerse: 4 }, 'Deal 12 damage, +4 for each card played this turn. Exhaust.', { fx: { dmg: 16, perVerse: 5 }, text: 'Deal 16 damage, +5 for each card played this turn. Exhaust.' }, { exhaust: true }),
  C('drowned-choir', 'Drowned Choir', 2, 'power', 'rare', 'verse', { str: 1, dex: 1, drawPerTurn: 1 }, 'Gain 1 Might and 1 Grace. Draw +1 card each turn.', { cost: 1, fx: { str: 1, dex: 1, drawPerTurn: 1 }, text: 'Gain 1 Might and 1 Grace. Draw +1 card each turn.' }),
  C('heart-of-the-reef', 'Heart of the Reef', 2, 'power', 'rare', 'gem', { plated: 4, regen: 2 }, 'Gain 4 Plated and 2 Regen.', { fx: { plated: 6, regen: 3 }, text: 'Gain 6 Plated and 3 Regen.' }),
  C('glass-tide', 'Glass Tide', 1, 'skill', 'rare', 'gem', { block: 12, draw: 2 }, 'Gain 12 Ward. Draw 2 cards. Exhaust.', { fx: { block: 16, draw: 2 }, text: 'Gain 16 Ward. Draw 2 cards. Exhaust.' }, { exhaust: true }),
  C('siren-song', 'Siren Song', 2, 'skill', 'rare', 'verse', { weak: 3, vuln: 3, aoe: true }, 'Apply 3 Sapped and 3 Exposed to ALL enemies.', { cost: 1, fx: { weak: 3, vuln: 3, aoe: true }, text: 'Apply 3 Sapped and 3 Exposed to ALL enemies.' }),
  C('apotheosis', 'Apotheosis', 2, 'skill', 'rare', 'flame', { str: 2, dex: 2, heal: 6 }, 'Gain 2 Might and 2 Grace. Heal 6 HP. Exhaust.', { cost: 1, fx: { str: 2, dex: 2, heal: 6 }, text: 'Gain 2 Might and 2 Grace. Heal 6 HP. Exhaust.' }, { exhaust: true }),

  C('king-tide', 'King Tide', 2, 'attack', 'rare', 'wave', { dmg: 10, aoe: true, tideDmg: 8 }, 'Deal 10 damage to ALL enemies. HIGH TIDE: +8 more.', { fx: { dmg: 13, aoe: true, tideDmg: 10 }, text: 'Deal 13 damage to ALL enemies. HIGH TIDE: +10 more.' }),


  // --- resonance verses: alternate card types, resolve the verse (oaths.js) ---
  C('counterpoint', 'Counterpoint', 1, 'attack', 'common', 'verse', { dmg: 5, resonance: 1 }, 'Deal 5 damage. Gain 1 Resonance.', { fx: { dmg: 8, resonance: 1 }, text: 'Deal 8 damage. Gain 1 Resonance.' }),
  C('answering-verse', 'Answering Verse', 1, 'skill', 'common', 'verse', { block: 5, resonance: 1 }, 'Gain 5 Ward. Gain 1 Resonance.', { fx: { block: 8, resonance: 1 }, text: 'Gain 8 Ward. Gain 1 Resonance.' }),
  C('duet-strike', 'Duet Strike', 1, 'attack', 'common', 'blade', { dmg: 4, perResonance: 3 }, 'Deal 4 damage, +3 for each Resonance you have.', { fx: { dmg: 6, perResonance: 4 }, text: 'Deal 6 damage, +4 for each Resonance you have.' }),
  C('held-note', 'Held Note', 1, 'skill', 'common', 'bell', { block: 4, blockPerResonance: 3 }, 'Gain 4 Ward, +3 for each Resonance you have.', { fx: { block: 6, blockPerResonance: 4 }, text: 'Gain 6 Ward, +4 for each Resonance you have.' }),
  C('call-and-response', 'Call and Response', 1, 'attack', 'uncommon', 'verse', { dmg: 7, draw: 1, resonance: 1 }, 'Deal 7 damage. Draw 1 card. Gain 1 Resonance.', { fx: { dmg: 10, draw: 1, resonance: 1 }, text: 'Deal 10 damage. Draw 1 card. Gain 1 Resonance.' }),
  C('syncopation', 'Syncopation', 0, 'skill', 'uncommon', 'feather', { energy: 1, resonance: 1 }, 'Gain 1 Breath. Gain 1 Resonance. Exhaust.', { fx: { energy: 1, draw: 1, resonance: 1 }, text: 'Gain 1 Breath. Draw 1 card. Gain 1 Resonance. Exhaust.' }, { exhaust: true }),
  C('harmony-ward', 'Harmony Ward', 1, 'power', 'uncommon', 'shield', { burstWard: 5 }, 'Resonance bursts also grant 5 Ward.', { fx: { burstWard: 8 }, text: 'Resonance bursts also grant 8 Ward.' }),
  C('dissonance', 'Dissonance', 2, 'attack', 'uncommon', 'storm', { dmg: 5, aoe: true, resonance: 2 }, 'Deal 5 damage to ALL enemies. Gain 2 Resonance.', { fx: { dmg: 8, aoe: true, resonance: 2 }, text: 'Deal 8 damage to ALL enemies. Gain 2 Resonance.' }),
  C('ninth-bell', 'Voice of the Ninth Bell', 2, 'power', 'rare', 'bell', { burstDmg: 6, resonance: 1 }, 'Resonance bursts deal +6 damage. Gain 1 Resonance.', { cost: 1, fx: { burstDmg: 6, resonance: 1 }, text: 'Resonance bursts deal +6 damage. Gain 1 Resonance.' }),
  C('perfect-cadence', 'Perfect Cadence', 2, 'attack', 'rare', 'verse', { dmg: 8, perResonance: 6, spendResonance: true }, 'Deal 8 damage, +6 per Resonance held, then spend all Resonance. Exhaust.', { fx: { dmg: 12, perResonance: 7, spendResonance: true }, text: 'Deal 12 damage, +7 per Resonance held, then spend all Resonance. Exhaust.' }, { exhaust: true }),

  // --- curses & statuses (never drafted) ---
  C('waterlogged', 'Waterlogged', -1, 'curse', 'curse', 'wave', {}, 'Unplayable. At end of turn, lose 2 HP.', {}, { unplayable: true }),
  C('barnacle', 'Barnacle', -1, 'curse', 'curse', 'shield', {}, 'Unplayable.', {}, { unplayable: true }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const DRAFTABLE = CARDS.filter((c) => ['common', 'uncommon', 'rare'].includes(c.rarity));

export function cardView(instance) {
  const base = CARD_BY_ID[instance.id];
  if (!instance.up) return { ...base, uid: instance.uid, upgraded: false };
  const up = base.up ?? {};
  return {
    ...base, uid: instance.uid, upgraded: true,
    name: `${base.name}+`,
    cost: up.cost ?? base.cost,
    fx: up.fx ?? base.fx,
    text: up.text ?? base.text,
  };
}

export function needsTarget(view) {
  if (view.unplayable) return false;
  if (view.fx.aoe) return false;
  return view.type === 'attack' || view.fx.vuln || view.fx.weak || view.fx.poison || view.fx.doublePoison;
}
