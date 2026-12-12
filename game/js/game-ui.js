// Screen rendering and input for Ember & Tide. The engine (combat-engine.js
// and run-state.js) owns every rule; this module draws the current screen
// as DOM over the sea canvas, turns clicks/keys into engine calls, and
// animates the event lists the engine returns (damage numbers, shakes,
// particle bursts, synthesised sound).

import {
  CARD_CATALOG, RELIC_CATALOG, POTION_CATALOG, resolveCard,
  describeCardEffects, cardNeedsTarget,
} from './card-catalog.js';
import {
  startCombat, playCard, endPlayerTurn, usePotion, finishCombatIntoRun,
  intentDescription, livingEnemies, cardPlayable,
} from './combat-engine.js';
import {
  newRun, sailToNode, encounterForNode, rollFightRewards, rollTreasureRewards,
  generateShopStock, rollShrineEvent, applyShrineEvent, gainRelic, gainPotion,
  applyRestHeal, restHealAmount, NODE_TYPES, currentFloor,
} from './run-state.js';
import { heroArt, enemyArt } from './fighter-art.js';
import { sfx, ensureAudio, startSeaAmbience, setMuted, isMuted } from './audio-synth.js';
import { burstParticles, emberTrail, venomSplash, seaSpray, goldSparkle } from './sea-canvas.js';

const STATUS_LABELS = {
  might: ['✦ Might', 'good'], guard: ['⛨ Guard', 'good'], thorns: ['◎ Thorns', 'good'],
  regen: ['✚ Regen', 'good'], weak: ['↓ Weak', 'bad'], exposed: ['◎ Exposed', 'bad'],
  venom: ['☠ Venom', 'bad'],
};

export class EmberTideGame {
  constructor(rootEl) {
    this.root = rootEl;
    this.screen = 'title';
    this.run = null;
    this.combat = null;
    this.node = null;
    this.pickedCardIndex = null;
    this.pickedPotionSlot = null;
    this.overlay = null; // 'deck' | 'pause' | 'upgrade' | 'remove'
    this.reward = null;
    this.shop = null;
    this.event = null;
    this.eventOutcome = null;
    this.treasure = null;
    this.inputLocked = false;
    this.mood = 'sea';
    this.seedDraft = 'leviathan-' + Math.floor(100 + Math.random() * 900);
    this.bindKeyboard();
  }

  // ---------- shared chrome ----------
  topBarHtml() {
    if (!this.run) return '';
    const run = this.run;
    const hp = this.combat && !this.combat.over ? this.combat.player.hp : run.hp;
    const maxHp = this.combat && !this.combat.over ? this.combat.player.maxHp : run.maxHp;
    const relics = run.relics.map((id) => {
      const def = RELIC_CATALOG[id];
      return `<div class="relic" title="${def.name}: ${def.text}">${def.glyph}</div>`;
    }).join('');
    const potions = run.potions.map((id, i) => id
      ? `<div class="potion full" data-potion="${i}" title="${POTION_CATALOG[id].name}: ${POTION_CATALOG[id].text} (click in combat to use)">${POTION_CATALOG[id].glyph}</div>`
      : '<div class="potion empty">·</div>').join('');
    return `<div class="topbar">
      <div class="brand">🔥 Ember &amp; Tide</div>
      <div class="stat hpwrap"><span>♥</span><div class="hpbar" style="flex:1">
        <div class="hpfill" style="width:${Math.max(0, (hp / maxHp) * 100)}%"></div>
        <div class="hptext">${hp} / ${maxHp}</div></div></div>
      <div class="stat">◎ <span>${run.gold}</span> <small>gold</small></div>
      <div class="stat">🂡 <span>${run.deck.length}</span> <small>deck</small></div>
      <div class="stat">⚓ <span>Floor ${Math.max(1, currentFloor(run))}/15</span></div>
      <div style="display:flex;gap:6px">${potions}</div>
      <div class="relicrow">${relics}</div>
      <button class="iconbtn" data-action="deck">Deck (D)</button>
      <button class="iconbtn" data-action="pause">☰</button>
    </div>`;
  }

  cardHtml(instance, { keyHint = null, extraClass = '', dataAttr = '' } = {}) {
    const card = resolveCard(instance);
    const afford = this.screen !== 'combat' || !this.combat || card.cost === 'X'
      ? true : this.combat.player.energy >= card.cost;
    return `<button class="card ${card.type} ${card.rarity} ${afford ? '' : 'unaffordable'} ${extraClass}" ${dataAttr}
      aria-label="${card.name}, cost ${card.cost}">
      <span class="cost">${card.cost}</span>
      <span class="cname">${card.name}</span>
      <span class="ctype">${card.type}</span>
      <span class="cart">${card.glyph}</span>
      <span class="ctext">${describeCardEffects(card)}</span>
      <span class="crarity">${card.rarity}</span>
      ${keyHint !== null ? `<span class="keyhint">[${keyHint}]</span>` : ''}
    </button>`;
  }

