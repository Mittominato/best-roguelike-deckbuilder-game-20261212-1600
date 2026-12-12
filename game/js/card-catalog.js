// The full content catalog of Ember & Tide — The Drowned Atlas: every card,
// relic, potion, enemy and shrine-event the run can deal out. Cards are data:
// the combat engine reads these effect fields, and the card face text is
// generated from the same numbers, so what a card says is what it does.
//
// Effect fields: dmg/hits (per-hit damage), block, draw, energy, venom
// (damage over time), weak (deals 25% less), exposed (takes 50% more),
// might (+damage on every hit), guard (+block from cards), thorns, regen,
// heal, allEnemies, exhaust (gone for the fight), power (lasting effect).

export const CARD_CATALOG = {
  // ---- starter deck ----
  emberJab:      { name: 'Ember Jab', type: 'attack', cost: 1, rarity: 'starter', glyph: '✦', fx: { dmg: 6 }, up: { dmg: 9 } },
  reefGuard:     { name: 'Reef Guard', type: 'skill', cost: 1, rarity: 'starter', glyph: '⛨', fx: { block: 5 }, up: { block: 8 } },
  lanternFlare:  { name: 'Lantern Flare', type: 'attack', cost: 1, rarity: 'starter', glyph: '☀', fx: { dmg: 4, weak: 1 }, up: { dmg: 6, weak: 2 } },
  chartTheDeep:  { name: 'Chart the Deep', type: 'skill', cost: 0, rarity: 'starter', glyph: '✧', fx: { draw: 2, exhaust: true }, up: { draw: 3 } },
  // ---- common ----
  cinderArc:     { name: 'Cinder Arc', type: 'attack', cost: 1, rarity: 'common', glyph: '☄', fx: { dmg: 8 }, up: { dmg: 11 } },
  twinSparks:    { name: 'Twin Sparks', type: 'attack', cost: 1, rarity: 'common', glyph: '✦✦', fx: { dmg: 4, hits: 2 }, up: { dmg: 5 } },
  harpoonThrow:  { name: 'Harpoon Throw', type: 'attack', cost: 1, rarity: 'common', glyph: '⚓', fx: { dmg: 7, exposed: 1 }, up: { dmg: 9, exposed: 2 } },
  kelpLash:      { name: 'Kelp Lash', type: 'attack', cost: 0, rarity: 'common', glyph: '〰', fx: { dmg: 3 }, up: { dmg: 5 } },
  anchorDrop:    { name: 'Anchor Drop', type: 'attack', cost: 2, rarity: 'common', glyph: '⚓', fx: { dmg: 15 }, up: { dmg: 20 } },
  venomDart:     { name: 'Venom Dart', type: 'attack', cost: 1, rarity: 'common', glyph: '☠', fx: { dmg: 3, venom: 4 }, up: { venom: 6 } },
  breakwaterSlam:{ name: 'Breakwater Slam', type: 'attack', cost: 1, rarity: 'common', glyph: '🌊', fx: { dmg: 5, block: 5 }, up: { dmg: 7, block: 7 } },
  tidewall:      { name: 'Tidewall', type: 'skill', cost: 1, rarity: 'common', glyph: '⛨', fx: { block: 8 }, up: { block: 11 } },
  secondWind:    { name: 'Second Wind', type: 'skill', cost: 1, rarity: 'common', glyph: '❧', fx: { block: 4, draw: 1 }, up: { block: 6, draw: 2 } },
  stokeTheLamp:  { name: 'Stoke the Lamp', type: 'skill', cost: 0, rarity: 'common', glyph: '☀', fx: { energy: 1, exhaust: true }, up: { energy: 2 } },
  saltCircle:    { name: 'Salt Circle', type: 'skill', cost: 1, rarity: 'common', glyph: '◎', fx: { block: 6, thorns: 2 }, up: { block: 8, thorns: 3 } },
  oilskinCoat:   { name: 'Oilskin Coat', type: 'skill', cost: 1, rarity: 'common', glyph: '⛨', fx: { block: 5, guard: 1 }, up: { block: 7 } },
  bandageAndRum: { name: 'Bandage & Rum', type: 'skill', cost: 1, rarity: 'common', glyph: '✚', fx: { heal: 5, exhaust: true }, up: { heal: 8 } },
  // ---- uncommon ----
  pyreLance:     { name: 'Pyre Lance', type: 'attack', cost: 2, rarity: 'uncommon', glyph: '♜', fx: { dmg: 17, exposed: 2 }, up: { dmg: 22 } },
  emberStorm:    { name: 'Ember Storm', type: 'attack', cost: 2, rarity: 'uncommon', glyph: '☄', fx: { dmg: 8, allEnemies: true }, up: { dmg: 11 } },
  glassHarpoon:  { name: 'Glass Harpoon', type: 'attack', cost: 1, rarity: 'uncommon', glyph: '⚓', fx: { dmg: 11, exhaust: true }, up: { dmg: 15 } },
  venomBloom:    { name: 'Venom Bloom', type: 'skill', cost: 1, rarity: 'uncommon', glyph: '☠', fx: { venom: 5, allEnemies: true }, up: { venom: 7 } },
  riptideCut:    { name: 'Riptide Cut', type: 'attack', cost: 1, rarity: 'uncommon', glyph: '〰', fx: { dmg: 8, draw: 1 }, up: { dmg: 10 } },
  fortifyHull:   { name: 'Fortify Hull', type: 'skill', cost: 2, rarity: 'uncommon', glyph: '⛨', fx: { block: 15 }, up: { block: 20 } },
  focusedFlame:  { name: 'Focused Flame', type: 'power', cost: 1, rarity: 'uncommon', glyph: '♨', fx: { might: 2 }, up: { might: 3 } },
  tidecaller:    { name: 'Tidecaller', type: 'power', cost: 2, rarity: 'uncommon', glyph: '☾', fx: { power: 'drawPerTurn', amount: 1 }, up: { cost: 1 } },
  stormglassAegis:{ name: 'Stormglass Aegis', type: 'power', cost: 1, rarity: 'uncommon', glyph: '◎', fx: { thorns: 3 }, up: { thorns: 5 } },
  leechlight:    { name: 'Leechlight', type: 'attack', cost: 1, rarity: 'uncommon', glyph: '☾', fx: { dmg: 6, heal: 3 }, up: { dmg: 8, heal: 4 } },
  cinderstep:    { name: 'Cinderstep', type: 'skill', cost: 0, rarity: 'uncommon', glyph: '✧', fx: { block: 4, draw: 1, exhaust: true }, up: { block: 6 } },
  heavyChain:    { name: 'Heavy Chain', type: 'attack', cost: 2, rarity: 'uncommon', glyph: '⚓', fx: { dmg: 12, weak: 2 }, up: { dmg: 15, weak: 3 } },
  searingBrand:  { name: 'Searing Brand', type: 'attack', cost: 1, rarity: 'uncommon', glyph: '♨', fx: { dmg: 5, venom: 3, exposed: 1 }, up: { dmg: 7, venom: 4 } },
  shatterpoint:  { name: 'Shatterpoint', type: 'attack', cost: 1, rarity: 'uncommon', glyph: '✦', fx: { dmg: 5, bonusVsExposed: 9 }, up: { dmg: 7, bonusVsExposed: 12 } },
  deepBreath:    { name: 'Deep Breath', type: 'skill', cost: 1, rarity: 'uncommon', glyph: '❧', fx: { energy: 2, draw: 1, exhaust: true }, up: { draw: 2 } },
  mendingTide:   { name: 'Mending Tide', type: 'power', cost: 1, rarity: 'uncommon', glyph: '✚', fx: { regen: 2 }, up: { regen: 3 } },
  // ---- rare ----
  leviathanTooth:{ name: "Leviathan's Tooth", type: 'attack', cost: 3, rarity: 'rare', glyph: '♜', fx: { dmg: 27 }, up: { dmg: 34 } },
  sunkenSun:     { name: 'Sunken Sun', type: 'attack', cost: 2, rarity: 'rare', glyph: '☀', fx: { dmg: 12, venom: 4, allEnemies: true }, up: { dmg: 15, venom: 6 } },
  phoenixPyre:   { name: 'Phoenix Pyre', type: 'attack', cost: 2, rarity: 'rare', glyph: '♨', fx: { dmg: 10, heal: 12, allEnemies: true, exhaust: true }, up: { dmg: 13, heal: 16 } },
  thousandSparks:{ name: 'Thousand Sparks', type: 'attack', cost: 2, rarity: 'rare', glyph: '✦✦', fx: { dmg: 3, hits: 5 }, up: { dmg: 4 } },
  emberHeart:    { name: 'Ember Heart', type: 'power', cost: 3, rarity: 'rare', glyph: '♥', fx: { power: 'energyPerTurn', amount: 1 }, up: { cost: 2 } },
  atlasUnbound:  { name: 'Atlas Unbound', type: 'power', cost: 3, rarity: 'rare', glyph: '✧', fx: { power: 'drawPerTurn', amount: 2, might: 1 }, up: { cost: 2 } },
  tempestUnleashed:{ name: 'Tempest Unleashed', type: 'attack', cost: 'X', rarity: 'rare', glyph: '🌊', fx: { dmg: 6, allEnemies: true, perEnergy: true }, up: { dmg: 8 } },
  aegisOfDawn:   { name: 'Aegis of Dawn', type: 'skill', cost: 2, rarity: 'rare', glyph: '☀', fx: { block: 12, guard: 2, draw: 1 }, up: { block: 16 } },
};

