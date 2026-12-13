// Rendering: every screen as HTML over the flooded-lighthouse backdrop.
// main.js owns state and input; this file only turns state into what the player sees.

import { HEROES, cardView } from './data-cards.js';
import { RELIC_BY_ID, POTION_BY_ID } from './data-foes.js';
import { intentText } from './combat.js';
import { availableNodes } from './run.js';
import { backdrop, creatureArt, glyph, heroArt, NODE_GLYPHS, NODE_LABELS } from './art.js';
import { tideState, tideBoosts } from './tide.js';
import { OATH_BY_ID, RESONANCE_THRESHOLD, burstForecast } from './oaths.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(instance, opts = {}) {
  const v = cardView(instance);
  const cost = v.cost < 0 ? '✕' : v.cost;
  const unaffordable = opts.energy !== undefined && v.cost > opts.energy;
  const classes = ['card', v.type, v.rarity, opts.dim || unaffordable ? 'dim' : '', opts.pickable ? 'pickable' : '', opts.selected ? 'selected' : '', opts.tide ? 'tide-boost' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const act = opts.act ? ` data-act="${opts.act}" data-uid="${instance.uid}" tabindex="0" role="button" aria-label="${esc(v.name)}: ${esc(v.text)}"` : '';
  return `<div class="${classes}"${style}${act}>
    <div class="cost ${unaffordable ? 'unaffordable' : ''}">${cost}</div>
    ${opts.tide ? `<div class="tide-ribbon">${opts.tide}</div>` : ''}
    <h4>${esc(v.name)}</h4>
    <div class="art-well">${glyph(v.art, 66)}</div>
    <div class="type-line">${v.type} · ${v.rarity}</div>
    <p class="text">${esc(v.text)}</p>
    ${opts.key ? `<span class="key-hint">${opts.key}</span>` : ''}
  </div>`;
}

