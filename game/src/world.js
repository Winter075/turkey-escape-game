// The simulation: a turkey runs right, the world scrolls left, and the farmer
// closes in whenever the bird is spotted. Pure state plus update functions.

import {
  WIDTH, GROUND, FINISH, RUN_SPEED, GRAVITY, JUMP_SPEED,
  PLAYER_X_MIN, PLAYER_X_MAX, STAGES, clamp, makeRandom, boxesOverlap, stageAt,
} from './config.js';
import { playJump, playCorn, playHit, playHide, playAlarm, playWin, playLose } from './audio.js';

const OBSTACLE_WIDTH = { fence: 74, knife: 30, heat: 118, hay: 132 };

export function createWorld(seed = 20261127) {
  const random = makeRandom(seed);
  return {
    random,
    time: 0,
    distance: 0,
    speed: RUN_SPEED,
    lives: 3,
    corn: 0,
    alarm: 12,
    shake: 0,
    flash: 0,
    invuln: 0,
    dashTime: 0,
    dashCooldown: 0,
    hiding: false,
    stageIndex: 0,
    message: 'RUN! THE FARMYARD IS BEHIND YOU',
    messageTime: 2.6,
    nextSpawn: 90,
    obstacles: [],
    pickups: [],
    particles: [],
    result: null,
    player: { x: 300, y: GROUND - 96, w: 74, h: 96, vy: 0, onGround: true, stride: 0 },
    farmer: { x: 90, y: GROUND - 118, stride: 0, lunge: 0 },
  };
}

function playerBox(world) {
  const p = world.player;
  const height = world.hiding ? 58 : p.h;
  return { x: p.x - p.w / 2 + 6, y: GROUND - height, w: p.w - 12, h: height };
}

function chooseObstacle(world) {
  const roll = world.random();
  if (world.stageIndex === 0) {
    if (roll < 0.42) return 'fence';
    if (roll < 0.68) return 'hay';
    return 'corn';
  }
  if (world.stageIndex === 1) {
    if (roll < 0.28) return 'fence';
    if (roll < 0.60) return 'knife';
    if (roll < 0.75) return 'hay';
    return 'corn';
  }
  if (roll < 0.35) return 'heat';
  if (roll < 0.65) return 'knife';
  if (roll < 0.75) return 'hay';
  return 'corn';
}

function spawnAhead(world) {
  const kind = chooseObstacle(world);
  const x = WIDTH + 90;
  if (kind === 'corn') {
    const high = world.random() < 0.35;
    world.pickups.push({
      type: 'corn', x, y: high ? GROUND - 200 : GROUND - 90,
      w: 30, h: 42, spin: world.random() * 6,
    });
    return;
  }
  const w = OBSTACLE_WIDTH[kind];
  const h = kind === 'fence' ? 86 : kind === 'knife' ? 150 : kind === 'heat' ? 62 : 92;
  const y = kind === 'knife' ? GROUND - 232 : GROUND - h;
  world.obstacles.push({ type: kind, x, y, w, h, spin: world.random() * 6 });
}

function addPuff(world, x, y, color) {
  for (let i = 0; i < 6; i += 1) {
    world.particles.push({
      x, y, color, life: 0.6,
      vx: (world.random() - 0.5) * 260,
      vy: -world.random() * 240,
      r: 4 + world.random() * 7,
    });
  }
}

function hurt(world, reason) {
  if (world.invuln > 0 || world.result) return;
  world.lives -= 1;
  world.invuln = 1.3;
  world.shake = 0.42;
  world.flash = 0.35;
  world.alarm = clamp(world.alarm + 17, 0, 100);
  world.message = reason;
  world.messageTime = 1.5;
  addPuff(world, world.player.x, GROUND - 70, '#ffd7a8');
  playHit();
  if (world.lives <= 0) {
    world.result = 'caught';
    playLose();
  }
}

function movePlayer(world, input, dt) {
  const p = world.player;
  let direction = 0;
  if (input.held('right')) direction += 1;
  if (input.held('left')) direction -= 1;
  p.x = clamp(p.x + direction * RUN_SPEED * dt, PLAYER_X_MIN, PLAYER_X_MAX);

  if (input.pressed('jump') && p.onGround) {
    p.vy = JUMP_SPEED;
    p.onGround = false;
    world.hiding = false;
    playJump();
  }
  if (input.pressed('dash') && world.dashCooldown <= 0) {
    world.dashTime = 0.34;
    world.invuln = Math.max(world.invuln, 0.34);
    world.dashCooldown = 1.5;
    addPuff(world, p.x - 30, GROUND - 60, '#fff3d6');
  }

  p.vy += GRAVITY * dt;
  p.y += p.vy * dt;
  const floor = GROUND - p.h;
  if (p.y >= floor) {
    p.y = floor;
    p.vy = 0;
    p.onGround = true;
  }
  p.stride += dt * (world.hiding ? 0 : 13 + world.speed / 90);
}

function moveFarmer(world, dt) {
  const f = world.farmer;
  const target = world.player.x - 150 + world.alarm * 0.55;
  f.x += clamp(target - f.x, -230 * dt, 230 * dt);
  f.x = clamp(f.x, -40, 520);
  f.stride += dt * 11;
  if (world.alarm > 92) f.lunge = Math.min(1, f.lunge + dt * 2.4);
  else f.lunge = Math.max(0, f.lunge - dt * 1.6);
  if (f.lunge > 0.55 && f.x + 96 > world.player.x - 30) hurt(world, 'THE NET CAUGHT UP — DASH AWAY!');
}

