// The Twin Ateliers — a spot-the-difference game in three illustrated scenes.
// Two panels are painted from the same code every frame; the right one flips
// a handful of data-driven elements. Find them all before your streak cools.

import { SCENES, PANEL_W, PANEL_H } from './data.js';
import { INK, CREAM, TEAL, TEAL_DARK, CORAL, MUSTARD, ROSE, rr, circle, ellipse, poly, rect, line, curve, text, sparkle, seeded } from './art.js';
import { paintHarbor } from './harbor.js';
import { paintMarket } from './market.js';
import { paintGarden } from './garden.js';
import { SoundBox } from './audio.js';
import { shotFromQuery, SHOT_CLOCK } from './shots.js';

const PAINTERS = { harbor: paintHarbor, market: paintMarket, garden: paintGarden };
const VIEW_W = 1280;
const VIEW_H = 800;
const PANEL_X = [22, 652];
const PANEL_Y = 104;

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const panelCanvases = [0, 1].map(() => {
  const c = document.createElement('canvas');
  c.width = PANEL_W;
  c.height = PANEL_H;
  return c;
});
const sound = new SoundBox();

const state = {
  screen: 'title', // title | playing | paused | clear | revealed | victory
  sceneIndex: 0,
  found: new Map(), // diff id -> animation time it was found
  elapsed: 0,
  sceneScore: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  results: [null, null, null], // {stars, score, time}
  mouse: { x: -100, y: -100, panel: -1, px: 0, py: 0 },
  crosshair: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lensOn: false,
  shiftLens: false,
  wrongMarks: [],
  hintPulse: null, // {id, until}
  toast: null, // {text, until}
  bannerUntil: -1,
  shakeUntil: -1,
  clearInfo: null,
  shotMode: false,
};

let animT = 0;
let buttons = [];

function scene() { return SCENES[state.sceneIndex]; }
function remain() { return scene().diffs.length - state.found.size; }
function totalScore() {
  let sum = state.sceneScore;
  state.results.forEach((r, i) => { if (r && i !== state.sceneIndex) sum += r.score; });
  return sum;
}
function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---------------------------------------------------------------- game flow

function startScene(index) {
  state.sceneIndex = index;
  state.screen = 'playing';
  state.found = new Map();
  state.elapsed = 0;
  state.sceneScore = 0;
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.wrongMarks = [];
  state.hintPulse = null;
  state.toast = null;
  state.bannerUntil = animT + 2.4;
  state.crosshair = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
}

function guess(panel, px, py) {
  if (state.screen !== 'playing') return;
  const diffs = scene().diffs;
  // clicking an already-found ring is free
  for (const d of diffs) {
    if (state.found.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r) return;
  }
  const hit = diffs.find((d) => !state.found.has(d.id) && Math.hypot(px - d.x, py - d.y) <= Math.max(d.r, 32));
  if (hit) {
    state.found.set(hit.id, animT);
    state.streak += 1;
    const gained = 100 + (state.streak - 1) * 25;
    state.sceneScore += gained;
    state.toast = { text: `${hit.label}  +${gained}`, until: animT + 2.2 };
    if (state.hintPulse && state.hintPulse.id === hit.id) state.hintPulse = null;
    sound.find(state.streak);
    if (remain() === 0) finishScene();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.elapsed += 5; // the +5s penalty, shown on the wrong mark
    state.sceneScore = Math.max(0, state.sceneScore - 30);
    state.wrongMarks.push({ panel, x: px, y: py, at: animT });
    state.shakeUntil = animT + 0.28;
    sound.wrong();
  }
}

function finishScene() {
  const sc = scene();
  const timeBonus = Math.max(0, Math.round(600 - state.elapsed * 2));
  state.sceneScore += timeBonus;
  let stars = 1;
  if (state.elapsed <= sc.parSeconds * 1.6 && state.mistakes <= 4) stars = 2;
  if (state.elapsed <= sc.parSeconds && state.mistakes <= 1 && state.hintsUsed === 0) stars = 3;
  const prev = state.results[state.sceneIndex];
  if (!prev || state.sceneScore > prev.score) {
    state.results[state.sceneIndex] = { stars: Math.max(stars, prev?.stars || 0), score: state.sceneScore, time: state.elapsed };
  }
  state.clearInfo = { stars, timeBonus };
  state.screen = 'clear';
  sound.clear();
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.sceneScore = Math.max(0, state.sceneScore - 75);
  state.hintPulse = { id: pick.id, until: animT + 2.6 };
  state.toast = { text: 'A hint shimmers over one hiding place  −75', until: animT + 2.2 };
  sound.hint();
}