function statusChips(who, isPlayer) {
  const chips = [];
  const add = (cls, label) => chips.push(`<span class="chip ${cls}">${label}</span>`);
  if (isPlayer && who.ward > 0) add('ward', `🛡 Ward ${who.ward}`);
  if (!isPlayer && who.block > 0) add('ward', `🛡 Block ${who.block}`);
  if (who.poison > 0) add('brine', `☠ Brine ${who.poison}`);
  if (who.vuln > 0) add('exposed', `◎ Exposed ${who.vuln}`);
  if (who.weak > 0) add('sapped', `↓ Sapped ${who.weak}`);
  if (who.frail > 0) add('frail', `◇ Frail ${who.frail}`);
  if (who.str > 0) add('might', `⚔ Might ${who.str}`);
  if (who.dex > 0) add('grace', `✦ Grace ${who.dex}`);
  if (who.thorns > 0) add('thorns', `♣ Thorns ${who.thorns}`);
  if (who.plated > 0) add('plated', `▣ Plated ${who.plated}`);
  if (who.artifact > 0) add('aegis', `✧ Aegis ${who.artifact}`);
  if (who.regen > 0) add('regen', `♥ Regen ${who.regen}`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

export function topBar(S) {
  const run = S.run;
  if (!run) return '';
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${glyph(r.glyph, 22)}</div>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    if (!id) return '<div class="potion empty" title="Empty potion slot"></div>';
    const p = POTION_BY_ID[id];
    return `<button class="potion ${S.armedPotion === i ? 'armed' : ''}" data-act="potion" data-slot="${i}" title="${esc(p.name)} — ${esc(p.text)}">${glyph(p.glyph, 22)}</button>`;
  }).join('');
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  return `<header class="topbar">
    <div class="logo">SALTBOUND VERSES<small>A ROGUELIKE DECKBUILDER</small></div>
    <div class="stat" title="Health">♥ <b>${run.hp}</b>/${run.maxHp}</div>
    <div class="hpbar"><div style="width:${hpPct}%"></div><span>${run.hp} / ${run.maxHp} HP</span></div>
    <div class="stat" title="Gold">◉ <b>${run.gold}</b> gold</div>
    <div class="stat" title="Floor">Floor <b>${Math.min(15, run.floor + 1)}</b>/15</div>
    ${run.oath ? `<div class="oath-chip" style="--oath:${OATH_BY_ID[run.oath].color}" title="${esc(OATH_BY_ID[run.oath].name)} — ${esc(OATH_BY_ID[run.oath].boon)} ${esc(OATH_BY_ID[run.oath].bane)}">${glyph(OATH_BY_ID[run.oath].glyph, 20)} ${esc(OATH_BY_ID[run.oath].name)}</div>` : ''}
    <button class="icon-btn" data-act="deck" title="View your deck (D)">🂡 Deck ${run.deck.length}</button>
    <div class="relic-row">${relics}</div>
    <div class="potion-row">${potions}</div>
    <button class="icon-btn" data-act="help" title="How to play (?)">? Help</button>
    <button class="icon-btn" data-act="mute" title="Toggle sound">${S.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

export function titleScreen(S) {
  const heroes = HEROES.map((h) => `
    <div class="panel hero-card ${S.heroId === h.id ? 'chosen' : ''}" data-act="hero" data-id="${h.id}" tabindex="0" role="button">
      ${heroArt(h, 128)}
      <h3 style="color:${h.color}">${esc(h.name)}</h3>
      <div class="hp">♥ ${h.hp} HP · 10-card starter deck</div>
      <p>${esc(h.blurb)}</p>
      <p class="passive">${esc(h.passive)}</p>
    </div>`).join('');
  return `<div class="screen title-screen">
    <div>
      <h1 class="title">SALTBOUND VERSES</h1>
      <p class="subtitle">Climb the drowned lighthouse. Swear an Oath, alternate your verses to build Resonance, ride the Turning Tide — silence the Drowned Bell, or join its choir.</p>
    </div>
    <div class="hero-row">${heroes}</div>
    <div class="title-controls">
      <label>Seed <input type="text" id="seed-input" value="${esc(S.seedText)}" maxlength="24"></label>
      <div class="toggle" role="group" aria-label="Difficulty">
        <button data-act="difficulty" data-id="normal" class="${S.tempest ? '' : 'on'}">Normal</button>
        <button data-act="difficulty" data-id="tempest" class="${S.tempest ? 'on' : ''}">🌩 Tempest</button>
      </div>
      <button class="big-btn" data-act="start">⚓ Begin the Climb</button>
      <button class="ghost-btn" data-act="help">How to Play</button>
    </div>
    <p class="records">${esc(S.recordsText)} · Keyboard: 1–9 play cards · Enter ends turn · D deck · ? help</p>
  </div>`;
}

export function oathScreen(S) {
  const run = S.run;
  const cards = run.oathChoices.map((id) => {
    const o = OATH_BY_ID[id];
    return `<div class="panel oath-card" style="--oath:${o.color}" data-act="oath" data-id="${o.id}" tabindex="0" role="button" aria-label="Swear the ${esc(o.name)}">
      <div class="oath-glyph">${glyph(o.glyph, 72)}</div>
      <h3>${esc(o.name)}</h3>
      <p class="oath-creed">${esc(o.creed)}</p>
      <p class="oath-boon">✦ ${esc(o.boon)}</p>
      <p class="oath-bane">☠ ${esc(o.bane)}</p>
      <div class="oath-burst">${esc(o.burst)} · every burst: damage to ALL, +1 Breath, draw 1</div>
    </div>`;
  }).join('');
  return `<div class="screen">
    <div class="screen-head"><h2>SWEAR YOUR OATH</h2>
    <p>The Ninth Bell offers three bargains, ${esc(run.hero.name.split(',')[0])}. One boon, one bane — it will bend every fight, shop and draft of this climb. Seed “${esc(run.seed)}”</p></div>
    <div class="center-stage">
      <div class="choice-row oath-row">${cards}</div>
      <p class="records">Resonance: alternate card types (attack → skill → power) to earn pips. At ${RESONANCE_THRESHOLD} pips the verse resolves.</p>
    </div>
  </div>`;
}

export function mapScreen(S) {
  const run = S.run;
  const avail = new Set(availableNodes(run).map((n) => n.id));
  const pos = (n) => ({ x: 8 + (n.col / 6) * 84, y: 94 - (n.row / 14) * 88 });
  let edges = '';
  for (const n of run.map.nodes) {
    const a = pos(n);
    for (const nextId of n.next) {
      const b = pos(run.map.byId[nextId]);
      const live = run.pos === n.id && avail.has(nextId);
      const walked = run.visited.includes(n.id) && run.visited.includes(nextId);
      edges += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="${live ? '#ffd166' : walked ? '#c9a24d' : 'rgba(120,150,190,.34)'}" stroke-width="${live ? 4 : 2.5}" stroke-dasharray="${walked || live ? '0' : '7 7'}"/>`;
    }
  }
  const nodes = run.map.nodes.map((n) => {
    const p = pos(n);
    const cls = ['map-node', n.type,
      run.visited.includes(n.id) ? 'visited' : '',
      run.pos === n.id ? 'current' : '',
      avail.has(n.id) ? 'available' : ''].join(' ');
    const act = avail.has(n.id) ? ` data-act="node" data-id="${n.id}" tabindex="0" role="button" aria-label="Floor ${n.row + 1}: ${NODE_LABELS[n.type]}"` : '';
    const size = n.type === 'boss' ? 42 : n.type === 'elite' ? 30 : 24;
    return `<div class="${cls}" style="left:${p.x}%;top:${p.y}%"${act}>${glyph(NODE_GLYPHS[n.type], size)}
      ${avail.has(n.id) || n.type === 'boss' || n.type === 'elite' ? `<span class="node-label">${NODE_LABELS[n.type]}</span>` : ''}</div>`;
  }).join('');
  const floorTags = [0, 4, 8, 12, 14].map((r) =>
    `<span class="floor-tag" style="top:calc(${94 - (r / 14) * 88}% - 8px)">FLOOR ${r + 1}</span>`).join('');
  return `<div class="screen">
    <div class="screen-head"><h2>THE DROWNED LIGHTHOUSE</h2>
    <p>${run.floor < 5 ? 'Act I — The Flooded Stair' : run.floor < 10 ? 'Act II — The Choir Loft' : 'Act III — The Bell Chamber'} · every room is a wager · Seed “${esc(run.seed)}”${run.tempest ? ' · 🌩 Tempest' : ''}${run.oath ? ` · ${esc(OATH_BY_ID[run.oath].name)}` : ''}</p></div>
    <div class="map-wrap">
      <svg class="map-svg" aria-hidden="true">${edges}</svg>
      ${floorTags}${nodes}
    </div>
  </div>`;
}