  statusChipsHtml(statuses) {
    return Object.entries(statuses)
      .filter(([, v]) => v > 0)
      .map(([key, v]) => `<span class="chip ${STATUS_LABELS[key][1]}">${STATUS_LABELS[key][0]} ${v}</span>`)
      .join('');
  }

  render() {
    const screens = {
      title: () => this.titleHtml(), map: () => this.mapHtml(),
      combat: () => this.combatHtml(), reward: () => this.rewardHtml(),
      shop: () => this.shopHtml(), rest: () => this.restHtml(),
      event: () => this.eventHtml(), treasure: () => this.treasureHtml(),
      victory: () => this.endHtml(true), defeat: () => this.endHtml(false),
    };
    this.root.innerHTML = this.topBarHtml() + screens[this.screen]() + this.overlayHtml();
    this.bindScreenEvents();
  }

  overlayHtml() {
    if (!this.overlay) return '';
    if (this.overlay === 'pause') {
      return `<div class="dim"><div class="panel pausebox"><h2>⚓ Paused</h2><div class="col">
        <button class="bigbtn" data-action="resume">Resume the voyage</button>
        <button class="ghostbtn" data-action="mute">${isMuted() ? '🔊 Unmute sound' : '🔇 Mute sound'} (M)</button>
        <button class="ghostbtn" data-action="restart-seed">Restart this seed</button>
        <button class="ghostbtn" data-action="quit-title">Abandon run → Title</button>
        <p style="color:#9fc6cf;font-size:15px;line-height:1.55">Click a card, then an enemy.<br>
        Keys 1–9 pick cards · Enter ends turn · D deck · Esc pause</p>
      </div></div></div>`;
    }
    const titles = { deck: `🂡 Your Deck (${this.run.deck.length} cards)`,
      upgrade: '♨ Choose a card to upgrade', remove: '◎ Choose a card to remove forever' };
    const cards = this.run.deck.map((instance, i) =>
      this.cardHtml(instance, { dataAttr: `data-deck-pick="${i}"` })).join('');
    return `<div class="dim"><div class="panel" style="width:1120px;max-height:640px;padding:24px 10px 10px">
      <h2 class="screen-title" style="font-size:32px">${titles[this.overlay]}</h2>
      <div class="deckgrid">${cards}</div>
      <div style="text-align:center;padding:8px"><button class="ghostbtn" data-action="close-overlay">Close (Esc)</button></div>
    </div></div>`;
  }

  // ---------- title ----------
  titleHtml() {
    return `<div class="title-wrap">
      <h1 class="game-title">EMBER <span class="amp">&amp;</span> TIDE</h1>
      <div class="game-sub">— The Drowned Atlas —</div>
      <p class="title-blurb">You are the last chart-keeper of a drowned archipelago. Draft a deck of
        ember-spells, sail a branching chart of reefs, wrecks, markets and shrines, read every
        creature's intent — and face the <b>Mother of Tides</b> at floor 15. Death is permanent;
        the chart is seeded, so every voyage can be shared and replayed.</p>
      <div class="title-actions">
        <button class="bigbtn" data-action="start-run">⚓ Set Sail</button>
        <button class="ghostbtn" data-action="daily-seed">☀ Daily Chart</button>
      </div>
      <div class="seedbox"><label for="seed">Chart seed</label>
        <input id="seed" value="${this.seedDraft}" maxlength="32" autocomplete="off">
        <span>same seed = same archipelago</span></div>
      <div class="howto">
        <div class="panel"><b>⚔ Fight with a deck</b>Draw 5 cards, spend 3 ⚡ each turn.
          Enemies telegraph their intent above their heads — block, weaken, poison or burst them down.</div>
        <div class="panel"><b>🗺 Choose your route</b>Elites guard relics, markets sell power,
          shrines mend or reforge. Every floor is a choice; HP does not refill between fights.</div>
        <div class="panel"><b>✦ Grow stronger</b>Draft 1 of 3 cards after each victory, stack relics
          and potions, upgrade at shrines — then drown the Mother of Tides, or join her.</div>
      </div>
    </div>`;
  }