export const STARTER_DECK = [
  'emberJab', 'emberJab', 'emberJab', 'emberJab',
  'reefGuard', 'reefGuard', 'reefGuard', 'reefGuard',
  'lanternFlare', 'chartTheDeep',
];

// A card instance in a deck: { id, upgraded }. Resolve its live numbers.
export function resolveCard(instance) {
  const base = CARD_CATALOG[instance.id];
  const fx = { ...base.fx };
  let cost = base.cost;
  if (instance.upgraded && base.up) {
    for (const [key, value] of Object.entries(base.up)) {
      if (key === 'cost') cost = value; else fx[key] = value;
    }
  }
  return { id: instance.id, upgraded: !!instance.upgraded, name: base.name + (instance.upgraded ? '+' : ''),
    type: base.type, rarity: base.rarity, glyph: base.glyph, cost, fx };
}

export function describeCardEffects(card) {
  const fx = card.fx, parts = [];
  if (fx.dmg) {
    let d = `Deal <b>${fx.dmg}</b>`;
    if (fx.hits) d += ` × <b>${fx.hits}</b>`;
    if (fx.perEnergy) d += ` per ⚡ spent`;
    d += fx.allEnemies ? ' damage to <b>ALL</b> enemies.' : ' damage.';
    if (fx.bonusVsExposed) d += ` <b>+${fx.bonusVsExposed}</b> vs Exposed.`;
    parts.push(d);
  }
  if (fx.venom) parts.push(`Apply <b>${fx.venom} Venom</b>${fx.allEnemies && !fx.dmg ? ' to ALL enemies' : ''}.`);
  if (fx.weak) parts.push(`Apply <b>${fx.weak} Weak</b>.`);
  if (fx.exposed) parts.push(`Apply <b>${fx.exposed} Exposed</b>.`);
  if (fx.block) parts.push(`Gain <b>${fx.block} Block</b>.`);
  if (fx.draw) parts.push(`Draw <b>${fx.draw}</b> card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain <b>${fx.energy} ⚡</b>.`);
  if (fx.might) parts.push(`Gain <b>${fx.might} Might</b>.`);
  if (fx.guard) parts.push(`Gain <b>${fx.guard} Guard</b>.`);
  if (fx.thorns) parts.push(`Gain <b>${fx.thorns} Thorns</b>.`);
  if (fx.regen) parts.push(`Gain <b>${fx.regen} Regen</b>.`);
  if (fx.heal) parts.push(`Heal <b>${fx.heal}</b> HP.`);
  if (fx.power === 'drawPerTurn') parts.push(`Draw <b>${fx.amount}</b> extra card${fx.amount > 1 ? 's' : ''} each turn.`);
  if (fx.power === 'energyPerTurn') parts.push(`Gain <b>${fx.amount} ⚡</b> each turn.`);
  if (fx.exhaust) parts.push('<i>Exhaust.</i>');
  return parts.join(' ');
}