export function combatScreen(S) {
  const run = S.run;
  const c = run.combat;
  const p = c.player;
  const targeting = S.selectedUid !== null || S.armedPotion !== null;
  const foes = c.enemies.map((foe, i) => {
    const hpPct = Math.max(0, Math.round((foe.hp / foe.maxHp) * 100));
    const intent = foe.intent;
    const calm = intent && intent.kind !== 'attack';
    return `<div class="fighter foe ${foe.hp <= 0 ? 'dead' : ''} ${targeting && foe.hp > 0 ? 'targetable' : ''}" id="foe-${i}" data-act="foe" data-index="${i}">
      <div class="intent ${calm ? 'calm' : ''}" title="Intent: ${esc(intent?.name ?? '')}">${esc(intentText(run, foe))}
        <span class="move-name">${esc(intent?.name ?? '')}</span></div>
      <div>${creatureArt(foe.art, foe.tier === 'boss' ? 286 : foe.tier === 'elite' ? 252 : 218)}</div>
      <div class="nameplate">${esc(foe.name)}${foe.tier !== 'normal' ? ` <span style="color:#ff9a7a">★ ${foe.tier.toUpperCase()}</span>` : ''}</div>
      <div class="hpbar"><div style="width:${hpPct}%"></div><span>${foe.hp} / ${foe.maxHp} HP</span></div>
      ${statusChips(foe, false)}
    </div>`;
  }).join('');
  const heroHp = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const n = c.hand.length;
  const tide = tideState(run);
  const hand = c.hand.map((card, i) => {
    const tilt = n > 1 ? (i - (n - 1) / 2) * Math.min(4.5, 26 / n) : 0;
    const lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 5 : 0;
    return cardHtml(card, {
      energy: c.energy, key: i + 1, act: 'card',
      selected: S.selectedUid === card.uid, tide: tideBoosts(run, cardView(card)),
      style: `transform:rotate(${tilt}deg) translateY(${lift}px);z-index:${10 + i}`,
    });
  }).join('');
  const log = c.log.slice(0, 2).map((line, i) =>
    `<div class="${i ? 'old' : ''}">${esc(line)}</div>`).join('');
  const hint = S.selectedUid !== null
    ? 'Choose a target — click an enemy (Esc to cancel)'
    : S.armedPotion !== null
      ? 'Choose a target for the potion (Esc to cancel)'
      : c.turn === 1 && run.floor === 0
        ? 'Click a card to play it. Alternate attack/skill to build Resonance ♪, watch enemy intents — then End Turn.'
        : '';
  return `<div class="screen">
    <div class="battlefield">
      <div class="combat-log">${log}</div>
      <div class="tide-pill ${tide.high ? 'high' : 'low'}" title="The Turning Tide: HIGH TIDE turns boost attacks, LOW TIDE turns boost Ward. It turns every turn — plan around it!">
        <span class="tide-wave">${tide.high ? '🌊▲' : '🌊▼'}</span>
        <b>${tide.label}</b><span>${tide.effect}</span><small>${tide.next}</small>
      </div>
      <div class="resonance-meter" title="Resonance: alternate card types to earn pips. At ${RESONANCE_THRESHOLD} the verse resolves — ${esc(burstForecast(run))}.">
        <span class="resonance-label">♪ RESONANCE</span>
        <span class="resonance-pips">${Array.from({ length: RESONANCE_THRESHOLD }, (_, i) => `<i class="${i < c.resonance ? 'on' : ''}"></i>`).join('')}</span>
        <small>${c.lastCardType ? `last ${c.lastCardType} — alternate to gain a pip` : 'alternate types to gain pips'} · burst: ${esc(burstForecast(run))}</small>
      </div>
      <div class="fighter hero-side" id="hero-fighter">
        <div>${heroArt(run.hero, 234)}</div>
        <div class="nameplate" style="color:${run.hero.color}">${esc(run.hero.name)}</div>
        <div class="hpbar"><div style="width:${heroHp}%"></div><span>${run.hp} / ${run.maxHp} HP</span></div>
        ${statusChips(p, true)}
      </div>
      <div class="foe-side">${foes}</div>
    </div>
    <div class="hand-zone">
      ${hint ? `<div class="hint-bar">${esc(hint)}</div>` : ''}
      <div class="energy-orb" title="Breath: spend it to play cards"><div><b>${c.energy}</b><small>BREATH / ${c.maxEnergy}</small></div></div>
      <button class="pile draw" data-act="pile" data-id="draw" title="Draw pile">${glyph('verse', 30)}<b>${c.drawPile.length}</b><small>DRAW PILE</small></button>
      <div class="hand ${n > 5 ? 'many' : ''}">${hand || '<p style="color:#9fb6cc;font-size:18px;padding-bottom:70px">Your hand is empty — end the turn.</p>'}</div>
      <button class="pile discard" data-act="pile" data-id="discard" title="Discard pile">${glyph('wave', 30)}<b>${c.discard.length}</b><small>DISCARD</small></button>
      <button class="end-turn" data-act="end-turn">END TURN<small>Enter ⏎ · Turn ${c.turn}</small></button>
    </div>
  </div>`;
}

