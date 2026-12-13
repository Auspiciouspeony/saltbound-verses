// Controller: screen flow, mouse + keyboard input, combat animation events,
// and the ?shot= scenes that stage real game states for screenshots.

import { HEROES, cardView, needsTarget } from './data-cards.js';
import { RELIC_BY_ID, POTION_BY_ID } from './data-foes.js';
import {
  newRun, encounterFor, combatRewards, buildShop, pickEvent, gainRelic,
  randomRelic, heal, scoreRun, makeCard, hasRelic,
} from './run.js';
import { startCombat, playCard, endTurn, usePotion, takeEvents, canPlay } from './combat.js';
import { renderApp } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { Rng, seedWord } from './rng.js';
import { burst, shakeScreen } from './juice.js';
import { rollOathChoices, applyOath, OATH_BY_ID } from './oaths.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);

const S = {
  screen: 'title', run: null, heroId: 'mira',
  seedText: params.get('seed') || seedWord(new Rng(Date.now() % 100000)),
  tempest: false, selectedUid: null, armedPotion: null, modal: null,
  reward: null, shop: null, event: null, eventResult: null, treasure: null,
  pickMode: null, pickAfter: null, finalScore: 0, muted: false, busy: false,
  recordsText: recordsText(),
};

function loadRecords() {
  try { return JSON.parse(localStorage.getItem('saltbound-records') || '{}'); } catch { return {}; }
}
function recordsText() {
  const r = loadRecords();
  if (!r.runs) return 'No climbs yet — the Bell awaits its first challenger';
  return `Climbs ${r.runs} · Victories ${r.wins || 0} · Best score ${r.bestScore || 0} · Best floor ${r.bestFloor || 0}`;
}
function saveRecords(won) {
  const r = loadRecords();
  r.runs = (r.runs || 0) + 1;
  r.wins = (r.wins || 0) + (won ? 1 : 0);
  r.bestScore = Math.max(r.bestScore || 0, S.finalScore);
  r.bestFloor = Math.max(r.bestFloor || 0, S.run.floor + 1);
  try { localStorage.setItem('saltbound-records', JSON.stringify(r)); } catch { /* private mode */ }
  S.recordsText = recordsText();
}

function render() {
  app.innerHTML = renderApp(S);
}

function announce(text) {
  status.textContent = text;
}

// ---- combat feedback: floaters, shakes, sounds from engine events ----
function showEvents(events) {
  events.forEach((ev, i) => {
    setTimeout(() => {
      if (ev.t === 'play') { sfx.card(); return; }
      if (ev.t === 'tide') {
        sfx.tide(ev.high);
        const div = document.createElement('div');
        div.className = 'tide-banner';
        div.textContent = ev.high ? '🌊 HIGH TIDE' : '🌊 LOW TIDE';
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 1200);
        return;
      }
      if (ev.t === 'resonance') {
        sfx.bell();
        const div = document.createElement('div');
        div.className = 'resonance-banner';
        div.textContent = `♪ RESONANCE — ${ev.n} TO ALL ♪`;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 1250);
        shakeScreen(ev.n >= 16);
        document.querySelectorAll('.foe:not(.dead)').forEach((el) =>
          burst(el, ['#ffd166', '#7ce7ff', '#ffffff'], 16, 120));
        return;
      }
      if (ev.t === 'enemyAct') {
        const el = foeEl(ev.who);
        if (el) { el.classList.remove('lunge'); void el.offsetWidth; el.classList.add('lunge'); }
        return;
      }
      const el = ev.who === 'player' ? document.getElementById('hero-fighter') : foeEl(ev.who);
      if (!el) return;
      if (ev.t === 'dmg' && ev.n > 0) {
        floater(el, `-${ev.n}`, 'dmg');
        burst(el, ['#ff5e6e', '#ffb454', '#ffe9b0'], ev.n >= 14 ? 22 : 13, ev.n >= 14 ? 130 : 90);
        if (ev.n >= 14) shakeScreen(ev.n >= 22);
        el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
        if (ev.who === 'player') sfx.hurt(); else sfx.hit();
      } else if (ev.t === 'blocked' && ev.n > 0) {
        floater(el, `🛡 ${ev.n}`, 'block');
        burst(el, ['#8fd0ff', '#d7e9ff'], 9, 70);
        sfx.block();
      } else if (ev.t === 'heal') {
        floater(el, `+${ev.n} ♥`, 'heal');
        burst(el, ['#7ae08a', '#d8ffd0'], 12, 80);
        sfx.heal();
      } else if (ev.t === 'block') {
        floater(el, `🛡 +${ev.n}`, 'block');
        burst(el, ['#8fd0ff', '#d7e9ff', '#ffe9b0'], 11, 80);
        sfx.block();
      } else if (ev.t === 'status') {
        floater(el, ev.label, 'status');
      } else if (ev.t === 'death') {
        burst(el, ['#ffd166', '#7ce7ff', '#ffffff'], 30, 160);
        shakeScreen(true);
        sfx.bell();
      }
    }, i * 130);
  });
  return events.length * 130;
}

