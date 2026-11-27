// Boot and frame loop for Gobble Run. The game is one canvas, one state
// machine, and no assets: every file it needs sits beside this one.

import { WIDTH, HEIGHT } from './config.js';
import { setupInput } from './input.js';
import { createWorld, presetWorld, updateWorld } from './world.js';
import { drawScene } from './render.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');
const input = setupInput(canvas);

const query = new URLSearchParams(window.location.search);
const shot = query.get('shot');

let state = 'title';
let world = createWorld(20261127);
let lastFrame = 0;

function announce(text) {
  statusLine.textContent = text;
}

function freshRun() {
  world = createWorld(Date.now() & 0xffff);
  state = 'playing';
  announce('The turkey is running. Reach the kitchen window.');
}

if (shot) {
  presetWorld(world, shot);
  state = shot === 'start' ? 'title' : world.result ? 'end' : 'playing';
  drawScene(ctx, world, state);
  announce(`Gobble Run screenshot: ${shot}`);
} else {
  announce('Gobble Run title screen. Press Enter or click to start.');
  // A local smoke-test switch: play a live run with no input, for QA only.
  if (query.get('auto') === '1') freshRun();
}

function frame(now) {
  const dt = Math.min(0.034, (now - lastFrame) / 1000 || 0);
  lastFrame = now;

  if (state === 'title') {
    if (input.pressed('start')) freshRun();
  } else if (state === 'playing') {
    updateWorld(world, input, dt);
    if (world.result) {
      state = 'end';
      announce(world.result === 'escaped'
        ? `Escaped with ${world.corn} corn. Press R to run again.`
        : 'Caught by the farmer. Press R to run again.');
    }
  } else if (state === 'end') {
    if (input.pressed('restart') || input.pressed('start')) freshRun();
  }

  drawScene(ctx, world, state);
  input.clearPressed();
  requestAnimationFrame(frame);
}

if (!shot) requestAnimationFrame(frame);

// Keep the backing store at the advertised size on high-density screens.
function fitCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  if (ratio <= 1) return;
  canvas.width = WIDTH * ratio;
  canvas.height = HEIGHT * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
window.addEventListener('resize', fitCanvas);