export function rewardScreen(S) {
  const r = S.reward;
  const cards = r.cards.map((id) => cardHtml({ uid: `reward-${id}`, id, up: false }, { pickable: true, act: 'reward-card' })).join('');
  const relic = r.relic ? `<div class="reward-banner">★ Relic claimed: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</div>` : '';
  const potion = r.potion ? `<div class="reward-banner">Potion found: <b>${esc(POTION_BY_ID[r.potion].name)}</b>${r.potionFull ? ' (slots full — left behind)' : ''}</div>` : '';
  return `<div class="screen">
    <div class="screen-head"><h2>${esc(r.title)}</h2><p>${esc(r.subtitle)}</p></div>
    <div class="center-stage">
      <div class="reward-banner">◉ <b>+${r.gold} gold</b>${r.healed ? ` · ♥ healed ${r.healed} HP` : ''}</div>
      ${relic}${potion}
      <div class="reward-banner">Draft one verse for your deck (${S.run.deck.length} cards):</div>
      <div class="card-grid">${cards}</div>
      <button class="ghost-btn" data-act="skip-reward">Skip — keep the deck lean</button>
    </div>
  </div>`;
}

export function restScreen(S) {
  const run = S.run;
  const healAmt = Math.round(run.maxHp * 0.3);
  return `<div class="screen">
    <div class="screen-head"><h2>REST SITE</h2><p>A dry ledge, a small fire, the sea muttering below.</p></div>
    <div class="center-stage"><div class="choice-row">
      <div class="panel choice-card" data-act="rest-heal" tabindex="0" role="button">
        ${glyph('flame', 64)}<h3>Rest</h3>
        <p>Sleep by the fire and heal <b>${healAmt} HP</b> (30% of max).<br>Currently ${run.hp}/${run.maxHp} HP.</p>
      </div>
      <div class="panel choice-card" data-act="rest-smith" tabindex="0" role="button">
        ${glyph('hammer', 64)}<h3>Smith</h3>
        <p>Upgrade a card in your deck — stronger numbers, sometimes a cheaper cost. Upgrades are forever.</p>
      </div>
      <div class="panel choice-card" data-act="rest-meditate" tabindex="0" role="button">
        ${glyph('eye', 64)}<h3>Meditate</h3>
        <p>Gain <b>6 Max HP</b> and remove a card from your deck. A lean deck draws its best verses.</p>
      </div>
    </div></div>
  </div>`;
}