function revealAll() {
  if (state.screen !== 'playing' && state.screen !== 'paused') return;
  state.screen = 'revealed';
  state.toast = { text: 'The remaining differences are ringed in grey', until: animT + 3 };
  sound.click();
}

// ------------------------------------------------------------------- panels

function drawMarker(c, d, foundAt, revealed = false) {
  const age = animT - foundAt;
  const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
  const r = Math.max(22, d.r * 0.64) * pop;
  c.save();
  c.beginPath();
  c.arc(d.x, d.y, r, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,255,255,0.95)';
  c.lineWidth = 9;
  c.stroke();
  c.beginPath();
  c.arc(d.x, d.y, r, 0, Math.PI * 2);
  c.strokeStyle = revealed ? '#7d8b93' : CORAL;
  c.lineWidth = 5.5;
  c.stroke();
  // check tag at the ring's shoulder
  const tx = d.x + r * 0.72, ty = d.y - r * 0.72;
  circle(c, tx, ty, 10, revealed ? '#7d8b93' : TEAL, 2.6);
  c.beginPath();
  c.moveTo(tx - 5.5, ty);
  c.lineTo(tx - 1.5, ty + 4.5);
  c.lineTo(tx + 6, ty - 4.5);
  c.strokeStyle = '#ffffff';
  c.lineWidth = 3.2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke();
  c.restore();
}

function paintPanel(index) {
  const c = panelCanvases[index].getContext('2d');
  const variant = index === 1;
  PAINTERS[scene().id](c, (id) => variant, animT);
  // hint pulse breathes on both panels
  if (state.hintPulse && animT < state.hintPulse.until) {
    const d = scene().diffs.find((x) => x.id === state.hintPulse.id);
    if (d && !state.found.has(d.id)) {
      const pulse = 0.5 + 0.5 * Math.sin(animT * 6);
      c.save();
      c.beginPath();
      c.arc(d.x, d.y, 28 + pulse * 13, 0, Math.PI * 2);
      c.strokeStyle = `rgba(242,179,61,${0.95 - pulse * 0.35})`;
      c.lineWidth = 6;
      c.setLineDash([10, 8]);
      c.stroke();
      c.restore();
    }
  }
  for (const d of scene().diffs) {
    if (state.found.has(d.id)) drawMarker(c, d, state.found.get(d.id));
    else if (state.screen === 'revealed') drawMarker(c, d, -10, true);
  }
  // wrong-click ripples live only on the panel that was clicked
  for (const m of state.wrongMarks) {
    if (m.panel !== index) continue;
    const age = animT - m.at;
    if (age > 0.85) continue;
    const a = 1 - age / 0.85;
    c.save();
    c.globalAlpha = a;
    c.beginPath();
    c.arc(m.x, m.y, 12 + age * 46, 0, Math.PI * 2);
    c.strokeStyle = '#d92b2b';
    c.lineWidth = 4;
    c.stroke();
    line(c, m.x - 11, m.y - 11, m.x + 11, m.y + 11, '#d92b2b', 6);
    line(c, m.x + 11, m.y - 11, m.x - 11, m.y + 11, '#d92b2b', 6);
    text(c, '+5s', m.x, m.y - 30 - age * 18, 19, '#d92b2b');
    c.restore();
  }
  // keyboard crosshair
  if (state.crosshair.visible && state.crosshair.panel === index && state.screen === 'playing') {
    const { x, y } = state.crosshair;
    c.save();
    c.beginPath();
    c.arc(x, y, 21, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.95)';
    c.lineWidth = 7;
    c.stroke();
    c.beginPath();
    c.arc(x, y, 21, 0, Math.PI * 2);
    c.strokeStyle = TEAL_DARK;
    c.lineWidth = 3.4;
    c.stroke();
    line(c, x - 30, y, x - 12, y, TEAL_DARK, 3.4);
    line(c, x + 12, y, x + 30, y, TEAL_DARK, 3.4);
    line(c, x, y - 30, x, y - 12, TEAL_DARK, 3.4);
    line(c, x, y + 12, x, y + 30, TEAL_DARK, 3.4);
    circle(c, x, y, 3, CORAL, 0);
    c.restore();
  }
}

