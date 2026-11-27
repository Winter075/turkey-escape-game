// Tuning, palette and small deterministic helpers for Gobble Run.
// Everything in here is plain data or a pure function: no browser globals.

export const WIDTH = 1280;
export const HEIGHT = 720;
export const GROUND = 590;

export const PALETTE = {
  night: '#151423',
  ink: '#221c2b',
  cream: '#fff3d6',
  gold: '#ffc857',
  corn: '#ffe08a',
  rust: '#d1495b',
  terra: '#b4482f',
  leaf: '#2a9d8f',
  moss: '#49796b',
  skyTop: '#f7c987',
  skyLow: '#ee8a62',
  barn: '#8c3b2e',
  wood: '#6c4a3a',
  tile: '#efe2c6',
  steel: '#b9c7d6',
};

export const STAGES = [
  { name: 'THE FARMYARD', from: 0, to: 380, sky: ['#f7c987', '#ee8a62'], ground: '#49796b' },
  { name: 'THE BARN', from: 380, to: 780, sky: ['#e9a86c', '#a95450'], ground: '#6c4a3a' },
  { name: 'THE KITCHEN', from: 780, to: 1180, sky: ['#efe2c6', '#dcb98e'], ground: '#b99a72' },
];

export const FINISH = 1180;
export const PLAYER_X_MIN = 90;
export const PLAYER_X_MAX = 470;
export const GRAVITY = 2450;
export const JUMP_SPEED = -870;
export const RUN_SPEED = 330;

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// A tiny seeded generator keeps replays and screenshots identical.
export function makeRandom(seed) {
  let state = seed >>> 0 || 1;
  return function random() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function stageAt(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}