export function shopScreen(S) {
  const items = S.shop.map((item, i) => {
    let body;
    if (item.kind === 'card') {
      body = cardHtml({ uid: `shop-${i}`, id: item.id, up: false }, { pickable: true, act: 'buy' });
    } else if (item.kind === 'relic') {
      const r = RELIC_BY_ID[item.id];
      body = `<div class="shop-tile" data-act="buy" data-uid="shop-${i}" tabindex="0" role="button">${glyph(r.glyph, 62)}<h4>${esc(r.name)}</h4><p>${esc(r.text)}</p><div class="type-line">RELIC</div></div>`;
    } else if (item.kind === 'potion') {
      const p = POTION_BY_ID[item.id];
      body = `<div class="shop-tile" data-act="buy" data-uid="shop-${i}" tabindex="0" role="button">${glyph(p.glyph, 62)}<h4>${esc(p.name)}</h4><p>${esc(p.text)}</p><div class="type-line">POTION</div></div>`;
    } else {
      body = `<div class="shop-tile" data-act="buy" data-uid="shop-${i}" tabindex="0" role="button">${glyph('flame', 62)}<h4>Card Removal</h4><p>The merchant burns one card from your deck, forever.</p><div class="type-line">SERVICE</div></div>`;
    }
    const afford = S.run.gold >= item.price;
    return `<div class="shop-item ${item.sold ? 'sold' : ''}">${body}
      <div class="price" style="${afford ? '' : 'color:#ff8b96'}">◉ ${item.price} gold</div></div>`;
  }).join('');
  return `<div class="screen">
    <div class="screen-head"><h2>THE MERCHANT OF LOW WATER</h2>
    <p>“Everything salvaged, everything priced. You have ◉ ${S.run.gold} gold.”</p></div>
    <div class="center-stage">
      <div class="shop-grid">${items}</div>
      <button class="big-btn" data-act="leave-shop">Leave the Shop</button>
    </div>
  </div>`;
}

export function eventScreen(S) {
  const ev = S.event;
  const choices = ev.choices.map((choice, i) => {
    const disabled = choice.needGold && S.run.gold < choice.needGold;
    return `<button class="event-choice" data-act="event-choice" data-index="${i}" ${disabled ? 'disabled' : ''}>
      <span>${esc(choice.label)}</span><small>${esc(choice.hint)}</small></button>`;
  }).join('');
  return `<div class="screen">
    <div class="screen-head"><h2>${esc(ev.title.toUpperCase())}</h2></div>
    <div class="center-stage">
      <div class="event-art">${glyph('eye', 84)}</div>
      <p class="event-text">${esc(ev.text)}</p>
      ${S.eventResult
        ? `<div class="reward-banner">${esc(S.eventResult)}</div><button class="big-btn" data-act="event-done">Climb On</button>`
        : `<div class="event-choices">${choices}</div>`}
    </div>
  </div>`;
}