export function cardNeedsTarget(card) {
  const fx = card.fx;
  return !fx.allEnemies && !!(fx.dmg || fx.venom || fx.weak || fx.exposed);
}

export const RELIC_CATALOG = {
  brassCompass:  { name: 'Brass Compass', glyph: '🧭', text: 'Draw 2 extra cards on turn 1 of each fight.', hook: 'firstTurnDraw', amount: 2 },
  coralCrown:    { name: 'Coral Crown', glyph: '♛', text: '+10 Max HP. Heal 10 now.', hook: 'maxHp', amount: 10 },
  ironKeel:      { name: 'Iron Keel', glyph: '⚓', text: 'Start each fight with 9 Block.', hook: 'startBlock', amount: 9 },
  emberIdol:     { name: 'Ember Idol', glyph: '♨', text: 'Start each fight with 1 Might.', hook: 'startMight', amount: 1 },
  venomVial:     { name: 'Venom Vial', glyph: '☠', text: 'All enemies start with 3 Venom.', hook: 'startVenomAll', amount: 3 },
  tidePearl:     { name: 'Tide Pearl', glyph: '●', text: '+1 ⚡ on turn 1 of each fight.', hook: 'firstTurnEnergy', amount: 1 },
  barnaclePlate: { name: 'Barnacle Plate', glyph: '◎', text: 'Start each fight with 3 Thorns.', hook: 'startThorns', amount: 3 },
  bloodRuby:     { name: 'Blood Ruby', glyph: '♥', text: 'Heal 3 HP after each fight.', hook: 'healAfterFight', amount: 3 },
  stormLantern:  { name: 'Storm Lantern', glyph: '☀', text: 'Your first Attack each fight deals +5 damage.', hook: 'firstAttackBonus', amount: 5 },
  gildedSextant: { name: 'Gilded Sextant', glyph: '✧', text: 'Shop prices are 25% lower.', hook: 'shopDiscount', amount: 0.25 },
  phoenixFeather:{ name: 'Phoenix Feather', glyph: '❧', text: 'Once, survive death at 30% HP.', hook: 'revive', amount: 0.3 },
  deepChart:     { name: 'Deep Chart', glyph: '✦', text: 'Card rewards offer 4 choices.', hook: 'rewardChoices', amount: 4 },
  luckyDoubloon: { name: 'Lucky Doubloon', glyph: '◎', text: 'Gain 35% more gold.', hook: 'goldBonus', amount: 0.35 },
  anchorCharm:   { name: 'Anchor Charm', glyph: '⚓', text: 'Half your Block carries to next turn.', hook: 'blockRetain', amount: 0.5 },
};