  // ---------- map ----------
  mapHtml() {
    const run = this.run;
    const nodeX = (node) => 170 + node.x * 790;
    const nodeY = (node) => 630 - (node.row - 1) * 38.5;
    let lines = '';
    for (const row of run.map.rows) for (const node of row) {
      for (const nextId of node.next) {
        const target = run.map.byId[nextId];
        const active = node.id === run.currentNodeId || (node.visited && target.visited);
        lines += `<line x1="${nodeX(node)}" y1="${nodeY(node)}" x2="${nodeX(target)}" y2="${nodeY(target)}"
          stroke="${active ? '#ffd166' : 'rgba(159,198,207,.4)'}" stroke-width="${active ? 4 : 2.5}"
          stroke-dasharray="${active ? '0' : '7 7'}"/>`;
      }
    }
    const nodes = run.map.rows.flat().map((node) => {
      const def = NODE_TYPES[node.type];
      const reachable = run.reachableIds.includes(node.id);
      const classes = ['mapnode', node.type, node.visited ? 'done' : '',
        node.id === run.currentNodeId ? 'here' : '', reachable ? 'reachable' : ''].join(' ');
      return `<button class="${classes}" style="left:${nodeX(node)}px;top:${nodeY(node)}px"
        ${reachable ? `data-sail="${node.id}"` : 'disabled'} title="Floor ${node.row}: ${def.label}">
        <span>${def.glyph}</span><small>${node.type === 'boss' ? 'BOSS' : def.label.split(' ')[0]}</small></button>`;
    }).join('');
    const legend = Object.entries(NODE_TYPES)
      .map(([, def]) => `<div>${def.glyph} <b>${def.label}</b></div>`).join('');
    return `<div class="mapwrap">
      <svg width="1280" height="720" style="position:absolute;inset:0">${lines}</svg>
      <div class="maphead"><h2 class="screen-title" style="font-size:32px;text-align:left">🗺 The Drowned Atlas</h2>
        <p class="screen-sub" style="text-align:left">Seed “${run.seedText}” · choose a glowing island to sail to</p></div>
      ${nodes}
      <div class="panel maplegend">${legend}<div style="color:#9fc6cf;font-size:13px;margin-top:4px">Floor 15 ends the run —<br>one way or the other.</div></div>
    </div>`;
  }

  // ---------- combat ----------
  fighterHtml({ name, art, hp, maxHp, block, statuses, x, intent = null, enemyIndex = null, boss = false }) {
    const targetable = enemyIndex !== null && (this.pickedCardIndex !== null || this.pickedPotionSlot !== null) && hp > 0;
    return `<div class="fighter ${targetable ? 'targetable' : ''}" data-fighter="${enemyIndex === null ? 'player' : enemyIndex}"
      style="left:${x}px;top:${boss ? 92 : 116}px;${boss ? 'transform:scale(1.22)' : ''}">
      ${intent ? `<div class="intent ${intent.mood === 'attack' ? '' : intent.mood}">${intent.icon} ${intent.text}</div>` : ''}
      <div class="art">${art}</div>
      <div class="name">${name}</div>
      <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, (hp / maxHp) * 100)}%"></div>
        <div class="hptext">♥ ${Math.max(0, hp)} / ${maxHp}</div></div>
      ${block > 0 ? `<div class="blockbadge">⛨ ${block}</div>` : ''}
      <div class="statusrow">${this.statusChipsHtml(statuses)}</div>
    </div>`;
  }

  combatHtml() {
    const combat = this.combat, p = combat.player;
    const enemies = combat.enemies;
    const xs = enemies.length === 1 ? [880] : enemies.length === 2 ? [665, 945] : [565, 800, 1035];
    const enemyHtml = enemies.map((enemy, i) => enemy.hp <= 0 ? '' : this.fighterHtml({
      name: enemy.name + (enemy.elite ? ' ♜' : ''), art: enemyArt(enemy.art),
      hp: enemy.hp, maxHp: enemy.maxHp, block: enemy.block, statuses: enemy.statuses,
      x: xs[i], intent: intentDescription(enemy, combat.floor), enemyIndex: i, boss: enemy.boss,
    })).join('');
    const heroHtml = this.fighterHtml({
      name: 'The Chart-Keeper', art: heroArt(), hp: p.hp, maxHp: p.maxHp,
      block: p.block, statuses: p.statuses, x: 292,
    });
    const hand = p.hand.map((instance, i) => {
      const tilt = (i - (p.hand.length - 1) / 2) * 3.2;
      const lift = Math.abs(i - (p.hand.length - 1) / 2) * 7;
      return this.cardHtml(instance, {
        keyHint: i + 1,
        extraClass: this.pickedCardIndex === i ? 'picked' : '',
        dataAttr: `data-hand="${i}" style="transform:rotate(${tilt}deg) translateY(${lift}px)"`,
      });
    }).join('');
    const prompt = this.pickedCardIndex !== null
      ? '⚔ Choose an enemy to strike — or press Esc to put the card back'
      : this.pickedPotionSlot !== null
        ? '🧪 Choose an enemy for the potion — or press Esc'
        : combat.turn === 1 && combat.cardsPlayed === 0
          ? 'Click a card to play it. The badge above each enemy is its next move — plan around it!'
          : '';
    return `<div class="arena">${heroHtml}${enemyHtml}</div>
      <div class="panel combat-log">${combat.log.map((line) => `<div>${line}</div>`).join('')}</div>
      <div class="promptline">${prompt}</div>
      <div class="handzone">
        <div class="energyorb"><span class="enum">${p.energy}<span style="font-size:24px">/${p.maxEnergy + p.powers.energyPerTurn}</span></span><span class="elab">⚡ ENERGY</span></div>
        <button class="pilebtn" id="drawpile" data-action="show-pile" data-pile="draw">DRAW PILE<span class="pnum">${p.drawPile.length}</span></button>
        <div class="hand">${hand}</div>
        <button class="pilebtn" id="discardpile" data-action="show-pile" data-pile="discard">DISCARD<span class="pnum">${p.discardPile.length}</span></button>
        <div class="endturn"><button class="bigbtn" data-action="end-turn">End Turn ⏎</button></div>
      </div>`;
  }

