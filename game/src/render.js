// All painting for Gobble Run. Every sprite is drawn here with canvas paths,
// so the game owns its art and needs no image files.

import { WIDTH, HEIGHT, GROUND, FINISH, PALETTE, STAGES, clamp, lerp, stageAt } from './config.js';

function roundedRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function label(ctx, text, x, y, size, color, align = 'left', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function drawSun(ctx, x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, radius * 3.4);
  glow.addColorStop(0, color);
  glow.addColorStop(0.28, color + '88');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawFarmBackdrop(ctx, world, stage) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, GROUND);
  drawSun(ctx, 1050, 150, 62, '#fff1b8');

  const scroll = world.distance;
  ctx.fillStyle = '#cf7f69';
  for (let i = -1; i < 7; i += 1) {
    const x = ((i * 300 - scroll * 0.12) % 2100 + 2100) % 2100 - 300;
    ctx.beginPath();
    ctx.moveTo(x, GROUND);
    ctx.lineTo(x + 180, 320);
    ctx.lineTo(x + 360, GROUND);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#8f6d64';
  for (let i = 0; i < 9; i += 1) {
    const x = ((i * 220 - scroll * 0.3) % 1980 + 1980) % 1980 - 200;
    ctx.fillRect(x, GROUND - 118, 22, 118);
    ctx.beginPath();
    ctx.moveTo(x - 8, GROUND - 118);
    ctx.lineTo(x + 11, GROUND - 154);
    ctx.lineTo(x + 30, GROUND - 118);
    ctx.fill();
  }
}

function drawBarnBackdrop(ctx, world, stage) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, GROUND);
  ctx.fillStyle = '#733b36';
  ctx.fillRect(0, 70, WIDTH, GROUND - 70);
  ctx.fillStyle = '#5c2e2c';
  for (let i = 0; i < 16; i += 1) ctx.fillRect(i * 82, 70, 5, GROUND - 70);
  const scroll = world.distance;
  for (let i = -1; i < 6; i += 1) {
    const x = ((i * 340 - scroll * 0.22) % 2040 + 2040) % 2040 - 300;
    roundedRect(ctx, x, 250, 210, 220, 8, '#a65846', '#4a2423', 5);
    ctx.beginPath();
    ctx.moveTo(x + 105, 178);
    ctx.lineTo(x + 226, 250);
    ctx.lineTo(x - 16, 250);
    ctx.closePath();
    ctx.fillStyle = '#8c3b2e';
    ctx.fill();
    ctx.fillStyle = '#ffd28a';
    ctx.fillRect(x + 78, 324, 54, 146);
  }
  for (let i = 0; i < 5; i += 1) {
    const x = 120 + i * 260 - (scroll * 0.1) % 260;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(x, 130, 14, 0, Math.PI * 2);
    ctx.fill();
    const halo = ctx.createRadialGradient(x, 130, 4, x, 130, 90);
    halo.addColorStop(0, '#ffe9b544');
    halo.addColorStop(1, '#ffe9b500');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 90, 40, 180, 180);
  }
}

function drawKitchenBackdrop(ctx, world, stage) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, GROUND);
  ctx.strokeStyle = '#d9c5a6';
  ctx.lineWidth = 2;
  for (let y = 60; y < GROUND; y += 72) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
  }
  for (let x = 0; x < WIDTH; x += 96) {
    ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, GROUND); ctx.stroke();
  }
  const scroll = world.distance;
  for (let i = -1; i < 5; i += 1) {
    const x = ((i * 410 - scroll * 0.28) % 2050 + 2050) % 2050 - 380;
    roundedRect(ctx, x, 200, 250, 240, 12, '#f5e8cf', '#9b8264', 5);
    ctx.fillStyle = '#b7d7db';
    ctx.fillRect(x + 26, 232, 198, 156);
    ctx.fillStyle = '#e8f5f4';
    ctx.beginPath(); ctx.moveTo(x + 26, 388); ctx.lineTo(x + 130, 232); ctx.lineTo(x + 224, 388); ctx.fill();
    ctx.fillStyle = '#8c6a4e';
    ctx.fillRect(x + 118, 232, 12, 156);
    ctx.fillRect(x + 26, 304, 198, 10);
  }
  for (let i = 0; i < 6; i += 1) {
    const x = ((i * 260 - scroll * 0.5) % 1560 + 1560) % 1560 - 120;
    roundedRect(ctx, x, 100, 150, 92, 10, '#8a6b57', '#5a4337', 4);
    ctx.fillStyle = '#c8d6d0';
    ctx.fillRect(x + 16, 112, 118, 68);
  }
}

