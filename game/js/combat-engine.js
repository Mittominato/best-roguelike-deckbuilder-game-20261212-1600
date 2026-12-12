// Pure turn-based combat rules for Ember & Tide — no DOM, no rendering.
// The browser UI animates the event list each action returns, and the
// headless balance bot plays full runs through these exact functions.
//
// Turn shape: player draws 5, gains 3 energy, plays cards; ending the turn
// discards the hand, then each enemy executes its telegraphed intent.
// Venom ticks at the start of its owner's turn; Weak/Exposed wear off at
// the end of their owner's turn; Block expires at the start of a turn.

import { ENEMY_CATALOG, resolveCard, cardNeedsTarget } from './card-catalog.js';

export function makeFighterStatuses() {
  return { might: 0, guard: 0, thorns: 0, regen: 0, weak: 0, exposed: 0, venom: 0 };
}

export function relicAmount(run, hook) {
  let total = 0;
  for (const id of run.relics) {
    // hook amounts live in the catalog; run-state stamps them onto run.relicHooks
    if (run.relicHooks && run.relicHooks[id] && run.relicHooks[id].hook === hook) {
      total += run.relicHooks[id].amount;
    }
  }
  return total;
}
export function hasRelicHook(run, hook) { return relicAmount(run, hook) > 0; }

function scaleEnemyHp(baseHp, floor, def) {
  // Elites and the boss are already tuned; only reef creatures grow much.
  const growth = def && def.boss ? 0.004 : def && def.elite ? 0.012 : 0.03;
  return Math.round(baseHp * (1 + Math.max(0, floor - 1) * growth));
}
function scaleEnemyDamage(baseDmg, floor) {
  return baseDmg + Math.floor(Math.max(0, floor - 1) / 5);
}

export function spawnEnemy(catalogId, rng, floor) {
  const def = ENEMY_CATALOG[catalogId];
  const hp = scaleEnemyHp(def.hp, floor, def) + rng.nextInt(-2, 3);
  const enemy = {
    catalogId, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, statuses: makeFighterStatuses(),
    moveIndex: rng.nextInt(0, def.moves.length - 1), intent: null,
    summonsLeft: def.boss ? 2 : 0,
  };
  enemy.intent = def.moves[enemy.moveIndex];
  return enemy;
}