function drawPanels() {
  paintPanel(0);
  paintPanel(1);
  const shake = animT < state.shakeUntil ? Math.sin(animT * 90) * 3 : 0;
  for (let i = 0; i < 2; i++) {
    const x = PANEL_X[i] + (i === state.mouse.panel ? shake : 0);
    ctx.save();
    ctx.shadowColor = 'rgba(13,42,40,0.35)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 18);
    ctx.fillStyle = CREAM;
    ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 18);
    ctx.clip();
    ctx.drawImage(panelCanvases[i], x, PANEL_Y);
    ctx.restore();
    rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 18);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    // panel tag
    const label = i === 0 ? 'ORIGINAL' : 'THE TWIN';
    rr(ctx, x + 14, PANEL_Y + 12, i === 0 ? 108 : 96, 30, 15);
    ctx.fillStyle = i === 0 ? TEAL : CORAL;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    text(ctx, label, x + 14 + (i === 0 ? 54 : 48), PANEL_Y + 28, 15, '#ffffff', 'center', '700', 'Verdana, sans-serif');
  }
  drawLens();
}

function lensTarget() {
  if (state.shotLens) return state.shotLens;
  if ((state.lensOn || state.shiftLens) && state.mouse.panel >= 0 && state.screen === 'playing') {
    return { panel: state.mouse.panel, x: state.mouse.px, y: state.mouse.py };
  }
  return null;
}

function drawLens() {
  const target = lensTarget();
  if (!target) return;
  const zoom = 1.9;
  const radius = 75; // 150px lens: magnifies without hiding the twin panel
  const cx = PANEL_X[target.panel] + target.x;
  const cy = PANEL_Y + target.y;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = CREAM;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.drawImage(
    panelCanvases[target.panel],
    target.x - radius / zoom, target.y - radius / zoom, (radius * 2) / zoom, (radius * 2) / zoom,
    cx - radius, cy - radius, radius * 2, radius * 2,
  );
  ctx.restore();
  circle(ctx, cx, cy, radius, null, 0);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  // handle
  line(ctx, cx + radius * 0.7, cy + radius * 0.7, cx + radius * 1.12, cy + radius * 1.12, '#7a4a2b', 15);
  line(ctx, cx + radius * 0.7, cy + radius * 0.7, cx + radius * 1.12, cy + radius * 1.12, INK, 3);
  sparkle(ctx, cx - radius * 0.45, cy - radius * 0.5, 11, 'rgba(255,255,255,0.9)', 0);
}

// ---------------------------------------------------------------------- HUD

function paperBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#f7e8c3');
  grad.addColorStop(1, '#eed9a8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const rnd = seeded(99);
  ctx.fillStyle = 'rgba(122,74,43,0.06)';
  for (let i = 0; i < 420; i++) {
    ctx.beginPath();
    ctx.arc(rnd() * VIEW_W, rnd() * VIEW_H, 1 + rnd() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  rr(ctx, 7, 7, VIEW_W - 14, VIEW_H - 14, 22);
  ctx.strokeStyle = 'rgba(23,63,58,0.55)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
}

function drawButton(x, y, w, h, label, action, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  ctx.save();
  if (hover && !opts.disabled) { ctx.shadowColor = 'rgba(13,42,40,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; }
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = opts.disabled ? '#cbbd97' : opts.active ? CORAL : opts.primary ? TEAL : opts.quiet ? '#f1e2ba' : '#fff6dd';
  ctx.fill();
  ctx.strokeStyle = opts.quiet && !opts.disabled ? 'rgba(23,63,58,0.55)' : INK;
  ctx.lineWidth = opts.quiet ? 2.2 : 3;
  ctx.stroke();
  ctx.restore();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 17,
    opts.disabled ? '#8a7c55' : (opts.primary || opts.active) ? '#ffffff' : opts.quiet ? '#5d4c2e' : INK,
    'center', '700', 'Verdana, sans-serif');
  if (!opts.disabled) buttons.push({ x, y, w, h, action });
}

function drawFlame(x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(11, -2, 8, 8);
  ctx.quadraticCurveTo(5, 16, 0, 16);
  ctx.quadraticCurveTo(-7, 16, -9, 6);
  ctx.quadraticCurveTo(-11, -4, -3, -10);
  ctx.quadraticCurveTo(-2, -4, 1, -2);
  ctx.quadraticCurveTo(2, -8, 0, -16);
  ctx.closePath();
  ctx.fillStyle = CORAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ellipse(ctx, 0, 8, 4.4, 6.4, MUSTARD, 0);
  ctx.restore();
}

function drawHud() {
  const sc = scene();
  // title block, left
  text(ctx, 'The Twin Ateliers', 26, 36, 34, TEAL_DARK, 'left');
  text(ctx, `${sc.subtitle.split('·')[0].trim()} — ${sc.name}`, 28, 70, 19, '#7a4a2b', 'left', 'italic 700');
  // the counter pill, centre — the heart of the game, impossible to miss
  const pillX = 408, pillW = 464;
  ctx.save();
  ctx.shadowColor = 'rgba(13,42,40,0.35)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  rr(ctx, pillX, 14, pillW, 72, 36);
  ctx.fillStyle = TEAL_DARK;
  ctx.fill();
  ctx.restore();
  rr(ctx, pillX, 14, pillW, 72, 36);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  text(ctx, `${state.found.size} of ${sc.diffs.length} found · ${remain()} remain`, pillX + pillW / 2, 40, 31, '#fff6dd');
  // progress pips
  const pipGap = 30;
  const pipStart = pillX + pillW / 2 - ((sc.diffs.length - 1) * pipGap) / 2;
  sc.diffs.forEach((d, i) => {
    const px = pipStart + i * pipGap;
    if (state.found.has(d.id)) {
      circle(ctx, px, 68, 9, CORAL, 2.4);
      ctx.beginPath();
      ctx.moveTo(px - 4, 68);
      ctx.lineTo(px - 1, 71.5);
      ctx.lineTo(px + 4.5, 64.5);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else {
      circle(ctx, px, 68, 9, 'rgba(255,246,221,0.18)', 2.2);
      text(ctx, '?', px, 69, 13, '#ffe9a8', 'center', '700', 'Verdana, sans-serif');
    }
  });
  // timer and score, right
  text(ctx, 'TIME', 958, 26, 14, '#7a4a2b', 'center', '700', 'Verdana, sans-serif');
  text(ctx, fmtTime(state.elapsed), 958, 56, 34, TEAL_DARK, 'center', '700', 'Verdana, sans-serif');
  text(ctx, 'SCORE', 1120, 26, 14, '#7a4a2b', 'center', '700', 'Verdana, sans-serif');
  text(ctx, String(totalScore()), 1120, 56, 34, CORAL, 'center', '700', 'Verdana, sans-serif');
  drawFlame(1216, 44, 1.05);
  text(ctx, `×${state.streak}`, 1216, 74, 17, INK, 'center', '700', 'Verdana, sans-serif');
}

function drawBottomBar() {
  const y = 668;
  // stats cluster, left — streak lives by the score (top right) and the hint
  // count lives on its button, so neither is repeated down here
  text(ctx, `Mistakes ${state.mistakes}`, 30, y + 20, 18, INK, 'left', '700', 'Verdana, sans-serif');
  text(ctx, `Par ${fmtTime(scene().parSeconds)}`, 30, y + 50, 18, '#7a4a2b', 'left', '700', 'Verdana, sans-serif');
  // buttons: Hint and Lens are the tools of the hunt, so they stand tall and
  // teal; Pause/Restart/Reveal/Mute/Scenes sit smaller and quieter
  let bx = 330;
  const defs = [
    [`Hint (${state.hintsLeft})`, () => useHint(), { primary: true, size: 19, disabled: state.hintsLeft <= 0 || state.screen !== 'playing' }],
    ['Lens', () => { state.lensOn = !state.lensOn; sound.click(); }, { primary: true, size: 19, active: state.lensOn }],
    [state.screen === 'paused' ? 'Resume' : 'Pause', () => togglePause(), { quiet: true, size: 15 }],
    ['Restart', () => { startScene(state.sceneIndex); sound.click(); }, { quiet: true, size: 15 }],
    ['Reveal', () => revealAll(), { quiet: true, size: 15, disabled: state.screen !== 'playing' }],
    [sound.muted ? 'Unmute' : 'Mute', () => { sound.toggleMute(); }, { quiet: true, size: 15 }],
    ['Scenes', () => { state.screen = 'title'; sound.click(); }, { quiet: true, size: 15 }],
  ];
  defs.forEach(([label, action, opts], i) => {
    const primary = i < 2;
    const bw = primary ? 128 : 104;
    drawButton(bx, primary ? y + 3 : y + 9, bw, primary ? 52 : 40, label, action, opts);
    bx += bw + (i === 1 ? 22 : 10);
  });
  text(ctx, 'Click either picture where they differ · hold Shift (or Lens) to magnify · H hint · R restart · P pause · M mute · arrows + Enter play by keyboard',
    VIEW_W / 2, 762, 16.5, '#6b5636', 'center', '400', 'Verdana, sans-serif');
}

function togglePause() {
  if (state.screen === 'playing') state.screen = 'paused';
  else if (state.screen === 'paused') state.screen = 'playing';
  sound.click();
}

function drawToastAndBanner() {
  if (state.toast && animT < state.toast.until) {
    const label = state.toast.text;
    ctx.font = '700 17.5px Georgia, serif';
    const w = ctx.measureText(label).width + 46;
    // straddles the panels' bottom edge, clear of the pictures and the buttons
    const x = VIEW_W / 2 - w / 2, y = 636;
    ctx.save();
    ctx.shadowColor = 'rgba(13,42,40,0.4)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    rr(ctx, x, y, w, 34, 17);
    ctx.fillStyle = '#fff6dd';
    ctx.fill();
    ctx.restore();
    rr(ctx, x, y, w, 34, 17);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    sparkle(ctx, x + 21, y + 17, 9, MUSTARD, 2);
    text(ctx, label, VIEW_W / 2 + 7, y + 18, 17.5, TEAL_DARK);
  }
  if (state.screen === 'playing' && animT < state.bannerUntil) {
    const fade = Math.min(1, (state.bannerUntil - animT) / 0.5);
    ctx.save();
    ctx.globalAlpha = fade;
    rr(ctx, 340, 238, 600, 104, 20);
    ctx.fillStyle = 'rgba(13,63,66,0.92)';
    ctx.fill();
    ctx.strokeStyle = MUSTARD;
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, scene().name, VIEW_W / 2, 276, 40, '#fff6dd');
    text(ctx, `${scene().subtitle} · find ${scene().diffs.length} differences`, VIEW_W / 2, 314, 19, '#ffe9a8', 'center', 'italic 700');
    ctx.restore();
  }
}

// ----------------------------------------------------------------- overlays

function drawStars(cx, cy, count, size = 30, gap = 76) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * gap;
    const lift = i === 1 ? -12 : 0;
    sparkle(ctx, x, cy + lift, size, i < count ? MUSTARD : 'rgba(23,63,58,0.18)', 3);
  }
}

