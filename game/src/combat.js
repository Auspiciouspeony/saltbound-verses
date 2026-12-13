// Turn-based card combat: Breath, hand/draw/discard/exhaust piles, enemy intents,
// statuses (Exposed, Sapped, Frail, Brine, Might, Grace, Plated, Thorns, Aegis, Regen)
// and relic hooks. Pure logic — render.js draws it, main.js animates its events.

import { cardView } from './data-cards.js';
import { ENEMY_BY_ID } from './data-foes.js';
import { hasRelic, makeCard } from './run.js';
import { tideState } from './tide.js';
import { RESONANCE_THRESHOLD, RESONANCE_BASE_DAMAGE } from './oaths.js';

export function startCombat(run, foeIds, kind) {
  const scale = 1 + run.floor * 0.05 + (run.tempest ? 0.15 : 0);
  const combat = {
    kind, turn: 0, over: null, log: [], events: [],
    drawPile: run.rng.shuffle(run.deck), hand: [], discard: [], exhausted: [],
    energy: 0, maxEnergy: 3, cardsThisTurn: 0, retainWard: false, tideFlip: false,
    resonance: 0, lastCardType: null,
    player: {
      ward: 0, str: 0, dex: 0, vuln: 0, weak: 0, frail: 0,
      thorns: 0, plated: 0, regen: 0, artifact: 0, drawPerTurn: 0,
      burstDmg: 0, burstWard: 0,
    },
    enemies: foeIds.map((id) => spawnEnemy(run, id, scale)),
  };
  run.combat = combat;
  const p = combat.player;
  if (hasRelic(run, 'storm-lantern')) p.ward += 4;
  if (hasRelic(run, 'anchor-charm')) p.ward += 8;
  if (hasRelic(run, 'cracked-bell')) p.plated += 1;
  if (hasRelic(run, 'barnacle-crown')) p.thorns += 2;
  if (hasRelic(run, 'gull-feather')) p.dex += 1;
  if (hasRelic(run, 'captains-log')) p.str += 1;
  if (hasRelic(run, 'eel-skin')) p.artifact += 1;
  if (hasRelic(run, 'powder-keg')) for (const e of combat.enemies) damageEnemy(run, e, 8, true);
  if (hasRelic(run, 'siren-scale')) for (const e of combat.enemies) e.poison += 2;
  // Oath riders (see oaths.js): the build you swore to bends every fight.
  if (run.oath === 'embers') p.str += 1;
  if (run.oath === 'reef') p.ward += 6;
  if (run.oath === 'brine') for (const e of combat.enemies) e.poison += 2;
  if (run.oath === 'chains') {
    p.frail += 1;
    for (const e of combat.enemies) e.weak += 1;
  }
  if (hasRelic(run, 'resonant-shell')) combat.resonance = 1;
  log(run, kind === 'boss' ? 'The Drowned Bell tolls for you.' : kind === 'elite' ? 'An elite horror bars the stair!' : 'Something rises from the flooded dark.');
  beginPlayerTurn(run, true);
  return combat;
}

function spawnEnemy(run, id, scale) {
  const def = ENEMY_BY_ID[id];
  const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * scale);
  const foe = {
    id, name: def.name, tier: def.tier, art: def.art, hp, maxHp: hp, block: 0,
    str: 0, vuln: 0, weak: 0, poison: 0, thorns: def.thorns ?? 0,
    plated: def.plated ?? 0, intent: null, lastMoves: [], enraged: false, def,
  };
  foe.intent = chooseIntent(run, foe);
  return foe;
}

export function chooseIntent(run, foe) {
  const moves = foe.def.moves.filter((m) => {
    if (m.kind === 'summon' && run.combat && run.combat.enemies.filter((e) => e.hp > 0).length >= 3) return false;
    const last2 = foe.lastMoves.slice(-2);
    return !(last2.length === 2 && last2.every((x) => x === m.name));
  });
  const move = run.rng.weighted(moves.map((m) => [m, m.w ?? 1]));
  foe.lastMoves.push(move.name);
  return move;
}

