// Scene I — Harbor at Dawn. Painted twice from the same code; `diff(id)` is
// true only for the right-hand panel, where that one element changes.

import { INK, TEAL, CORAL, MUSTARD, ROSE, LEAF, circle, ellipse, poly, rect, line, curve, text, cloud, paperGrain, seeded } from './art.js';
import { PANEL_W as W, PANEL_H as H } from './data.js';

function gull(ctx, x, y, s, flap) {
  const lift = Math.sin(flap) * 5 * s;
  curve(ctx, x - 17 * s, y + lift, x - 6 * s, y - 8 * s, x, y, INK, 3);
  curve(ctx, x, y, x + 6 * s, y - 8 * s, x + 17 * s, y + lift, INK, 3);
  ellipse(ctx, x, y + 2 * s, 7 * s, 4 * s, '#ffffff', 2.2);
  circle(ctx, x + 7 * s, y, 3.4 * s, '#ffffff', 2);
  poly(ctx, [[x + 10 * s, y - 1 * s], [x + 16 * s, y + 1 * s], [x + 10 * s, y + 3 * s]], MUSTARD, 1.6);
}

function cottage(ctx, x, y, w, h, wall, roof, diff, litWindow) {
  rect(ctx, x, y, w, h, wall, 3, 3);
  // weatherboard planks on the walls
  for (let py = y + 14; py < y + h - 6; py += 14) {
    line(ctx, x + 3, py, x + w - 3, py, 'rgba(122,74,43,0.20)', 2);
  }
  poly(ctx, [[x - 10, y + 4], [x + w / 2, y - 42], [x + w + 10, y + 4]], roof, 3);
  // roof tiles: scalloped rows clipped inside the roof triangle
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 4); ctx.lineTo(x + w / 2, y - 42); ctx.lineTo(x + w + 10, y + 4); ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(23,63,58,0.38)';
  ctx.lineWidth = 2.2;
  for (let row = 0; row < 4; row++) {
    const ty = y - 30 + row * 11;
    for (let tx = x - 6 + (row % 2) * 8; tx < x + w + 8; tx += 16) {
      ctx.beginPath();
      ctx.arc(tx + 8, ty, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 4); ctx.lineTo(x + w / 2, y - 42); ctx.lineTo(x + w / 2, y + 4); ctx.closePath();
  ctx.fill();
  ctx.restore();
  rect(ctx, x + w - 26, y - 38, 13, 30, '#9b5b43', 2.6, 2); // chimney
  for (let by = y - 30; by < y - 12; by += 8) line(ctx, x + w - 26, by, x + w - 13, by, 'rgba(60,36,18,0.4)', 1.8);
  rect(ctx, x + w - 28, y - 42, 17, 6, '#7a4632', 2.2, 2); // chimney cap
  ellipse(ctx, x + w - 19, y - 48, 8, 6, 'rgba(255,255,255,0.85)', 0);
  ellipse(ctx, x + w - 12, y - 60, 11, 8, 'rgba(255,255,255,0.7)', 0);
  // door with round top and knob
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 13, y + h);
  ctx.lineTo(x + w / 2 - 13, y + h - 34);
  ctx.arc(x + w / 2, y + h - 34, 13, Math.PI, 0);
  ctx.lineTo(x + w / 2 + 13, y + h);
  ctx.closePath();
  ctx.fillStyle = TEAL; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, x + w / 2 + 7, y + h - 20, 2.6, MUSTARD, 1.6);
  // two windows; the left one is the difference in the first cottage
  for (const wx of [x + 14, x + w - 38]) {
    const lit = litWindow && wx === x + 14 ? !diff('window') : true;
    // louvred shutters either side
    for (const sx of [wx - 11, wx + 26]) {
      rect(ctx, sx, y + 26, 9, 30, TEAL, 2.2, 2);
      for (let ly = y + 32; ly < y + 54; ly += 6) line(ctx, sx + 1.5, ly, sx + 7.5, ly, 'rgba(255,246,221,0.5)', 1.6);
    }
    rect(ctx, wx, y + 26, 24, 30, lit ? '#ffd166' : '#33555e', 2.8, 3);
    // curtains tied back at the top corners
    poly(ctx, [[wx + 1, y + 27], [wx + 10, y + 27], [wx + 1, y + 42]], lit ? 'rgba(255,246,221,0.9)' : 'rgba(255,246,221,0.35)', 0);
    poly(ctx, [[wx + 23, y + 27], [wx + 14, y + 27], [wx + 23, y + 42]], lit ? 'rgba(255,246,221,0.9)' : 'rgba(255,246,221,0.35)', 0);
    line(ctx, wx + 12, y + 26, wx + 12, y + 56, INK, 2.2);
    line(ctx, wx, y + 41, wx + 24, y + 41, INK, 2.2);
    rect(ctx, wx - 3, y + 56, 30, 6, ROSE, 2, 2); // flower box
    circle(ctx, wx + 4, y + 54, 3.4, CORAL, 1.4);
    circle(ctx, wx + 12, y + 52, 3.4, MUSTARD, 1.4);
    circle(ctx, wx + 20, y + 54, 3.4, '#ffffff', 1.4);
  }
}