function drawGround(ctx, stage, distance) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND, WIDTH, HEIGHT - GROUND);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let x = -((distance * 1.4) % 80); x < WIDTH; x += 80) {
    if (stage.name === 'THE KITCHEN') ctx.fillRect(x, GROUND + 16, 70, 4);
    else ctx.fillRect(x, GROUND + 22, 44, 5);
  }
  ctx.fillStyle = stage.name === 'THE KITCHEN' ? '#8c7056' : '#2f5c4f';
  ctx.fillRect(0, GROUND, WIDTH, 8);
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#7d5340';
  ctx.fillRect(o.x + 6, o.y + 28, 14, o.h - 28);
  ctx.fillRect(o.x + o.w - 20, o.y + 28, 14, o.h - 28);
  ctx.fillStyle = '#a97252';
  roundedRect(ctx, o.x, o.y + 22, o.w, 22, 5, '#a97252', '#593b2e', 3);
  roundedRect(ctx, o.x - 4, o.y + 56, o.w + 8, 20, 5, '#a97252', '#593b2e', 3);
  label(ctx, 'JUMP', o.x + o.w / 2, o.y - 18, 18, '#fff3d6', 'center');
}

function drawHay(ctx, o) {
  roundedRect(ctx, o.x, o.y, o.w, o.h, 26, '#d9a441', '#8a6326', 4);
  ctx.strokeStyle = '#a97c2e';
  ctx.lineWidth = 4;
  for (let i = 1; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(o.x + i * 20, o.y + 8);
    ctx.lineTo(o.x + i * 20 + 24, o.y + o.h - 8);
    ctx.stroke();
  }
  label(ctx, 'HIDE', o.x + o.w / 2, o.y - 16, 18, '#fff3d6', 'center');
}

