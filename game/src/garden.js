// Scene III — Observatory Garden. Same contract: `diff(id)` flips exactly
// one element on the right-hand panel.

import { INK, TEAL, CORAL, MUSTARD, ROSE, LEAF, LEAF_DARK, circle, ellipse, poly, rect, line, curve, lantern, paperGrain, seeded, sparkle, roundTree } from './art.js';
import { PANEL_W as W, PANEL_H as H } from './data.js';

function flower(ctx, x, y, s, petal) {
  line(ctx, x, y, x, y - 22 * s, LEAF_DARK, 3 * s);
  ellipse(ctx, x - 7 * s, y - 10 * s, 7 * s, 3.6 * s, LEAF, 1.8, -0.6);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 7 * s, y - 26 * s + Math.sin(a) * 7 * s, 5.6 * s, petal, 1.8);
  }
  circle(ctx, x, y - 26 * s, 4.4 * s, MUSTARD, 1.8);
}

function mushroom(ctx, x, y, s, cap = CORAL) {
  rect(ctx, x - 5 * s, y - 14 * s, 10 * s, 14 * s, '#fff1cf', 2.2, 4 * s);
  ctx.beginPath();
  ctx.arc(x, y - 12 * s, 15 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = cap; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  circle(ctx, x - 6 * s, y - 19 * s, 2.8 * s, '#fff6dd', 0);
  circle(ctx, x + 5 * s, y - 23 * s, 2.2 * s, '#fff6dd', 0);
}

export function paintGarden(ctx, diff, t) {
  // deep teal night sky
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, '#0e2f3d');
  sky.addColorStop(0.55, '#174a52');
  sky.addColorStop(1, '#2c6b63');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // star field + a little constellation, identical both panels
  const rnd = seeded(777);
  for (let i = 0; i < 90; i++) {
    const sx = rnd() * W, sy = rnd() * 260;
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.6 + i * 1.9));
    ctx.save();
    ctx.globalAlpha = tw;
    if (i % 11 === 0) sparkle(ctx, sx, sy, 6.5, '#ffe9a8', 0);
    else circle(ctx, sx, sy, 1.4 + rnd() * 1.5, '#fff3cd', 0);
    ctx.restore();
  }
  const constellation = [[66, 64], [104, 44], [142, 70], [176, 52], [206, 84]];
  ctx.beginPath();
  constellation.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = 'rgba(255,233,168,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const [x, y] of constellation) sparkle(ctx, x, y, 7, '#ffe9a8', 0);
  // shooting star, same sweep both panels
  const shoot = (t * 0.14) % 1;
  if (shoot < 0.35) {
    const sx = 90 + shoot * 900, sy = 40 + shoot * 260;
    line(ctx, sx - 52, sy - 16, sx, sy, 'rgba(255,243,205,0.85)', 3.4);
    sparkle(ctx, sx, sy, 7, '#ffffff', 0);
  }
  // the bright star (difference: it hops to the other side of its neighbour)
  const starX = diff('star') ? 466 : 508;
  circle(ctx, starX, 84, 26, 'rgba(255,233,168,0.22)', 0);
  sparkle(ctx, starX, 84, 21, '#ffd166', 2.8);
  sparkle(ctx, 480, 128, 9, '#ffe9a8', 0);
  // crescent moon top-left, drawn as one path so no sky-coloured disc shows
  ctx.beginPath();
  ctx.arc(52, 140, 24, Math.PI * 0.32, Math.PI * 1.68);
  ctx.quadraticCurveTo(36, 140, 52 + 24 * Math.cos(Math.PI * 0.32), 140 + 24 * Math.sin(Math.PI * 0.32));
  ctx.closePath();
  ctx.fillStyle = '#ffe9a8';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // rolling hills and lawn
  poly(ctx, [[0, 330], [130, 292], [300, 322], [470, 288], [606, 326], [606, 548], [0, 548]], '#2c6b47', 3);
  poly(ctx, [[0, 392], [180, 356], [400, 384], [606, 356], [606, 548], [0, 548]], '#357a50', 3);
  // a far pine row silhouetted on the back hill
  for (const [tx, ty, ts] of [[36, 322, 0.9], [76, 312, 1.1], [470, 306, 1], [512, 314, 0.85], [556, 322, 1.05], [596, 330, 0.8]]) {
    poly(ctx, [[tx - 13 * ts, ty], [tx, ty - 38 * ts], [tx + 13 * ts, ty]], '#1e4d3a', 2.4);
    poly(ctx, [[tx - 9 * ts, ty - 16 * ts], [tx, ty - 46 * ts], [tx + 9 * ts, ty - 16 * ts]], '#265c45', 2.2);
  }
  ctx.fillStyle = '#3f8f5f';
  ctx.fillRect(0, 438, W, H - 438);
  // mown lawn stripes, faint and identical on both panels
  ctx.fillStyle = 'rgba(255,255,220,0.05)';
  for (let i = 0; i < 6; i += 2) ctx.fillRect(i * 102, 438, 102, H - 438);
  line(ctx, 0, 438, W, 438, INK, 3);
  // lawn speckles and stepping-stone path
  const grass = seeded(55);
  ctx.strokeStyle = 'rgba(20,70,45,0.55)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 84; i++) {
    const gx = grass() * W, gy = 446 + grass() * 96;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 3, gy - 8);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 7, gy - 9);
    ctx.moveTo(gx + 2, gy);
    ctx.lineTo(gx + 2, gy - 11);
    ctx.stroke();
  }
  // stepping stones with speckled, cracked texture and pebble edging
  for (let i = 0; i < 4; i++) {
    const sx = 300 + (i % 2 ? 16 : -14), sy = 452 + i * 26, sr = 30 - i * 2;
    ellipse(ctx, sx, sy, sr, 10, '#cfc4a4', 2.6);
    ellipse(ctx, sx - sr * 0.3, sy - 2, sr * 0.45, 5, 'rgba(255,250,230,0.5)', 0);
    const speck = seeded(300 + i * 17);
    for (let j = 0; j < 7; j++) {
      circle(ctx, sx - sr + 6 + speck() * (sr * 2 - 12), sy - 5 + speck() * 10, 1.4 + speck() * 1.4, 'rgba(110,92,60,0.45)', 0);
    }
    curve(ctx, sx - 8, sy + 3, sx, sy - 2, sx + 10, sy + 2, 'rgba(110,92,60,0.5)', 1.8);
    for (const px of [sx - sr - 7, sx + sr + 7]) ellipse(ctx, px, sy + 3, 5.5, 3.6, '#b8ab8c', 1.8);
  }

  // observatory: stone drum, dome, slit, telescope
  rect(ctx, 216, 268, 168, 150, '#e9dcc0', 3.5, 6);
  // stone courses: offset brick joints clipped to the drum
  ctx.save();
  ctx.beginPath(); ctx.rect(216, 268, 168, 150); ctx.clip();
  for (let row = 0; row < 8; row++) {
    const by = 268 + row * 19;
    line(ctx, 216, by, 384, by, 'rgba(122,90,52,0.38)', 2.2);
    for (let bx = 216 + (row % 2) * 21; bx < 384; bx += 42) {
      line(ctx, bx, by, bx, by + 19, 'rgba(122,90,52,0.30)', 2);
    }
  }
  ctx.fillStyle = 'rgba(122,90,52,0.10)';
  ctx.fillRect(348, 268, 36, 150); // shaded east wall
  ctx.restore();
  rect(ctx, 216, 268, 168, 150, null, 3.5, 6);
  // ivy creeping up the west corner, clear of the round window
  const ivy = seeded(64);
  for (let i = 0; i < 16; i++) {
    const ix = 220 + ivy() * 26, iy = 414 - ivy() * 118;
    circle(ctx, ix, iy, 5 + ivy() * 5, i % 3 ? '#2c6b47' : '#3f8f5f', 1.8);
  }
  rect(ctx, 206, 254, 188, 18, TEAL, 3, 5); // cornice
  for (let i = 0; i < 12; i++) rect(ctx, 214 + i * 15, 262, 7, 8, 'rgba(255,246,221,0.35)', 0, 1); // dentils
  ctx.beginPath();
  ctx.arc(300, 256, 88, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#2e7d8a'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  // dome ribs
  for (const off of [-58, -30, 30, 58]) {
    curve(ctx, 300 + off, 256, 300 + off * 0.72, 196, 300, 170, 'rgba(13,63,66,0.55)', 2.6);
  }
  curve(ctx, 220, 226, 300, 206, 380, 226, 'rgba(13,63,66,0.55)', 2.6);
  curve(ctx, 238, 200, 300, 184, 362, 200, 'rgba(13,63,66,0.45)', 2.4);
  // rivets along the dome seams and a crescent weathervane shadow-line
  for (const off of [-58, -30, 30, 58]) {
    for (const u of [0.3, 0.55, 0.8]) {
      const rx = 300 + off * (1 - u * 0.55), ry = 256 - u * 78;
      circle(ctx, rx, ry, 2.2, 'rgba(255,246,221,0.65)', 0);
    }
  }
  ellipse(ctx, 262, 206, 26, 12, 'rgba(255,255,255,0.16)', 0, -0.5); // dome sheen
  // open slit
  poly(ctx, [[318, 256], [330, 182], [356, 190], [350, 256]], '#0e2f3d', 3);
  // telescope poking out (difference: brass becomes coral)
  ctx.save();
  ctx.translate(352, 232);
  ctx.rotate(-0.62);
  rect(ctx, -6, -13, 92, 26, diff('telescope') ? CORAL : '#c98a2e', 3, 8);
  rect(ctx, 66, -16, 22, 32, diff('telescope') ? '#b23c17' : '#8a5a1e', 3, 6);
  rect(ctx, -22, -8, 18, 16, '#5a4632', 2.6, 4);
  ellipse(ctx, 88, 0, 5, 13, '#bfe8e2', 2.4);
  ctx.restore();
  circle(ctx, 352, 238, 9, '#5a4632', 2.6);
  // finial (difference: the golden star is gone on the right)
  line(ctx, 300, 168, 300, 128, INK, 3.4);
  if (!diff('finial')) {
    circle(ctx, 300, 112, 24, 'rgba(255,209,102,0.30)', 0);
    sparkle(ctx, 300, 112, 17, '#ffd166', 2.8);
  } else {
    circle(ctx, 300, 126, 5, TEAL, 2.4);
  }
  // arched door and glowing round windows
  ctx.beginPath();
  ctx.moveTo(282, 418);
  ctx.lineTo(282, 368);
  ctx.arc(300, 368, 18, Math.PI, 0);
  ctx.lineTo(318, 418);
  ctx.closePath();
  ctx.fillStyle = TEAL; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, 300, 364, 8, '#ffd166', 2.4);
  circle(ctx, 311, 396, 2.8, MUSTARD, 1.6);
  for (const wx of [246, 354]) {
    circle(ctx, wx, 326, 17, '#ffd166', 3);
    line(ctx, wx - 17, 326, wx + 17, 326, INK, 2.2);
    line(ctx, wx, 309, wx, 343, INK, 2.2);
  }
  rect(ctx, 332, 382, 26, 20, '#fff1cf', 2.4, 3); // notice board
  line(ctx, 337, 389, 353, 389, INK, 2);
  line(ctx, 337, 395, 349, 395, INK, 2);

  // trees (difference: left tree's apples turn gold)
  roundTree(ctx, 92, 392, 1.25, '#2c6b47', CORAL, diff('apples') ? 4 : 7); // difference: three apples gone
  roundTree(ctx, 528, 386, 1.05, '#357a50', ROSE);
  roundTree(ctx, 168, 356, 0.72, '#3f8f5f', null);
  // pine silhouettes at the edges
  for (const [px, ps] of [[24, 1], [584, 1.15]]) {
    rect(ctx, px - 5 * ps, 372, 10 * ps, 34 * ps, '#5a3a24', 2.4, 3);
    poly(ctx, [[px - 34 * ps, 378], [px, 300 * ps + 40], [px + 34 * ps, 378]], '#1e4d3a', 3);
    poly(ctx, [[px - 26 * ps, 330], [px, 262 * ps + 40], [px + 26 * ps, 330]], '#265c45', 3);
  }

  // picket fence with a gate (difference: gate swung open)
  const fenceY = 404;
  for (let x = 8; x < W - 8; x += 26) {
    if (x > 206 && x < 272) continue; // gate opening
    poly(ctx, [[x, fenceY + 34], [x, fenceY - 6], [x + 8, fenceY - 16], [x + 16, fenceY - 6], [x + 16, fenceY + 34]], '#f3e6c4', 2.4);
  }
  line(ctx, 4, fenceY + 8, 212, fenceY + 8, '#d9c69a', 6);
  line(ctx, 272, fenceY + 8, 602, fenceY + 8, '#d9c69a', 6);
  line(ctx, 4, fenceY + 26, 212, fenceY + 26, '#d9c69a', 6);
  line(ctx, 272, fenceY + 26, 602, fenceY + 26, '#d9c69a', 6);
  rect(ctx, 206, fenceY - 20, 10, 58, '#8a5a34', 2.6, 3);
  rect(ctx, 266, fenceY - 20, 10, 58, '#8a5a34', 2.6, 3);
  circle(ctx, 211, fenceY - 24, 7, CORAL, 2.4);
  circle(ctx, 271, fenceY - 24, 7, CORAL, 2.4);
  if (!diff('gate')) {
    for (let i = 0; i < 3; i++) {
      const gx = 222 + i * 17;
      poly(ctx, [[gx, fenceY + 34], [gx, fenceY - 4], [gx + 7, fenceY - 14], [gx + 14, fenceY - 4], [gx + 14, fenceY + 34]], '#e4572e', 2.4);
    }
    line(ctx, 220, fenceY + 10, 268, fenceY + 10, '#b23c17', 5);
    circle(ctx, 262, fenceY + 16, 4, MUSTARD, 2);
  } else {
    // swung toward the viewer: foreshortened, hinged on the left post
    poly(ctx, [[216, fenceY - 12], [252, fenceY + 2], [252, fenceY + 48], [216, fenceY + 36]], '#e4572e', 2.8);
    line(ctx, 228, fenceY - 6, 228, fenceY + 40, '#b23c17', 4);
    line(ctx, 240, fenceY - 1, 240, fenceY + 44, '#b23c17', 4);
    circle(ctx, 248, fenceY + 24, 4, MUSTARD, 2);
  }

  // layered bushes hugging the fence, kept clear of the gate and lantern
  for (const [bx, bs] of [[36, 1], [128, 0.85], [316, 0.9], [424, 1], [486, 0.8], [572, 0.9]]) {
    circle(ctx, bx - 18 * bs, 430, 17 * bs, '#2c6b47', 2.6);
    circle(ctx, bx + 18 * bs, 430, 17 * bs, '#2c6b47', 2.6);
    circle(ctx, bx, 416, 21 * bs, '#357a50', 2.8);
    circle(ctx, bx - 8 * bs, 408, 6 * bs, 'rgba(255,255,220,0.22)', 0);
    for (const [fx, fy] of [[-14, 424], [10, 418], [2, 434]]) {
      circle(ctx, bx + fx * bs, fy, 3.2, '#ffd166', 1.4);
    }
  }
  // lavender spikes flanking the path
  for (const lx of [238, 252, 352, 366]) {
    for (let i = -1; i <= 1; i++) {
      curve(ctx, lx, 486, lx + i * 5, 466, lx + i * 8, 452, LEAF_DARK, 2.4);
      ellipse(ctx, lx + i * 8, 448, 4, 9, '#9a6bc9', 1.8);
    }
  }

  // path lantern (difference: lit on the left, dark on the right)
  line(ctx, 528, 446, 528, 404, INK, 5);
  lantern(ctx, 528, 392, 0.85, CORAL, !diff('lantern'));
  line(ctx, 64, 452, 64, 420, INK, 4);
  lantern(ctx, 64, 412, 0.66, TEAL, true);

  // star-chart board on an easel, west of the gate
  line(ctx, 132, 452, 122, 404, '#7a4a2b', 4);
  line(ctx, 168, 452, 178, 404, '#7a4a2b', 4);
  rect(ctx, 118, 398, 64, 48, '#173f4a', 3, 5);
  rect(ctx, 118, 398, 64, 48, null, 0, 5);
  const chart = [[130, 434], [142, 418], [154, 428], [164, 410], [174, 422]];
  ctx.beginPath();
  chart.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = 'rgba(255,233,168,0.7)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  for (const [x, y] of chart) sparkle(ctx, x, y, 4.5, '#ffe9a8', 0);
  ctx.beginPath(); ctx.arc(168, 436, 6, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,233,168,0.8)'; ctx.lineWidth = 1.8; ctx.stroke();
  // a brass globe on a stand beside the path
  line(ctx, 338, 486, 338, 464, '#7a4a2b', 4.5);
  poly(ctx, [[324, 488], [352, 488], [346, 478], [330, 478]], '#8a5a34', 2.6);
  circle(ctx, 338, 446, 19, '#7fc4bd', 3);
  curve(ctx, 322, 438, 336, 446, 354, 440, '#2e7d6b', 5);
  curve(ctx, 326, 456, 340, 450, 352, 454, '#3f8f5f', 5);
  curve(ctx, 338, 427, 330, 446, 338, 465, 'rgba(23,63,58,0.5)', 2);
  curve(ctx, 320, 446, 338, 452, 356, 446, 'rgba(23,63,58,0.5)', 2);
  curve(ctx, 322, 462, 338, 424, 356, 430, '#c98a2e', 3); // meridian ring
  // a second lantern post at the garden's east edge
  line(ctx, 588, 512, 588, 470, INK, 4.5);
  lantern(ctx, 588, 460, 0.72, MUSTARD, true);

  // bench with a book and mug (difference: book gone)
  for (let i = 0; i < 3; i++) rect(ctx, 356, 438 + i * 13, 104, 9, '#8a5a34', 2.4, 4);
  rect(ctx, 352, 478, 112, 11, '#a06a3a', 2.8, 4);
  line(ctx, 364, 489, 360, 516, INK, 5);
  line(ctx, 452, 489, 456, 516, INK, 5);
  line(ctx, 356, 462, 356, 478, INK, 4);
  line(ctx, 460, 462, 460, 478, INK, 4);
  if (!diff('bench')) {
    poly(ctx, [[392, 478], [404, 462], [416, 478]], '#fff6dd', 2.6);
    poly(ctx, [[416, 478], [428, 462], [440, 478]], '#fff1cf', 2.6);
    line(ctx, 416, 464, 416, 478, INK, 2.2);
    rect(ctx, 388, 474, 56, 6, ROSE, 2, 2);
  }
  rect(ctx, 444, 464, 14, 14, MUSTARD, 2.4, 3); // mug
  curve(ctx, 458, 467, 466, 471, 458, 476, INK, 2.4);
  curve(ctx, 448, 458, 444, 450, 449, 443, 'rgba(255,243,205,0.7)', 2.6);

  // flower beds (difference: tulips coral -> violet)
  ellipse(ctx, 128, 514, 104, 30, '#6b4a2f', 3);
  ellipse(ctx, 128, 508, 96, 24, '#7d5836', 0);
  const tulip = diff('flowers') ? '#9a6bc9' : CORAL;
  flower(ctx, 62, 512, 1, tulip);
  flower(ctx, 96, 520, 1.15, tulip);
  flower(ctx, 128, 510, 1.25, tulip);
  flower(ctx, 160, 520, 1.1, tulip);
  flower(ctx, 192, 512, 0.95, tulip);
  flower(ctx, 80, 528, 0.8, '#fff1cf');
  flower(ctx, 176, 530, 0.8, MUSTARD);
  ellipse(ctx, 520, 522, 74, 24, '#6b4a2f', 3);
  flower(ctx, 478, 520, 0.95, ROSE);
  flower(ctx, 514, 528, 1.1, '#fff1cf');
  flower(ctx, 550, 520, 0.95, MUSTARD);
  flower(ctx, 496, 534, 0.75, CORAL);

  // a daisy-and-clover strip along the bottom edge
  const daisy = seeded(808);
  for (let i = 0; i < 16; i++) {
    const dx = 24 + daisy() * 558, dy = 534 + daisy() * 10;
    if (dx > 230 && dx < 340) continue; // keep the can and path clear
    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5;
      circle(ctx, dx + Math.cos(a) * 4, dy + Math.sin(a) * 4, 3, '#fff6dd', 1.2);
    }
    circle(ctx, dx, dy, 2.6, MUSTARD, 1.2);
  }

  // watering can (difference: teal -> mustard) and mushrooms
  const canCol = diff('can') ? MUSTARD : TEAL;
  rect(ctx, 262, 482, 42, 34, canCol, 3, 7);
  poly(ctx, [[262, 492], [238, 472], [232, 482], [258, 506]], canCol, 2.8);
  circle(ctx, 234, 476, 8, canCol, 2.6);
  curve(ctx, 304, 488, 326, 496, 306, 512, INK, 4.5);
  curve(ctx, 268, 482, 283, 466, 298, 482, INK, 4);
  circle(ctx, 283, 499, 7, 'rgba(255,246,221,0.8)', 2);
  mushroom(ctx, 36, 538, 1);
  mushroom(ctx, 66, 544, 0.7, ROSE);
  mushroom(ctx, 574, 470, 0.8, MUSTARD);

  // fireflies drifting, identical both panels
  const ff = seeded(2024);
  for (let i = 0; i < 22; i++) {
    const bx = ff() * W, by = 330 + ff() * 190;
    const fx = bx + Math.sin(t * 0.9 + i * 2.1) * 14;
    const fy = by + Math.cos(t * 1.2 + i * 1.6) * 9;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i * 2.7));
    ctx.save();
    ctx.globalAlpha = glow;
    circle(ctx, fx, fy, 7, 'rgba(255,224,130,0.35)', 0);
    circle(ctx, fx, fy, 2.6, '#ffe082', 0);
    ctx.restore();
  }
  // a hedgehog by the path
  ellipse(ctx, 348, 532, 20, 13, '#8a6a4a', 2.8);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i * Math.PI) / 6;
    line(ctx, 348 + Math.cos(a) * 16, 530 + Math.sin(a) * 10, 348 + Math.cos(a) * 24, 528 + Math.sin(a) * 15, '#5a4632', 2.6);
  }
  circle(ctx, 366, 530, 8, '#e9d2ac', 2.4);
  circle(ctx, 369, 528, 1.8, INK, 0);
  circle(ctx, 374, 532, 2.4, ROSE, 1.2);

  paperGrain(ctx, W, H, 37);
}