function boat(ctx, x, y, s, hull, sailFill, diff, striped) {
  line(ctx, x, y - 96 * s, x, y, '#7a4a2b', 4.5 * s); // mast
  // main sail
  poly(ctx, [[x + 4 * s, y - 92 * s], [x + 4 * s, y - 10 * s], [x + 58 * s, y - 10 * s]], sailFill, 3);
  if (striped && !diff('sail')) {
    poly(ctx, [[x + 4 * s, y - 58 * s], [x + 34 * s, y - 58 * s], [x + 47 * s, y - 34 * s], [x + 4 * s, y - 34 * s]], CORAL, 2.4);
  }
  poly(ctx, [[x - 4 * s, y - 84 * s], [x - 4 * s, y - 10 * s], [x - 42 * s, y - 10 * s]], '#fff6dd', 3);
  poly(ctx, [[x, y - 96 * s], [x + 20 * s, y - 90 * s], [x, y - 83 * s]], ROSE, 2.2);
  // hull with plank lines and portholes
  poly(ctx, [[x - 62 * s, y], [x + 68 * s, y], [x + 48 * s, y + 30 * s], [x - 40 * s, y + 30 * s]], hull, 3);
  line(ctx, x - 54 * s, y + 12 * s, x + 58 * s, y + 12 * s, 'rgba(23,63,58,0.5)', 2.4);
  for (const px of [-28, 0, 28]) circle(ctx, x + px * s, y + 16 * s, 4.6 * s, '#ffd166', 2);
  // hull and sail reflections shimmering under the boat
  ellipse(ctx, x, y + 40 * s, 52 * s, 7 * s, 'rgba(255,246,221,0.20)', 0);
  poly(ctx, [[x + 6 * s, y + 38 * s], [x + 44 * s, y + 38 * s], [x + 10 * s, y + 62 * s]], 'rgba(255,246,221,0.16)', 0);
  for (let i = 0; i < 3; i++) {
    line(ctx, x - 36 * s + i * 30 * s, y + 50 * s + (i % 2) * 8 * s, x - 16 * s + i * 30 * s, y + 50 * s + (i % 2) * 8 * s, 'rgba(255,207,77,0.5)', 3);
  }
  // reflection dashes
  for (let i = 0; i < 4; i++) {
    line(ctx, x - 44 * s + i * 26 * s, y + 42 * s + (i % 2) * 7 * s, x - 26 * s + i * 26 * s, y + 42 * s + (i % 2) * 7 * s, 'rgba(255,255,255,0.65)', 3);
  }
}

function crate(ctx, x, y, s, fill = '#c98a4b') {
  rect(ctx, x, y, 44 * s, 40 * s, fill, 3, 3);
  // horizontal wood planks with grain streaks and corner nails
  for (let i = 1; i < 4; i++) line(ctx, x + 2, y + i * 10 * s, x + 42 * s, y + i * 10 * s, 'rgba(90,54,26,0.45)', 2);
  for (const [gx, gy, gl] of [[8, 6, 14], [24, 16, 12], [10, 26, 16], [28, 35, 10]]) {
    line(ctx, x + gx * s, y + gy * s, x + (gx + gl) * s, y + gy * s, 'rgba(90,54,26,0.35)', 1.8);
  }
  line(ctx, x, y, x + 44 * s, y + 40 * s, 'rgba(23,63,58,0.55)', 2.6);
  line(ctx, x + 44 * s, y, x, y + 40 * s, 'rgba(23,63,58,0.55)', 2.6);
  for (const [nx, ny] of [[4, 4], [40, 4], [4, 36], [40, 36]]) circle(ctx, x + nx * s, y + ny * s, 1.8 * s, '#5a4632', 0);
  rect(ctx, x, y, 44 * s, 8 * s, 'rgba(255,255,255,0.18)', 0);
}