export const POTION_CATALOG = {
  emberFlask:  { name: 'Ember Flask', glyph: '♨', text: 'Deal 14 damage to an enemy.', needsTarget: true },
  tideDraught: { name: 'Tide Draught', glyph: '🌊', text: 'Gain 2 ⚡.' },
  aegisBrew:   { name: 'Aegis Brew', glyph: '⛨', text: 'Gain 14 Block.' },
  venomPhial:  { name: 'Venom Phial', glyph: '☠', text: 'Apply 9 Venom to an enemy.', needsTarget: true },
  healingSalve:{ name: 'Healing Salve', glyph: '✚', text: 'Heal 30% of Max HP.' },
  mightTonic:  { name: 'Might Tonic', glyph: '✦', text: 'Gain 2 Might.' },
  swiftwater:  { name: 'Swiftwater', glyph: '❧', text: 'Draw 3 cards.' },
};

// Enemy moves: {kind:'attack',dmg,hits} {kind:'defend',block} {kind:'buff',might}
// {kind:'debuff',weak,exposed,venom} {kind:'drain',dmg,heal} {kind:'summon',of}
export const ENEMY_CATALOG = {
  reefCrab:    { name: 'Reef Crab', art: 'crab', hp: 30, moves: [
    { kind: 'attack', dmg: 7, label: 'Snap' }, { kind: 'defend', block: 9, label: 'Shell Up' },
    { kind: 'attack', dmg: 11, label: 'Crusher Claw' }] },
  lanternEel:  { name: 'Lantern Eel', art: 'eel', hp: 25, moves: [
    { kind: 'attack', dmg: 6, label: 'Bite' }, { kind: 'debuff', weak: 1, dmg: 4, label: 'Dazzle' },
    { kind: 'attack', dmg: 9, label: 'Lunge' }] },
  drownedSailor:{ name: 'Drowned Sailor', art: 'sailor', hp: 36, moves: [
    { kind: 'attack', dmg: 8, label: 'Rusty Cutlass' }, { kind: 'debuff', exposed: 1, label: 'Grave Curse' },
    { kind: 'attack', dmg: 10, label: 'Boarding Axe' }] },
  kelpWraith:  { name: 'Kelp Wraith', art: 'wraith', hp: 27, moves: [
    { kind: 'attack', dmg: 4, hits: 2, label: 'Kelp Lashes' }, { kind: 'drain', dmg: 6, heal: 6, label: 'Drain Warmth' },
    { kind: 'debuff', weak: 2, label: 'Cold Mist' }] },
  stormGull:   { name: 'Storm Gull', art: 'gull', hp: 23, moves: [
    { kind: 'attack', dmg: 4, hits: 2, label: 'Peck Peck' }, { kind: 'attack', dmg: 10, label: 'Divebomb' },
    { kind: 'debuff', weak: 1, label: 'Screech' }] },
  mirrorJelly: { name: 'Mirror Jelly', art: 'jelly', hp: 32, moves: [
    { kind: 'attack', dmg: 5, venom: 2, label: 'Sting' }, { kind: 'defend', block: 10, label: 'Glass Dome' },
    { kind: 'attack', dmg: 8, label: 'Pulse' }] },
  barnacleBrute:{ name: 'Barnacle Brute', art: 'brute', hp: 46, moves: [
    { kind: 'attack', dmg: 12, label: 'Hull Slam' }, { kind: 'buff', might: 2, block: 8, label: 'Calcify' },
    { kind: 'attack', dmg: 14, label: 'Keelbreaker' }] },
  tideAcolyte: { name: 'Tide Acolyte', art: 'acolyte', hp: 34, moves: [
    { kind: 'debuff', exposed: 1, venom: 2, label: 'Salt Hex' }, { kind: 'attack', dmg: 9, label: 'Wave Bolt' },
    { kind: 'buff', might: 1, block: 7, label: 'Chant' }] },
  // elites
  wreckGolem:  { name: 'Wreck Golem', art: 'golem', hp: 78, elite: true, moves: [
    { kind: 'attack', dmg: 16, label: 'Mast Crush' }, { kind: 'defend', block: 16, label: 'Plated Hull' },
    { kind: 'attack', dmg: 9, hits: 2, label: 'Anchor Flail' }, { kind: 'buff', might: 2, label: 'Steam Surge' }] },
  tideWitch:   { name: 'The Tide Witch', art: 'witch', hp: 64, elite: true, moves: [
    { kind: 'debuff', exposed: 2, label: 'Drowning Hex' }, { kind: 'attack', dmg: 13, label: 'Maelstrom Bolt' },
    { kind: 'drain', dmg: 8, heal: 10, label: 'Steal Breath' }, { kind: 'attack', dmg: 6, hits: 3, label: 'Shard Rain' }] },
  drownedCaptain:{ name: 'Drowned Captain', art: 'captain', hp: 84, elite: true, moves: [
    { kind: 'attack', dmg: 14, label: 'Admiral’s Cut' }, { kind: 'buff', might: 2, block: 10, label: 'Rally the Dead' },
    { kind: 'attack', dmg: 7, hits: 3, label: 'Broadside' }, { kind: 'debuff', weak: 2, exposed: 1, label: 'Dead Man’s Order' }] },
  // boss
  motherOfTides:{ name: 'Mother of Tides', art: 'leviathan', hp: 152, boss: true, moves: [
    { kind: 'attack', dmg: 15, label: 'Tidal Slam' }, { kind: 'debuff', weak: 1, exposed: 1, label: 'Undertow' },
    { kind: 'attack', dmg: 6, hits: 3, label: 'Maelstrom' }, { kind: 'defend', block: 18, label: 'Abyssal Shell' },
    { kind: 'attack', dmg: 18, label: 'Devouring Wave' }] },
};

