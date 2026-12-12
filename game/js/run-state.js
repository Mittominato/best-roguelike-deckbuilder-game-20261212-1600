// Run-level state for Ember & Tide: the branching archipelago chart (15
// floors ending at the Mother of Tides), gold, deck, relics, potions, shop
// stock, shrine events and post-fight rewards. Pure logic, no DOM.

import { SeededRandom } from './random-seeded.js';
import {
  STARTER_DECK, CARD_CATALOG, RELIC_CATALOG, POTION_CATALOG,
  NORMAL_ENCOUNTERS, ELITE_ENCOUNTERS, SHRINE_EVENTS,
  rollRewardCards, rollRelicId, rollPotionId,
} from './card-catalog.js';

export const MAP_FLOORS = 15;
export const NODE_TYPES = {
  combat:   { glyph: '⚔', label: 'Reef Fight' },
  elite:    { glyph: '♜', label: 'Elite' },
  shop:     { glyph: '◎', label: 'Market Raft' },
  rest:     { glyph: '♨', label: 'Ember Shrine' },
  event:    { glyph: '?', label: 'Strange Waters' },
  treasure: { glyph: '✦', label: 'Sunken Cache' },
  boss:     { glyph: '🌊', label: 'Mother of Tides' },
};

function rollNodeType(rng, row) {
  if (row === 1) return 'combat';
  if (row === MAP_FLOORS - 1) return 'rest'; // one last fire before the deep
  return rng.weightedPick([
    { value: 'combat', weight: 44 },
    { value: 'elite', weight: row >= 4 ? 13 : 0 },
    { value: 'shop', weight: 12 },
    { value: 'rest', weight: 13 },
    { value: 'event', weight: 13 },
    { value: 'treasure', weight: 5 },
  ]);
}

export function generateArchipelagoMap(rng) {
  const rows = [];
  for (let row = 1; row <= MAP_FLOORS; row++) {
    if (row === MAP_FLOORS) {
      rows.push([{ id: 'boss', row, col: 0, x: 0.5, type: 'boss', next: [], visited: false }]);
      continue;
    }
    const width = rng.nextInt(3, 4);
    const nodes = [];
    for (let col = 0; col < width; col++) {
      nodes.push({
        id: `r${row}c${col}`, row, col,
        x: width === 1 ? 0.5 : 0.14 + (0.72 * col) / (width - 1) + rng.nextInt(-3, 3) / 100,
        type: rollNodeType(rng, row), next: [], visited: false,
      });
    }
    rows.push(nodes);
  }
  // Braid each row into the next: every node sails to its nearest neighbours.
  for (let r = 0; r < rows.length - 1; r++) {
    const here = rows[r], ahead = rows[r + 1];
    for (const node of here) {
      const sorted = [...ahead].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // No orphan islands: every node ahead must be reachable from somewhere.
    for (const target of ahead) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const byId = {};
  for (const row of rows) for (const node of row) byId[node.id] = node;
  return { rows, byId };
}

export function stampRelicHooks(run) {
  run.relicHooks = {};
  for (const id of run.relics) {
    const def = RELIC_CATALOG[id];
    run.relicHooks[id] = { hook: def.hook, amount: def.amount };
  }
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return null;
  run.relics.push(relicId);
  stampRelicHooks(run);
  const def = RELIC_CATALOG[relicId];
  if (def.hook === 'maxHp') {
    run.maxHp += def.amount;
    run.hp = Math.min(run.maxHp, run.hp + def.amount);
  }
  return def;
}

export function gainPotion(run, potionId) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return false;
  run.potions[slot] = potionId;
  return true;
}

export function newRun(seedText) {
  const rng = new SeededRandom(seedText);
  const run = {
    seedText: String(seedText), rng,
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, upgraded: false })),
    relics: [], potions: [null, null, null], reviveUsed: false,
    map: generateArchipelagoMap(rng),
    currentNodeId: null, reachableIds: [],
    stats: { cardsPlayed: 0, fightsWon: 0, elitesSlain: 0, goldEarned: 0, floorsClimbed: 0, startedAt: Date.now() },
    over: false, won: false,
  };
  run.reachableIds = run.map.rows[0].map((n) => n.id);
  gainRelic(run, 'brassCompass');
  gainPotion(run, rollPotionId(rng));
  return run;
}

export function currentFloor(run) {
  return run.currentNodeId ? run.map.byId[run.currentNodeId].row : 0;
}

export function sailToNode(run, nodeId) {
  const node = run.map.byId[nodeId];
  run.currentNodeId = nodeId;
  node.visited = true;
  run.reachableIds = [...node.next];
  run.stats.floorsClimbed = Math.max(run.stats.floorsClimbed, node.row);
  return node;
}

export function encounterForNode(run, node) {
  if (node.type === 'boss') return ['motherOfTides'];
  if (node.type === 'elite') return [...run.rng.pickOne(ELITE_ENCOUNTERS)];
  // Early reefs are gentler: single enemies until floor 3.
  const pool = node.row <= 2
    ? NORMAL_ENCOUNTERS.filter((group) => group.length === 1)
    : NORMAL_ENCOUNTERS;
  return [...run.rng.pickOne(pool)];
}

export function goldWithBonuses(run, base) {
  const bonus = run.relics.includes('luckyDoubloon') ? 0.35 : 0;
  const gained = Math.round(base * (1 + bonus));
  run.gold += gained;
  run.stats.goldEarned += gained;
  return gained;
}