function barrel(ctx, x, y, s, fill = '#8a5a34') {
  ctx.beginPath();
  ctx.moveTo(x - 17 * s, y - 44 * s);
  ctx.quadraticCurveTo(x - 24 * s, y - 22 * s, x - 17 * s, y);
  ctx.lineTo(x + 17 * s, y);
  ctx.quadraticCurveTo(x + 24 * s, y - 22 * s, x + 17 * s, y - 44 * s);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ellipse(ctx, x, y - 44 * s, 17 * s, 5.5 * s, '#d9a05f', 2.6);
  for (const off of [-11, 0, 11]) {
    curve(ctx, x + off * s, y - 43 * s, x + off * 1.25 * s, y - 22 * s, x + off * s, y - 1 * s, 'rgba(60,36,18,0.4)', 1.9);
  }
  curve(ctx, x - 21 * s, y - 32 * s, x, y - 26 * s, x + 21 * s, y - 32 * s, INK, 2.6);
  curve(ctx, x - 21 * s, y - 12 * s, x, y - 6 * s, x + 21 * s, y - 12 * s, INK, 2.6);
}

export function paintHarbor(ctx, diff, t) {
  // dawn sky
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#8fd0c9');
  sky.addColorStop(0.45, '#f7dc9f');
  sky.addColorStop(1, '#f9b87e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // sun (difference: rays vanish and it blushes coral on the right)
  const sunX = 498, sunY = 78;
  if (!diff('sun')) {
    ctx.save();
    ctx.strokeStyle = MUSTARD;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + t * 0.05;
      ctx.beginPath();
      ctx.moveTo(sunX + Math.cos(a) * 40, sunY + Math.sin(a) * 40);
      ctx.lineTo(sunX + Math.cos(a) * 56, sunY + Math.sin(a) * 56);
      ctx.stroke();
    }
    ctx.restore();
  }
  circle(ctx, sunX, sunY, 34, diff('sun') ? CORAL : '#ffcf4d', 3.5);
  circle(ctx, sunX - 10, sunY - 4, 3.2, INK, 0);
  circle(ctx, sunX + 10, sunY - 4, 3.2, INK, 0);
  curve(ctx, sunX - 11, sunY + 8, sunX, sunY + 17, sunX + 11, sunY + 8, INK, 3);
  circle(ctx, sunX - 19, sunY + 7, 5, 'rgba(228,87,46,0.45)', 0);
  circle(ctx, sunX + 19, sunY + 7, 5, 'rgba(228,87,46,0.45)', 0);

  // drifting clouds (same clock both panels)
  const drift = (t * 6) % 700;
  cloud(ctx, ((40 + drift) % 700) - 90, 56, 0.85);
  cloud(ctx, ((330 + drift * 0.6) % 700) - 90, 118, 0.62, '#fff2d4');
  cloud(ctx, ((560 + drift * 0.8) % 700) - 90, 168, 0.55, '#ffe9c9');

  // gulls (difference: the middle gull is gone on the right)
  gull(ctx, 196, 66, 1, t * 6);
  if (!diff('gull')) gull(ctx, 306, 92, 1.15, t * 6 + 2);
  gull(ctx, 408, 52, 0.8, t * 6 + 4);
  gull(ctx, 140, 132, 0.7, t * 6 + 1);
  gull(ctx, 252, 40, 0.55, t * 6 + 5);
  gull(ctx, 452, 140, 0.6, t * 6 + 2.5);
  gull(ctx, 84, 40, 0.5, t * 6 + 3.5);

  // distant headland and sea
  poly(ctx, [[330, 330], [440, 272], [540, 306], [606, 330], [606, 380], [330, 380]], '#5e968b', 3);
  poly(ctx, [[330, 330], [440, 272], [470, 292], [400, 330]], '#74ab9c', 0);
  // pine specks along the headland ridge
  for (const [tx, ty, ts] of [[392, 300, 0.8], [428, 284, 1], [466, 296, 0.75], [502, 308, 0.65], [356, 318, 0.6]]) {
    poly(ctx, [[tx - 9 * ts, ty], [tx, ty - 24 * ts], [tx + 9 * ts, ty]], '#2c6b47', 2);
    line(ctx, tx, ty, tx, ty + 7 * ts, '#5a3a24', 2.6);
  }
  // a far-off sailboat on the horizon line
  poly(ctx, [[566, 332], [566, 306], [584, 332]], '#fff6dd', 2.2);
  poly(ctx, [[562, 332], [562, 312], [550, 332]], '#ffe9a8', 2);
  poly(ctx, [[546, 334], [588, 334], [580, 342], [554, 342]], '#7a4a2b', 2.2);
  const sea = ctx.createLinearGradient(0, 330, 0, 486);
  sea.addColorStop(0, '#2b8a8f');
  sea.addColorStop(1, '#14635d');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 348, W, 140);
  line(ctx, 0, 348, W, 348, INK, 3);
  // water shimmer, identical both sides
  const rnd = seeded(42);
  ctx.strokeStyle = 'rgba(255,243,205,0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const wx = rnd() * W, wy = 362 + rnd() * 112, len = 14 + rnd() * 26;
    const wob = Math.sin(t * 2 + i * 1.7) * 3;
    ctx.beginPath();
    ctx.moveTo(wx + wob, wy);
    ctx.lineTo(wx + wob + len, wy);
    ctx.stroke();
  }
  // sun path on the water
  for (let i = 0; i < 6; i++) {
    const wy = 360 + i * 19, len = 34 - i * 3;
    line(ctx, 498 - len / 2 + Math.sin(t * 2.4 + i) * 4, wy, 498 + len / 2 + Math.sin(t * 2.4 + i) * 4, wy, 'rgba(255,207,77,0.8)', 4);
  }

  // bobbing channel buoys
  for (const [bx, by, bc] of [[302, 434, CORAL], [596, 404, MUSTARD]]) {
    const bob = Math.sin(t * 2.2 + bx) * 2.5;
    poly(ctx, [[bx - 11, by + bob], [bx + 11, by + bob], [bx + 6, by + 14 + bob], [bx - 6, by + 14 + bob]], bc, 2.6);
    line(ctx, bx, by + bob, bx, by - 14 + bob, INK, 3);
    circle(ctx, bx, by - 17 + bob, 4.5, '#fff6dd', 2);
    ellipse(ctx, bx, by + 19, 17, 4, 'rgba(255,246,221,0.35)', 0);
  }
  // lighthouse reflection: coral and cream streaks under its rocks
  for (let i = 0; i < 5; i++) {
    const ry = 420 + i * 12, rl = 44 - i * 5;
    line(ctx, 96 - rl / 2 + Math.sin(t * 2 + i * 1.4) * 3, ry, 96 + rl / 2 + Math.sin(t * 2 + i * 1.4) * 3, ry,
      i % 2 ? 'rgba(255,246,221,0.55)' : 'rgba(228,87,46,0.55)', 3.6);
  }

  // lighthouse on its rocks
  poly(ctx, [[18, 452], [52, 398], [118, 392], [168, 438], [176, 470], [10, 470]], '#7d8b93', 3);
  poly(ctx, [[52, 398], [118, 392], [140, 420], [70, 428]], '#97a5ab', 0);
  const tower = [[64, 404], [74, 196], [118, 196], [128, 404]];
  poly(ctx, tower, '#fff6dd', 3.5);
  // coral bands clipped to the tower
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(64, 404); ctx.lineTo(74, 196); ctx.lineTo(118, 196); ctx.lineTo(128, 404); ctx.closePath();
  ctx.clip();
  ctx.fillStyle = CORAL;
  ctx.fillRect(58, 232, 76, 34);
  ctx.fillRect(58, 312, 76, 34);
  ctx.fillStyle = 'rgba(23,63,58,0.10)';
  ctx.fillRect(104, 190, 30, 220);
  ctx.restore();
  rect(ctx, 84, 272, 24, 30, '#ffd166', 2.8, 10); // lamp-room window in the shaft
  line(ctx, 96, 272, 96, 302, INK, 2.2);
  rect(ctx, 82, 356, 28, 48, TEAL, 3, 12); // door
  circle(ctx, 103, 382, 2.8, MUSTARD, 1.6);
  // gallery, lamp and roof
  rect(ctx, 62, 182, 68, 14, TEAL, 3, 3);
  for (let i = 0; i < 6; i++) line(ctx, 70 + i * 11, 182, 70 + i * 11, 168, INK, 2.4);
  line(ctx, 64, 168, 128, 168, INK, 3);
  rect(ctx, 76, 138, 40, 32, '#ffe9a8', 3, 3);
  circle(ctx, 96, 154, 10, '#ffcf4d', 2.6);
  // light beam sweeping, identical on both panels
  ctx.save();
  ctx.globalAlpha = 0.07 + 0.03 * Math.sin(t * 1.4);
  poly(ctx, [[96, 154], [330, 96 + Math.sin(t * 1.4) * 26], [330, 176 + Math.sin(t * 1.4) * 26]], '#ffd166', 0);
  ctx.restore();
  poly(ctx, [[68, 140], [96, 108], [124, 140]], ROSE, 3);
  // flag (difference: it flies right on the left panel, left on the twin)
  line(ctx, 96, 108, 96, 82, INK, 3);
  circle(ctx, 96, 80, 4, MUSTARD, 2);
  const wave = Math.sin(t * 5) * 3;
  if (diff('flag')) {
    poly(ctx, [[96, 84], [64, 90 + wave], [96, 100]], CORAL, 2.6);
    line(ctx, 94, 92, 72, 92 + wave * 0.7, 'rgba(255,246,221,0.8)', 2.4);
  } else {
    poly(ctx, [[96, 84], [128, 90 + wave], [96, 100]], CORAL, 2.6);
    line(ctx, 98, 92, 120, 92 + wave * 0.7, 'rgba(255,246,221,0.8)', 2.4);
  }

  // cottages along the quay
  cottage(ctx, 168, 288, 104, 104, '#fff1cf', CORAL, diff, true);
  cottage(ctx, 284, 308, 88, 84, '#d9ecdd', TEAL, diff, false);
  text(ctx, 'CAFÉ', 328, 342, 15, INK);
  // café awning and tables
  for (let i = 0; i < 5; i++) {
    poly(ctx, [[288 + i * 17, 356], [305 + i * 17, 356], [301 + i * 17, 370], [292 + i * 17, 370]], i % 2 ? '#fff6dd' : ROSE, 2);
  }
  circle(ctx, 306, 392, 11, '#ffffff', 2.6);
  line(ctx, 306, 392, 306, 408, INK, 3);
  circle(ctx, 348, 392, 11, '#ffffff', 2.6);
  line(ctx, 348, 392, 348, 408, INK, 3);

  // bunting from lighthouse to a quay pole (difference: one pennant missing)
  line(ctx, 452, 392, 452, 210, '#7a4a2b', 5);
  circle(ctx, 452, 206, 6, MUSTARD, 2.4);
  const flagCols = [CORAL, MUSTARD, TEAL, ROSE, '#fff6dd', CORAL, MUSTARD, TEAL, ROSE, '#fff6dd', CORAL, MUSTARD];
  ctx.beginPath();
  ctx.moveTo(126, 176);
  ctx.quadraticCurveTo(290, 236, 452, 210);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    if (diff('bunting') && i === 5) continue; // the missing pennant, near x=252
    const u = (i + 0.5) / 12;
    const bx = (1 - u) * (1 - u) * 126 + 2 * (1 - u) * u * 290 + u * u * 452;
    const by = (1 - u) * (1 - u) * 176 + 2 * (1 - u) * u * 236 + u * u * 210;
    const sway = Math.sin(t * 3 + i) * 2;
    poly(ctx, [[bx - 11, by], [bx + 11, by], [bx + sway, by + 24]], flagCols[i], 2.2);
  }

  // boats (difference: the big sail's coral stripe)
  boat(ctx, 428, 408, 0.92, TEAL, '#fff6dd', diff, true);
  boat(ctx, 548, 438, 0.55, CORAL, '#ffe9a8', diff, false);
  boat(ctx, 210, 446, 0.5, ROSE, '#ffffff', diff, false);

  // quay foreground
  ctx.fillStyle = '#e8c48f';
  ctx.fillRect(0, 470, W, H - 470);
  line(ctx, 0, 470, W, 470, INK, 3.5);
  // dock plank seams along the quay edge
  for (let px = 18; px < W; px += 42) line(ctx, px, 472, px - 6, 492, 'rgba(122,74,43,0.4)', 2.4);
  line(ctx, 0, 492, W, 492, 'rgba(122,74,43,0.30)', 2.2);
  const cob = seeded(9);
  ctx.strokeStyle = 'rgba(122,74,43,0.35)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 26; i++) {
    const cx = cob() * W, cy = 484 + cob() * 54;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 18 + cob() * 14, 6 + cob() * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // crates, barrels, rope, gull on a post, fish baskets
  crate(ctx, 26, 486, 1);
  crate(ctx, 74, 500, 0.85, '#b97c3f');
  crate(ctx, 40, 448, 0.8, '#d9a05f');
  barrel(ctx, 150, 530, 1);
  barrel(ctx, 190, 534, 0.9, '#a06a3a');
  if (diff('barrel')) barrel(ctx, 528, 528, 1.05, '#8a5a34'); // the extra barrel
  crate(ctx, 452, 492, 0.95);
  // fishing net draped over the crate stack, cork floats along its hem
  ctx.save();
  ctx.strokeStyle = 'rgba(20,99,93,0.55)';
  ctx.lineWidth = 1.9;
  for (let i = 0; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 17, 452);
    ctx.quadraticCurveTo(34 + i * 17, 486, 26 + i * 18, 512);
    ctx.stroke();
  }
  for (let j = 0; j <= 4; j++) {
    ctx.beginPath();
    ctx.moveTo(28, 458 + j * 14);
    ctx.quadraticCurveTo(72, 468 + j * 14, 118, 456 + j * 15);
    ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; i < 6; i++) circle(ctx, 28 + i * 18, 514 + (i % 2) * 3, 4.2, i % 2 ? MUSTARD : CORAL, 2);
  ellipse(ctx, 300, 522, 34, 12, '#c9a86a', 3); // coiled rope
  ellipse(ctx, 300, 518, 24, 8, '#e0c184', 2.6);
  ellipse(ctx, 300, 515, 13, 5, '#c9a86a', 2.2);
  ellipse(ctx, 408, 528, 26, 10, '#c9a86a', 3); // second rope coil by the post
  ellipse(ctx, 408, 524, 17, 7, '#e0c184', 2.4);
  curve(ctx, 396, 520, 376, 502, 364, 490, '#a98a52', 3.4); // rope up to the post
  rect(ctx, 356, 478, 10, 56, '#7a4a2b', 2.6, 3); // mooring post
  line(ctx, 356, 492, 366, 492, '#a98a52', 4);
  line(ctx, 356, 500, 366, 500, '#a98a52', 4);
  gull(ctx, 361, 468, 0.9, t * 6 + 3);
  // basket of fish
  poly(ctx, [[228, 512], [282, 512], [272, 540], [238, 540]], '#b97c3f', 3);
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 242 + i * 14, 508, 11, 5.5, '#9fc6c9', 2.2, -0.5 + i * 0.4);
    circle(ctx, 236 + i * 14, 506, 1.8, INK, 0);
  }
  // lamp post with warm bulb
  line(ctx, 580, 534, 580, 448, INK, 5);
  curve(ctx, 580, 448, 580, 432, 562, 432, INK, 4);
  circle(ctx, 558, 440, 10, '#ffd166', 3);
  circle(ctx, 558, 440, 20, 'rgba(255,209,102,0.25)', 0);
  // potted plants by the cottage door
  for (const px of [118, 338]) {
    poly(ctx, [[px - 11, 516], [px + 11, 516], [px + 8, 538], [px - 8, 538]], CORAL, 2.6);
    circle(ctx, px - 7, 506, 9, LEAF, 2.4);
    circle(ctx, px + 7, 506, 9, LEAF, 2.4);
    circle(ctx, px, 496, 10, '#4da96b', 2.4);
    circle(ctx, px - 4, 500, 3, ROSE, 1.4);
    circle(ctx, px + 6, 508, 3, MUSTARD, 1.4);
  }

  paperGrain(ctx, W, H, 11);
}