function foeEl(foe) {
  if (!S.run?.combat) return null;
  const idx = S.run.combat.enemies.indexOf(foe);
  return idx >= 0 ? document.getElementById(`foe-${idx}`) : null;
}

function floater(el, text, cls) {
  const rect = el.getBoundingClientRect();
  const div = document.createElement('div');
  div.className = `floater ${cls}`;
  div.textContent = text;
  div.style.left = `${rect.left + rect.width / 2 + (Math.random() * 60 - 30)}px`;
  div.style.top = `${rect.top + rect.height * 0.32}px`;
  document.body.appendChild(div);
  if (!document.body.classList.contains('shot-mode')) setTimeout(() => div.remove(), 1250);
  return div;
}

function banner(text) {
  const div = document.createElement('div');
  div.className = 'turn-banner';
  div.textContent = text;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 1200);
}

// ---- run flow ----
function startRun() {
  const seedInput = document.getElementById('seed-input');
  if (seedInput && seedInput.value.trim()) S.seedText = seedInput.value.trim();
  S.run = newRun(S.heroId, S.seedText, S.tempest);
  S.run.oathChoices = rollOathChoices(S.run);
  S.selectedUid = null;
  S.armedPotion = null;
  S.screen = 'oath';
  sfx.bell();
  announce(`Run started as ${S.run.hero.name}, seed ${S.seedText}. Swear one of three Oaths.`);
  render();
}

function enterNode(node) {
  const run = S.run;
  run.pos = node.id;
  run.floor = node.row;
  if (!run.visited.includes(node.id)) run.visited.push(node.id);
  S.selectedUid = null;
  S.armedPotion = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, encounterFor(run, node), node.type);
    S.screen = 'combat';
    if (node.type !== 'battle') sfx.bell();
    announce(`Combat on floor ${node.row + 1}.`);
  } else if (node.type === 'rest') {
    S.screen = 'rest';
  } else if (node.type === 'shop') {
    S.shop = buildShop(run);
    S.screen = 'shop';
  } else if (node.type === 'event') {
    S.event = pickEvent(run);
    S.eventResult = null;
    S.screen = 'event';
  } else if (node.type === 'treasure') {
    S.treasure = gainRelic(run, randomRelic(run));
    if (!S.treasure) run.gold += 60;
    S.screen = 'treasure';
    sfx.coin();
  }
  render();
  if (S.screen === 'combat') showEvents(takeEvents(run));
}

