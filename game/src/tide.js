// The Turning Tide — the lighthouse sea breathes in and out of every fight.
// Odd turns the water rises (HIGH TIDE: your attacks hit harder); even turns
// it falls (LOW TIDE: your Ward cards brace deeper). The forecast is always
// on screen, so a turn is a decision: strike now, or bank Ward for the ebb?
// Tide cards can turn the water mid-turn; the Moon Dial relic deepens both.

export function tideIsHigh(combat) {
  return (combat.turn % 2 === 1) !== !!combat.tideFlip;
}

export function tideState(run) {
  const high = tideIsHigh(run.combat);
  const dial = run.relics.includes('moon-dial') ? 1 : 0;
  return {
    high,
    attackBonus: high ? 2 + dial : 0,
    wardBonus: high ? 0 : 3 + dial,
    label: high ? 'HIGH TIDE' : 'LOW TIDE',
    effect: high ? `Attacks +${2 + dial} damage` : `Ward cards +${3 + dial} Ward`,
    next: high ? `next turn LOW TIDE · Ward +${3 + dial}` : `next turn HIGH TIDE · Attacks +${2 + dial}`,
  };
}

// Is this card riding the current tide? (Drives the glow + ribbon in render.)
export function tideBoosts(run, view) {
  const t = tideState(run);
  if (t.high && view.type === 'attack' && view.fx.dmg) return `🌊 +${t.attackBonus + (view.fx.tideDmg ?? 0)} TIDE`;
  if (!t.high && view.fx.block) return `🌊 +${t.wardBonus + (view.fx.tideBlock ?? 0)} TIDE`;
  if (view.fx.flipTide) return '🌊 TURN TIDE';
  return null;
}