function dimOverlay() {
  ctx.fillStyle = 'rgba(13,42,40,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function card(x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  rr(ctx, x, y, w, h, 26);
  ctx.fillStyle = '#fff6dd';
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 26);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawTitle() {
  paperBackground();
  text(ctx, 'The Twin Ateliers', VIEW_W / 2, 92, 72, TEAL_DARK);
  text(ctx, 'Two painters. One scene each. Seven to nine quiet disagreements.', VIEW_W / 2, 148, 24, '#7a4a2b', 'center', 'italic 700');
  sparkle(ctx, 268, 84, 18, MUSTARD, 2.6);
  sparkle(ctx, 1012, 84, 18, CORAL, 2.6);
  // scene cards with live painted previews
  SCENES.forEach((sc, i) => {
    const x = 70 + i * 400, y = 196, w = 370, h = 420;
    card(x, y, w, h);
    ctx.save();
    rr(ctx, x + 18, y + 18, w - 36, 300, 14);
    ctx.clip();
    ctx.translate(x + 18, y + 18);
    ctx.scale((w - 36) / PANEL_W, 300 / PANEL_H);
    PAINTERS[sc.id](ctx, () => false, animT);
    ctx.restore();
    rr(ctx, x + 18, y + 18, w - 36, 300, 14);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, sc.name, x + w / 2, y + 348, 27, TEAL_DARK);
    text(ctx, `${sc.diffs.length} differences · par ${fmtTime(sc.parSeconds)}`, x + w / 2, y + 380, 17, '#7a4a2b', 'center', '700', 'Verdana, sans-serif');
    const res = state.results[i];
    if (res) drawStars(x + w / 2, y + 406, res.stars, 13, 36);
    buttons.push({ x, y, w, h, action: () => { startScene(i); sound.click(); } });
  });
  text(ctx, 'Click a scene to begin · click either picture where the twins disagree · hints, lens and keyboard play inside',
    VIEW_W / 2, 676, 19, '#6b5636', 'center', '400', 'Verdana, sans-serif');
  const done = state.results.filter(Boolean).length;
  if (done) text(ctx, `Campaign: ${done} of 3 scenes cleared · total score ${state.results.reduce((a, r) => a + (r?.score || 0), 0)}`,
    VIEW_W / 2, 716, 20, TEAL_DARK);
}

