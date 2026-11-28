// Gobble's Great Escape — boot: canvas sizing, the game, staged screenshots.
// One job: start the game and honour ?shot=title|play|caught|escaped&seed=N,
// so the screenshots are real renders of the game's own code.

import { VIEW_H, VIEW_W } from './config.js';
import { Game } from './game.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const game = new Game(canvas);
window.__game = game;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);
if (shot) {
  game.applyShot(shot, seed);
  if (status) status.textContent = `Gobble's Great Escape — ${shot} scene.`;
} else {
  if (status) status.textContent = "Gobble's Great Escape: a turkey flees Thanksgiving dinner. Press Space to run.";
}

game.start();