function drawKnife(ctx, o) {
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
  ctx.rotate(Math.sin(o.spin) * 0.08);
  ctx.fillStyle = '#4a3328';
  roundedRect(ctx, -13, -o.h / 2, 26, 42, 8, '#5a3b2c', '#2e2019', 3);
  ctx.fillStyle = PALETTE.steel;
  ctx.beginPath();
  ctx.moveTo(-16, -o.h / 2 + 38);
  ctx.lineTo(16, -o.h / 2 + 38);
  ctx.lineTo(11, o.h / 2 - 16);
  ctx.lineTo(0, o.h / 2);
  ctx.lineTo(-11, o.h / 2 - 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#eaf3f8';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -o.h / 2 + 46); ctx.lineTo(0, o.h / 2 - 12); ctx.stroke();
  ctx.restore();
  label(ctx, 'DUCK', o.x + o.w / 2, o.y - 16, 18, '#fff3d6', 'center');
}

function drawHeat(ctx, o, time) {
  const glow = ctx.createRadialGradient(o.x + o.w / 2, GROUND - 20, 4, o.x + o.w / 2, GROUND - 20, 110);
  glow.addColorStop(0, '#ffcc55aa');
  glow.addColorStop(1, '#ff884400');
  ctx.fillStyle = glow;
  ctx.fillRect(o.x - 60, GROUND - 150, o.w + 120, 160);
  for (let i = 0; i < 5; i += 1) {
    const x = o.x + 10 + i * 24;
    const wave = Math.sin(time * 12 + i) * 9;
    ctx.fillStyle = i % 2 ? '#ff8b3d' : '#ffc857';
    ctx.beginPath();
    ctx.moveTo(x - 13, GROUND);
    ctx.quadraticCurveTo(x, GROUND - 58 + wave, x + 13, GROUND);
    ctx.fill();
  }
  label(ctx, 'JUMP', o.x + o.w / 2, GROUND - 84, 18, '#fff3d6', 'center');
}

function drawCorn(ctx, p) {
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
  ctx.rotate(Math.sin(p.spin) * 0.18);
  ctx.fillStyle = '#4f8a4a';
  ctx.beginPath(); ctx.ellipse(-10, 0, 8, 18, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, 0, 8, 18, 0.4, 0, Math.PI * 2); ctx.fill();
  roundedRect(ctx, -11, -20, 22, 40, 10, PALETTE.corn, '#b58434', 3);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      ctx.fillStyle = '#fff0ad';
      ctx.beginPath();
      ctx.arc(-5 + col * 10, -13 + row * 9, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawTurkey(ctx, world) {
  const p = world.player;
  const x = p.x;
  const feet = p.y + p.h;
  const duck = world.hiding;
  const bob = p.onGround ? Math.sin(p.stride) * 4 : -2;
  const cy = feet - (duck ? 34 : 55) + bob;

  if (world.dashTime > 0) {
    for (let i = 1; i <= 3; i += 1) {
      ctx.globalAlpha = 0.16 / i;
      ctx.fillStyle = PALETTE.cream;
      ctx.beginPath(); ctx.ellipse(x - i * 34, cy, 40, 32, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Tail fan: the one splash of peacock colour in an autumn palette.
  const tailColors = ['#d1495b', '#e07a3f', '#ffc857', '#2a9d8f', '#8e5a9e'];
  for (let i = 0; i < tailColors.length; i += 1) {
    const angle = -2.65 + i * 0.42;
    const px = x - 14 + Math.cos(angle) * 44;
    const py = cy - 8 + Math.sin(angle) * 44;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.ellipse(0, 4, 5, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  if (world.invuln > 0 && Math.floor(world.invuln * 12) % 2 === 0) ctx.globalAlpha = 0.45;

  ctx.fillStyle = '#7b412b';
  ctx.beginPath();
  ctx.ellipse(x, cy, duck ? 48 : 40, duck ? 27 : 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9a5636';
  ctx.beginPath(); ctx.ellipse(x + 9, cy + 6, 28, 31, 0, 0, Math.PI * 2); ctx.fill();

  const hx = x + 27;
  const hy = cy - (duck ? 16 : 46);
  ctx.fillStyle = '#a76640';
  ctx.beginPath(); ctx.arc(hx, hy, duck ? 17 : 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(hx + 15, hy - 2); ctx.lineTo(hx + 40, hy + 4); ctx.lineTo(hx + 15, hy + 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.rust;
  ctx.beginPath();
  ctx.ellipse(hx + 6, hy + 17, 6, 11, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(hx + 7, hy - 5, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(hx + 8, hy - 6, 1.5, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = '#e0a04b';
  ctx.lineWidth = 5;
  const step = p.onGround ? Math.sin(p.stride) * 10 : 6;
  ctx.beginPath();
  ctx.moveTo(x - 10, feet - 8); ctx.lineTo(x - 12 + step, feet);
  ctx.moveTo(x + 12, feet - 8); ctx.lineTo(x + 14 - step, feet);
  ctx.stroke();

  if (world.hiding) {
    label(ctx, 'HIDDEN', x, cy - 66, 20, PALETTE.cream, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, world) {
  const f = world.farmer;
  const feet = GROUND;
  const sway = Math.sin(f.stride) * 7;
  const lunge = f.lunge * 22;
  const x = f.x + lunge;
  ctx.fillStyle = '#3d5a80';
  roundedRect(ctx, x - 30, feet - 88, 58, 88, 10, '#3d5a80', '#24384f', 3);
  ctx.fillStyle = '#e8b98e';
  ctx.beginPath(); ctx.arc(x, feet - 108, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(x, feet - 128, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
  roundedRect(ctx, x - 27, feet - 148, 54, 24, 8, '#d9a441', '#916c25', 3);
  ctx.strokeStyle = '#24384f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 25, feet - 74); ctx.lineTo(x - 36 - sway, feet - 30);
  ctx.moveTo(x + 25, feet - 74); ctx.lineTo(x + 36 + sway, feet - 30);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(x - 8, feet - 112, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 9, feet - 112, 3, 0, Math.PI * 2); ctx.fill();

  // The net, visibly reaching for the bird when the alarm is high.
  ctx.save();
  ctx.translate(x + 44 + lunge, feet - 72);
  ctx.rotate(-0.3 - f.lunge * 0.4);
  ctx.strokeStyle = '#e7dcc7';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(20, 0, 30, 34, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#b6aa93';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath(); ctx.moveTo(20 + i * 10, -31); ctx.lineTo(20 + i * 10, 31); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, i * 11); ctx.lineTo(48, i * 11); ctx.stroke();
  }
  ctx.restore();
  if (f.lunge > 0.3) label(ctx, '!', x + 30, feet - 178, 42, '#ff6b6b', 'center', '900');
}

function drawGauge(ctx, x, y, w, h, value, color, text) {
  roundedRect(ctx, x, y, w, h, h / 2, 'rgba(20,18,28,0.72)', 'rgba(255,243,214,0.35)', 2);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, Math.max(0, (w - 6) * value), h - 6, (h - 6) / 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
  label(ctx, text, x + w / 2, y + h / 2 + 1, 15, PALETTE.cream, 'center', '800');
}

function drawHeart(ctx, x, y, alive) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.1, 1.1);
  ctx.fillStyle = alive ? PALETTE.rust : 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-22, -6, -10, -22, 0, -11);
  ctx.bezierCurveTo(10, -22, 22, -6, 0, 10);
  ctx.fill();
  ctx.restore();
}

function drawHUD(ctx, world) {
  roundedRect(ctx, 22, 18, 1236, 92, 16, 'rgba(21,20,35,0.78)', 'rgba(255,243,214,0.28)', 2);

  label(ctx, 'CORN', 52, 50, 16, '#c9bda8');
  label(ctx, `${world.corn}`, 52, 78, 32, PALETTE.corn, 'left', '900');

  for (let i = 0; i < 3; i += 1) drawHeart(ctx, 180 + i * 42, 64, i < world.lives);

  const barX = 350;
  const barW = 520;
  label(ctx, `${Math.floor(world.distance)} m  /  ${FINISH} m`, barX, 45, 19, PALETTE.cream);
  roundedRect(ctx, barX, 66, barW, 20, 10, 'rgba(255,255,255,0.14)');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(barX, 66, barW * clamp(world.distance / FINISH, 0, 1), 20, 10);
  ctx.fillStyle = PALETTE.gold; ctx.fill(); ctx.restore();
  for (const stage of STAGES.slice(1)) {
    const marker = barX + barW * (stage.from / FINISH);
    ctx.fillStyle = 'rgba(255,243,214,0.7)';
    ctx.fillRect(marker, 62, 3, 28);
  }
  label(ctx, 'FARM', barX + 30, 98, 13, '#c9bda8', 'center');
  label(ctx, 'BARN', barX + barW * 0.45, 98, 13, '#c9bda8', 'center');
  label(ctx, 'KITCHEN', barX + barW * 0.82, 98, 13, '#c9bda8', 'center');

  drawGauge(ctx, 914, 40, 180, 26, world.alarm / 100,
    world.alarm > 78 ? '#ff5d5d' : '#e0a04b', `FARMER ALARM ${Math.floor(world.alarm)}%`);
  label(ctx, stageAt(world.distance).name, 1105, 53, 17, PALETTE.gold, 'left', '900');
  roundedRect(ctx, 414, 672, 452, 36, 18, 'rgba(21,20,35,0.78)', 'rgba(255,243,214,0.28)', 2);
  label(ctx, '← → move   SPACE jump   S hide   SHIFT dash', 640, 690, 17, '#e0d5bf', 'center');

  if (world.messageTime > 0) {
    const alpha = clamp(world.messageTime, 0, 1);
    ctx.globalAlpha = alpha;
    roundedRect(ctx, WIDTH / 2 - 300, 132, 600, 58, 14, 'rgba(21,20,35,0.82)', PALETTE.gold, 3);
    label(ctx, world.message, WIDTH / 2, 161, 25, PALETTE.cream, 'center', '900');
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx) {
  ctx.fillStyle = '#151423';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = ctx.createRadialGradient(640, 260, 20, 640, 300, 700);
  glow.addColorStop(0, '#5c3540');
  glow.addColorStop(1, '#151423');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  label(ctx, 'GOBBLE RUN', 640, 162, 104, PALETTE.gold, 'center', '900');
  label(ctx, 'A Thanksgiving escape in three acts', 640, 238, 28, PALETTE.cream, 'center');

  const cards = [
    ['1  FARMYARD', 'Leap the fences. Hide in hay when the farmer closes in.'],
    ['2  THE BARN', 'Duck beneath the carving knives. Keep moving.'],
    ['3  THE KITCHEN', 'Jump the oven heat. Reach the window before the net does.'],
  ];
  cards.forEach((card, i) => {
    const x = 96 + i * 372;
    roundedRect(ctx, x, 300, 344, 138, 16, 'rgba(255,243,214,0.08)', 'rgba(255,200,87,0.55)', 3);
    label(ctx, card[0], x + 22, 334, 24, PALETTE.gold, 'left', '900');
    ctx.fillStyle = '#d8ccb5';
    ctx.font = '18px "Trebuchet MS", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    wrapText(ctx, card[1], x + 22, 372, 300, 25);
  });

  roundedRect(ctx, 344, 488, 592, 66, 16, PALETTE.rust, '#ffd8a8', 3);
  label(ctx, 'PRESS ENTER OR CLICK TO RUN', 640, 521, 28, '#fff3d6', 'center', '900');

  const demo = createTitleTurkey();
  ctx.save();
  ctx.translate(60, 580);
  demo(ctx);
  ctx.restore();
  label(ctx, '← → move    SPACE / click jump    S duck & hide    SHIFT dash',
    640, 670, 19, '#bcb2a4', 'center');
}

function createTitleTurkey() {
  return (ctx) => {
    ctx.fillStyle = '#7b412b';
    ctx.beginPath(); ctx.ellipse(46, 46, 48, 40, 0, 0, Math.PI * 2); ctx.fill();
    ['#d1495b', '#e07a3f', '#ffc857', '#2a9d8f'].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(4 + i * 7, 14 + i * 15, 12, 30, -0.5 + i * 0.3, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#a76640';
    ctx.beginPath(); ctx.arc(84, 24, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.moveTo(102, 22); ctx.lineTo(126, 28); ctx.lineTo(102, 34); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath(); ctx.arc(90, 18, 4, 0, Math.PI * 2); ctx.fill();
  };
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      ctx.fillText(line, x, y + row * lineHeight);
      row += 1;
      line = word;
    } else {
      line = candidate;
    }
  }
  ctx.fillText(line, x, y + row * lineHeight);
}

function drawEnd(ctx, world) {
  ctx.fillStyle = 'rgba(15,14,24,0.78)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const escaped = world.result === 'escaped';
  roundedRect(ctx, 320, 128, 640, 462, 28,
    escaped ? '#213b35' : '#402433',
    escaped ? PALETTE.gold : '#ff8a8a', 5);

  label(ctx, escaped ? 'YOU MADE IT OUT!' : 'DINNER IS SERVED', 640, 204, 54,
    escaped ? PALETTE.gold : '#ff9a9a', 'center', '900');
  label(ctx, escaped
    ? 'The turkey slips through the kitchen window into the cold, kind dark.'
    : 'The farmer\'s net closes. The oven light goes warm and orange.',
  640, 264, 22, PALETTE.cream, 'center');

  const stats = [
    ['DISTANCE', `${Math.floor(world.distance)} m`],
    ['CORN GATHERED', `${world.corn}`],
    ['TIME', `${world.time.toFixed(1)} s`],
    ['LIVES LEFT', `${Math.max(0, world.lives)} / 3`],
  ];
  stats.forEach((stat, i) => {
    const x = 380 + (i % 2) * 300;
    const y = 330 + Math.floor(i / 2) * 76;
    roundedRect(ctx, x, y, 268, 62, 12, 'rgba(255,243,214,0.09)', 'rgba(255,243,214,0.22)', 2);
    label(ctx, stat[0], x + 16, y + 20, 14, '#bfb3a0');
    label(ctx, stat[1], x + 16, y + 44, 24, PALETTE.cream, 'left', '900');
  });

  roundedRect(ctx, 470, 500, 340, 58, 14, PALETTE.rust, '#ffd8a8', 3);
  label(ctx, 'PRESS R OR CLICK TO RUN AGAIN', 640, 529, 20, PALETTE.cream, 'center', '900');
}

export function drawScene(ctx, world, state) {
  ctx.save();
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  if (world.shake > 0) {
    ctx.translate(Math.sin(world.time * 90) * world.shake * 16, Math.cos(world.time * 75) * world.shake * 10);
  }

  const stage = stageAt(world.distance);
  if (world.stageIndex === 0) drawFarmBackdrop(ctx, world, stage);
  else if (world.stageIndex === 1) drawBarnBackdrop(ctx, world, stage);
  else drawKitchenBackdrop(ctx, world, stage);
  drawGround(ctx, stage, world.distance);

  for (const o of world.obstacles) {
    if (o.type === 'fence') drawFence(ctx, o);
    else if (o.type === 'hay') drawHay(ctx, o);
    else if (o.type === 'knife') drawKnife(ctx, o);
    else drawHeat(ctx, o, world.time);
  }
  for (const p of world.pickups) drawCorn(ctx, p);

  drawFarmer(ctx, world);
  drawTurkey(ctx, world);

  for (const particle of world.particles) {
    ctx.globalAlpha = clamp(particle.life * 1.6, 0, 1);
    ctx.fillStyle = particle.color;
    ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawHUD(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,110,90,${world.flash * 0.5})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  if (state === 'title') drawTitle(ctx);
  if (state === 'end') drawEnd(ctx, world);
  ctx.restore();
}