function afterCombat() {
  const run = S.run;
  const kind = run.combat.kind;
  if (run.combat.over === 'lost') {
    S.finalScore = scoreRun(run, false);
    saveRecords(false);
    S.screen = 'defeat';
    sfx.defeat();
    render();
    return;
  }
  if (kind === 'boss') {
    S.finalScore = scoreRun(run, true);
    saveRecords(true);
    S.screen = 'victory';
    sfx.victory();
    render();
    return;
  }
  if (kind === 'elite') run.stats.elites++;
  const reward = combatRewards(run, kind);
  run.gold += reward.gold;
  run.stats.goldEarned += reward.gold;
  let healed = 0;
  if (hasRelic(run, 'iron-rations')) { healed += Math.min(6, run.maxHp - run.hp); heal(run, 6); }
  if (kind === 'elite' && hasRelic(run, 'bell-clapper')) { healed += Math.min(12, run.maxHp - run.hp); heal(run, 12); }
  const relic = reward.relic ? gainRelic(run, reward.relic) : null;
  let potionFull = false;
  if (reward.potion) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = reward.potion;
    else potionFull = true;
  }
  S.reward = {
    ...reward, relic, healed, potionFull,
    title: kind === 'elite' ? 'ELITE SLAIN' : 'VICTORY',
    subtitle: kind === 'elite' ? 'The horror sinks. Its hoard is yours.' : 'The flooded dark recedes — for now.',
  };
  S.screen = 'reward';
  sfx.victory();
  render();
}

function checkCombatOver() {
  const c = S.run.combat;
  if (!c.over) return false;
  S.busy = true;
  setTimeout(() => { S.busy = false; afterCombat(); }, 950);
  return true;
}

function tryPlayCard(uid, targetIndex = 0) {
  const run = S.run;
  const instance = run.combat.hand.find((c) => c.uid === uid);
  if (!instance || !canPlay(run, instance)) {
    announce('Not enough Breath for that card.');
    return;
  }
  if (playCard(run, uid, targetIndex)) {
    S.selectedUid = null;
    render();
    showEvents(takeEvents(run));
    checkCombatOver();
  }
}

function doEndTurn() {
  if (S.busy || S.screen !== 'combat' || S.run.combat.over) return;
  S.busy = true;
  S.selectedUid = null;
  S.armedPotion = null;
  banner('ENEMY TURN');
  sfx.turn();
  render();
  setTimeout(() => {
    endTurn(S.run);
    render();
    const wait = showEvents(takeEvents(S.run));
    setTimeout(() => {
      S.busy = false;
      if (!checkCombatOver() && S.screen === 'combat') banner(`TURN ${S.run.combat.turn}`);
      render();
    }, Math.min(wait + 250, 1600));
  }, document.body.classList.contains('shot-mode') ? 10 : 620);
}