export function treasureScreen(S) {
  const r = S.treasure;
  return `<div class="screen">
    <div class="screen-head"><h2>TREASURE</h2><p>A chest the tide forgot to take back.</p></div>
    <div class="center-stage">
      <div class="event-art">${glyph(r ? r.glyph : 'gem', 96)}</div>
      ${r
        ? `<div class="reward-banner">★ <b>${esc(r.name)}</b> — ${esc(r.text)}</div>`
        : '<div class="reward-banner">Only gold dust remains: <b>+60 gold</b>.</div>'}
      <button class="big-btn" data-act="treasure-done">Take It and Climb</button>
    </div>
  </div>`;
}

export function endScreen(S) {
  const run = S.run;
  const won = S.screen === 'victory';
  return `<div class="screen">
    <div class="center-stage">
      <div class="event-art">${glyph(won ? 'bell' : 'wave', 110)}</div>
      <h1 class="title" style="font-size:52px">${won ? 'THE BELL IS SILENT' : 'THE SEA KEEPS YOU'}</h1>
      <p class="subtitle">${won
        ? 'Dawn breaks over a quiet harbour. Your verses are sung in every port — badly, but with feeling.'
        : `Floor ${run.floor + 1} of the lighthouse claims another warden. The choir gains a voice.`}</p>
      <div class="end-stats">
        <div><b>${S.finalScore}</b><span>SCORE</span></div>
        <div><b>${run.floor + 1}</b><span>FLOOR</span></div>
        <div><b>${run.stats.kills}</b><span>KILLS</span></div>
        <div><b>${run.deck.length}</b><span>DECK</span></div>
        <div><b>${run.relics.length}</b><span>RELICS</span></div>
        <div><b>${run.stats.resonanceBursts ?? 0}</b><span>RESONANCE ♪</span></div>
      </div>
      <p class="records">${esc(S.recordsText)} · Seed “${esc(run.seed)}” · ${esc(run.hero.name)}${run.oath ? ` · ${esc(OATH_BY_ID[run.oath].name)}` : ''}</p>
      <div style="display:flex;gap:16px">
        <button class="big-btn" data-act="again">⚓ New Run</button>
        <button class="ghost-btn" data-act="deck">View Final Deck</button>
      </div>
    </div>
  </div>`;
}

