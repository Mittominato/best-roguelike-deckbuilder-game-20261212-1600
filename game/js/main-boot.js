// Boot for Ember & Tide: scale the fixed 1280x720 stage to the window,
// run the sea-canvas backdrop, mount the UI, and honour ?shot= staging
// (used only to take the entry's screenshots through the real game code).

import { EmberTideGame } from './game-ui.js';
import { initSeaCanvas, drawSeaFrame } from './sea-canvas.js';
import { stageScreenshot } from './shots-staged.js';

const stage = document.getElementById('stage');
const seaCanvas = document.getElementById('sea');
const uiRoot = document.getElementById('ui');
const seaContext = initSeaCanvas(seaCanvas);
const game = new EmberTideGame(uiRoot);

function fitStageToWindow() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStageToWindow);
fitStageToWindow();

function animationLoop(now) {
  drawSeaFrame(seaContext, now, game.mood);
  requestAnimationFrame(animationLoop);
}
requestAnimationFrame(animationLoop);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageScreenshot(game, shot);
} else {
  game.render();
}