// ---- events, shop, rest ----
function applyEventChoice(choice) {
  const run = S.run;
  const fx = choice.fx;
  const notes = [];
  if (fx.gold) { run.gold = Math.max(0, run.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
  if (fx.heal) { heal(run, fx.heal); notes.push(`healed ${fx.heal} HP`); }
  if (fx.self) { run.hp = Math.max(1, run.hp - fx.self); notes.push(`lost ${fx.self} HP`); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; heal(run, fx.maxHp); notes.push(`+${fx.maxHp} Max HP`); }
  if (fx.relic) {
    const relic = gainRelic(run, randomRelic(run));
    notes.push(relic ? `gained ${relic.name}` : 'found only dust (+40 gold)');
    if (!relic) run.gold += 40;
  }
  if (fx.rareCard) {
    const pool = ['leviathan-call', 'final-verse', 'drowned-choir', 'heart-of-the-reef', 'glass-tide', 'siren-song', 'apotheosis', 'ninth-bell', 'perfect-cadence'];
    const id = run.rng.pick(pool);
    run.deck.push(makeCard(id));
    notes.push(`added ${cardView({ id, up: false }).name} to your deck`);
  }
  if (fx.curse) { run.deck.push(makeCard(fx.curse)); notes.push('a curse joins your deck'); }
  if (fx.upgrade) {
    const pool = run.deck.filter((c) => !cardView(c).upgraded);
    for (let i = 0; i < fx.upgrade && pool.length; i++) {
      const card = pool.splice(Math.floor(run.rng.next() * pool.length), 1)[0];
      card.up = true;
      notes.push(`upgraded ${cardView(card).name}`);
    }
  }
  if (fx.duplicate && run.deck.length) {
    const card = run.rng.pick(run.deck);
    run.deck.push(makeCard(card.id, card.up));
    notes.push(`duplicated ${cardView(card).name}`);
  }
  if (fx.gamble) {
    if (run.rng.chance(0.5)) { run.gold += 130; notes.push('the dice love you: +130 gold'); }
    else { run.gold = Math.max(0, run.gold - fx.gamble); notes.push(`the sea collects: −${fx.gamble} gold`); }
  }
  if (fx.upgradeChoice || fx.removeChoice) {
    S.pickMode = fx.upgradeChoice ? 'upgrade' : 'remove';
    S.pickAfter = () => {
      S.eventResult = notes.length ? `Done: ${notes.join(' · ')}.` : 'Done.';
      S.screen = 'event';
      render();
    };
    S.modal = 'pick-card';
    render();
    return;
  }
  S.eventResult = notes.length ? `Done: ${notes.join(' · ')}.` : 'You climb on, unchanged.';
  sfx.coin();
  render();
}

function buyItem(index) {
  const run = S.run;
  const item = S.shop[index];
  if (!item || item.sold || run.gold < item.price) {
    announce('Not enough gold.');
    return;
  }
  if (item.kind === 'potion' && !run.potions.includes(null)) {
    announce('Potion slots are full.');
    return;
  }
  run.gold -= item.price;
  item.sold = true;
  sfx.coin();
  if (item.kind === 'card') run.deck.push(makeCard(item.id));
  if (item.kind === 'relic') gainRelic(run, RELIC_BY_ID[item.id]);
  if (item.kind === 'potion') run.potions[run.potions.indexOf(null)] = item.id;
  if (item.kind === 'remove') {
    S.pickMode = 'remove';
    S.pickAfter = () => { S.screen = 'shop'; render(); };
    S.modal = 'pick-card';
  }
  render();
}

// ---- input ----
app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const run = S.run;
  if (act === 'hero') { S.heroId = el.dataset.id; sfx.select(); render(); }
  else if (act === 'difficulty') { S.tempest = el.dataset.id === 'tempest'; sfx.select(); render(); }
  else if (act === 'start' || act === 'again') { S.screen = 'title'; if (act === 'again') render(); else startRun(); }
  else if (act === 'oath') {
    const oath = applyOath(run, el.dataset.id);
    if (oath) {
      S.screen = 'map';
      sfx.bell();
      announce(`${oath.name} sworn. Choose a room.`);
      render();
    }
  }
  else if (act === 'node') { const node = run.map.byId[el.dataset.id]; if (node) enterNode(node); }
  else if (act === 'card' && !S.busy) {
    const uid = Number(el.dataset.uid);
    const instance = run.combat.hand.find((c) => c.uid === uid);
    if (!instance) return;
    if (!canPlay(run, instance)) { announce('Not enough Breath.'); return; }
    const view = cardView(instance);
    const alive = run.combat.enemies.filter((e) => e.hp > 0);
    if (needsTarget(view) && alive.length > 1) {
      S.selectedUid = S.selectedUid === uid ? null : uid;
      S.armedPotion = null;
      sfx.select();
      render();
    } else {
      tryPlayCard(uid, run.combat.enemies.indexOf(alive[0]));
    }
  } else if (act === 'foe' && !S.busy) {
    const index = Number(el.dataset.index);
    if (S.selectedUid !== null) tryPlayCard(S.selectedUid, index);
    else if (S.armedPotion !== null) {
      usePotion(run, S.armedPotion, index);
      S.armedPotion = null;
      render();
      showEvents(takeEvents(run));
      checkCombatOver();
    }
  } else if (act === 'potion' && S.screen === 'combat' && !S.busy) {
    const slot = Number(el.dataset.slot);
    const id = run.potions[slot];
    if (!id) return;
    if ((id === 'fire' || id === 'brine') && run.combat.enemies.filter((e) => e.hp > 0).length > 1) {
      S.armedPotion = S.armedPotion === slot ? null : slot;
      S.selectedUid = null;
      render();
    } else {
      usePotion(run, slot, 0);
      render();
      showEvents(takeEvents(run));
      checkCombatOver();
    }
  } else if (act === 'end-turn') doEndTurn();
  else if (act === 'reward-card') {
    const id = el.dataset.uid.replace('reward-', '');
    run.deck.push(makeCard(id));
    announce(`${cardView({ id, up: false }).name} added to your deck.`);
    S.screen = 'map';
    sfx.coin();
    render();
  } else if (act === 'skip-reward') { S.screen = 'map'; render(); }
  else if (act === 'rest-heal') { heal(run, Math.round(run.maxHp * 0.3)); sfx.heal(); S.screen = 'map'; render(); }
  else if (act === 'rest-smith') {
    S.pickMode = 'upgrade';
    S.pickAfter = () => { S.screen = 'map'; render(); };
    S.modal = 'pick-card';
    render();
  } else if (act === 'rest-meditate') {
    run.maxHp += 6;
    heal(run, 6);
    S.pickMode = 'remove';
    S.pickAfter = () => { S.screen = 'map'; render(); };
    S.modal = 'pick-card';
    render();
  } else if (act === 'buy') buyItem(Number(el.dataset.uid.replace('shop-', '')));
  else if (act === 'leave-shop') { S.screen = 'map'; render(); }
  else if (act === 'event-choice') applyEventChoice(S.event.choices[Number(el.dataset.index)]);
  else if (act === 'event-done' || act === 'treasure-done') { S.screen = 'map'; render(); }
  else if (act === 'deck') { S.modal = 'deck'; render(); }
  else if (act === 'pile') { S.modal = el.dataset.id; render(); }
  else if (act === 'help') { S.modal = 'help'; render(); }
  else if (act === 'mute') { S.muted = !S.muted; setMuted(S.muted); render(); }
  else if (act === 'close-modal') {
    if (event.target === el || el.tagName === 'BUTTON') { S.modal = null; render(); }
  } else if (act === 'pick-card') {
    const uid = Number(el.dataset.uid);
    const idx = run.deck.findIndex((c) => c.uid === uid);
    if (idx >= 0) {
      if (S.pickMode === 'upgrade') run.deck[idx].up = true;
      else run.deck.splice(idx, 1);
      sfx.coin();
    }
    S.modal = null;
    const after = S.pickAfter;
    S.pickAfter = null;
    if (after) after(); else render();
  } else if (act === 'cancel-pick') {
    S.modal = null;
    const after = S.pickAfter;
    S.pickAfter = null;
    if (after) after(); else render();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (S.modal && S.modal !== 'pick-card') { S.modal = null; render(); }
    else if (S.selectedUid !== null || S.armedPotion !== null) { S.selectedUid = null; S.armedPotion = null; render(); }
    return;
  }
  if (event.key === '?' || event.key === 'h') { S.modal = S.modal === 'help' ? null : 'help'; render(); return; }
  if (!S.run) return;
  if (event.key === 'd' || event.key === 'D') { S.modal = S.modal === 'deck' ? null : 'deck'; render(); return; }
  if (S.screen === 'oath') {
    const num = Number(event.key);
    if (num >= 1 && num <= 3 && S.run.oathChoices[num - 1]) {
      applyOath(S.run, S.run.oathChoices[num - 1]);
      S.screen = 'map';
      sfx.bell();
      render();
    }
    return;
  }
  if (S.screen !== 'combat' || S.busy || S.modal) return;
  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); doEndTurn(); return; }
  const num = Number(event.key);
  if (num >= 1 && num <= 9) {
    const card = S.run.combat.hand[num - 1];
    if (!card) return;
    const view = cardView(card);
    const alive = S.run.combat.enemies.filter((e) => e.hp > 0);
    if (needsTarget(view) && alive.length > 1) { S.selectedUid = card.uid; render(); }
    else tryPlayCard(card.uid, S.run.combat.enemies.indexOf(alive[0]));
  }
});

