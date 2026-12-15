// Scene II — Night Market. Same contract as the harbor: `diff(id)` flips
// exactly one element on the right-hand panel.

import { INK, TEAL, CORAL, MUSTARD, ROSE, LEAF, circle, ellipse, poly, rect, line, curve, text, lantern, paperGrain, seeded, sparkle } from './art.js';
import { PANEL_W as W, PANEL_H as H } from './data.js';

function stall(ctx, x, w, awningA, awningB, counter, stripes = 7) {
  // posts and back wall
  rect(ctx, x, 252, w, 196, '#3a2c4e', 3, 4);
  rect(ctx, x + 8, 262, w - 16, 120, '#57406e', 0, 4);
  // back-wall shelves and warm interior glow
  const glow = ctx.createRadialGradient(x + w / 2, 330, 8, x + w / 2, 330, w * 0.72);
  glow.addColorStop(0, 'rgba(255,196,86,0.30)');
  glow.addColorStop(1, 'rgba(255,196,86,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, 252, w, 196);
  for (const sy of [306, 348]) line(ctx, x + 12, sy, x + w - 12, sy, 'rgba(255,243,205,0.28)', 3);
  line(ctx, x + 6, 448, x + 6, 246, '#7a4a2b', 7);
  line(ctx, x + w - 6, 448, x + w - 6, 246, '#7a4a2b', 7);
  // scalloped striped awning (the middle stall loses two stripes on the twin)
  for (let i = 0; i < stripes; i++) {
    const sx = x - 8 + (i * (w + 16)) / stripes;
    const sw = (w + 16) / stripes;
    ctx.beginPath();
    ctx.moveTo(sx, 208);
    ctx.lineTo(sx + sw, 208);
    ctx.lineTo(sx + sw, 244);
    ctx.arc(sx + sw / 2, 244, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? awningB : awningA;
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  }
  poly(ctx, [[x - 8, 208], [x + w / 2, 178], [x + w + 8, 208]], awningA, 3);
  // counter with cloth front
  rect(ctx, x - 4, 392, w + 8, 58, counter, 3, 4);
  for (let i = 0; i < 6; i++) {
    line(ctx, x + 8 + i * (w / 6), 398, x + 8 + i * (w / 6), 444, 'rgba(23,63,58,0.35)', 2.4);
  }
  // woven diamond pattern along the counter cloth
  for (let i = 0; i < 5; i++) {
    const dx = x + 22 + i * (w / 5);
    poly(ctx, [[dx, 410], [dx + 9, 422], [dx, 434], [dx - 9, 422]], 'rgba(255,246,221,0.30)', 0);
  }
  rect(ctx, x - 8, 384, w + 16, 14, '#8a5a34', 3, 4);
}

function jar(ctx, x, y, s, fill, lid = MUSTARD) {
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y);
  ctx.quadraticCurveTo(x - 19 * s, y - 26 * s, x - 9 * s, y - 40 * s);
  ctx.lineTo(x + 9 * s, y - 40 * s);
  ctx.quadraticCurveTo(x + 19 * s, y - 26 * s, x + 13 * s, y);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.stroke();
  rect(ctx, x - 10 * s, y - 48 * s, 20 * s, 9 * s, lid, 2.4, 3);
  ellipse(ctx, x - 6 * s, y - 24 * s, 4 * s, 9 * s, 'rgba(255,255,255,0.4)', 0);
  circle(ctx, x, y - 18 * s, 5 * s, 'rgba(255,246,221,0.85)', 1.8);
}

function cat(ctx, x, y, s, t) {
  const tail = Math.sin(t * 2.2) * 6 * s;
  curve(ctx, x + 26 * s, y - 6 * s, x + 48 * s, y - 26 * s + tail, x + 40 * s, y - 52 * s + tail, '#3c3550', 9 * s);
  ellipse(ctx, x, y - 20 * s, 30 * s, 24 * s, '#4a4166', 3); // body
  circle(ctx, x - 22 * s, y - 44 * s, 17 * s, '#4a4166', 3); // head
  poly(ctx, [[x - 36 * s, y - 54 * s], [x - 34 * s, y - 72 * s], [x - 22 * s, y - 60 * s]], '#4a4166', 2.6);
  poly(ctx, [[x - 16 * s, y - 60 * s], [x - 8 * s, y - 74 * s], [x - 4 * s, y - 56 * s]], '#4a4166', 2.6);
  poly(ctx, [[x - 33 * s, y - 58 * s], [x - 32 * s, y - 67 * s], [x - 26 * s, y - 60 * s]], ROSE, 0);
  // closed happy eyes, nose, whiskers
  curve(ctx, x - 32 * s, y - 44 * s, x - 27 * s, y - 40 * s, x - 22 * s, y - 44 * s, '#ffd166', 2.6);
  curve(ctx, x - 18 * s, y - 44 * s, x - 13 * s, y - 40 * s, x - 8 * s, y - 44 * s, '#ffd166', 2.6);
  poly(ctx, [[x - 23 * s, y - 36 * s], [x - 17 * s, y - 36 * s], [x - 20 * s, y - 32 * s]], ROSE, 1.6);
  for (const dy of [-4, 0, 4]) {
    line(ctx, x - 38 * s, y + (-36 + dy) * s, x - 52 * s, y + (-38 + dy * 1.6) * s, 'rgba(255,246,221,0.8)', 1.8);
    line(ctx, x - 2 * s, y + (-36 + dy) * s, x + 10 * s, y + (-38 + dy * 1.6) * s, 'rgba(255,246,221,0.8)', 1.8);
  }
  ellipse(ctx, x - 16 * s, y - 2 * s, 11 * s, 6 * s, '#4a4166', 2.6); // paws
  ellipse(ctx, x + 12 * s, y - 2 * s, 11 * s, 6 * s, '#4a4166', 2.6);
  curve(ctx, x - 4 * s, y - 42 * s, x + 2 * s, y - 30 * s, x - 2 * s, y - 18 * s, 'rgba(255,209,102,0.7)', 3); // collar glint
  circle(ctx, x - 2 * s, y - 16 * s, 4 * s, MUSTARD, 1.8);
}

export function paintMarket(ctx, diff, t) {
  // indigo night sky
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#1d2347');
  sky.addColorStop(0.6, '#33355f');
  sky.addColorStop(1, '#5b4066');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // twinkling stars, identical both panels
  const rnd = seeded(1234);
  for (let i = 0; i < 70; i++) {
    const sx = rnd() * W, sy = rnd() * 210, tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + i * 2.3));
    ctx.save();
    ctx.globalAlpha = tw;
    if (i % 9 === 0) sparkle(ctx, sx, sy, 6, '#ffe9a8', 0);
    else circle(ctx, sx, sy, 1.6 + rnd() * 1.4, '#fff3cd', 0);
    ctx.restore();
  }
  // moon (difference: crescent on the left, full on the right)
  const mx = 516, my = 72;
  circle(ctx, mx, my, 44, 'rgba(255,233,168,0.20)', 0);
  circle(ctx, mx, my, 31, '#ffe9a8', 3.2);
  if (!diff('moon')) {
    ctx.beginPath();
    ctx.arc(mx + 15, my - 7, 27, 0, Math.PI * 2);
    ctx.fillStyle = '#232a52';
    ctx.fill();
  } else {
    circle(ctx, mx - 10, my - 8, 6, '#f2d38a', 2);
    circle(ctx, mx + 11, my + 9, 4.6, '#f2d38a', 2);
    circle(ctx, mx + 4, my - 16, 3.6, '#f2d38a', 1.8);
  }

  // rooftops behind the stalls
  poly(ctx, [[-10, 232], [70, 168], [160, 232]], '#2a2444', 3);
  poly(ctx, [[150, 226], [252, 152], [356, 226]], '#322a4e', 3);
  poly(ctx, [[420, 230], [512, 164], [616, 230]], '#2a2444', 3);
  // roof tile rows on the silhouetted rooftops
  ctx.save();
  ctx.strokeStyle = 'rgba(255,243,205,0.16)';
  ctx.lineWidth = 2;
  for (const [rx, ry, rw] of [[6, 214, 140], [176, 208, 156], [440, 212, 156]]) {
    for (let row = 0; row < 3; row++) {
      for (let tx = rx + (row % 2) * 9; tx < rx + rw; tx += 18) {
        ctx.beginPath();
        ctx.arc(tx + 9, ry + row * 9, 9, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
  for (const [wx, wy] of [[66, 204], [240, 192], [500, 202], [452, 214], [118, 214]]) {
    rect(ctx, wx, wy, 17, 21, '#ffd166', 2.4, 2);
    poly(ctx, [[wx + 1, wy + 1], [wx + 7, wy + 1], [wx + 1, wy + 11]], 'rgba(255,246,221,0.9)', 0);
    poly(ctx, [[wx + 16, wy + 1], [wx + 10, wy + 1], [wx + 16, wy + 11]], 'rgba(255,246,221,0.9)', 0);
    line(ctx, wx + 8.5, wy, wx + 8.5, wy + 21, INK, 1.8);
  }
  // chimney smoke curls
  for (const [cx, cy] of [[96, 150], [300, 132]]) {
    curve(ctx, cx, cy, cx - 12, cy - 22, cx + 2, cy - 40, 'rgba(255,243,205,0.28)', 4);
    curve(ctx, cx + 6, cy - 6, cx - 4, cy - 28, cx + 10, cy - 48, 'rgba(255,243,205,0.18)', 4);
  }

  // string lights across the top (difference: one bulb dark near x=366)
  const strings = [
    { x1: -6, y1: 96, cx: 150, cy: 158, x2: 306, y2: 92 },
    { x1: 306, y1: 92, cx: 460, cy: 160, x2: 612, y2: 100 },
  ];
  let bulbIndex = 0;
  for (const s of strings) {
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2);
    ctx.strokeStyle = 'rgba(255,243,205,0.75)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    for (let i = 1; i < 9; i++) {
      const u = i / 9;
      const bx = (1 - u) * (1 - u) * s.x1 + 2 * (1 - u) * u * s.cx + u * u * s.x2;
      const by = (1 - u) * (1 - u) * s.y1 + 2 * (1 - u) * u * s.cy + u * u * s.y2;
      const dark = diff('bulbs') && bulbIndex === 9; // lands at (374,129)
      const cols = [MUSTARD, CORAL, '#7fd1c0', ROSE];
      line(ctx, bx, by, bx, by + 7, INK, 2);
      if (!dark) circle(ctx, bx, by + 14, 11, 'rgba(255,209,102,0.28)', 0);
      circle(ctx, bx, by + 14, 6.4, dark ? '#5a5f78' : cols[bulbIndex % 4], 2.2);
      bulbIndex++;
    }
  }

  // three stalls
  stall(ctx, 36, 168, ROSE, '#fff1cf', '#7a3b4f');
  stall(ctx, 222, 168, diff('awning') ? TEAL : CORAL, '#fff1cf', '#8a5a34', diff('awning') ? 5 : 7); // difference: colour and stripe count
  stall(ctx, 408, 168, MUSTARD, '#fff1cf', '#3f6b5a');

  // left stall: hanging sign (difference: TEA becomes PIE) and spice sacks
  line(ctx, 122, 252, 118, 272, INK, 2.4); // hanging chains
  line(ctx, 178, 252, 182, 272, INK, 2.4);
  circle(ctx, 118, 274, 3.4, MUSTARD, 1.8);
  circle(ctx, 182, 274, 3.4, MUSTARD, 1.8);
  rect(ctx, 112, 272, 76, 46, '#fff1cf', 3, 8);
  rect(ctx, 118, 278, 64, 34, null, 1.8, 6); // painted inner border
  circle(ctx, 150, 284, 5, ROSE, 1.8);
  text(ctx, diff('sign') ? 'PIE' : 'TEA', 150, 303, 21, INK);
  for (let i = 0; i < 3; i++) {
    const sx = 66 + i * 44;
    poly(ctx, [[sx - 19, 384], [sx + 19, 384], [sx + 14, 352], [sx - 14, 352]], ['#c98a4b', '#a86a8a', '#7a9a5b'][i], 2.8);
    ellipse(ctx, sx, 352, 15, 6, ['#e4572e', '#f2b33d', '#c73e5a'][i], 2.4);
  }
  // hanging strings of garlic and dried chillies by the left post
  for (const [hx, hc] of [[52, '#fff1cf'], [192, CORAL]]) {
    line(ctx, hx, 262, hx, 332, 'rgba(255,243,205,0.6)', 2);
    for (let i = 0; i < 5; i++) {
      ellipse(ctx, hx + (i % 2 ? 5 : -5), 276 + i * 14, 6, 8, hc, 2);
    }
  }
  // stacked bowls on the left counter's end
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(196, 382 - i * 9, 15 - i * 2, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.closePath();
    ctx.fillStyle = [TEAL, MUSTARD, ROSE][i];
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  }
  // shelf jars behind left counter
  jar(ctx, 66, 344, 0.72, TEAL);
  jar(ctx, 104, 344, 0.72, ROSE);
  jar(ctx, 182, 344, 0.72, MUSTARD);

  // middle stall: fruit pyramids and hanging lanterns
  for (const [fx, col] of [[262, CORAL], [306, MUSTARD], [350, '#a8c256']]) {
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 3 - row; i++) {
        circle(ctx, fx - 16 + i * 17 + row * 8.5, 376 - row * 15, 9.5, col, 2.4);
      }
    }
    poly(ctx, [[fx - 30, 386], [fx + 30, 386], [fx + 22, 398], [fx - 22, 398]], '#8a5a34', 2.6);
    ellipse(ctx, fx, 338, 7, 4, LEAF, 1.8, -0.5);
  }
  const sway = Math.sin(t * 1.6) * 3;
  lantern(ctx, 248 + sway, 292, 0.72, CORAL);
  lantern(ctx, 368 - sway, 292, 0.72, TEAL);
  // leafy greens tucked between the fruit pyramids
  for (const gx of [284, 328]) {
    circle(ctx, gx, 368, 11, LEAF, 2.2);
    circle(ctx, gx - 3, 363, 4.5, 'rgba(255,255,220,0.35)', 0);
    circle(ctx, gx + 6, 376, 8, '#2c6b47', 2);
  }
  // hanging sign over the middle stall, painted with an orange
  line(ctx, 292, 252, 290, 266, INK, 2.2);
  line(ctx, 322, 252, 324, 266, INK, 2.2);
  rect(ctx, 284, 266, 46, 36, '#fff1cf', 2.8, 7);
  circle(ctx, 307, 286, 10, CORAL, 2.4);
  ellipse(ctx, 312, 275, 6, 3.4, LEAF, 1.8, -0.5);
  // price tags
  for (const tx of [262, 306, 350]) {
    rect(ctx, tx - 13, 402, 26, 16, '#fff6dd', 2, 3);
    text(ctx, '3', tx, 410, 12, INK);
  }

  // right stall: bread, bottles and the spotted parasol (difference: spots)
  for (let i = 0; i < 4; i++) {
    ellipse(ctx, 440 + i * 36, 372, 17, 10, '#e0a458', 2.6, -0.15);
    curve(ctx, 432 + i * 36, 366, 440 + i * 36, 362, 448 + i * 36, 366, '#b97c3f', 2.4);
  }
  for (let i = 0; i < 3; i++) {
    const bx = 446 + i * 34;
    rect(ctx, bx - 8, 306, 16, 34, ['#2e7d6b', '#7a4a8a', '#c73e5a'][i], 2.6, 5);
    rect(ctx, bx - 4, 292, 8, 16, ['#2e7d6b', '#7a4a8a', '#c73e5a'][i], 2.2, 2);
    rect(ctx, bx - 8, 318, 16, 12, '#fff1cf', 1.8);
  }
  // cheese wheels and jam jars on the right counter
  for (const [cx, cy] of [[430, 352], [452, 352], [441, 334]]) {
    ellipse(ctx, cx, cy, 13, 8, '#f2c14e', 2.4);
    circle(ctx, cx - 4, cy - 1, 2.6, '#d9a03a', 0);
    circle(ctx, cx + 5, cy + 2, 2, '#d9a03a', 0);
  }
  jar(ctx, 556, 384, 0.62, ROSE);
  jar(ctx, 528, 384, 0.55, '#c73e5a');
  line(ctx, 500, 384, 500, 306, '#7a4a2b', 5);
  ctx.beginPath();
  ctx.moveTo(438, 306);
  ctx.quadraticCurveTo(500, 246, 562, 306);
  ctx.quadraticCurveTo(531, 290, 500, 306);
  ctx.quadraticCurveTo(469, 290, 438, 306);
  ctx.closePath();
  ctx.fillStyle = ROSE; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  if (!diff('parasol')) {
    for (const [px, py] of [[472, 288], [500, 272], [528, 288], [486, 296], [516, 296]]) {
      circle(ctx, px, py, 6, '#fff1cf', 2);
    }
  }
  circle(ctx, 500, 252, 5, MUSTARD, 2.2);
  // hanging sign at the right stall's post, painted with a loaf
  line(ctx, 540, 252, 538, 264, INK, 2.2);
  line(ctx, 566, 252, 568, 264, INK, 2.2);
  rect(ctx, 532, 264, 44, 34, '#fff1cf', 2.8, 7);
  ellipse(ctx, 554, 282, 14, 8, '#e0a458', 2.4, -0.12);
  curve(ctx, 546, 277, 554, 273, 562, 277, '#b97c3f', 2.2);

  // warm halos behind the two foreground lanterns
  for (const [gx, gy, gr] of [[88, 158, 86], [566, 196, 58]]) {
    const halo = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
    halo.addColorStop(0, 'rgba(255,196,86,0.38)');
    halo.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }
  // the great lantern, left foreground (difference: coral becomes teal)
  line(ctx, 88, 84, 88, 126, INK, 3);
  lantern(ctx, 88 + Math.sin(t * 1.3) * 2, 158, 1.5, diff('lantern') ? TEAL : CORAL);
  lantern(ctx, 566 - Math.sin(t * 1.3) * 2, 196, 0.95, MUSTARD);
  line(ctx, 566, 150, 566, 168, INK, 2.6);

  // cobbled ground with warm light pools
  ctx.fillStyle = '#4a3560';
  ctx.fillRect(0, 450, W, H - 450);
  line(ctx, 0, 450, W, 450, INK, 3.5);
  for (const gx of [120, 306, 492]) {
    ellipse(ctx, gx, 496, 96, 26, 'rgba(255,196,86,0.20)', 0);
  }
  // lantern light smeared on the cobbles
  ellipse(ctx, 92, 478, 52, 10, 'rgba(228,87,46,0.28)', 0);
  ellipse(ctx, 306, 470, 64, 9, 'rgba(255,196,86,0.26)', 0);
  ellipse(ctx, 520, 476, 56, 10, 'rgba(242,179,61,0.24)', 0);
  const cob = seeded(31);
  ctx.strokeStyle = 'rgba(255,243,205,0.22)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    ctx.ellipse(cob() * W, 464 + cob() * 74, 16 + cob() * 16, 6 + cob() * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // foreground jars (difference: the tall jar turns rose)
  jar(ctx, 62, 516, 1.05, TEAL);
  jar(ctx, 128, 522, 1.45, diff('jars') ? ROSE : MUSTARD);
  jar(ctx, 188, 516, 0.95, '#7a4a8a');
  // stools and a steaming teapot table
  rect(ctx, 244, 496, 76, 12, '#8a5a34', 3, 4);
  line(ctx, 256, 508, 250, 538, INK, 4);
  line(ctx, 308, 508, 314, 538, INK, 4);
  ellipse(ctx, 282, 482, 20, 15, TEAL, 3);
  curve(ctx, 262, 478, 248, 472, 246, 462, TEAL, 6);
  curve(ctx, 300, 474, 314, 466, 308, 454, INK, 4);
  circle(ctx, 282, 464, 5, MUSTARD, 2);
  for (const sx of [266, 292]) {
    curve(ctx, sx, 452, sx - 6, 438, sx + 2, 426, 'rgba(255,243,205,0.65)', 3);
  }
  // grain sacks slumped by the teapot table
  for (const [sx, sc] of [[340, '#c98a4b'], [372, '#a86a8a']]) {
    poly(ctx, [[sx - 17, 540], [sx + 17, 540], [sx + 12, 504], [sx - 12, 504]], sc, 2.8);
    ellipse(ctx, sx, 504, 13, 5.5, '#e8d9b0', 2.4);
    curve(ctx, sx - 12, 516, sx, 522, sx + 12, 516, 'rgba(23,63,58,0.4)', 2.2);
  }
  rect(ctx, 222, 512, 30, 10, CORAL, 2.6, 4);
  line(ctx, 230, 522, 228, 540, INK, 4);
  line(ctx, 244, 522, 246, 540, INK, 4);

  // crates and the cat (difference: cat gone, a basket of yarn instead)
  rect(ctx, 408, 492, 92, 44, '#8a5a34', 3, 4);
  line(ctx, 408, 492, 500, 536, 'rgba(23,63,58,0.5)', 2.6);
  line(ctx, 500, 492, 408, 536, 'rgba(23,63,58,0.5)', 2.6);
  if (!diff('cat')) {
    cat(ctx, 452, 492, 1, t);
  } else {
    poly(ctx, [[420, 492], [486, 492], [474, 462], [432, 462]], '#b97c3f', 3);
    circle(ctx, 442, 458, 13, ROSE, 2.6);
    circle(ctx, 466, 456, 12, TEAL, 2.6);
    curve(ctx, 434, 452, 442, 466, 452, 454, 'rgba(23,63,58,0.5)', 2);
    curve(ctx, 458, 450, 468, 464, 476, 452, 'rgba(23,63,58,0.5)', 2);
  }
  // potted herbs right edge
  for (const px of [540, 578]) {
    poly(ctx, [[px - 13, 514], [px + 13, 514], [px + 9, 540], [px - 9, 540]], TEAL, 2.6);
    circle(ctx, px - 8, 502, 10, LEAF, 2.4);
    circle(ctx, px + 8, 502, 10, LEAF, 2.4);
    circle(ctx, px, 490, 11, '#4da96b', 2.4);
  }

  paperGrain(ctx, W, H, 23);
}
