# Ember & Tide — The Drowned Atlas · a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mittominato/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mittominato/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Ember & Tide — The Drowned Atlas** is a complete, original roguelike
deckbuilder that runs offline in a desktop browser from static files — no
network request, no build step, no image or audio assets. You are the last
chart-keeper of a drowned archipelago: draft a deck of ember-spells, sail a
branching 15-floor chart of reef fights, elites, market rafts, ember shrines
and strange waters, read every creature's telegraphed intent, and face the
**Mother of Tides** on the final floor. Death is permanent; the chart is
seeded, so every voyage can be shared and replayed exactly.

## How to play

| Control | Action |
|---|---|
| Click a card, then an enemy | Play an attack on that enemy |
| Click a card | Play a skill/power (no target needed) |
| 1–9 | Pick a card from your hand |
| Enter / Space | End turn |
| Click a potion (top bar) | Drink it mid-fight |
| D | View your deck |
| Esc | Put a card back / pause |
| M | Mute / unmute |

Each turn you draw 5 cards and gain **3 ⚡ energy**. The badge above every
enemy is its **intent** — exactly what it will do when you end your turn —
so every point of Block, Weak and Venom is a decision. HP does not refill
between fights.

## The voyage

- **A branching archipelago chart** — 15 floors of reef fights, elites,
  market rafts, ember shrines, strange-water events and sunken caches,
  braided so every route is a real choice, ending at the Mother of Tides.
- **38 original cards** across common/uncommon/rare — multi-hit sparks,
  X-cost Tempest, venom blooms, thorns, regen, powers that bend every
  later turn — each upgradeable at a shrine, drafted 1-of-3 after victory.
- **12 creatures with intent patterns** — reef crabs that shell up, kelp
  wraiths that drain warmth, mirror jellies, three elites (Wreck Golem,
  Tide Witch, Drowned Captain) and a boss who summons her children at
  two-thirds and one-third health.
- **14 relics and 7 potions** — a Phoenix Feather that cheats death, a
  Deep Chart that widens every draft, an Anchor Charm that keeps half
  your Block, and more, from elites, caches, shops and events.
- **Shops, shrines, events** — buy cards/relics/potions, pay to burn a
  card from your deck forever, rest or reforge, and gamble at wishing
  wells, ghost merchants and mirror pools.
- **Status warfare** — Venom ticks, Weak blunts, Exposed amplifies,
  Might/Guard/Thorns/Regen stack; card text is generated from the same
  numbers the engine resolves, so a card always does what it says.
- **Seeded runs + daily chart** — type any seed (words work) or sail the
  daily; same seed, same archipelago, same offers.
- **Juice** — fanned hand with hover lift, damage numbers, lunges, shakes,
  ember/venom/spray particles over a living sea canvas, and fully
  synthesised Web Audio sound with a sea-drone ambience.
- Balance was tuned with a headless bot playing full runs through the
  real engine (greedy play wins roughly one voyage in five; a thinking
  chart-keeper does better).

## How to run

Serve `game/` with any static server and open `game/index.html`, for
example:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

The game loads nothing from the network. Sound starts after the first
click or keypress.

## Screenshots

`?shot=cover`, `?shot=map`, `?shot=reward`, and `?shot=boss` stage seeded
mid-voyage moments through the real game code — used only to take the
screenshots in `screenshots/`.

## Layout

- `game/js/card-catalog.js` — every card, relic, potion, enemy and event
- `game/js/combat-engine.js` — pure turn-based combat rules (no DOM)
- `game/js/run-state.js` — archipelago map, rewards, shop, events
- `game/js/game-ui.js` — screens, input, event animation
- `game/js/fighter-art.js` — hand-drawn inline SVG hero and creatures
- `game/js/sea-canvas.js` — living sea backdrop and particles
- `game/js/audio-synth.js` — synthesised sound and ambience
- `game/js/random-seeded.js` — reproducible seeded RNG
- `game/js/shots-staged.js` — staged screenshot states
- `game/js/main-boot.js` — stage scaling and boot
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json` via the vendored make.fun library

MIT licensed. Built for the make.fun best-roguelike-deckbuilder-game bounty.