function drawClear() {
  drawHud();
  drawPanels();
  drawBottomBar();
  dimOverlay();
  card(340, 168, 600, 420);
  const sc = scene();
  text(ctx, `${sc.name} — complete!`, VIEW_W / 2, 228, 38, TEAL_DARK);
  drawStars(VIEW_W / 2, 300, state.clearInfo?.stars || 1, 34, 88);
  text(ctx, `Time ${fmtTime(state.elapsed)}   ·   Mistakes ${state.mistakes}   ·   Hints used ${state.hintsUsed}`,
    VIEW_W / 2, 368, 21, INK, 'center', '700', 'Verdana, sans-serif');
  text(ctx, `Time bonus +${state.clearInfo?.timeBonus || 0}   ·   Scene score ${state.sceneScore}   ·   Total ${totalScore()}`,
    VIEW_W / 2, 406, 21, CORAL, 'center', '700', 'Verdana, sans-serif');
  const allDone = state.results.every(Boolean);
  if (state.sceneIndex < 2) {
    drawButton(470, 452, 340, 58, `Next: ${SCENES[state.sceneIndex + 1].name}`, () => { startScene(state.sceneIndex + 1); sound.click(); }, { primary: true, size: 20 });
  } else if (allDone) {
    drawButton(470, 452, 340, 58, 'See the final tally', () => { state.screen = 'victory'; sound.victory(); }, { primary: true, size: 20 });
  } else {
    drawButton(470, 452, 340, 58, 'Choose another scene', () => { state.screen = 'title'; sound.click(); }, { primary: true, size: 20 });
  }
  drawButton(470, 524, 160, 46, 'Replay', () => { startScene(state.sceneIndex); sound.click(); }, {});
  drawButton(650, 524, 160, 46, 'Scenes', () => { state.screen = 'title'; sound.click(); }, {});
}

function drawRevealed() {
  drawHud();
  drawPanels();
  drawBottomBar();
  drawToastAndBanner();
  card(440, 118, 400, 118);
  text(ctx, 'Revealed — no stars this time', VIEW_W / 2, 152, 24, TEAL_DARK);
  drawButton(478, 178, 150, 44, 'Try again', () => { startScene(state.sceneIndex); sound.click(); }, { primary: true });
  drawButton(652, 178, 150, 44, 'Scenes', () => { state.screen = 'title'; sound.click(); }, {});
}

function drawPaused() {
  drawHud();
  drawPanels();
  drawBottomBar();
  dimOverlay();
  card(440, 268, 400, 240);
  text(ctx, 'Paused', VIEW_W / 2, 330, 44, TEAL_DARK);
  text(ctx, 'The twins wait patiently.', VIEW_W / 2, 376, 20, '#7a4a2b', 'center', 'italic 700');
  drawButton(500, 410, 280, 54, 'Resume', () => togglePause(), { primary: true, size: 20 });
}