  // ---------- reward / treasure ----------
  rewardHtml() {
    const r = this.reward;
    const cards = r.cards.map((id, i) =>
      this.cardHtml({ id, upgraded: false }, { dataAttr: `data-reward-card="${i}"` })).join('');
    const extras = [
      r.gold ? `◎ <b>+${r.gold} gold</b>` : '',
      r.relic ? `${RELIC_CATALOG[r.relic].glyph} Relic: <b>${RELIC_CATALOG[r.relic].name}</b> — ${RELIC_CATALOG[r.relic].text}` : '',
      r.potion ? `${POTION_CATALOG[r.potion].glyph} Potion: <b>${POTION_CATALOG[r.potion].name}</b>` : '',
    ].filter(Boolean).join(' &nbsp;·&nbsp; ');
    return `<div class="screen" style="padding-top:36px">
      <h2 class="screen-title">✦ Victory — Draft a Card</h2>
      <p class="screen-sub">${extras}</p>
      <div class="choice-row">${cards}</div>
      <div style="text-align:center;margin-top:34px">
        <button class="ghostbtn" data-action="skip-reward">Skip — keep the deck lean</button></div>
    </div>`;
  }

  treasureHtml() {
    const t = this.treasure;
    return `<div class="screen" style="padding-top:90px;text-align:center">
      <div style="font-size:96px">✦</div>
      <h2 class="screen-title">A Sunken Cache!</h2>
      <p class="screen-sub" style="font-size:21px;line-height:1.7">◎ <b>+${t.gold} gold</b>
      ${t.relic ? `<br>${RELIC_CATALOG[t.relic].glyph} <b>${RELIC_CATALOG[t.relic].name}</b> — ${RELIC_CATALOG[t.relic].text}` : ''}</p>
      <div style="margin-top:36px"><button class="bigbtn" data-action="back-to-map">Sail On ⚓</button></div>
    </div>`;
  }

  // ---------- shop ----------
  shopHtml() {
    const shop = this.shop, run = this.run;
    const cardItems = shop.cards.map((item, i) => `<div class="shopitem ${item.sold ? 'sold' : ''}">
      ${this.cardHtml({ id: item.id, upgraded: false }, { dataAttr: `data-shop-card="${i}"` })}
      <div class="price">◎ ${item.price} gold</div></div>`).join('');
    const relicItem = shop.relic ? `<div class="panel" style="text-align:center">
      <div style="font-size:44px">${RELIC_CATALOG[shop.relic.id].glyph}</div>
      <b>${RELIC_CATALOG[shop.relic.id].name}</b><br>${RELIC_CATALOG[shop.relic.id].text}<br>
      <button class="ghostbtn" style="margin-top:10px" data-action="buy-relic" ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>
      ${shop.relic.sold ? 'Sold' : `Buy · ◎ ${shop.relic.price}`}</button></div>` : '';
    const potionItems = shop.potions.map((item, i) => `<div class="panel" style="text-align:center">
      <div style="font-size:36px">${POTION_CATALOG[item.id].glyph}</div>
      <b>${POTION_CATALOG[item.id].name}</b><br>${POTION_CATALOG[item.id].text}<br>
      <button class="ghostbtn" style="margin-top:8px" data-action="buy-potion" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
      ${item.sold ? 'Sold' : `Buy · ◎ ${item.price}`}</button></div>`).join('');
    return `<div class="screen" style="padding-top:26px">
      <h2 class="screen-title">◎ The Market Raft</h2>
      <p class="screen-sub">“Fine wares, chart-keeper. No refunds, no questions.” · You carry <b>◎ ${run.gold} gold</b></p>
      <div class="shopgrid"><div style="display:flex;gap:18px">${cardItems}</div>
        <div class="shopside">${relicItem}${potionItems}
          <div class="panel" style="text-align:center"><b>✂ Card Removal</b><br>
            The merchant burns one card from your deck forever.<br>
            <button class="ghostbtn" style="margin-top:8px" data-action="buy-removal"
              ${shop.removalUsed || run.gold < shop.removalPrice ? 'disabled' : ''}>
              ${shop.removalUsed ? 'Used' : `Remove · ◎ ${shop.removalPrice}`}</button></div>
        </div></div>
      <div style="text-align:center;margin-top:26px"><button class="bigbtn" data-action="back-to-map">Leave the Raft ⚓</button></div>
    </div>`;
  }

