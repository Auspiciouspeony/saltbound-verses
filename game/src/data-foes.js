// Enemies with readable intents, relics, potions and the strange rooms between fights.

const E = (id, name, tier, art, hp, moves, extra = {}) => ({ id, name, tier, art, hp, moves, ...extra });
const atk = (name, dmg, hits = 1, w = 3) => ({ kind: 'attack', name, dmg, hits, w });
const def = (name, block, w = 2) => ({ kind: 'defend', name, block, w });
const buff = (name, str, w = 2) => ({ kind: 'buff', name, str, w });
const debuff = (name, fx, w = 2) => ({ kind: 'debuff', name, fx, w });
const curse = (name, card, w = 1) => ({ kind: 'curse', name, card, w });
const summon = (name, foe, w = 1) => ({ kind: 'summon', name, foe, w });

export const ENEMIES = [
  E('gull-wraith', 'Gull Wraith', 'normal', 'gull', [28, 34], [atk('Peck', 6), atk('Screech Dive', 4, 2), debuff('Shriek', { weak: 1 })]),
  E('barnacle-husk', 'Barnacle Husk', 'normal', 'husk', [38, 46], [atk('Crush', 8), def('Calcify', 9), atk('Slam', 11, 1, 2)], { plated: 2 }),
  E('lantern-eel', 'Lantern Eel', 'normal', 'eel', [30, 38], [atk('Shock Bite', 7), debuff('False Light', { vuln: 1 }), atk('Coil Strike', 5, 2)]),
  E('drowned-sailor', 'Drowned Sailor', 'normal', 'sailor', [34, 42], [atk('Rusty Cutlass', 8), atk('Lunge', 10, 1, 2), buff('Sea Rage', 2, 1)]),
  E('reef-spider', 'Reef Spider', 'normal', 'spider', [26, 32], [atk('Venom Fang', 5), debuff('Webbing', { weak: 2 }), atk('Skitter Bites', 3, 3, 2)]),
  E('bell-ghoul', 'Bell Ghoul', 'normal', 'ghoul', [36, 44], [atk('Tolling Claw', 9), curse('Curse of Barnacles', 'barnacle'), def('Hollow Chime', 10)]),
  E('tide-cultist', 'Tide Cultist', 'normal', 'cultist', [32, 40], [buff('Chant of the Deep', 3, 2), atk('Ritual Knife', 7), atk('Frenzy', 4, 2)]),
  E('kelp-horror', 'Kelp Horror', 'normal', 'kelp', [40, 50], [atk('Strangle', 10), debuff('Choking Fronds', { frail: 1 }), def('Kelp Shroud', 12)]),

  E('captain-vess', 'Captain Vess, the Unsunk', 'elite', 'captain', [80, 88], [atk('Boarding Axe', 12), atk('Broadside', 6, 2), buff('Rally the Drowned', 2), debuff('Intimidate', { weak: 2, frail: 1 })], { thorns: 2 }),
  E('the-choirmaster', 'The Choirmaster', 'elite', 'choir', [72, 80], [atk('Discord', 5, 3), curse('Waterlogged Hymn', 'waterlogged', 2), buff('Crescendo', 2), atk('Shattering Note', 15, 1, 2)]),
  E('mother-of-pearl', 'Mother of Pearl', 'elite', 'pearl', [88, 100], [atk('Pearl Barrage', 4, 3), def('Nacre Shell', 16), summon('Spawn a Husk', 'barnacle-husk', 1), atk('Crushing Clamp', 14, 1, 2)], { plated: 3 }),

  E('echo-wraith', 'Echo Wraith', 'normal', 'echo', [24, 30], [atk('Echoing Peck', 5, 2), debuff('Feedback', { frail: 1 }), atk('Resonant Shriek', 9, 1, 2)]),
  E('leviathan-spawn', 'Leviathan Spawn', 'normal', 'spawn', [42, 52], [atk('Tail Sweep', 11), atk('Gnashing Maw', 6, 2), buff('Deep Hunger', 2, 1)], { thorns: 1 }),

  E('the-ninth-warden', 'The Ninth Warden', 'elite', 'warden', [84, 94], [atk('Oathbreaker', 13), summon('Call an Echo', 'echo-wraith', 2), debuff('Silence the Verse', { weak: 1, frail: 1 }), atk('Ninefold Toll', 4, 3, 2)], { plated: 2 }),
  E('the-drowned-bell', 'THE DROWNED BELL', 'boss', 'bellboss', [150, 164], [
    atk('Funeral Toll', 14), atk('Peal of Ruin', 7, 3), curse('Drowning Hymn', 'waterlogged', 2),
    buff('The Tide Answers', 3, 2), def('Bronze Silence', 20), debuff('Deafening', { weak: 2, frail: 2 }),
  ], { plated: 2, enrageAt: 0.5 }),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

export const ENCOUNTERS = {
  early: [['gull-wraith'], ['drowned-sailor'], ['reef-spider', 'gull-wraith'], ['lantern-eel'], ['barnacle-husk']],
  mid: [['bell-ghoul'], ['tide-cultist', 'gull-wraith'], ['kelp-horror'], ['lantern-eel', 'reef-spider'], ['drowned-sailor', 'drowned-sailor'], ['echo-wraith', 'gull-wraith']],
  late: [['kelp-horror', 'tide-cultist'], ['bell-ghoul', 'lantern-eel'], ['barnacle-husk', 'bell-ghoul'], ['tide-cultist', 'tide-cultist', 'gull-wraith'], ['leviathan-spawn'], ['echo-wraith', 'echo-wraith']],
  elite: [['captain-vess'], ['the-choirmaster'], ['mother-of-pearl'], ['the-ninth-warden']],
  boss: [['the-drowned-bell']],
};

const R = (id, name, glyph, text) => ({ id, name, glyph, text });
export const RELICS = [
  R('storm-lantern', 'Storm Lantern', 'lantern', 'Start each combat with 4 Ward.'),
  R('brine-pearl', 'Brine Pearl', 'gem', 'Enemies take +1 Brine damage each turn.'),
  R('cracked-bell', 'Cracked Bell', 'bell', 'Start each combat with 1 Plated.'),
  R('brass-compass', 'Brass Compass', 'compass', 'Gain 25 gold now. Shops cost 15% less.'),
  R('sailors-knot', "Sailor's Knot", 'anchor', 'Draw +1 card on the first turn of each combat.'),
  R('iron-rations', 'Iron Rations', 'flame', 'Heal 6 HP after each combat.'),
  R('gull-feather', 'Gull Feather', 'feather', 'Gain 1 Grace at the start of each combat.'),
  R('powder-keg', 'Powder Keg', 'flask', 'Deal 8 damage to ALL enemies at combat start.'),
  R('tide-glass', 'Tide Glass', 'eye', 'Card rewards offer 4 choices instead of 3.'),
  R('barnacle-crown', 'Barnacle Crown', 'shield', 'Gain 2 Thorns at the start of each combat.'),
  R('whale-heart', 'Whale Heart', 'gem', 'Gain 14 Max HP and heal 14.'),
  R('verse-stone', 'Verse Stone', 'verse', 'Every 3rd card you play each turn deals 4 damage to a random enemy.'),
  R('drowned-coin', 'Drowned Coin', 'gem', 'Gain 8 extra gold after each combat.'),
  R('eel-skin', 'Eel Skin', 'wave', 'Gain 1 Aegis at the start of each combat.'),
  R('captains-log', "Captain's Log", 'verse', 'Gain 1 Might at the start of each combat.'),
  R('anchor-charm', 'Anchor Charm', 'anchor', 'Start each combat with 8 Ward.'),
  R('siren-scale', 'Siren Scale', 'wave', 'Apply 2 Brine to ALL enemies at combat start.'),
  R('bell-clapper', 'Bell Clapper', 'bell', 'Elite and boss rewards heal you for 12 HP.'),
  R('moon-dial', 'Moon Dial', 'compass', 'Tide bonuses are +1 stronger: HIGH TIDE attacks +3, LOW TIDE Ward +4.'),
  R('choir-bell', 'Choir Bell', 'bell', 'Whenever the tide turns, gain 4 Ward.'),
  R('tuning-fork', 'Tuning Fork', 'verse', 'Resonance bursts deal +3 damage.'),
  R('resonant-shell', 'Resonant Shell', 'gem', 'Start each combat with 1 Resonance.'),
  R('salt-metronome', 'Salt Metronome', 'compass', 'Resonance bursts also grant 6 Ward.'),
  R('duet-ribbon', 'Duet Ribbon', 'feather', 'Resonance bursts draw an extra card.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

const P = (id, name, glyph, text) => ({ id, name, glyph, text });
export const POTIONS = [
  P('fire', 'Fire Potion', 'flame', 'Deal 20 damage to an enemy.'),
  P('ward', 'Ward Potion', 'shield', 'Gain 12 Ward.'),
  P('breath', 'Breath Potion', 'feather', 'Gain 2 Breath.'),
  P('might', 'Might Potion', 'blade', 'Gain 2 Might.'),
  P('brine', 'Brine Potion', 'flask', 'Apply 8 Brine to an enemy.'),
  P('swift', 'Swift Potion', 'eye', 'Draw 3 cards.'),
  P('resonance', 'Resonance Potion', 'verse', 'Gain 2 Resonance.'),
  P('tide', 'Tide Potion', 'wave', 'Turn the tide now. Draw 2 cards.'),
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export const EVENTS = [
  {
    id: 'shrine', title: 'A Shrine of Salt', art: 'shrine',
    text: 'A shrine crusted white, still warm. Someone left a coin, a candle, and a knife — one for each of the three tides.',
    choices: [
      { label: 'Leave 40 gold', hint: 'Heal 18 HP', fx: { gold: -40, heal: 18 }, needGold: 40 },
      { label: 'Take the knife', hint: 'Gain a relic, lose 8 HP', fx: { relic: true, self: 8 } },
      { label: 'Walk on', hint: 'Nothing happens', fx: {} },
    ],
  },
  {
    id: 'wreck', title: 'The Wreck of the Amaranth', art: 'wreck',
    text: 'Her hold is open to the sky. Crates bob in black water. Something down there is patient.',
    choices: [
      { label: 'Dive for the strongbox', hint: 'Gain 90 gold, lose 10 HP', fx: { gold: 90, self: 10 } },
      { label: 'Salvage the deck', hint: 'Add a random rare card', fx: { rareCard: true } },
      { label: 'Leave her be', hint: 'Heal 6 HP', fx: { heal: 6 } },
    ],
  },
  {
    id: 'singer', title: 'The Singer on the Rocks', art: 'siren',
    text: 'She sings your name in a voice like your mother\'s. The rocks are very comfortable. The water is very close.',
    choices: [
      { label: 'Listen to the whole song', hint: 'Upgrade 2 random cards, gain Waterlogged', fx: { upgrade: 2, curse: 'waterlogged' } },
      { label: 'Cover your ears', hint: 'Gain 5 Max HP', fx: { maxHp: 5 } },
      { label: 'Sing back', hint: 'Gain a relic', fx: { relic: true } },
    ],
  },
  {
    id: 'forge', title: 'A Drowned Forge', art: 'forge',
    text: 'The bellows still breathe, slow as a sleeper. The anvil is dry. Impossible, and yet.',
    choices: [
      { label: 'Work the bellows', hint: 'Upgrade a card of your choice', fx: { upgradeChoice: true } },
      { label: 'Melt down your purse', hint: 'Lose 60 gold, gain 10 Max HP', fx: { gold: -60, maxHp: 10 }, needGold: 60 },
      { label: 'Rest by the warmth', hint: 'Heal 12 HP', fx: { heal: 12 } },
    ],
  },
  {
    id: 'gambler', title: 'The Gambler of Low Water', art: 'gambler',
    text: '"One throw," he says, dice already rolling in his palm. "The sea always pays its debts. Eventually."',
    choices: [
      { label: 'Bet 50 gold', hint: '50%: win 130 gold. 50%: lose it', fx: { gamble: 50 }, needGold: 50 },
      { label: 'Bet your blood', hint: 'Lose 12 HP, gain a relic', fx: { self: 12, relic: true } },
      { label: 'Refuse the game', hint: 'Gain 20 gold for your sense', fx: { gold: 20 } },
    ],
  },
  {
    id: 'library', title: 'The Sunken Library', art: 'library',
    text: 'Books swell like lungs. One verse is legible on every open page, and it is never the same verse twice.',
    choices: [
      { label: 'Read until your eyes burn', hint: 'Add a rare card, lose 6 HP', fx: { rareCard: true, self: 6 } },
      { label: 'Tear out a page', hint: 'Remove a card from your deck', fx: { removeChoice: true } },
      { label: 'Copy a verse', hint: 'Duplicate a random card in your deck', fx: { duplicate: true } },
    ],
  },
  {
    id: 'ninth-bell-shrine', title: 'The Ninth Bell Shrine', art: 'shrine',
    text: 'Nine bells hang here, eight cracked. The ninth is warm, and it is humming your Oath back at you, slightly out of tune.',
    choices: [
      { label: 'Strike the ninth bell', hint: 'Gain a relic, lose 6 HP', fx: { relic: true, self: 6 } },
      { label: 'Tune your verses to it', hint: 'Upgrade 2 random cards', fx: { upgrade: 2 } },
      { label: 'Leave it humming', hint: 'Heal 10 HP', fx: { heal: 10 } },
    ],
  },
  {
    id: 'duet-ghost', title: 'The Duet Ghost', art: 'siren',
    text: 'A warden who climbed before you sings the first half of a verse, then waits, eyebrows raised, for the answer.',
    choices: [
      { label: 'Answer in harmony', hint: 'Add a random rare card', fx: { rareCard: true } },
      { label: 'Answer in dissonance', hint: 'Gain 70 gold, gain Waterlogged', fx: { gold: 70, curse: 'waterlogged' } },
      { label: 'Bow and climb on', hint: 'Gain 5 Max HP', fx: { maxHp: 5 } },
    ],
  },
  {
    id: 'tuning-room', title: 'The Tuning Room', art: 'forge',
    text: 'Forks, wires and a metronome that ticks in tide-time. Every tool here exists to make one verse land exactly when it should.',
    choices: [
      { label: 'Re-tune a verse', hint: 'Upgrade a card of your choice', fx: { upgradeChoice: true } },
      { label: 'Cut a verse from the song', hint: 'Remove a card from your deck', fx: { removeChoice: true } },
      { label: 'Sell the metronome', hint: 'Gain 55 gold', fx: { gold: 55 } },
    ],
  },
];