function drawVictory() {
  paperBackground();
  // confetti, deterministic
  const rnd = seeded(4242);
  const cols = [CORAL, MUSTARD, TEAL, ROSE, '#7fd1c0'];
  for (let i = 0; i < 130; i++) {
    let fx = rnd() * VIEW_W, fy = rnd() * VIEW_H;
    // keep the title and its badge readable: confetti never crosses them
    if (fx > 250 && fx < 1030 && fy > 292 && fy < 404) fy = 40 + rnd() * 210;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(rnd() * Math.PI);
    ctx.fillStyle = cols[i % cols.length];
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-7, -3, 14, 6);
    ctx.restore();
  }
  // trophy
  const tx = VIEW_W / 2, ty = 196;
  circle(ctx, tx, ty, 86, 'rgba(242,179,61,0.25)', 0);
  poly(ctx, [[tx - 52, ty - 62], [tx + 52, ty - 62], [tx + 40, ty + 8], [tx - 40, ty + 8]], MUSTARD, 4);
  curve(ctx, tx - 52, ty - 52, tx - 96, ty - 30, tx - 44, ty - 2, INK, 7);
  curve(ctx, tx + 52, ty - 52, tx + 96, ty - 30, tx + 44, ty - 2, INK, 7);
  sparkle(ctx, tx, ty - 30, 24, '#fff6dd', 2.6);
  rect(ctx, tx - 12, ty + 8, 24, 30, '#c98a2e', 3, 3);
  rect(ctx, tx - 44, ty + 38, 88, 16, '#8a5a34', 3, 4);
  text(ctx, 'Both ateliers agree — you win!', VIEW_W / 2, 330, 52, TEAL_DARK);
  const foundTotal = SCENES.reduce((a, sc) => a + sc.diffs.length, 0);
  rr(ctx, VIEW_W / 2 - 232, 356, 464, 44, 22);
  ctx.fillStyle = CORAL;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  sparkle(ctx, VIEW_W / 2 - 196, 378, 11, '#fff6dd', 2);
  sparkle(ctx, VIEW_W / 2 + 196, 378, 11, '#fff6dd', 2);
  text(ctx, `${foundTotal} of ${foundTotal} differences found`, VIEW_W / 2, 379, 26, '#ffffff');
  // bunting strung across the top corners
  for (const [x1, x2] of [[30, 470], [810, 1250]]) {
    ctx.beginPath();
    ctx.moveTo(x1, 26);
    ctx.quadraticCurveTo((x1 + x2) / 2, 108, x2, 26);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    const cols = [CORAL, MUSTARD, TEAL, ROSE, '#fff6dd'];
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9;
      const bx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
      const by = (1 - u) * (1 - u) * 26 + 2 * (1 - u) * u * 108 + u * u * 26;
      poly(ctx, [[bx - 15, by], [bx + 15, by], [bx, by + 32]], cols[i % cols.length], 2.4);
    }
  }
  // per-scene stars and the totals, each on its own card
  SCENES.forEach((sc, i) => {
    const x = 250 + i * 390;
    card(x - 172, 412, 344, 160);
    // a painted strip of the scene itself, clipped from the real painter
    ctx.save();
    rr(ctx, x - 156, 424, 312, 42, 10);
    ctx.clip();
    ctx.translate(x - 156, 424 - 118);
    ctx.scale(312 / PANEL_W, 312 / PANEL_W);
    PAINTERS[sc.id](ctx, () => false, animT);
    ctx.restore();
    rr(ctx, x - 156, 424, 312, 42, 10);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    text(ctx, sc.name, x, 488, 23, TEAL_DARK);
    drawStars(x, 524, state.results[i]?.stars || 0, 20, 52);
    text(ctx, state.results[i] ? `${state.results[i].score} pts · ${fmtTime(state.results[i].time)}` : 'not cleared',
      x, 556, 18, INK, 'center', '700', 'Verdana, sans-serif');
  });
  const total = state.results.reduce((a, r) => a + (r?.score || 0), 0);
  const totalTime = state.results.reduce((a, r) => a + (r?.time || 0), 0);
  const totalStars = state.results.reduce((a, r) => a + (r?.stars || 0), 0);
  rr(ctx, 390, 584, 500, 64, 32);
  ctx.fillStyle = TEAL_DARK;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  text(ctx, `Total ${total} pts · ${fmtTime(totalTime)} · ${totalStars} of 9 stars`, VIEW_W / 2, 617, 27, '#fff6dd');
  drawButton(430, 678, 200, 54, 'Play again', () => {
    state.results = [null, null, null];
    startScene(0);
    sound.click();
  }, { primary: true, size: 20 });
  drawButton(650, 678, 200, 54, 'Scenes', () => { state.screen = 'title'; sound.click(); }, { size: 20 });
}

// -------------------------------------------------------------------- frame

function draw() {
  buttons = [];
  if (state.screen === 'title') { drawTitle(); return; }
  if (state.screen === 'victory') { drawVictory(); return; }
  paperBackground();
  if (state.screen === 'clear') { drawClear(); return; }
  if (state.screen === 'revealed') { drawRevealed(); return; }
  if (state.screen === 'paused') { drawPaused(); return; }
  drawHud();
  drawPanels();
  drawBottomBar();
  drawToastAndBanner();
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (!state.shotMode) {
    animT += dt;
    if (state.screen === 'playing') state.elapsed += dt;
    state.wrongMarks = state.wrongMarks.filter((m) => animT - m.at < 0.9);
  }
  draw();
  requestAnimationFrame(frame);
}