  // ---------- rest / event ----------
  restHtml() {
    const run = this.run;
    return `<div class="screen" style="padding-top:52px">
      <h2 class="screen-title">♨ Ember Shrine</h2>
      <p class="screen-sub">A sheltered cove, a steady flame. Choose one blessing before you sail on.</p>
      <div class="restopts">
        <button class="panel restopt" data-action="rest-heal"><div class="ricon">✚</div>
          <h3>Rest &amp; Mend</h3>Heal <b>${restHealAmount(run)} HP</b> (30% of Max)<br>
          <span style="color:#9fc6cf">Currently ${run.hp} / ${run.maxHp} HP</span></button>
        <button class="panel restopt" data-action="rest-upgrade"><div class="ricon">♨</div>
          <h3>Reforge a Card</h3>Upgrade one card in your deck<br>
          <span style="color:#9fc6cf">Upgraded cards hit harder, block more, cost less</span></button>
      </div>
    </div>`;
  }

  eventHtml() {
    const ev = this.event;
    if (this.eventOutcome) {
      return `<div class="screen" style="padding-top:64px">
        <div class="panel eventbox"><h2>${ev.glyph} ${ev.title}</h2>
          <p style="text-align:center">${this.eventOutcome}</p>
          <div style="text-align:center;margin-top:28px"><button class="bigbtn" data-action="back-to-map">Sail On ⚓</button></div>
        </div></div>`;
    }
    const options = ev.options.map((option, i) => {
      const afford = !option.needsGold || this.run.gold >= option.needsGold;
      return `<button class="ghostbtn" data-event-option="${i}" ${afford ? '' : 'disabled'}>
        ${option.label}<small>${option.detail}${afford ? '' : ' (not enough gold)'}</small></button>`;
    }).join('');
    return `<div class="screen" style="padding-top:48px">
      <div class="panel eventbox"><h2>${ev.glyph} ${ev.title}</h2><p>${ev.text}</p>
        <div class="eventopts">${options}</div></div>
    </div>`;
  }

  // ---------- end screens ----------
  endHtml(won) {
    const run = this.run, s = run.stats;
    const minutes = Math.max(1, Math.round((Date.now() - s.startedAt) / 60000));
    return `<div class="endscreen">
      <h1>${won ? '☀ THE ATLAS IS WHOLE' : '🌊 CLAIMED BY THE TIDE'}</h1>
      <p class="flavour">${won
        ? 'The Mother of Tides sinks into a calm, ordinary sea. Islands rise, lamps relight, and your chart — every reef, shrine and narrow escape — becomes the map the next keeper sails by.'
        : `Your lantern gutters out on floor ${Math.max(1, currentFloor(run))}. The tide keeps your chart… but a new seed is a new sea, and the next keeper is already casting off.`}</p>
      <div class="statgrid">
        <div class="panel"><span class="snum">${s.floorsClimbed}/15</span><span class="slab">Floors sailed</span></div>
        <div class="panel"><span class="snum">${s.fightsWon}</span><span class="slab">Fights won</span></div>
        <div class="panel"><span class="snum">${s.elitesSlain}</span><span class="slab">Elites slain</span></div>
        <div class="panel"><span class="snum">${run.deck.length}</span><span class="slab">Cards drafted</span></div>
        <div class="panel"><span class="snum">${run.relics.length}</span><span class="slab">Relics held</span></div>
        <div class="panel"><span class="snum">${minutes}m</span><span class="slab">Voyage time</span></div>
      </div>
      <p style="margin-top:20px;color:#9fc6cf;font-size:16px">Seed “${run.seedText}” · ${s.cardsPlayed} cards played · ◎ ${s.goldEarned} gold earned</p>
      <div style="display:flex;gap:16px;margin-top:26px">
        <button class="bigbtn" data-action="play-again">⚓ New Voyage</button>
        <button class="ghostbtn" data-action="quit-title">Title Screen</button>
      </div>
    </div>`;
  }

  // ---------- flow ----------
  startRun(seedText) {
    ensureAudio(); startSeaAmbience();
    this.run = newRun(seedText || this.seedDraft);
    this.combat = null; this.overlay = null;
    this.screen = 'map'; this.mood = 'map';
    sfx.sail();
    this.render();
  }