export function modalHtml(S) {
  if (!S.modal) return '';
  if (S.modal === 'help') {
    return `<div class="modal-back" data-act="close-modal"><div class="panel modal">
      <h2>HOW TO PLAY</h2>
      <div class="cols">
        <div><b>The climb.</b> Fifteen floors of branching rooms: battles, elites, strange rooms, rest sites, a merchant, treasure — and the Drowned Bell at the top. Choose each next room on the map.</div>
        <div><b>Combat.</b> Each turn you gain 3 Breath ⚡ and draw 5 cards. Click a card (or press 1–9); attacks ask for a target. Unplayed cards are discarded. Press Enter to end your turn.</div>
        <div><b>Intents.</b> The banner over each enemy says exactly what it will do next: ⚔ attack (per hit), 🛡 block, ⬆ buff, ✦ hex, ☠ curse. Plan around it — block the big one, kill the buffer first.</div>
        <div><b>Ward 🛡</b> absorbs damage and fades at the start of your next turn. <b>Exposed</b> takes +50% attack damage. <b>Sapped</b> deals −25%. <b>Frail</b> gains −25% Ward.</div>
        <div><b>Brine ☠</b> ticks at the start of the enemy turn, ignoring block, then fades by 1. Stack it, double it with Catalyse, and watch elites rot.</div>
        <div><b>Might</b> adds damage to every hit; <b>Grace</b> adds Ward to every block card. <b>Plated</b> grants Ward each turn, <b>Thorns</b> punish attackers, <b>Aegis</b> negates one hex, <b>Regen</b> heals each turn.</div>
        <div><b>Deckbuilding.</b> Win fights to draft 1 of 3 cards (or skip — lean decks win). Elites and the boss grant relics. Rest sites heal, upgrade, or thin your deck. The merchant sells cards, relics, potions and card removal.</div>
        <div><b>The Turning Tide 🌊.</b> The sea breathes through every fight: on <b>HIGH TIDE</b> turns your attacks deal +2 damage; on <b>LOW TIDE</b> turns your Ward cards gain +3 Ward. It turns every turn and the banner over the battlefield always forecasts the next turn — hold your big attacks for high water, brace on the ebb. Tide verses (Moonlit Verse, Low-Water Psalm, Tidecaller, King Tide) ride it harder, and glowing cards are boosted right now.</div>
        <div><b>Oaths.</b> Before the climb you swear one of three seeded Oaths — a boon welded to a bane (Embers bursts harder but costs Max HP, the Deep Purse floods you with gold but weighs you down, and so on). Your Oath is in the top bar; hover it any time. Draft and shop around the plan you swore to.</div>
        <div><b>Resonance ♪.</b> Alternate card types — attack, then skill, then power — and each change of type earns 1 Resonance pip (meter over the battlefield). Repeating a type earns nothing. At ${RESONANCE_THRESHOLD} pips the verse resolves: damage to ALL enemies, +1 Breath, draw 1, plus your Oath/relic riders. Resonance verses feed pips directly; Duet Strike and Held Note scale with pips you are holding, Perfect Cadence spends them all.</div>
        <div><b>Potions</b> (top right) are free to use, any time on your turn. <b>Powers</b> last the whole combat. <b>Exhaust</b> cards leave until the next fight. Curses clog your hand — remove them when you can.</div>
      </div>
      <div class="close-row"><button class="big-btn" data-act="close-modal">Back to the Climb</button></div>
    </div></div>`;
  }
  if (S.modal === 'deck' || S.modal === 'draw' || S.modal === 'discard') {
    const run = S.run;
    const cards = S.modal === 'deck' ? [...run.deck] : S.modal === 'draw' ? [...run.combat.drawPile] : [...run.combat.discard];
    cards.sort((a, b) => cardView(a).name.localeCompare(cardView(b).name));
    const title = S.modal === 'deck' ? `YOUR DECK — ${cards.length} CARDS` : S.modal === 'draw' ? `DRAW PILE — ${cards.length}` : `DISCARD PILE — ${cards.length}`;
    return `<div class="modal-back" data-act="close-modal"><div class="panel modal">
      <h2>${title}</h2>
      <div class="deck-grid">${cards.map((c) => cardHtml(c)).join('') || '<p style="color:#9fb6cc">Empty.</p>'}</div>
      <div class="close-row"><button class="big-btn" data-act="close-modal">Close</button></div>
    </div></div>`;
  }
  if (S.modal === 'pick-card') {
    const cards = S.run.deck.map((c) => {
      const v = cardView(c);
      const dim = S.pickMode === 'upgrade' && v.upgraded;
      return cardHtml(c, { pickable: !dim, dim, act: dim ? null : 'pick-card' });
    }).join('');
    return `<div class="modal-back"><div class="panel modal">
      <h2>${S.pickMode === 'upgrade' ? 'CHOOSE A CARD TO UPGRADE' : 'CHOOSE A CARD TO REMOVE'}</h2>
      <div class="deck-grid">${cards}</div>
      <div class="close-row"><button class="ghost-btn" data-act="cancel-pick">Cancel</button></div>
    </div></div>`;
  }
  return '';
}

export function renderApp(S) {
  const screens = {
    title: titleScreen, oath: oathScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    rest: restScreen, shop: shopScreen, event: eventScreen, treasure: treasureScreen,
    victory: endScreen, defeat: endScreen,
  };
  const body = (screens[S.screen] ?? titleScreen)(S);
  const floor = S.run ? S.run.floor : 0;
  return `${backdrop(floor)}${S.screen === 'title' ? '' : topBar(S)}${body}${modalHtml(S)}`;
}
