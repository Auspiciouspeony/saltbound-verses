# saltbound-verses

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Auspiciouspeony/saltbound-verses/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Auspiciouspeony/saltbound-verses/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Saltbound Verses** — a complete roguelike deckbuilder. Climb fifteen floors of a
drowned lighthouse as one of three wardens, swear one of three seeded **Oaths**,
alternate your verses to build **Resonance**, ride the Turning Tide, and silence
the Drowned Bell at the top — or join its choir.

- **3 wardens** with distinct starter decks and passives (lantern, brine, bell)
- **Oaths of the Ninth Bell** — before the climb, choose 1 of 3 seeded bargains
  (6 in the pool): a boon welded to a bane. Embers bursts harder but costs Max HP,
  the Deep Purse floods you with gold and shop discounts but weighs you down,
  Chains binds every enemy and drags on you too. Your Oath bends every fight,
  shop and draft, so the same warden plays as a different build each run
- **Resonance ♪** — alternate card types (attack → skill → power) to earn pips;
  repeating a type earns nothing, so hand order is a decision. At 4 pips the verse
  resolves: damage to ALL enemies, +1 Breath, draw 1, plus your Oath/relic riders.
  Resonance verses feed pips directly, Duet Strike / Held Note scale with pips
  held, Perfect Cadence spends them all
- **The Turning Tide** — the sea breathes through every fight: HIGH TIDE turns
  boost your attacks (+2), LOW TIDE turns boost your Ward cards (+3), forecast
  always on screen; tide verses and relics ride it harder, glowing when boosted
- **63 cards** (53 draftable) across common/uncommon/rare, every one upgradeable,
  built around combo archetypes: Resonance duets, verse-counting Crescendos,
  Brine rot, Ward/Thorns turtle, and tide-riding Moonlit Verses / King Tides
- **Branching map** across three acts (Flooded Stair, Choir Loft, Bell Chamber):
  battles, elites, strange rooms, rest sites, a merchant and treasure, ending in
  a boss whose **Second Toll** at half health sheds your debuffs, braces, and
  calls an Echo Wraith — the endgame is a new fight, not a mop-up
- **Readable intents** over every enemy, 10 statuses, 14 enemies, 24 relics,
  8 potions, 9 story events, seeded runs and a Tempest difficulty
- Keyboard + mouse (1–9 play cards, 1–3 swear an Oath, Enter ends turn),
  synthesized sound (tide bells, resonance chimes, brine bubbles), particle
  bursts and screen shake, zero dependencies, zero network — all art is
  hand-drawn SVG
- Headless balance test included: `node tests/smoke.mjs` plays 108 full seeded
  runs (every warden × every Oath) through the real engine

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Node 22+ for `serve.ts`
and for the entry program (`MAKEFUN_OUTPUT_DIR=out node main.ts`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=wa0stw5e&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