function moveHazards(world, dt) {
  const dx = world.speed * dt;
  for (const obstacle of world.obstacles) obstacle.x -= dx;
  for (const pickup of world.pickups) {
    pickup.x -= dx;
    pickup.spin += dt * 3;
  }
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -140);
  world.pickups = world.pickups.filter((p) => p.x + p.w > -80);

  const box = playerBox(world);
  for (const obstacle of world.obstacles) {
    if (!boxesOverlap(box, obstacle)) continue;
    if (obstacle.type === 'hay') {
      if (world.hiding) world.alarm = clamp(world.alarm - 34 * dt, 0, 100);
      continue;
    }
    if (world.dashTime > 0) continue;
    hurt(world, obstacle.type === 'fence' ? 'A FENCE! JUMP NEXT TIME' :
      obstacle.type === 'knife' ? 'DUCK UNDER THE KNIFE' : 'JUMP THE OVEN HEAT');
  }
  for (const pickup of world.pickups) {
    if (pickup.taken || !boxesOverlap(box, pickup)) continue;
    pickup.taken = true;
    world.corn += 1;
    addPuff(world, pickup.x, pickup.y, '#ffe08a');
    playCorn();
  }
  world.pickups = world.pickups.filter((p) => !p.taken);
}

export function updateWorld(world, input, dt) {
  if (world.result) return;
  world.time += dt;
  world.speed = RUN_SPEED * (1 + clamp(world.distance / FINISH, 0, 1) * 0.42);
  world.distance += world.speed * dt;
  world.invuln = Math.max(0, world.invuln - dt);
  world.dashTime = Math.max(0, world.dashTime - dt);
  world.dashCooldown = Math.max(0, world.dashCooldown - dt);
  world.shake = Math.max(0, world.shake - dt);
  world.flash = Math.max(0, world.flash - dt);
  world.messageTime = Math.max(0, world.messageTime - dt);

  const stage = stageAt(world.distance);
  if (stage.name !== STAGES[world.stageIndex].name) {
    world.stageIndex = STAGES.indexOf(stage);
    world.message = stage.name === 'THE BARN' ? 'INTO THE BARN — KNIVES AHEAD' : 'THE KITCHEN! OVENS AND BLADES';
    world.messageTime = 2.4;
  }

  movePlayer(world, input, dt);
  world.hiding = input.held('down') && world.player.vy === 0 &&
    world.obstacles.some((o) => o.type === 'hay' && Math.abs(o.x + o.w / 2 - world.player.x) < 110);
  if (world.hiding) {
    world.alarm = clamp(world.alarm - 26 * dt, 0, 100);
    if (world.random() < dt * 2) playHide();
  } else if (!world.hiding && world.distance > 40) {
    world.alarm = clamp(world.alarm + 5.2 * dt, 0, 100);
  }
  if (world.alarm > 78 && world.random() < dt * 3) playAlarm();

  moveFarmer(world, dt);
  moveHazards(world, dt);

  while (world.distance > world.nextSpawn) {
    spawnAhead(world);
    world.nextSpawn += 105 + world.random() * 75;
  }

  world.particles.forEach((particle) => {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 520 * dt;
  });
  world.particles = world.particles.filter((particle) => particle.life > 0);

  if (world.distance >= FINISH && !world.result) {
    world.result = 'escaped';
    world.distance = FINISH;
    playWin();
  }
}

// Fixed setups used only by the screenshot query strings.
export function presetWorld(world, preset) {
  world.time = 72.4;
  world.messageTime = 0;
  world.speed = RUN_SPEED;
  world.player.x = 320;
  world.player.y = GROUND - world.player.h;
  world.farmer.x = 112;

  if (preset === 'play') {
    world.distance = 184;
    world.corn = 9;
    world.alarm = 34;
    world.obstacles = [
      { type: 'hay', x: 620, y: GROUND - 92, w: 132, h: 92, spin: 0 },
      { type: 'fence', x: 900, y: GROUND - 86, w: 74, h: 86, spin: 0 },
    ];
    world.pickups = [
      { type: 'corn', x: 520, y: GROUND - 96, w: 30, h: 42, spin: 0.4 },
      { type: 'corn', x: 1090, y: GROUND - 186, w: 30, h: 42, spin: 1.2 },
    ];
  } else if (preset === 'kitchen') {
    world.stageIndex = 2;
    world.distance = 968;
    world.corn = 24;
    world.lives = 2;
    world.alarm = 61;
    world.player.y = GROUND - world.player.h - 78;
    world.player.vy = -40;
    world.player.onGround = false;
    world.obstacles = [
      { type: 'heat', x: 660, y: GROUND - 62, w: 118, h: 62, spin: 0 },
      { type: 'knife', x: 950, y: GROUND - 232, w: 30, h: 150, spin: 0 },
      { type: 'hay', x: 1160, y: GROUND - 92, w: 132, h: 92, spin: 0 },
    ];
    world.pickups = [{ type: 'corn', x: 800, y: GROUND - 150, w: 30, h: 42, spin: 1 }];
  } else if (preset === 'end') {
    world.stageIndex = 2;
    world.distance = FINISH;
    world.corn = 38;
    world.lives = 3;
    world.alarm = 22;
    world.result = 'escaped';
    world.player.x = 430;
  } else if (preset === 'caught') {
    world.distance = 742;
    world.corn = 17;
    world.lives = 0;
    world.result = 'caught';
  }
  return world;
}
