// Shared ink-and-paper drawing primitives for the three ateliers.
// Everything is flat vector shape with a deep-teal ink outline; no images.

export const INK = '#173f3a';
export const CREAM = '#fdf3d8';
export const TEAL = '#14635d';
export const TEAL_DARK = '#0d3f42';
export const CORAL = '#e4572e';
export const MUSTARD = '#f2b33d';
export const ROSE = '#c73e5a';
export const LEAF = '#3f8f5f';
export const LEAF_DARK = '#2c6b47';

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function shape(ctx, fill, strokeWidth = 3) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (strokeWidth > 0) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function circle(ctx, x, y, r, fill, strokeWidth = 3) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  shape(ctx, fill, strokeWidth);
}

export function ellipse(ctx, x, y, rx, ry, fill, strokeWidth = 3, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  shape(ctx, fill, strokeWidth);
}

export function poly(ctx, points, fill, strokeWidth = 3) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  shape(ctx, fill, strokeWidth);
}

export function rect(ctx, x, y, w, h, fill, strokeWidth = 3, radius = 0) {
  if (radius > 0) rr(ctx, x, y, w, h, radius);
  else { ctx.beginPath(); ctx.rect(x, y, w, h); }
  shape(ctx, fill, strokeWidth);
}

export function line(ctx, x1, y1, x2, y2, color = INK, width = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function curve(ctx, x1, y1, cx, cy, x2, y2, color = INK, width = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function text(ctx, str, x, y, size, color = INK, align = 'center', weight = '700', family = 'Georgia, "Times New Roman", serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// A four-point sparkle star, used for stars, glints and the dome finial.
export function sparkle(ctx, x, y, r, fill = MUSTARD, strokeWidth = 2.5) {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.34;
    pts.push([x + Math.cos(ang) * rad, y + Math.sin(ang) * rad]);
  }
  poly(ctx, pts, fill, strokeWidth);
}

// Deterministic pseudo-random stream so speckles and stars never flicker
// between the two panels or between frames.
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Soft paper grain: faint dots and a vignette, identical on both panels.
export function paperGrain(ctx, w, h, seed = 7) {
  const rnd = seeded(seed * 7919);
  ctx.save();
  ctx.fillStyle = 'rgba(23,63,58,0.05)';
  for (let i = 0; i < 260; i++) {
    ctx.beginPath();
    ctx.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(23,42,40,0.14)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// A puffy storybook cloud built from overlapping circles.
export function cloud(ctx, x, y, s, fill = '#fff8e6') {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 38 * s, y + 14 * s);
  ctx.bezierCurveTo(x - 46 * s, y - 6 * s, x - 26 * s, y - 17 * s, x - 13 * s, y - 10 * s);
  ctx.bezierCurveTo(x - 9 * s, y - 31 * s, x + 22 * s, y - 33 * s, x + 31 * s, y - 14 * s);
  ctx.bezierCurveTo(x + 49 * s, y - 13 * s, x + 51 * s, y + 8 * s, x + 38 * s, y + 14 * s);
  ctx.quadraticCurveTo(x, y + 22 * s, x - 38 * s, y + 14 * s);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

// A little round tree: trunk plus three canopy blobs and speckled fruit dots.
export function roundTree(ctx, x, y, s, canopy = LEAF, fruit = null, fruitCount = 7) {
  rect(ctx, x - 5 * s, y - 34 * s, 10 * s, 38 * s, '#7a4a2b', 2.6, 4 * s);
  // bark strokes and a root flare
  curve(ctx, x - 2 * s, y - 30 * s, x - 4 * s, y - 16 * s, x - 2 * s, y - 2 * s, 'rgba(60,36,18,0.55)', 2 * s);
  curve(ctx, x + 3 * s, y - 28 * s, x + 1 * s, y - 14 * s, x + 3 * s, y - 4 * s, 'rgba(60,36,18,0.45)', 2 * s);
  ellipse(ctx, x, y + 3 * s, 13 * s, 4.5 * s, 'rgba(23,63,58,0.18)', 0);
  circle(ctx, x - 26 * s, y - 52 * s, 26 * s, canopy, 3);
  circle(ctx, x + 26 * s, y - 52 * s, 26 * s, canopy, 3);
  circle(ctx, x, y - 82 * s, 34 * s, canopy, 3);
  circle(ctx, x - 12 * s, y - 92 * s, 9 * s, 'rgba(255,255,255,0.20)', 0);
  // leaf texture: deterministic speckles and scalloped shade arcs, same both panels
  const rnd = seeded(Math.round(x * 13 + y * 7));
  for (let i = 0; i < 34; i++) {
    const a = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * 44 * s;
    const lx = x + Math.cos(a) * rad, ly = y - 68 * s + Math.sin(a) * rad * 0.82;
    circle(ctx, lx, ly, (2 + rnd() * 2.6) * s, rnd() > 0.5 ? 'rgba(255,255,220,0.16)' : 'rgba(14,60,38,0.20)', 0);
  }
  for (const [ax, ay] of [[-30, -44], [4, -52], [30, -42], [-8, -96]]) {
    curve(ctx, x + (ax - 10) * s, y + ay * s, x + ax * s, y + (ay + 8) * s, x + (ax + 10) * s, y + ay * s, 'rgba(14,60,38,0.35)', 2.2 * s);
  }
  if (fruit) {
    const spots = [[-30, -66], [-6, -104], [22, -84], [34, -46], [-38, -40], [6, -58], [-16, -78]];
    for (const [fx, fy] of spots.slice(0, fruitCount)) {
      circle(ctx, x + fx * s, y + fy * s, 5.2 * s, fruit, 2);
      circle(ctx, x + fx * s - 1.8 * s, y + fy * s - 1.8 * s, 1.6 * s, 'rgba(255,255,255,0.55)', 0);
    }
  }
}

// A hanging lantern with a warm glow; sway is supplied by the caller.
export function lantern(ctx, x, y, s, body = CORAL, lit = true) {
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 44 * s);
    glow.addColorStop(0, 'rgba(255,196,86,0.55)');
    glow.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 44 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, x, y, 17 * s, 21 * s, lit ? body : '#8b93a1', 3);
  curve(ctx, x - 12 * s, y - 16 * s, x - 16 * s, y, x - 12 * s, y + 16 * s, 'rgba(23,63,58,0.45)', 2);
  curve(ctx, x + 12 * s, y - 16 * s, x + 16 * s, y, x + 12 * s, y + 16 * s, 'rgba(23,63,58,0.45)', 2);
  line(ctx, x, y - 21 * s, x, y + 21 * s, 'rgba(23,63,58,0.35)', 2);
  rect(ctx, x - 8 * s, y - 27 * s, 16 * s, 7 * s, MUSTARD, 2.4, 2);
  rect(ctx, x - 8 * s, y + 20 * s, 16 * s, 7 * s, MUSTARD, 2.4, 2);
  line(ctx, x, y + 27 * s, x, y + 38 * s, ROSE, 3);
  circle(ctx, x, y + 41 * s, 3.4 * s, ROSE, 1.8);
  if (lit) ellipse(ctx, x - 5 * s, y - 6 * s, 5 * s, 9 * s, 'rgba(255,240,200,0.75)', 0);
}