// ---- screenshot scenes: real states, staged deterministically ----
function stageShot(name) {
  document.body.classList.add('shot-mode');
  if (name === 'title') { S.screen = 'title'; render(); return; }
  const run = newRun('mira', params.get('seed') || 'brine-song-7', false);
  S.run = run;
  run.gold = 187;
  run.hp = 54;
  run.floor = 5;
  for (const id of ['sailors-knot', 'tuning-fork', 'moon-dial', 'tide-glass']) gainRelic(run, RELIC_BY_ID[id]);
  run.potions = ['fire', 'resonance', 'swift'];
  run.oathChoices = ['embers', 'lantern', 'deep-purse'];
  applyOath(run, 'embers');
  for (const id of ['storm-choir', 'crescendo', 'brine-bloom', 'iron-verse', 'glass-tide', 'maelstrom', 'twin-hooks']) {
    run.deck.push(makeCard(id));
  }
  run.deck[0].up = true;
  if (name === 'oath') {
    run.oath = null;
    run.hp = run.maxHp;
    S.screen = 'oath';
  } else if (name === 'map') {
    // Walk a plausible road to floor 7 so visited/current/available all show.
    let node = run.map.nodes.find((n) => n.row === 0);
    run.visited = [node.id];
    for (let r = 1; r <= 6; r++) {
      node = run.map.byId[node.next[0]];
      run.visited.push(node.id);
    }
    run.pos = node.id;
    run.floor = 6;
    S.screen = 'map';
  } else if (name === 'draft') {
    S.reward = {
      gold: 47, healed: 0, cards: ['perfect-cadence', 'moonlit-verse', 'ninth-bell', 'king-tide'],
      relic: RELIC_BY_ID['moon-dial'], potion: 'fire', potionFull: false,
      title: 'ELITE SLAIN', subtitle: 'Captain Vess sinks. Her hoard is yours — draft one verse.',
    };
    S.screen = 'reward';
  } else if (name === 'shop') {
    run.gold = 342;
    S.shop = [
      { kind: 'card', id: 'final-verse', price: 118, sold: false },
      { kind: 'card', id: 'maelstrom', price: 74, sold: false },
      { kind: 'card', id: 'tidecaller', price: 66, sold: false },
      { kind: 'relic', id: 'tuning-fork', price: 148, sold: false },
      { kind: 'potion', id: 'might', price: 48, sold: false },
      { kind: 'remove', id: 'remove', price: 75, sold: false },
    ];
    S.screen = 'shop';
  } else {
    // Cover: mid-elite-fight, statuses stacked, a rich hand, intents readable.
    startCombat(run, ['captain-vess', 'gull-wraith'], 'elite');
    const c = run.combat;
    c.turn = 3;
    c.energy = 3;
    c.player.ward = 11;
    c.player.str = 2;
    c.player.dex = 1;
    c.player.thorns = 2;
    c.enemies[0].hp = 57;
    c.enemies[0].poison = 6;
    c.enemies[0].vuln = 2;
    c.enemies[0].block = 8;
    c.enemies[1].hp = 19;
    c.enemies[1].weak = 1;
    c.resonance = 3;
    c.lastCardType = 'skill';
    c.hand = ['duet-strike', 'storm-choir', 'counterpoint', 'glass-tide', 'perfect-cadence']
      .map((id) => makeCard(id));
    c.hand[1].up = true;
    c.drawPile = run.deck.slice(0, 9);
    c.discard = run.deck.slice(9, 15);
    c.log = [
      '♪ Resonance 3/4 — one more alternating verse resolves the burst!',
      'Brine eats at Captain Vess for 7.',
      'You play Lantern Swing. Captain Vess is Exposed.',
    ];
    S.screen = 'combat';
  }
  render();
  if (S.screen === 'combat') {
    const foe = document.getElementById('foe-0');
    const hero = document.getElementById('hero-fighter');
    if (foe) { floater(foe, '-18', 'dmg'); burst(foe, ['#ff5e6e', '#ffb454', '#ffe9b0'], 20, 125); }
    if (hero) {
      const f = floater(hero, '🛡 +11', 'block');
      f.style.left = `${parseFloat(f.style.left) - 96}px`;
      burst(hero, ['#8fd0ff', '#d7e9ff'], 10, 75);
    }
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else render();

export { S };