  enterNode(nodeId) {
    const node = sailToNode(this.run, nodeId);
    this.node = node;
    sfx.sail();
    if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
      this.combat = startCombat(this.run, encounterForNode(this.run, node), this.run.rng, node.row);
      this.screen = 'combat';
      this.mood = node.type === 'boss' ? 'boss' : 'sea';
      this.pickedCardIndex = null; this.pickedPotionSlot = null;
      this.render();
      this.showTurnBanner(node.type === 'boss' ? '🌊 MOTHER OF TIDES' : node.type === 'elite' ? '♜ ELITE' : `⚔ Floor ${node.row}`);
    } else if (node.type === 'shop') {
      this.shop = generateShopStock(this.run);
      this.screen = 'shop'; this.mood = 'sea'; this.render();
    } else if (node.type === 'rest') {
      this.screen = 'rest'; this.mood = 'sea'; this.render();
    } else if (node.type === 'event') {
      this.event = rollShrineEvent(this.run);
      this.eventOutcome = null;
      this.screen = 'event'; this.mood = 'sea'; this.render();
    } else if (node.type === 'treasure') {
      this.treasure = rollTreasureRewards(this.run);
      if (this.treasure.relic) gainRelic(this.run, this.treasure.relic);
      this.screen = 'treasure'; this.mood = 'sea';
      sfx.coin(); this.render();
      goldSparkle(640, 300);
    }
  }

  backToMap() {
    this.combat = null; this.overlay = null;
    this.screen = 'map'; this.mood = 'map';
    this.render();
  }

  finishFight() {
    const combat = this.combat, node = this.node;
    finishCombatIntoRun(combat);
    if (!combat.won) {
      this.run.over = true; this.screen = 'defeat'; this.mood = 'boss';
      sfx.defeat(); this.render();
      return;
    }
    if (node.type === 'boss') {
      this.run.won = true; this.screen = 'victory'; this.mood = 'map';
      sfx.victory(); this.render();
      return;
    }
    if (node.type === 'elite') this.run.stats.elitesSlain += 1;
    this.reward = rollFightRewards(this.run, node);
    if (this.reward.relic) { gainRelic(this.run, this.reward.relic); sfx.relic(); }
    if (this.reward.potion && !gainPotion(this.run, this.reward.potion)) this.reward.potion = null;
    this.combat = null;
    this.screen = 'reward'; this.mood = 'sea';
    sfx.victory(); sfx.coin();
    this.render();
  }

  // ---------- combat actions ----------
  tryPickCard(handIndex) {
    if (this.inputLocked || this.screen !== 'combat' || this.overlay) return;
    const instance = this.combat.player.hand[handIndex];
    if (!instance) return;
    if (!cardPlayable(this.combat, handIndex)) { sfx.blocked(); return; }
    const card = resolveCard(instance);
    ensureAudio();
    if (cardNeedsTarget(card)) {
      const alive = livingEnemies(this.combat);
      if (alive.length === 1) { this.commitCard(handIndex, alive[0]); return; }
      this.pickedCardIndex = this.pickedCardIndex === handIndex ? null : handIndex;
      this.pickedPotionSlot = null;
      sfx.cardPick();
      this.render();
    } else {
      this.commitCard(handIndex, null);
    }
  }

  commitCard(handIndex, targetEnemy) {
    this.pickedCardIndex = null;
    const events = playCard(this.combat, handIndex, targetEnemy, []);
    sfx.cardPlay();
    this.render();
    this.animateEvents(events);
    if (this.combat.over) this.scheduleFinishFight();
  }

  commitEndTurn() {
    if (this.inputLocked || this.screen !== 'combat' || this.combat.over) return;
    this.pickedCardIndex = null; this.pickedPotionSlot = null;
    this.inputLocked = true;
    const events = endPlayerTurn(this.combat, []);
    this.render();
    this.animateEvents(events, true);
    const wait = this.combat.over ? 1100 : 950;
    setTimeout(() => {
      this.inputLocked = false;
      if (this.combat && this.combat.over) this.finishFight();
      else if (this.screen === 'combat') { sfx.turnStart(); this.render(); }
    }, wait);
  }

  scheduleFinishFight() {
    this.inputLocked = true;
    setTimeout(() => { this.inputLocked = false; this.finishFight(); }, 1150);
  }

  tryUsePotion(slot) {
    if (this.screen !== 'combat' || this.inputLocked || this.overlay) return;
    const potionId = this.run.potions[slot];
    if (!potionId) return;
    ensureAudio();
    if (POTION_CATALOG[potionId].needsTarget && livingEnemies(this.combat).length > 1) {
      this.pickedPotionSlot = this.pickedPotionSlot === slot ? null : slot;
      this.pickedCardIndex = null;
      sfx.cardPick(); this.render();
      return;
    }
    this.commitPotion(slot, livingEnemies(this.combat)[0] || null);
  }

  commitPotion(slot, targetEnemy) {
    const potionId = this.run.potions[slot];
    this.run.potions[slot] = null;
    this.pickedPotionSlot = null;
    const events = usePotion(this.combat, potionId, targetEnemy, []);
    sfx.potion();
    this.render();
    this.animateEvents(events);
    if (this.combat.over) this.scheduleFinishFight();
  }

  // ---------- animation of engine events ----------
  fighterCentre(target) {
    let el = null;
    if (target === 'player') el = this.root.querySelector('[data-fighter="player"]');
    else {
      const index = this.combat ? this.combat.enemies.indexOf(target) : -1;
      el = this.root.querySelector(`[data-fighter="${index}"]`);
    }
    if (!el) return { x: 640, y: 300, el: null };
    const stage = this.root.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const scaleX = 1280 / stage.width, scaleY = 720 / stage.height;
    return {
      x: (rect.left + rect.width / 2 - stage.left) * scaleX,
      y: (rect.top + rect.height * 0.42 - stage.top) * scaleY,
      el,
    };
  }

  spawnFloater(x, y, text, colour, size = 40) {
    const div = document.createElement('div');
    div.className = 'floatnum';
    div.textContent = text;
    div.style.left = `${x - 40}px`;
    div.style.top = `${y - 30}px`;
    div.style.color = colour;
    div.style.fontSize = `${size}px`;
    this.root.appendChild(div);
    setTimeout(() => div.remove(), 1100);
  }

  showTurnBanner(text) {
    const div = document.createElement('div');
    div.className = 'turnbanner';
    div.textContent = text;
    this.root.appendChild(div);
    setTimeout(() => div.remove(), 1200);
  }

  animateEvents(events, stagger = false) {
    let delay = 0;
    for (const event of events) {
      const at = stagger ? delay : 0;
      if (stagger && (event.type === 'enemyActs' || event.type === 'damage')) delay += 260;
      setTimeout(() => this.animateOneEvent(event), at);
    }
  }

  animateOneEvent(event) {
    if (!this.combat && event.type !== 'victory') return;
    switch (event.type) {
      case 'damage': {
        const { x, y, el } = this.fighterCentre(event.target);
        if (event.amount > 0) {
          this.spawnFloater(x, y, `-${event.amount}`, event.target === 'player' ? '#ff8a70' : '#ffd166',
            event.amount >= 14 ? 52 : 40);
          if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
          if (event.source === 'venom') { venomSplash(x, y); sfx.venom(); }
          else if (event.target === 'player') { seaSpray(x, y); sfx.hurt(); }
          else { emberTrail(x, y); if (event.amount >= 14) sfx.heavyStrike(); else sfx.strike(); }
        } else if (event.blocked > 0) {
          this.spawnFloater(x, y, '⛨ BLOCKED', '#9fc6cf', 26);
          sfx.blocked();
        }
        break;
      }
      case 'heal': {
        const { x, y } = this.fighterCentre(event.target);
        this.spawnFloater(x, y, `+${event.amount} ♥`, '#7ee2a0', 34);
        sfx.heal();
        break;
      }
      case 'block': {
        const { x, y } = this.fighterCentre(event.target);
        this.spawnFloater(x, y, `⛨ +${event.amount}`, '#9fd8e8', 30);
        sfx.blockGain();
        break;
      }
      case 'status': {
        const { x, y } = this.fighterCentre(event.target);
        const label = { venom: '☠ VENOM', weak: '↓ WEAK', exposed: '◎ EXPOSED', might: '✦ MIGHT', guard: '⛨ GUARD', thorns: '◎ THORNS', regen: '✚ REGEN' }[event.status];
        this.spawnFloater(x, y - 46, `${label} +${event.amount}`, event.status === 'venom' ? '#8ee06a' : '#e8d8ff', 25);
        if (event.status === 'venom') venomSplash(x, y);
        break;
      }
      case 'energy': this.spawnFloater(93, 600, `+${event.amount} ⚡`, '#ffd166', 32); break;
      case 'enemyActs': {
        const { el } = this.fighterCentre(event.target);
        if (el && event.move.dmg) { el.classList.remove('lunge'); void el.offsetWidth; el.classList.add('lunge'); }
        break;
      }
      case 'enemyDown': {
        const { x, y } = this.fighterCentre(event.target);
        burstParticles(x, y, '#ffd166', 34, 240);
        seaSpray(x, y);
        sfx.enemyDown();
        break;
      }
      case 'summon': this.showTurnBanner('🌊 She calls her children!'); sfx.venom(); break;
      case 'revive': this.showTurnBanner('❧ The Phoenix Feather burns!'); sfx.relic(); break;
      case 'playerTurn': this.showTurnBanner(`⚔ Turn ${event.turn}`); break;
      case 'victory': this.showTurnBanner('✦ VICTORY'); break;
      case 'defeat': this.showTurnBanner('🌊 CLAIMED BY THE TIDE'); break;
      default: break;
    }
  }

  // ---------- input binding ----------
  bindScreenEvents() {
    const on = (selector, fn) => this.root.querySelectorAll(selector)
      .forEach((el) => el.addEventListener('click', () => fn(el)));
    on('[data-action]', (el) => this.handleAction(el.dataset.action, el));
    on('[data-sail]', (el) => this.enterNode(el.dataset.sail));
    on('[data-hand]', (el) => this.tryPickCard(Number(el.dataset.hand)));
    on('[data-potion]', (el) => this.tryUsePotion(Number(el.dataset.potion)));
    on('[data-reward-card]', (el) => {
      const id = this.reward.cards[Number(el.dataset.rewardCard)];
      this.run.deck.push({ id, upgraded: false });
      sfx.cardPlay();
      this.backToMap();
    });
    on('[data-shop-card]', (el) => {
      const item = this.shop.cards[Number(el.dataset.shopCard)];
      if (item.sold || this.run.gold < item.price) { sfx.blocked(); return; }
      this.run.gold -= item.price; item.sold = true;
      this.run.deck.push({ id: item.id, upgraded: false });
      sfx.coin(); this.render();
    });
    on('[data-event-option]', (el) => {
      const option = this.event.options[Number(el.dataset.eventOption)];
      this.eventOutcome = applyShrineEvent(this.run, this.event, option);
      sfx.relic(); this.render();
    });
    on('[data-deck-pick]', (el) => {
      const index = Number(el.dataset.deckPick);
      if (this.overlay === 'upgrade') {
        this.run.deck[index].upgraded = true;
        sfx.relic();
        this.backToMap();
      } else if (this.overlay === 'remove') {
        this.run.gold -= this.shop.removalPrice;
        this.run.deck.splice(index, 1);
        this.shop.removalUsed = true;
        sfx.coin();
        this.overlay = null;
        this.render();
      }
    });
    // Enemy targeting clicks.
    this.root.querySelectorAll('[data-fighter]').forEach((el) => {
      el.addEventListener('click', () => {
        const index = Number(el.dataset.fighter);
        if (Number.isNaN(index) || !this.combat) return;
        const enemy = this.combat.enemies[index];
        if (!enemy || enemy.hp <= 0) return;
        if (this.pickedCardIndex !== null) this.commitCard(this.pickedCardIndex, enemy);
        else if (this.pickedPotionSlot !== null) this.commitPotion(this.pickedPotionSlot, enemy);
      });
    });
  }

  handleAction(action, el) {
    ensureAudio();
    switch (action) {
      case 'start-run': {
        const input = this.root.querySelector('#seed');
        this.startRun(input && input.value.trim() ? input.value.trim() : this.seedDraft);
        break;
      }
      case 'daily-seed': {
        const now = new Date();
        this.seedDraft = `daily-${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
        this.startRun(this.seedDraft);
        break;
      }
      case 'end-turn': this.commitEndTurn(); break;
      case 'deck': if (this.run) { this.overlay = 'deck'; this.render(); } break;
      case 'pause': if (this.run) { this.overlay = 'pause'; this.render(); } break;
      case 'resume': case 'close-overlay': this.overlay = null; this.render(); break;
      case 'mute': setMuted(!isMuted()); this.render(); break;
      case 'restart-seed': this.startRun(this.run.seedText); break;
      case 'quit-title':
        this.run = null; this.combat = null; this.overlay = null;
        this.screen = 'title'; this.mood = 'sea'; this.render();
        break;
      case 'play-again':
        this.seedDraft = 'leviathan-' + Math.floor(100 + Math.random() * 900);
        this.startRun(this.seedDraft);
        break;
      case 'skip-reward': this.backToMap(); break;
      case 'back-to-map': this.backToMap(); break;
      case 'rest-heal': applyRestHeal(this.run); sfx.heal(); this.backToMap(); break;
      case 'rest-upgrade': this.overlay = 'upgrade'; this.render(); break;
      case 'buy-relic': {
        const item = this.shop.relic;
        if (item && !item.sold && this.run.gold >= item.price) {
          this.run.gold -= item.price; item.sold = true;
          gainRelic(this.run, item.id); sfx.relic(); this.render();
        }
        break;
      }
      case 'buy-potion': {
        const item = this.shop.potions[Number(el.dataset.index)];
        if (item && !item.sold && this.run.gold >= item.price && gainPotion(this.run, item.id)) {
          this.run.gold -= item.price; item.sold = true; sfx.potion(); this.render();
        } else sfx.blocked();
        break;
      }
      case 'buy-removal':
        if (!this.shop.removalUsed && this.run.gold >= this.shop.removalPrice) {
          this.overlay = 'remove'; this.render();
        }
        break;
      case 'show-pile': {
        if (!this.combat) break;
        const pile = el.dataset.pile === 'draw' ? this.combat.player.drawPile : this.combat.player.discardPile;
        const names = pile.map((c) => CARD_CATALOG[c.id].name + (c.upgraded ? '+' : '')).join(', ') || '(empty)';
        this.showTurnBanner(`${el.dataset.pile === 'draw' ? 'Draw pile' : 'Discard'}: ${pile.length}`);
        const status = document.getElementById('status');
        if (status) status.textContent = names;
        break;
      }
      default: break;
    }
  }

  bindKeyboard() {
    document.addEventListener('keydown', (event) => {
      const tag = (event.target && event.target.tagName) || '';
      if (tag === 'INPUT') {
        if (event.key === 'Enter') this.handleAction('start-run', null);
        return;
      }
      ensureAudio();
      if (event.key === 'Escape') {
        if (this.overlay) { this.overlay = null; this.render(); }
        else if (this.pickedCardIndex !== null || this.pickedPotionSlot !== null) {
          this.pickedCardIndex = null; this.pickedPotionSlot = null; this.render();
        } else if (this.run && this.screen !== 'title') { this.overlay = 'pause'; this.render(); }
        return;
      }
      if (event.key === 'm' || event.key === 'M') { setMuted(!isMuted()); if (this.overlay === 'pause') this.render(); return; }
      if (this.overlay) return;
      if ((event.key === 'd' || event.key === 'D') && this.run) { this.overlay = 'deck'; this.render(); return; }
      if (this.screen === 'title' && event.key === 'Enter') { this.handleAction('start-run', null); return; }
      if (this.screen === 'combat') {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this.commitEndTurn(); }
        const num = Number(event.key);
        if (num >= 1 && num <= 9) this.tryPickCard(num - 1);
      }
    });
  }
}