export function rollFightRewards(run, node) {
  const rng = run.rng;
  const elite = node.type === 'elite';
  const gold = goldWithBonuses(run, elite ? rng.nextInt(38, 55) : rng.nextInt(14, 26));
  const choices = run.relics.includes('deepChart') ? 4 : 3;
  const cards = rollRewardCards(rng, choices, elite ? 0.1 : 0);
  const relic = elite ? rollRelicId(rng, run.relics) : null;
  const potion = rng.chance(0.38) ? rollPotionId(rng) : null;
  return { gold, cards, relic, potion };
}

export function rollTreasureRewards(run) {
  const gold = goldWithBonuses(run, run.rng.nextInt(30, 48));
  const relic = rollRelicId(run.rng, run.relics);
  return { gold, relic };
}

const CARD_PRICES = { common: 48, uncommon: 78, rare: 145 };
export function generateShopStock(run) {
  const rng = run.rng;
  const discount = run.relics.includes('gildedSextant') ? 0.75 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = rollRewardCards(rng, 3, 0.06).map((id) => ({
    kind: 'card', id, price: price(CARD_PRICES[CARD_CATALOG[id].rarity] + rng.nextInt(-6, 8)), sold: false,
  }));
  const relicId = rollRelicId(rng, run.relics);
  const relic = relicId ? { kind: 'relic', id: relicId, price: price(rng.nextInt(140, 175)), sold: false } : null;
  const potions = [0, 1].map(() => ({
    kind: 'potion', id: rollPotionId(rng), price: price(rng.nextInt(42, 58)), sold: false,
  }));
  return { cards, relic, potions, removalPrice: price(75), removalUsed: false };
}

export function rollShrineEvent(run) {
  return run.rng.pickOne(SHRINE_EVENTS);
}

// Applies a chosen event option; returns a human-readable outcome line.
export function applyShrineEvent(run, event, option) {
  const rng = run.rng;
  if (option.needsGold) run.gold -= option.needsGold;
  switch (option.effect) {
    case 'buyRelic': {
      const def = gainRelic(run, rollRelicId(rng, run.relics));
      return def ? `The well gives up the <b>${def.name}</b>. ${def.text}` : 'The well is empty. The gold is gone.';
    }
    case 'drinkWell':
      run.maxHp = Math.max(10, run.maxHp - 4);
      run.hp = Math.min(run.maxHp, run.hp + 14);
      return 'Cold fire floods your veins. You feel mended — and somehow smaller.';
    case 'tradeCard': {
      const idx = rng.nextInt(0, run.deck.length - 1);
      const lost = CARD_CATALOG[run.deck[idx].id].name;
      const rare = rollRewardCards(rng, 8, 1).find((id) => CARD_CATALOG[id].rarity === 'rare') || 'emberHeart';
      run.deck.splice(idx, 1);
      run.deck.push({ id: rare, upgraded: false });
      return `The merchant takes your <b>${lost}</b> and leaves <b>${CARD_CATALOG[rare].name}</b> in its place.`;
    }
    case 'buyPotion': {
      const id = rollPotionId(rng);
      return gainPotion(run, id)
        ? `You pocket a <b>${POTION_CATALOG[id].name}</b>.`
        : 'Your potion belt is full; the merchant shrugs and keeps the gold.';
    }
    case 'upgradeRandom': {
      const candidates = run.deck.filter((c) => !c.upgraded);
      if (!candidates.length) return 'Every card already burns bright.';
      const card = rng.pickOne(candidates);
      card.upgraded = true;
      return `<b>${CARD_CATALOG[card.id].name}</b> is reforged — now ${CARD_CATALOG[card.id].name}+.`;
    }
    case 'heal10': run.hp = Math.min(run.maxHp, run.hp + 10); return 'Warmth seeps into your bones. +10 HP.';
    case 'maxHp2': run.maxHp += 2; run.hp += 2; return 'The ember settles in your chest. +2 Max HP.';
    case 'gainCard': {
      const id = rollRewardCards(rng, 6, 0.25).find((c) => CARD_CATALOG[c].rarity !== 'common') || 'pyreLance';
      run.deck.push({ id, upgraded: false });
      return `You memorise <b>${CARD_CATALOG[id].name}</b> before the page dissolves.`;
    }
    case 'gainGold': return `You pry loose <b>${goldWithBonuses(run, 55)} gold</b> of leaf and binding.`;
    case 'helpLeviathan': {
      run.hp = Math.max(1, run.hp - 7);
      const def = gainRelic(run, rollRelicId(rng, run.relics));
      return def
        ? `It thrashes — 7 damage — then stills. From its mouth rolls the <b>${def.name}</b>.`
        : 'It thrashes — 7 damage — then slips gratefully into the deep.';
    }
    case 'harvestScales': return `The scales fetch <b>${goldWithBonuses(run, 70)} gold</b>. Somewhere, something vast turns toward you.`;
    case 'thinDeck': {
      let removed = 0;
      for (let i = run.deck.length - 1; i >= 0 && removed < 2; i--) {
        if (CARD_CATALOG[run.deck[i].id].rarity === 'starter') { run.deck.splice(i, 1); removed++; }
      }
      return removed ? `Your reflection keeps ${removed} card${removed > 1 ? 's' : ''}. Your deck feels leaner.` : 'Your reflection has nothing left to take.';
    }
    case 'shatterPool': {
      const id = rollPotionId(rng);
      gainPotion(run, id);
      return `Shards of mirror-water: a <b>${POTION_CATALOG[id].name}</b> and <b>${goldWithBonuses(run, 25)} gold</b>.`;
    }
    default: return 'You sail on, the chart unchanged.';
  }
}

export function restHealAmount(run) { return Math.round(run.maxHp * 0.3); }
export function applyRestHeal(run) {
  const healed = Math.min(restHealAmount(run), run.maxHp - run.hp);
  run.hp += healed;
  return healed;
}