// -------------------------------------------------------------------- input

function toView(event) {
  const rectBox = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rectBox.left) / rectBox.width) * VIEW_W,
    y: ((event.clientY - rectBox.top) / rectBox.height) * VIEW_H,
  };
}

function updateMouse(event) {
  const p = toView(event);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  state.mouse.panel = -1;
  for (let i = 0; i < 2; i++) {
    if (p.x >= PANEL_X[i] && p.x <= PANEL_X[i] + PANEL_W && p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
      state.mouse.panel = i;
      state.mouse.px = p.x - PANEL_X[i];
      state.mouse.py = p.y - PANEL_Y;
    }
  }
}

canvas.addEventListener('pointermove', updateMouse);
canvas.addEventListener('pointerdown', (event) => {
  sound.ensure();
  updateMouse(event);
  const { x, y } = state.mouse;
  for (const b of [...buttons].reverse()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return; }
  }
  if (state.screen === 'playing' && state.mouse.panel >= 0) {
    state.crosshair.visible = false;
    guess(state.mouse.panel, state.mouse.px, state.mouse.py);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (event.key === 'Shift') state.shiftLens = true;
  if (event.key === 'Tab') {
    event.preventDefault();
    state.crosshair.panel = 1 - state.crosshair.panel;
    state.crosshair.visible = true;
    return;
  }
  if (key.startsWith('arrow')) {
    event.preventDefault();
    const step = event.shiftKey ? 26 : 12;
    if (key === 'arrowleft') state.crosshair.x = Math.max(8, state.crosshair.x - step);
    if (key === 'arrowright') state.crosshair.x = Math.min(PANEL_W - 8, state.crosshair.x + step);
    if (key === 'arrowup') state.crosshair.y = Math.max(8, state.crosshair.y - step);
    if (key === 'arrowdown') state.crosshair.y = Math.min(PANEL_H - 8, state.crosshair.y + step);
    state.crosshair.visible = true;
    return;
  }
  if ((event.key === 'Enter' || event.key === ' ') && state.screen === 'playing') {
    event.preventDefault();
    sound.ensure();
    guess(state.crosshair.panel, state.crosshair.x, state.crosshair.y);
  } else if (key === 'h') useHint();
  else if (key === 'r' && state.screen !== 'title') startScene(state.sceneIndex);
  else if (key === 'm') sound.toggleMute();
  else if (key === 'p' || event.key === 'Escape') togglePause();
});
window.addEventListener('keyup', (event) => {
  if (event.key === 'Shift') state.shiftLens = false;
});

// ------------------------------------------------------- screenshot staging

function applyShot(shot) {
  state.shotMode = true;
  animT = SHOT_CLOCK;
  startScene(shot.sceneIndex);
  state.bannerUntil = -1;
  const diffs = scene().diffs;
  for (let i = 0; i < shot.foundCount; i++) {
    // the freshest ring is still mid-pop, the rest have settled
    state.found.set(diffs[i].id, i === shot.foundCount - 1 ? SHOT_CLOCK - 0.16 : -10);
  }
  state.elapsed = shot.elapsed;
  state.sceneScore = shot.score;
  state.streak = shot.streak;
  state.mistakes = shot.mistakes;
  state.hintsLeft = shot.hintsLeft;
  state.hintsUsed = 3 - shot.hintsLeft;
  if (shot.magnifier) state.shotLens = shot.magnifier;
  if (shot.hintPulse) {
    const unfound = diffs.find((d) => !state.found.has(d.id));
    state.hintPulse = { id: unfound.id, until: SHOT_CLOCK + 10 };
  }
  if (shot.toast) state.toast = { text: shot.toast, until: SHOT_CLOCK + 10 };
  if (shot.results) state.results = shot.results.map((r) => (r ? { ...r } : null));
  if (shot.screen === 'victory') {
    state.sceneScore = 0;
    state.screen = 'victory';
  } else {
    state.screen = 'playing';
  }
}

const shot = shotFromQuery(window.location.search);
if (shot) applyShot(shot);
requestAnimationFrame(frame);