export function intentText(run, foe) {
  const m = foe.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    const each = attackDamage(m.dmg, foe.str, foe.weak, run.combat.player.vuln, run.tempest);
    return m.hits > 1 ? `⚔ ${each}×${m.hits}` : `⚔ ${each}`;
  }
  if (m.kind === 'defend') return `🛡 ${m.block}`;
  if (m.kind === 'buff') return `⬆ +${m.str} Might`;
  if (m.kind === 'debuff') return '✦ Hex';
  if (m.kind === 'curse') return '☠ Curse';
  if (m.kind === 'summon') return '✚ Summon';
  return m.name;
}

function attackDamage(base, str, weak, targetVuln, tempest = false) {
  let dmg = base + str;
  if (tempest) dmg = Math.round(dmg * 1.1);
  if (weak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function log(run, text) {
  run.combat.log.unshift(text);
  run.combat.log = run.combat.log.slice(0, 7);
}

function emit(run, event) {
  run.combat.events.push(event);
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      log(run, 'The discard pile is shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  const p = c.player;
  c.turn++;
  c.cardsThisTurn = 0;
  if (!first) {
    if (!c.retainWard) p.ward = 0;
    c.retainWard = false;
  }
  if (p.plated) p.ward += p.plated;
  if (p.regen) {
    const healed = Math.min(p.regen, run.maxHp - run.hp);
    run.hp += healed;
    if (healed) emit(run, { t: 'heal', who: 'player', n: healed });
  }
  c.energy = c.maxEnergy;
  const tide = tideState(run);
  if (!first) {
    log(run, `The tide turns — ${tide.label}: ${tide.effect}.`);
    emit(run, { t: 'tide', high: tide.high });
    if (hasRelic(run, 'choir-bell')) {
      p.ward += 4;
      emit(run, { t: 'block', who: 'player', n: 4 });
      log(run, 'The Choir Bell tolls — gain 4 Ward.');
    }
  }
  drawCards(run, 5 + p.drawPerTurn + (first && hasRelic(run, 'sailors-knot') ? 1 : 0)
    + (first && run.oath === 'lantern' ? 1 : 0));
}

function applyDebuff(run, target, fx) {
  // Aegis (artifact) negates one debuff application on the player.
  const p = run.combat.player;
  const who = target === 'player' ? p : target;
  for (const [key, n] of Object.entries(fx)) {
    if (target === 'player' && p.artifact > 0) {
      p.artifact--;
      log(run, 'Aegis shatters — the hex is turned aside.');
      emit(run, { t: 'status', who: 'player', label: 'AEGIS!' });
      continue;
    }
    who[key] = (who[key] ?? 0) + n;
  }
}

export function damageEnemy(run, foe, raw, ignoreBlock = false) {
  if (foe.hp <= 0) return 0;
  let dmg = raw;
  if (!ignoreBlock && foe.block > 0) {
    const blocked = Math.min(foe.block, dmg);
    foe.block -= blocked;
    dmg -= blocked;
    if (blocked) emit(run, { t: 'blocked', who: foe, n: blocked });
  }
  foe.hp = Math.max(0, foe.hp - dmg);
  emit(run, { t: 'dmg', who: foe, n: dmg });
  if (foe.hp === 0) {
    run.stats.kills++;
    log(run, `${foe.name} sinks beneath the black water.`);
    emit(run, { t: 'death', who: foe });
  } else if (foe.def.enrageAt && !foe.enraged && foe.hp <= foe.maxHp * foe.def.enrageAt) {
    foe.enraged = true;
    foe.str += 3;
    log(run, `${foe.name} ENRAGES — +3 Might!`);
    emit(run, { t: 'status', who: foe, label: 'ENRAGED!' });
    if (foe.tier === 'boss') {
      // The Second Toll: at half health the Bell sheds your work and calls
      // a voice from the choir, so the endgame is a new fight, not a mop-up.
      foe.vuln = 0; foe.weak = 0; foe.poison = Math.floor(foe.poison / 2);
      foe.block += 18;
      log(run, 'THE SECOND TOLL — the Bell sheds its wounds and calls an Echo Wraith!');
      emit(run, { t: 'status', who: foe, label: 'SECOND TOLL!' });
      emit(run, { t: 'tide', high: true });
      const alive = run.combat.enemies.filter((e) => e.hp > 0).length;
      if (alive < 3) {
        const echo = spawnEnemy(run, 'echo-wraith', 1 + run.floor * 0.05);
        run.combat.enemies.push(echo);
      }
    }
  }
  checkCombatEnd(run);
  return dmg;
}

export function damagePlayer(run, raw, source = null) {
  const p = run.combat.player;
  let dmg = raw;
  if (p.ward > 0) {
    const blocked = Math.min(p.ward, dmg);
    p.ward -= blocked;
    dmg -= blocked;
    if (blocked) emit(run, { t: 'blocked', who: 'player', n: blocked });
  }
  run.hp = Math.max(0, run.hp - dmg);
  emit(run, { t: 'dmg', who: 'player', n: dmg });
  if (source && p.thorns > 0 && source.hp > 0) damageEnemy(run, source, p.thorns, true);
  if (run.hp === 0) {
    run.combat.over = 'lost';
    run.over = 'lost';
  }
  return dmg;
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (c && !c.over && c.enemies.every((e) => e.hp <= 0)) c.over = 'won';
}

export function canPlay(run, instance) {
  const view = cardView(instance);
  return !view.unplayable && view.cost <= run.combat.energy && !run.combat.over;
}

export function playCard(run, uid, targetIndex = 0) {
  const c = run.combat;
  const idx = c.hand.findIndex((card) => card.uid === uid);
  if (idx < 0 || c.over) return false;
  const instance = c.hand[idx];
  const view = cardView(instance);
  if (!canPlay(run, instance)) return false;
  const alive = c.enemies.filter((e) => e.hp > 0);
  let target = c.enemies[targetIndex];
  if (!target || target.hp <= 0) target = alive[0];
  c.hand.splice(idx, 1);
  c.energy -= view.cost;
  c.cardsThisTurn++;
  run.stats.cardsPlayed++;
  const fx = view.fx;
  const p = c.player;
  emit(run, { t: 'play', card: view, who: target });
  log(run, `You play ${view.name}.`);

  if (fx.self) {
    run.hp = Math.max(1, run.hp - fx.self);
    emit(run, { t: 'dmg', who: 'player', n: fx.self });
  }
  const targets = fx.aoe ? alive : target ? [target] : [];
  if (fx.dmg) {
    const bonus = (fx.perVerse ?? 0) * (c.cardsThisTurn - 1)
      + (fx.perResonance ?? 0) * c.resonance;
    const tide = tideState(run);
    const tideBonus = tide.attackBonus + (tide.high ? (fx.tideDmg ?? 0) : 0);
    const each = attackDamage(fx.dmg + bonus + tideBonus, p.str, p.weak, 0);
    for (const foe of targets) {
      for (let hit = 0; hit < (fx.hits ?? 1); hit++) {
        if (foe.hp <= 0) break;
        const dealt = foe.vuln > 0 ? Math.floor(each * 1.5) : each;
        damageEnemy(run, foe, dealt);
        if (foe.thorns > 0 && run.hp > 0) damagePlayer(run, foe.thorns);
      }
    }
  }
  for (const foe of targets) {
    if (foe.hp <= 0) continue;
    if (fx.vuln) applyDebuff(run, foe, { vuln: fx.vuln });
    if (fx.weak) applyDebuff(run, foe, { weak: fx.weak });
    if (fx.poison) foe.poison += fx.poison;
    if (fx.doublePoison && foe.poison > 0) {
      foe.poison *= 2;
      emit(run, { t: 'status', who: foe, label: `BRINE ${foe.poison}` });
    }
  }
  if (fx.block || fx.perExhaust || fx.blockPerResonance) {
    const tide = tideState(run);
    const raw = (fx.block ?? 0) + (fx.perExhaust ?? 0) * c.exhausted.length
      + (fx.blockPerResonance ?? 0) * c.resonance + p.dex
      + tide.wardBonus + (!tide.high ? (fx.tideBlock ?? 0) : 0);
    const gained = p.frail > 0 ? Math.floor(raw * 0.75) : raw;
    p.ward += gained;
    emit(run, { t: 'block', who: 'player', n: gained });
  }
  if (fx.retainWard) c.retainWard = true;
  if (fx.str) p.str += fx.str;
  if (fx.dex) p.dex += fx.dex;
  if (fx.thorns) p.thorns += fx.thorns;
  if (fx.plated) p.plated += fx.plated;
  if (fx.regen) p.regen += fx.regen;
  if (fx.artifact) p.artifact += fx.artifact;
  if (fx.drawPerTurn) p.drawPerTurn += fx.drawPerTurn;
  if (fx.burstDmg) p.burstDmg += fx.burstDmg;
  if (fx.burstWard) p.burstWard += fx.burstWard;
  if (fx.heal) {
    const healed = Math.min(fx.heal, run.maxHp - run.hp);
    run.hp += healed;
    if (healed) emit(run, { t: 'heal', who: 'player', n: healed });
  }
  if (fx.energy) c.energy += fx.energy;
  if (hasRelic(run, 'verse-stone') && c.cardsThisTurn % 3 === 0) {
    const stillAlive = c.enemies.filter((e) => e.hp > 0);
    if (stillAlive.length) {
      log(run, 'The Verse Stone hums — 4 damage!');
      damageEnemy(run, run.rng.pick(stillAlive), 4, true);
    }
  }
  if (view.exhaust || view.type === 'power') {
    c.exhausted.push(instance);
    emit(run, { t: 'status', who: 'player', label: view.type === 'power' ? 'POWER!' : 'EXHAUST' });
  } else {
    c.discard.push(instance);
  }
  if (fx.flipTide) {
    c.tideFlip = !c.tideFlip;
    const tide = tideState(run);
    log(run, `You turn the tide — ${tide.label}: ${tide.effect}!`);
    emit(run, { t: 'tide', high: tide.high });
    if (hasRelic(run, 'choir-bell')) {
      p.ward += 4;
      emit(run, { t: 'block', who: 'player', n: 4 });
    }
  }
  if (fx.draw) drawCards(run, fx.draw);
  // Resonance: alternating card types build the verse; repeating earns
  // nothing. fx.resonance cards feed it directly, Perfect Cadence spends it.
  if (fx.spendResonance) c.resonance = 0;
  const alternated = c.lastCardType !== null && c.lastCardType !== view.type;
  c.lastCardType = view.type;
  gainResonance(run, (alternated ? 1 : 0) + (fx.resonance ?? 0));
  checkCombatEnd(run);
  return true;
}

// Earn Resonance pips; every full set of four resolves as a burst, with
// leftover pips carried over. Exported for potions and headless tests.
export function gainResonance(run, n) {
  const c = run.combat;
  if (!c || c.over || n <= 0) return;
  c.resonance += n;
  while (c.resonance >= RESONANCE_THRESHOLD && !c.over) {
    c.resonance -= RESONANCE_THRESHOLD;
    resolveResonance(run);
  }
}

function resolveResonance(run) {
  const c = run.combat;
  const p = c.player;
  run.stats.resonanceBursts = (run.stats.resonanceBursts ?? 0) + 1;
  let dmg = RESONANCE_BASE_DAMAGE + p.burstDmg;
  if (run.oath === 'embers') dmg += 5;
  if (hasRelic(run, 'tuning-fork')) dmg += 3;
  log(run, `RESONANCE — the verse resolves for ${dmg} damage to ALL!`);
  emit(run, { t: 'resonance', n: dmg });
  for (const foe of c.enemies.filter((e) => e.hp > 0)) {
    damageEnemy(run, foe, dmg);
    if (foe.hp <= 0) continue;
    if (run.oath === 'brine') foe.poison += 5;
    if (run.oath === 'chains') { foe.vuln += 1; foe.weak += 1; }
  }
  let ward = p.burstWard;
  if (run.oath === 'reef') ward += 12;
  if (hasRelic(run, 'salt-metronome')) ward += 6;
  if (ward > 0) { p.ward += ward; emit(run, { t: 'block', who: 'player', n: ward }); }
  if (run.oath === 'deep-purse') {
    run.gold += 8;
    run.stats.goldEarned += 8;
    log(run, 'The Deep Purse shakes loose 8 gold.');
  }
  if (run.oath === 'lantern') {
    const healed = Math.min(3, run.maxHp - run.hp);
    run.hp += healed;
    if (healed) emit(run, { t: 'heal', who: 'player', n: healed });
  }
  c.energy += 1;
  drawCards(run, 1 + (run.oath === 'lantern' ? 1 : 0) + (hasRelic(run, 'duet-ribbon') ? 1 : 0));
  checkCombatEnd(run);
}

export function usePotion(run, slot, targetIndex = 0) {
  const c = run.combat;
  const id = run.potions[slot];
  if (!id || !c || c.over) return false;
  const alive = c.enemies.filter((e) => e.hp > 0);
  let target = c.enemies[targetIndex];
  if (!target || target.hp <= 0) target = alive[0];
  run.potions[slot] = null;
  const p = c.player;
  if (id === 'fire' && target) damageEnemy(run, target, 20, true);
  if (id === 'brine' && target) target.poison += 8;
  if (id === 'ward') { p.ward += 12; emit(run, { t: 'block', who: 'player', n: 12 }); }
  if (id === 'breath') c.energy += 2;
  if (id === 'might') p.str += 2;
  if (id === 'swift') drawCards(run, 3);
  if (id === 'resonance') gainResonance(run, 2);
  if (id === 'tide') {
    c.tideFlip = !c.tideFlip;
    const tide = tideState(run);
    log(run, `You turn the tide — ${tide.label}: ${tide.effect}!`);
    emit(run, { t: 'tide', high: tide.high });
    drawCards(run, 2);
  }
  log(run, `You quaff a potion.`);
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (c.over) return;
  // End of player turn: Waterlogged bites, the hand is discarded.
  for (const card of c.hand) {
    if (card.id === 'waterlogged') {
      run.hp = Math.max(0, run.hp - 2);
      emit(run, { t: 'dmg', who: 'player', n: 2 });
      log(run, 'Waterlogged drags you down — lose 2 HP.');
      if (run.hp === 0) { c.over = 'lost'; run.over = 'lost'; return; }
    }
  }
  c.discard.push(...c.hand);
  c.hand = [];
  decay(run.combat.player);

  // Enemy turn: Brine ticks, then each living foe acts on its intent.
  for (const foe of c.enemies) {
    if (foe.hp <= 0) continue;
    if (foe.poison > 0) {
      const tick = foe.poison + (hasRelic(run, 'brine-pearl') ? 1 : 0);
      foe.poison = Math.max(0, foe.poison - 1);
      log(run, `Brine eats at ${foe.name} for ${tick}.`);
      damageEnemy(run, foe, tick, true);
      if (c.over) return;
      if (foe.hp <= 0) continue;
    }
    foe.block = 0;
    if (foe.plated) foe.block += foe.plated;
    const m = foe.intent;
    emit(run, { t: 'enemyAct', who: foe, move: m.name });
    if (m.kind === 'attack') {
      for (let hit = 0; hit < m.hits; hit++) {
        const dmg = attackDamage(m.dmg, foe.str, foe.weak, c.player.vuln, run.tempest);
        log(run, `${foe.name} uses ${m.name} for ${dmg}.`);
        damagePlayer(run, dmg, foe);
        if (c.over) return;
      }
    } else if (m.kind === 'defend') {
      foe.block += m.block;
      log(run, `${foe.name} braces behind ${m.block} block.`);
    } else if (m.kind === 'buff') {
      foe.str += m.str;
      log(run, `${foe.name} grows stronger (+${m.str} Might).`);
    } else if (m.kind === 'debuff') {
      applyDebuff(run, 'player', m.fx);
      log(run, `${foe.name} hexes you with ${m.name}.`);
    } else if (m.kind === 'curse') {
      c.discard.push(makeCard(m.card));
      log(run, `${foe.name} adds a curse to your discard pile!`);
    } else if (m.kind === 'summon') {
      const scale = 1 + run.floor * 0.05;
      const summoned = spawnEnemy(run, m.foe, scale);
      c.enemies.push(summoned);
      log(run, `${foe.name} spawns a ${summoned.name}!`);
    }
    decay(foe);
    foe.intent = chooseIntent(run, foe);
  }
  if (!c.over) beginPlayerTurn(run);
}

function decay(who) {
  for (const key of ['vuln', 'weak', 'frail']) {
    if (who[key] > 0) who[key]--;
  }
}

export function takeEvents(run) {
  const events = run.combat ? run.combat.events : [];
  if (run.combat) run.combat.events = [];
  return events;
}