export const NORMAL_ENCOUNTERS = [
  ['reefCrab'], ['lanternEel', 'stormGull'], ['drownedSailor'], ['kelpWraith', 'lanternEel'],
  ['mirrorJelly'], ['stormGull', 'stormGull', 'lanternEel'], ['barnacleBrute'],
  ['tideAcolyte', 'reefCrab'], ['drownedSailor', 'kelpWraith'], ['mirrorJelly', 'tideAcolyte'],
  ['barnacleBrute', 'stormGull'], ['reefCrab', 'reefCrab'],
];
export const ELITE_ENCOUNTERS = [['wreckGolem'], ['tideWitch'], ['drownedCaptain']];

export const SHRINE_EVENTS = [
  { id: 'wishingWell', title: 'The Wishing Well of Coins', glyph: '◎',
    text: 'A barnacled well rises from the reef, its water black and perfectly still. Something glints far below — and something else is listening.',
    options: [
      { label: 'Toss in 40 gold', detail: 'Gain a random relic.', needsGold: 40, effect: 'buyRelic' },
      { label: 'Drink the black water', detail: 'Heal 14 HP, but gain a Curse-like wound: lose 4 Max HP.', effect: 'drinkWell' },
      { label: 'Walk away', detail: 'Nothing happens.', effect: 'leave' }] },
  { id: 'ghostMerchant', title: 'The Ghost Merchant', glyph: '☾',
    text: 'A translucent trader poles a raft of salvaged crates. “One card, chart-keeper. I take only what you no longer need.”',
    options: [
      { label: 'Trade a random card', detail: 'Lose a random card, gain a random rare card.', effect: 'tradeCard' },
      { label: 'Buy a potion — 30 gold', detail: 'Gain a random potion.', needsGold: 30, effect: 'buyPotion' },
      { label: 'Decline politely', detail: 'Nothing happens.', effect: 'leave' }] },
  { id: 'emberShrine', title: 'Shrine of the First Ember', glyph: '♨',
    text: 'An eternal flame burns inside a glass buoy, untouched by the tide. Pilgrims leave cards here to be reforged in its light.',
    options: [
      { label: 'Reforge a card', detail: 'Upgrade a random card in your deck.', effect: 'upgradeRandom' },
      { label: 'Warm your hands', detail: 'Heal 10 HP.', effect: 'heal10' },
      { label: 'Take the flame’s blessing', detail: 'Gain 2 Max HP.', effect: 'maxHp2' }] },
  { id: 'sunkenLibrary', title: 'The Sunken Library', glyph: '✧',
    text: 'Waterlogged shelves spiral down into the dark. One dry page still glows with a chart of somewhere that should not exist.',
    options: [
      { label: 'Study the glowing page', detail: 'Add a random uncommon or rare card to your deck.', effect: 'gainCard' },
      { label: 'Salvage the gold leaf', detail: 'Gain 55 gold.', effect: 'gainGold' },
      { label: 'Leave it drowned', detail: 'Nothing happens.', effect: 'leave' }] },
  { id: 'woundedLeviathan', title: 'A Wounded Leviathan', glyph: '〰',
    text: 'A young leviathan thrashes in the shallows, a harpoon in its flank. Its eye — huge, ancient, pleading — finds yours.',
    options: [
      { label: 'Pull the harpoon free', detail: 'Take 7 damage. Gain a relic in gratitude.', effect: 'helpLeviathan' },
      { label: 'Harvest its scales', detail: 'Gain 70 gold. It will remember this.', effect: 'harvestScales' },
      { label: 'Sail on', detail: 'Nothing happens.', effect: 'leave' }] },
  { id: 'mirrorPool', title: 'The Mirror Pool', glyph: '☾',
    text: 'Your reflection stands a half-second too late, holding a deck that is almost yours — but sharper, leaner, hungrier.',
    options: [
      { label: 'Swap reflections', detail: 'Remove 2 random starter cards from your deck.', effect: 'thinDeck' },
      { label: 'Shatter the surface', detail: 'Gain a random potion and 25 gold.', effect: 'shatterPool' },
      { label: 'Look away', detail: 'Nothing happens.', effect: 'leave' }] },
];

export function cardRewardPool() {
  return Object.keys(CARD_CATALOG).filter((id) => CARD_CATALOG[id].rarity !== 'starter');
}
export function rollCardRarity(rng, eliteBonus = 0) {
  const roll = rng.nextFloat() - eliteBonus;
  if (roll < 0.07) return 'rare';
  if (roll < 0.37) return 'uncommon';
  return 'common';
}
export function rollRewardCards(rng, count, eliteBonus = 0) {
  const pool = cardRewardPool();
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const rarity = rollCardRarity(rng, eliteBonus);
    const ofRarity = pool.filter((id) => CARD_CATALOG[id].rarity === rarity && !chosen.includes(id));
    if (ofRarity.length) chosen.push(rng.pickOne(ofRarity));
  }
  return chosen;
}
export function rollRelicId(rng, ownedIds) {
  const pool = Object.keys(RELIC_CATALOG).filter((id) => !ownedIds.includes(id));
  return pool.length ? rng.pickOne(pool) : null;
}
export function rollPotionId(rng) { return rng.pickOne(Object.keys(POTION_CATALOG)); }