export function startCombat(run, enemyCatalogIds, rng, floor) {
  const player = {
    hp: run.hp, maxHp: run.maxHp, block: relicAmount(run, 'startBlock'),
    statuses: makeFighterStatuses(),
    powers: { drawPerTurn: 0, energyPerTurn: 0 },
    energy: 0, maxEnergy: 3,
    drawPile: rng.shuffleInPlace(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
  };
  player.statuses.might += relicAmount(run, 'startMight');
  player.statuses.thorns += relicAmount(run, 'startThorns');
  const combat = {
    run, rng, floor, player, turn: 0, over: false, won: false,
    enemies: enemyCatalogIds.map((id) => spawnEnemy(id, rng, floor)),
    firstAttackUsed: false, log: [], cardsPlayed: 0,
  };
  const startVenom = relicAmount(run, 'startVenomAll');
  if (startVenom) for (const e of combat.enemies) e.statuses.venom += startVenom;
  pushLog(combat, `⚔ <b>${combat.enemies.map((e) => e.name).join(' & ')}</b> blocks the channel!`);
  beginPlayerTurn(combat, []);
  return combat;
}

export function pushLog(combat, html) {
  combat.log.unshift(html);
  if (combat.log.length > 7) combat.log.length = 7;
}

function drawCards(combat, count, events) {
  const p = combat.player;
  for (let i = 0; i < count; i++) {
    if (p.drawPile.length === 0) {
      if (p.discardPile.length === 0) break;
      p.drawPile = combat.rng.shuffleInPlace(p.discardPile.splice(0));
      events.push({ type: 'reshuffle' });
    }
    if (p.hand.length >= 10) break;
    p.hand.push(p.drawPile.pop());
  }
}

export function beginPlayerTurn(combat, events) {
  const p = combat.player;
  combat.turn += 1;
  // Block expires (Anchor Charm keeps half), venom ticks, regen mends.
  const retain = relicAmount(combat.run, 'blockRetain');
  p.block = retain ? Math.floor(p.block * retain) : 0;
  if (p.statuses.venom > 0) {
    damagePlayer(combat, p.statuses.venom, events, 'venom');
    p.statuses.venom -= 1;
  }
  if (p.statuses.regen > 0 && p.hp > 0) {
    healPlayer(combat, p.statuses.regen, events);
  }
  p.energy = p.maxEnergy + p.powers.energyPerTurn;
  if (combat.turn === 1) p.energy += relicAmount(combat.run, 'firstTurnEnergy');
  let draw = 5 + p.powers.drawPerTurn;
  if (combat.turn === 1) draw += relicAmount(combat.run, 'firstTurnDraw');
  drawCards(combat, draw, events);
  checkCombatEnd(combat, events);
}

export function healPlayer(combat, amount, events) {
  const p = combat.player;
  const healed = Math.min(amount, p.maxHp - p.hp);
  p.hp += healed;
  if (healed > 0) events.push({ type: 'heal', target: 'player', amount: healed });
  return healed;
}

export function damagePlayer(combat, rawAmount, events, source = 'attack') {
  const p = combat.player;
  let amount = rawAmount;
  if (source === 'attack' && p.statuses.exposed > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(p.block, amount);
  p.block -= blocked;
  const lost = amount - blocked;
  p.hp -= lost;
  events.push({ type: 'damage', target: 'player', amount: lost, blocked, source });
  if (p.hp <= 0) {
    const revive = relicAmount(combat.run, 'revive');
    if (revive && !combat.run.reviveUsed) {
      combat.run.reviveUsed = true;
      p.hp = Math.max(1, Math.round(p.maxHp * revive));
      events.push({ type: 'revive', target: 'player', amount: p.hp });
      pushLog(combat, '❧ The <b>Phoenix Feather</b> burns — you rise from the tide!');
    }
  }
  return lost;
}

function damageEnemy(combat, enemy, rawAmount, events, source = 'attack') {
  let amount = rawAmount;
  if (source === 'attack' && enemy.statuses.exposed > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const lost = amount - blocked;
  enemy.hp -= lost;
  events.push({ type: 'damage', target: enemy, amount: lost, blocked, source });
  // The Mother of Tides calls her children at two-thirds and one-third health.
  if (enemy.boss && enemy.hp > 0 && enemy.summonsLeft > 0 && combat.enemies.filter((e) => e.hp > 0).length < 3) {
    const threshold = enemy.summonsLeft === 2 ? 0.66 : 0.33;
    if (enemy.hp <= enemy.maxHp * threshold) {
      enemy.summonsLeft -= 1;
      const child = spawnEnemy('lanternEel', combat.rng, combat.floor);
      combat.enemies.push(child);
      events.push({ type: 'summon', target: child });
      pushLog(combat, '🌊 The <b>Mother of Tides</b> calls a Lantern Eel to her side!');
    }
  }
  if (enemy.hp <= 0 && !enemy.countedDead) {
    enemy.countedDead = true;
    events.push({ type: 'enemyDown', target: enemy });
    pushLog(combat, `✦ <b>${enemy.name}</b> sinks beneath the waves.`);
  }
  return lost;
}

export function livingEnemies(combat) { return combat.enemies.filter((e) => e.hp > 0); }

export function checkCombatEnd(combat, events) {
  if (combat.over) return;
  if (combat.player.hp <= 0) {
    combat.over = true; combat.won = false;
    events.push({ type: 'defeat' });
  } else if (livingEnemies(combat).length === 0) {
    combat.over = true; combat.won = true;
    events.push({ type: 'victory' });
  }
}

export function cardPlayable(combat, handIndex) {
  const instance = combat.player.hand[handIndex];
  if (!instance || combat.over) return false;
  const card = resolveCard(instance);
  if (card.cost === 'X') return combat.player.energy > 0;
  return combat.player.energy >= card.cost;
}

export function playCard(combat, handIndex, targetEnemy, events = []) {
  const p = combat.player;
  const instance = p.hand[handIndex];
  if (!instance || combat.over) return events;
  const card = resolveCard(instance);
  const fx = card.fx;
  let energySpent = 0;
  if (card.cost === 'X') { energySpent = p.energy; p.energy = 0; }
  else {
    if (p.energy < card.cost) return events;
    p.energy -= card.cost; energySpent = card.cost;
  }
  p.hand.splice(handIndex, 1);
  combat.cardsPlayed += 1;
  combat.run.stats.cardsPlayed += 1;
  events.push({ type: 'cardPlayed', card, target: targetEnemy || null });
  pushLog(combat, `You play <b>${card.name}</b>.`);

  const targets = fx.allEnemies ? livingEnemies(combat)
    : (cardNeedsTarget(card) ? [targetEnemy].filter((e) => e && e.hp > 0) : []);
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (const enemy of targets) {
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        let dmg = fx.dmg + p.statuses.might;
        if (fx.perEnergy) dmg = fx.dmg * energySpent + p.statuses.might;
        if (fx.bonusVsExposed && enemy.statuses.exposed > 0) dmg += fx.bonusVsExposed;
        if (!combat.firstAttackUsed && card.type === 'attack') {
          dmg += relicAmount(combat.run, 'firstAttackBonus');
        }
        if (p.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
        damageEnemy(combat, enemy, Math.max(0, dmg), events);
      }
    }
    if (card.type === 'attack') combat.firstAttackUsed = true;
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (fx.venom) { enemy.statuses.venom += fx.venom; events.push({ type: 'status', target: enemy, status: 'venom', amount: fx.venom }); }
    if (fx.weak) { enemy.statuses.weak += fx.weak; events.push({ type: 'status', target: enemy, status: 'weak', amount: fx.weak }); }
    if (fx.exposed) { enemy.statuses.exposed += fx.exposed; events.push({ type: 'status', target: enemy, status: 'exposed', amount: fx.exposed }); }
  }
  if (fx.block) {
    const gained = fx.block + p.statuses.guard;
    p.block += gained;
    events.push({ type: 'block', target: 'player', amount: gained });
  }
  if (fx.draw) drawCards(combat, fx.draw, events);
  if (fx.energy) { p.energy += fx.energy; events.push({ type: 'energy', amount: fx.energy }); }
  if (fx.might) { p.statuses.might += fx.might; events.push({ type: 'status', target: 'player', status: 'might', amount: fx.might }); }
  if (fx.guard) { p.statuses.guard += fx.guard; events.push({ type: 'status', target: 'player', status: 'guard', amount: fx.guard }); }
  if (fx.thorns) { p.statuses.thorns += fx.thorns; events.push({ type: 'status', target: 'player', status: 'thorns', amount: fx.thorns }); }
  if (fx.regen) { p.statuses.regen += fx.regen; events.push({ type: 'status', target: 'player', status: 'regen', amount: fx.regen }); }
  if (fx.heal) healPlayer(combat, fx.heal, events);
  if (fx.power) { p.powers[fx.power] += fx.amount; events.push({ type: 'power', power: fx.power, amount: fx.amount }); }

  if (card.type === 'power') { /* powers stay in play, never discarded */ }
  else if (fx.exhaust) p.exhaustPile.push(instance);
  else p.discardPile.push(instance);
  checkCombatEnd(combat, events);
  return events;
}

export function usePotion(combat, potionId, targetEnemy, events = []) {
  const p = combat.player;
  events.push({ type: 'potionUsed', potionId, target: targetEnemy || null });
  switch (potionId) {
    case 'emberFlask': if (targetEnemy) damageEnemy(combat, targetEnemy, 14, events); break;
    case 'venomPhial': if (targetEnemy) { targetEnemy.statuses.venom += 9; events.push({ type: 'status', target: targetEnemy, status: 'venom', amount: 9 }); } break;
    case 'tideDraught': p.energy += 2; events.push({ type: 'energy', amount: 2 }); break;
    case 'aegisBrew': p.block += 14; events.push({ type: 'block', target: 'player', amount: 14 }); break;
    case 'healingSalve': healPlayer(combat, Math.round(p.maxHp * 0.3), events); break;
    case 'mightTonic': p.statuses.might += 2; events.push({ type: 'status', target: 'player', status: 'might', amount: 2 }); break;
    case 'swiftwater': drawCards(combat, 3, events); break;
  }
  checkCombatEnd(combat, events);
  return events;
}

export function intentDescription(enemy, floor) {
  const move = enemy.intent;
  const dmg = move.dmg ? scaleEnemyDamage(move.dmg, floor) + enemy.statuses.might : 0;
  switch (move.kind) {
    case 'attack': return { icon: '⚔', text: `${move.label} · ${dmg}${move.hits ? '×' + move.hits : ''}`, mood: 'attack' };
    case 'defend': return { icon: '⛨', text: `${move.label} · Block ${move.block}`, mood: 'calm' };
    case 'buff': return { icon: '↑', text: `${move.label} · +${move.might} Might`, mood: 'buff' };
    case 'debuff': return { icon: '☾', text: move.label + (dmg ? ` · ${dmg}` : ''), mood: 'buff' };
    case 'drain': return { icon: '♥', text: `${move.label} · ${dmg}`, mood: 'attack' };
    default: return { icon: '?', text: move.label, mood: 'calm' };
  }
}

function executeEnemyMove(combat, enemy, events) {
  const p = combat.player;
  const move = enemy.intent;
  events.push({ type: 'enemyActs', target: enemy, move });
  const scaled = (base) => {
    let dmg = scaleEnemyDamage(base, combat.floor) + enemy.statuses.might;
    if (enemy.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
    return Math.max(0, dmg);
  };
  if (move.dmg && (move.kind === 'attack' || move.kind === 'drain' || move.kind === 'debuff')) {
    const hits = move.hits || 1;
    for (let h = 0; h < hits && p.hp > 0; h++) {
      damagePlayer(combat, scaled(move.dmg), events);
      if (p.statuses.thorns > 0 && enemy.hp > 0) {
        damageEnemy(combat, enemy, p.statuses.thorns, events, 'thorns');
      }
    }
  }
  if (move.kind === 'drain' && move.heal) {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
    events.push({ type: 'heal', target: enemy, amount: move.heal });
  }
  if (move.block) { enemy.block += move.block; events.push({ type: 'block', target: enemy, amount: move.block }); }
  if (move.might) { enemy.statuses.might += move.might; events.push({ type: 'status', target: enemy, status: 'might', amount: move.might }); }
  if (move.weak) { p.statuses.weak += move.weak; events.push({ type: 'status', target: 'player', status: 'weak', amount: move.weak }); }
  if (move.exposed) { p.statuses.exposed += move.exposed; events.push({ type: 'status', target: 'player', status: 'exposed', amount: move.exposed }); }
  if (move.venom) { p.statuses.venom += move.venom; events.push({ type: 'status', target: 'player', status: 'venom', amount: move.venom }); }
  pushLog(combat, `<b>${enemy.name}</b> uses ${move.label}.`);
  const def = ENEMY_CATALOG[enemy.catalogId];
  enemy.moveIndex = (enemy.moveIndex + 1) % def.moves.length;
  enemy.intent = def.moves[enemy.moveIndex];
}

export function endPlayerTurn(combat, events = []) {
  const p = combat.player;
  if (combat.over) return events;
  p.discardPile.push(...p.hand.splice(0));
  if (p.statuses.weak > 0) p.statuses.weak -= 1;
  if (p.statuses.exposed > 0) p.statuses.exposed -= 1;
  events.push({ type: 'enemyTurn' });
  for (const enemy of [...combat.enemies]) {
    if (combat.over || p.hp <= 0) break;
    if (enemy.hp <= 0) continue;
    enemy.block = 0; // yesterday's shell crumbles before it acts
    if (enemy.statuses.venom > 0) {
      damageEnemy(combat, enemy, enemy.statuses.venom, events, 'venom');
      enemy.statuses.venom -= 1;
      if (enemy.hp <= 0) { checkCombatEnd(combat, events); continue; }
    }
    executeEnemyMove(combat, enemy, events);
    if (enemy.statuses.weak > 0) enemy.statuses.weak -= 1;
    if (enemy.statuses.exposed > 0) enemy.statuses.exposed -= 1;
    checkCombatEnd(combat, events);
  }
  if (!combat.over) {
    events.push({ type: 'playerTurn', turn: combat.turn + 1 });
    beginPlayerTurn(combat, events);
  }
  return events;
}

export function finishCombatIntoRun(combat) {
  const run = combat.run;
  run.hp = Math.max(0, combat.player.hp);
  if (combat.won) {
    const heal = relicAmount(run, 'healAfterFight');
    if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
    run.stats.fightsWon += 1;
  }
  return run;
}
