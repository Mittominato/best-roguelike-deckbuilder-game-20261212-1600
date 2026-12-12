// Staged screenshot states (?shot=cover|map|reward|boss). Each one builds a
// real seeded run and drives the genuine engine/UI into a representative
// mid-voyage moment, so screenshots/ are honest renders of the game's own
// code — the same screens a player reaches, composed for the camera.

import { startCombat } from './combat-engine.js';
import { gainRelic, gainPotion } from './run-state.js';

function seasonedRun(game) {
  game.startRun('drowned-atlas-7');
  const run = game.run;
  run.deck.push(
    { id: 'pyreLance', upgraded: true }, { id: 'emberStorm', upgraded: false },
    { id: 'tidewall', upgraded: true }, { id: 'searingBrand', upgraded: false },
    { id: 'focusedFlame', upgraded: false }, { id: 'venomBloom', upgraded: false },
    { id: 'riptideCut', upgraded: true },
  );
  gainRelic(run, 'ironKeel');
  gainRelic(run, 'emberIdol');
  gainRelic(run, 'stormLantern');
  gainPotion(run, 'emberFlask');
  run.gold = 186;
  run.hp = 57;
  return run;
}

function stageCombat(game, enemyIds, floor, handIds, tweak) {
  const run = seasonedRun(game);
  // Pretend the voyage has climbed to this floor.
  const node = run.map.rows[floor - 1][0];
  run.currentNodeId = node.id;
  node.visited = true;
  run.reachableIds = [...node.next];
  run.stats.floorsClimbed = floor;
  game.node = { ...node, type: floor === 15 ? 'boss' : 'combat' };
  game.combat = startCombat(run, enemyIds, run.rng, floor);
  const combat = game.combat;
  combat.turn = 3;
  combat.cardsPlayed = 7;
  combat.player.hand = handIds.map((id) => ({ id, upgraded: id === 'pyreLance' }));
  combat.player.energy = 3;
  combat.player.block = 11;
  combat.player.statuses.might = 2;
  combat.player.discardPile = run.deck.slice(0, 6).map((c) => ({ ...c }));
  combat.player.drawPile = run.deck.slice(6).map((c) => ({ ...c }));
  if (tweak) tweak(combat, run);
  game.screen = 'combat';
  game.mood = floor === 15 ? 'boss' : 'sea';
  game.render();
}

export function stageScreenshot(game, shotName) {
  if (shotName === 'cover') {
    stageCombat(game, ['barnacleBrute', 'mirrorJelly'], 8,
      ['pyreLance', 'emberStorm', 'tidewall', 'searingBrand', 'chartTheDeep'],
      (combat) => {
        combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.62);
        combat.enemies[0].statuses.venom = 4;
        combat.enemies[0].statuses.exposed = 2;
        combat.enemies[1].hp = Math.round(combat.enemies[1].maxHp * 0.8);
        combat.enemies[1].block = 10;
        combat.log = [
          'You play <b>Searing Brand</b>.',
          '<b>Barnacle Brute</b> is Exposed — strike now!',
          '<b>Mirror Jelly</b> raises its Glass Dome.',
          '⚔ <b>Barnacle Brute &amp; Mirror Jelly</b> block the channel!',
        ];
      });
  } else if (shotName === 'map') {
    const run = seasonedRun(game);
    // A sailed path up the first six floors, choices glowing on floor 7.
    let node = run.map.rows[0][1] || run.map.rows[0][0];
    for (let floor = 1; floor <= 6; floor++) {
      node.visited = true;
      run.currentNodeId = node.id;
      run.reachableIds = [...node.next];
      const nextId = node.next[0];
      if (floor < 6 && nextId) node = run.map.byId[nextId];
    }
    run.stats.floorsClimbed = 6;
    game.screen = 'map';
    game.mood = 'map';
    game.render();
  } else if (shotName === 'reward') {
    const run = seasonedRun(game);
    const node = run.map.rows[6][0];
    run.currentNodeId = node.id;
    node.visited = true;
    run.reachableIds = [...node.next];
    run.stats.floorsClimbed = 7;
    game.reward = { gold: 47, cards: ['sunkenSun', 'tidecaller', 'thousandSparks'], relic: 'phoenixFeather', potion: 'healingSalve' };
    game.screen = 'reward';
    game.mood = 'sea';
    game.render();
  } else if (shotName === 'boss') {
    stageCombat(game, ['motherOfTides', 'lanternEel'], 15,
      ['leviathanTooth', 'aegisOfDawn', 'thousandSparks', 'deepBreath', 'emberJab'],
      (combat, run) => {
        run.hp = 41;
        combat.player.hp = 41;
        combat.player.block = 14;
        combat.player.statuses.thorns = 3;
        combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.58);
        combat.enemies[0].statuses.venom = 6;
        combat.enemies[0].statuses.exposed = 1;
        combat.log = [
          '🌊 The <b>Mother of Tides</b> calls a Lantern Eel to her side!',
          'You play <b>Sunken Sun</b>.',
          '<b>Mother of Tides</b> uses Undertow.',
          '⚔ The final floor. No chart beyond this.',
        ];
      });
  }
}
