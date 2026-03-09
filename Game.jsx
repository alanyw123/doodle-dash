import { useState, useEffect, useRef, useCallback } from "react";

const GRAVITY = 0.52;
const JUMP_FORCE = -11.8;
const JUMP2_FORCE = -10.2;
const MOVE_SPEED = 4.2;
const PW = 30;
const PH = 38;
const CW = 800;
const CH = 580;
const COIN_R = 12;
const MAX_HP = 3;
const INVULN_TIME = 90; // frames of invulnerability after hit

const LEVELS = [
  {
    name: "初學者草原", subtitle: "學會跳躍吧！",
    bg1: "#f7f1e3", bg2: "#e8dcc8", accent: "#e17055", accent2: "#d63031", sky: "sun",
    platforms: [
      { x: 0, y: 520, w: 220, h: 32, type: "grass" },
      { x: 280, y: 475, w: 130, h: 26, type: "grass" },
      { x: 470, y: 425, w: 150, h: 26, type: "grass" },
      { x: 680, y: 380, w: 120, h: 26, type: "grass" },
      { x: 860, y: 430, w: 170, h: 26, type: "grass" },
      { x: 1090, y: 370, w: 130, h: 26, type: "grass" },
      { x: 1280, y: 310, w: 170, h: 32, type: "grass" },
    ],
    spikes: [],
    movPlats: [],
    eagles: [{ x: 820, y: 260, range: 55, speed: 0.025 }],
    fireballs: [],
    coins: [
      { x: 320, y: 430 }, { x: 360, y: 430 }, { x: 520, y: 370 }, { x: 560, y: 370 },
      { x: 720, y: 330 }, { x: 920, y: 380 }, { x: 1130, y: 320 }, { x: 1170, y: 320 }, { x: 1350, y: 260 },
    ],
    goal: { x: 1370, y: 258 }, spawn: { x: 60, y: 450 },
    hints: [{ x: 120, y: 280, text: "空白鍵跳躍！" }, { x: 430, y: 220, text: "再按一次 → 二段跳 ✨" }],
  },
  {
    name: "蘑菇森林", subtitle: "小心老鷹！",
    bg1: "#dfe6e9", bg2: "#b2bec3", accent: "#00b894", accent2: "#00cec9", sky: "clouds",
    platforms: [
      { x: 0, y: 520, w: 160, h: 30, type: "moss" },
      { x: 230, y: 460, w: 100, h: 24, type: "moss" },
      { x: 400, y: 410, w: 110, h: 24, type: "moss" },
      { x: 570, y: 460, w: 90, h: 24, type: "moss" },
      { x: 720, y: 400, w: 100, h: 24, type: "moss" },
      { x: 890, y: 350, w: 80, h: 24, type: "moss" },
      { x: 1030, y: 400, w: 120, h: 24, type: "moss" },
      { x: 1210, y: 340, w: 90, h: 24, type: "moss" },
      { x: 1370, y: 280, w: 150, h: 30, type: "moss" },
    ],
    spikes: [{ x: 350, y: 536, w: 50 }, { x: 650, y: 536, w: 60 }, { x: 970, y: 536, w: 60 }],
    movPlats: [],
    eagles: [{ x: 340, y: 340, range: 65, speed: 0.022 }, { x: 1000, y: 270, range: 60, speed: 0.028 }],
    fireballs: [],
    coins: [
      { x: 260, y: 410 }, { x: 440, y: 360 }, { x: 480, y: 360 }, { x: 610, y: 410 }, { x: 760, y: 348 },
      { x: 930, y: 300 }, { x: 1070, y: 350 }, { x: 1110, y: 350 }, { x: 1250, y: 290 }, { x: 1420, y: 230 },
    ],
    goal: { x: 1420, y: 228 }, spawn: { x: 50, y: 458 },
    hints: [{ x: 200, y: 200, text: "小心老鷹！碰到扣血！" }, { x: 700, y: 170, text: "尖刺 = 即死 💀" }],
  },
  {
    name: "天空浮島", subtitle: "一路向上！",
    bg1: "#dff9fb", bg2: "#c7ecee", accent: "#0984e3", accent2: "#74b9ff", sky: "stars",
    platforms: [
      { x: 40, y: 530, w: 140, h: 28, type: "cloud" },
      { x: 240, y: 460, w: 90, h: 22, type: "cloud" },
      { x: 110, y: 380, w: 100, h: 22, type: "cloud" },
      { x: 310, y: 320, w: 80, h: 22, type: "cloud" },
      { x: 480, y: 380, w: 90, h: 22, type: "cloud" },
      { x: 160, y: 250, w: 90, h: 22, type: "cloud" },
      { x: 380, y: 200, w: 80, h: 22, type: "cloud" },
      { x: 550, y: 260, w: 100, h: 22, type: "cloud" },
      { x: 720, y: 200, w: 80, h: 22, type: "cloud" },
      { x: 880, y: 150, w: 100, h: 22, type: "cloud" },
      { x: 1060, y: 200, w: 90, h: 22, type: "cloud" },
      { x: 1060, y: 90, w: 130, h: 28, type: "cloud" },
    ],
    spikes: [{ x: 0, y: 536, w: 40 }, { x: 190, y: 536, w: 50 }, { x: 400, y: 536, w: 80 }, { x: 600, y: 536, w: 60 }],
    movPlats: [{ x: 620, y: 140, w: 70, h: 20, rangeX: 80, speed: 0.015, type: "cloud" }],
    eagles: [{ x: 300, y: 140, range: 70, speed: 0.02 }, { x: 650, y: 120, range: 65, speed: 0.026 }],
    fireballs: [],
    coins: [
      { x: 270, y: 410 }, { x: 150, y: 330 }, { x: 340, y: 270 }, { x: 510, y: 330 }, { x: 200, y: 200 },
      { x: 420, y: 150 }, { x: 590, y: 210 }, { x: 760, y: 150 }, { x: 920, y: 100 }, { x: 1100, y: 150 }, { x: 1110, y: 40 },
    ],
    goal: { x: 1100, y: 38 }, spawn: { x: 70, y: 468 },
    hints: [{ x: 60, y: 130, text: "一直往上！" }, { x: 600, y: 70, text: "小心移動平台 ☁️" }],
  },
  {
    name: "熔岩地獄", subtitle: "速度就是一切",
    bg1: "#ffeaa7", bg2: "#fab1a0", accent: "#d63031", accent2: "#e17055", sky: "embers",
    platforms: [
      { x: 0, y: 500, w: 120, h: 28, type: "stone" },
      { x: 200, y: 470, w: 70, h: 20, type: "stone" },
      { x: 340, y: 440, w: 60, h: 20, type: "stone" },
      { x: 480, y: 410, w: 70, h: 20, type: "stone" },
      { x: 620, y: 450, w: 65, h: 20, type: "stone" },
      { x: 760, y: 390, w: 60, h: 20, type: "stone" },
      { x: 900, y: 350, w: 70, h: 20, type: "stone" },
      { x: 1050, y: 310, w: 55, h: 20, type: "stone" },
      { x: 1190, y: 370, w: 65, h: 20, type: "stone" },
      { x: 1340, y: 310, w: 55, h: 20, type: "stone" },
      { x: 1480, y: 260, w: 60, h: 20, type: "stone" },
      { x: 1620, y: 220, w: 140, h: 28, type: "stone" },
    ],
    spikes: [
      { x: 130, y: 536, w: 70 }, { x: 280, y: 536, w: 60 }, { x: 420, y: 536, w: 60 },
      { x: 560, y: 536, w: 60 }, { x: 700, y: 536, w: 60 }, { x: 840, y: 536, w: 60 },
      { x: 980, y: 536, w: 70 }, { x: 1120, y: 536, w: 70 }, { x: 1270, y: 536, w: 70 },
      { x: 1410, y: 536, w: 70 }, { x: 1550, y: 536, w: 70 },
    ],
    movPlats: [],
    eagles: [{ x: 700, y: 340, range: 55, speed: 0.03 }, { x: 1300, y: 260, range: 60, speed: 0.025 }],
    fireballs: [{ x: 850, y: 300, rangeY: 50, speed: 0.04 }, { x: 1400, y: 220, rangeY: 40, speed: 0.05 }],
    coins: [
      { x: 230, y: 420 }, { x: 370, y: 390 }, { x: 510, y: 360 }, { x: 650, y: 400 },
      { x: 790, y: 340 }, { x: 930, y: 300 }, { x: 1080, y: 260 }, { x: 1220, y: 320 },
      { x: 1370, y: 260 }, { x: 1510, y: 210 }, { x: 1680, y: 170 },
    ],
    goal: { x: 1670, y: 168 }, spawn: { x: 35, y: 438 },
    hints: [{ x: 150, y: 150, text: "不要停下來！！🔥" }, { x: 900, y: 120, text: "小心火球！" }],
  },
  {
    name: "終極試煉", subtitle: "你能通關嗎？",
    bg1: "#e8daef", bg2: "#d2b4de", accent: "#8e44ad", accent2: "#a569bd", sky: "sparkles",
    platforms: [
      { x: 0, y: 520, w: 100, h: 26, type: "crystal" },
      { x: 180, y: 450, w: 55, h: 18, type: "crystal" },
      { x: 310, y: 390, w: 50, h: 18, type: "crystal" },
      { x: 440, y: 450, w: 55, h: 18, type: "crystal" },
      { x: 570, y: 370, w: 50, h: 18, type: "crystal" },
      { x: 700, y: 310, w: 55, h: 18, type: "crystal" },
      { x: 830, y: 370, w: 50, h: 18, type: "crystal" },
      { x: 960, y: 300, w: 50, h: 18, type: "crystal" },
      { x: 1090, y: 250, w: 55, h: 18, type: "crystal" },
      { x: 1220, y: 310, w: 50, h: 18, type: "crystal" },
      { x: 1350, y: 240, w: 50, h: 18, type: "crystal" },
      { x: 1480, y: 180, w: 55, h: 18, type: "crystal" },
      { x: 1610, y: 130, w: 50, h: 18, type: "crystal" },
      { x: 1740, y: 180, w: 55, h: 18, type: "crystal" },
      { x: 1880, y: 120, w: 140, h: 28, type: "crystal" },
    ],
    spikes: [
      { x: 110, y: 536, w: 70 }, { x: 250, y: 536, w: 60 }, { x: 380, y: 536, w: 60 },
      { x: 510, y: 536, w: 60 }, { x: 640, y: 536, w: 60 }, { x: 770, y: 536, w: 60 },
      { x: 900, y: 536, w: 60 }, { x: 1030, y: 536, w: 60 }, { x: 1160, y: 536, w: 60 },
      { x: 1290, y: 536, w: 60 }, { x: 1420, y: 536, w: 60 }, { x: 1550, y: 536, w: 60 },
      { x: 1680, y: 536, w: 60 }, { x: 1810, y: 536, w: 70 },
    ],
    movPlats: [{ x: 1150, y: 180, w: 55, h: 18, rangeX: 60, speed: 0.02, type: "crystal" }],
    eagles: [
      { x: 510, y: 340, range: 60, speed: 0.028 },
      { x: 1050, y: 210, range: 55, speed: 0.032 },
      { x: 1640, y: 100, range: 50, speed: 0.03 },
    ],
    fireballs: [
      { x: 650, y: 270, rangeY: 50, speed: 0.04 },
      { x: 1200, y: 260, rangeY: 45, speed: 0.05 },
      { x: 1700, y: 130, rangeY: 40, speed: 0.045 },
    ],
    coins: [
      { x: 210, y: 400 }, { x: 340, y: 340 }, { x: 470, y: 400 }, { x: 600, y: 320 },
      { x: 730, y: 260 }, { x: 860, y: 320 }, { x: 990, y: 250 }, { x: 1120, y: 200 },
      { x: 1250, y: 260 }, { x: 1380, y: 190 }, { x: 1510, y: 130 }, { x: 1650, y: 80 },
      { x: 1770, y: 130 }, { x: 1940, y: 70 },
    ],
    goal: { x: 1930, y: 68 }, spawn: { x: 30, y: 458 },
    hints: [{ x: 100, y: 100, text: "最終關卡！！！" }, { x: 800, y: 80, text: "冷靜...精準..." }],
  },
];

// ─── PARTICLE ───
class Particle {
  constructor(x, y, vx, vy, color, life = 1, size = 3) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy;
    this.color = color; this.life = life; this.maxLife = life;
    this.size = size; this.decay = 0.015 + Math.random() * 0.02;
  }
  update() { this.x += this.vx; this.y += this.vy; this.vy += 0.06; this.life -= this.decay; }
  draw(ctx) {
    ctx.globalAlpha = Math.max(0, this.life / this.maxLife) * 0.8;
    ctx.fillStyle = this.color;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.size * (this.life / this.maxLife), 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

// ─── DRAW UTILS ───
function wb(n = 2) { return (Math.random() - 0.5) * n; }

function skRect(ctx, x, y, w, h, color, lw = 2.5) {
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x + wb(), y + wb()); ctx.lineTo(x + w + wb(), y + wb());
  ctx.lineTo(x + w + wb(), y + h + wb()); ctx.lineTo(x + wb(), y + h + wb());
  ctx.closePath(); ctx.stroke();
}

// ─── PLATFORM ───
function drawPlat(ctx, p, lvl, frame) {
  const C = { grass: { f: "#a8e6cf", s: "#2d6a4f", t: "#52b788" }, moss: { f: "#95d5b2", s: "#1b4332", t: "#40916c" },
    cloud: { f: "rgba(255,255,255,0.85)", s: "#74b9ff", t: "#a0d2ff" }, stone: { f: "#d4a574", s: "#6d4c41", t: "#a1887f" },
    crystal: { f: "#d2b4de", s: "#6c3483", t: "#a569bd" } };
  const c = C[p.type] || C.grass;
  ctx.fillStyle = "rgba(0,0,0,0.07)";
  ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h + 5, p.w / 2 + 4, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.f;
  const r = Math.min(8, p.h / 2);
  ctx.beginPath(); ctx.moveTo(p.x + r, p.y); ctx.lineTo(p.x + p.w - r, p.y);
  ctx.quadraticCurveTo(p.x + p.w, p.y, p.x + p.w, p.y + r);
  ctx.lineTo(p.x + p.w, p.y + p.h); ctx.lineTo(p.x, p.y + p.h);
  ctx.lineTo(p.x, p.y + r); ctx.quadraticCurveTo(p.x, p.y, p.x + r, p.y); ctx.fill();
  ctx.fillStyle = c.t + "60"; ctx.fillRect(p.x + 2, p.y, p.w - 4, Math.min(6, p.h / 3));
  ctx.strokeStyle = c.s + "18"; ctx.lineWidth = 0.7;
  for (let i = 0; i < p.w; i += 7) { ctx.beginPath(); ctx.moveTo(p.x + i, p.y); ctx.lineTo(p.x + i + p.h * 0.5, p.y + p.h); ctx.stroke(); }
  skRect(ctx, p.x, p.y, p.w, p.h, c.s, 2.5);
  if (p.type === "grass" || p.type === "moss") {
    ctx.strokeStyle = c.s + "90"; ctx.lineWidth = 1.5;
    for (let gx = p.x + 6; gx < p.x + p.w - 6; gx += 10 + Math.random() * 6) {
      const gh = 6 + Math.random() * 5 + Math.sin(frame * 0.03 + gx * 0.1) * 2;
      ctx.beginPath(); ctx.moveTo(gx, p.y); ctx.quadraticCurveTo(gx - 2, p.y - gh, gx, p.y - gh - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx + 3, p.y); ctx.quadraticCurveTo(gx + 5, p.y - gh + 2, gx + 4, p.y - gh); ctx.stroke();
    }
  } else if (p.type === "cloud") {
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    for (let cx = p.x + 12; cx < p.x + p.w - 12; cx += 16) {
      ctx.beginPath(); ctx.arc(cx, p.y - 2 + Math.sin(frame * 0.02 + cx) * 1.5, 8, Math.PI, 0); ctx.fill();
    }
  } else if (p.type === "crystal") {
    ctx.fillStyle = lvl.accent2 + "30";
    for (let cx = p.x + 8; cx < p.x + p.w - 8; cx += 14) {
      const ch = 5 + Math.sin(frame * 0.05 + cx * 0.2) * 3;
      ctx.beginPath(); ctx.moveTo(cx - 3, p.y); ctx.lineTo(cx, p.y - ch); ctx.lineTo(cx + 3, p.y); ctx.fill();
    }
  }
}

// ─── SPIKE ───
function drawSpike(ctx, x, y, w, frame) {
  const count = Math.floor(w / 13);
  for (let i = 0; i < count; i++) {
    const sx = x + i * (w / count) + (w / count) / 2;
    const sw = Math.sin(frame * 0.04 + i) * 1;
    ctx.fillStyle = "rgba(192,57,43,0.12)"; ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(sx - 6, y + 22); ctx.lineTo(sx + sw, y + 2); ctx.lineTo(sx + 6, y + 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#e74c3c50"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx - 1, y + 8); ctx.lineTo(sx + sw, y + 4); ctx.stroke();
  }
}

// ─── COIN ───
function drawCoin(ctx, x, y, frame) {
  const bob = Math.sin(frame * 0.06 + x * 0.05) * 3;
  const sx = Math.cos(frame * 0.05 + x * 0.03);
  const cy = y + bob;
  const grd = ctx.createRadialGradient(x, cy, 0, x, cy, 18);
  grd.addColorStop(0, "rgba(241,196,15,0.25)"); grd.addColorStop(1, "rgba(241,196,15,0)");
  ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x, cy, 18, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, cy); ctx.scale(Math.abs(sx) * 0.7 + 0.3, 1);
  ctx.fillStyle = "#f1c40f"; ctx.strokeStyle = "#d4a017"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, COIN_R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#f39c1280"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, COIN_R - 4, 0, Math.PI * 2); ctx.stroke();
  if (Math.abs(sx) > 0.3) {
    ctx.fillStyle = "#d4a017"; ctx.font = "bold 13px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("$", 0, 1);
  }
  ctx.restore();
  if (frame % 30 < 8) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + 5, cy - 6, 2, 0, Math.PI * 2); ctx.fill(); }
}

// ─── EAGLE (replaces bird — strictly vertical movement) ───
function getEaglePos(e, frame) {
  const ey = e.y + Math.sin(frame * e.speed) * e.range;
  return { x: e.x, y: ey };
}

function drawEagle(ctx, ex, ey, frame) {
  const wingA = Math.sin(frame * 0.12) * 8;
  // Body - larger and more detailed
  ctx.fillStyle = "#5D4037"; ctx.strokeStyle = "#3E2723"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(ex, ey, 18, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Head
  ctx.fillStyle = "#4E342E";
  ctx.beginPath(); ctx.arc(ex + 14, ey - 4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // White head patch
  ctx.fillStyle = "#efebe9";
  ctx.beginPath(); ctx.arc(ex + 16, ey - 6, 5, 0, Math.PI * 2); ctx.fill();
  // Eye
  ctx.fillStyle = "#FF6F00";
  ctx.beginPath(); ctx.arc(ex + 18, ey - 6, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath(); ctx.arc(ex + 18.5, ey - 6, 1.2, 0, Math.PI * 2); ctx.fill();
  // Beak
  ctx.fillStyle = "#FF8F00"; ctx.strokeStyle = "#E65100"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(ex + 22, ey - 4); ctx.lineTo(ex + 30, ey - 1); ctx.lineTo(ex + 22, ey + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Wings
  ctx.fillStyle = "#6D4C41"; ctx.strokeStyle = "#3E2723"; ctx.lineWidth = 2;
  // Left wing
  ctx.beginPath(); ctx.moveTo(ex - 6, ey - 2);
  ctx.quadraticCurveTo(ex - 22, ey - 18 + wingA, ex - 28, ey - 8 + wingA);
  ctx.quadraticCurveTo(ex - 18, ey - 4, ex - 6, ey + 2); ctx.fill(); ctx.stroke();
  // Right wing
  ctx.beginPath(); ctx.moveTo(ex - 6, ey - 2);
  ctx.quadraticCurveTo(ex - 22, ey - 18 - wingA, ex - 28, ey - 8 - wingA);
  ctx.quadraticCurveTo(ex - 18, ey - 4, ex - 6, ey + 2);
  ctx.fill(); ctx.stroke();
  // Tail feathers
  ctx.fillStyle = "#4E342E";
  ctx.beginPath(); ctx.moveTo(ex - 16, ey); ctx.lineTo(ex - 26, ey + 4); ctx.lineTo(ex - 24, ey - 2); ctx.lineTo(ex - 16, ey - 2); ctx.fill();
  // Danger glow
  ctx.strokeStyle = "rgba(255,0,0,0.12)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(ex, ey, 24, 18, 0, 0, Math.PI * 2); ctx.stroke();
}

// ─── FIREBALL ───
function getFireballPos(fb, frame) {
  return { x: fb.x, y: fb.y + Math.sin(frame * fb.speed) * fb.rangeY };
}

function drawFireball(ctx, fx, fy, frame) {
  const grd = ctx.createRadialGradient(fx, fy, 0, fx, fy, 22);
  grd.addColorStop(0, "rgba(231,76,60,0.4)"); grd.addColorStop(1, "rgba(231,76,60,0)");
  ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(fx, fy, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e74c3c"; ctx.beginPath(); ctx.arc(fx, fy, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f39c12"; ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffeaa7"; ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill();
}

// ─── PLAYER ───
function drawPlayer(ctx, x, y, w, h, right, grounded, jumping, frame, invuln) {
  const cx = x + w / 2;
  const visible = invuln <= 0 || Math.floor(invuln / 4) % 2 === 0; // blink when invulnerable
  if (!visible) return;
  ctx.save();
  if (grounded) { ctx.fillStyle = "rgba(0,0,0,0.1)"; ctx.beginPath(); ctx.ellipse(cx, y + h + 2, w / 2, 4, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.save(); ctx.translate(cx, y + h); ctx.scale(right ? 1 : -1, 1);
  ctx.fillStyle = "#fdcb6e"; ctx.strokeStyle = "#2c3e50"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(0, -h / 2 - 2, w / 2, h / 2 + 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffeaa780"; ctx.beginPath(); ctx.ellipse(-2, -h / 2 + 2, w / 3 - 2, h / 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fab1a070"; ctx.beginPath(); ctx.arc(8, -h / 2 + 6, 5, 0, Math.PI * 2); ctx.fill();
  const blink = frame % 180 < 6;
  ctx.fillStyle = "#2c3e50";
  if (blink) {
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(2, -h / 2 - 6); ctx.lineTo(7, -h / 2 - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -h / 2 - 6); ctx.lineTo(15, -h / 2 - 6); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(5, -h / 2 - 5, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(13, -h / 2 - 5, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(4, -h / 2 - 7, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -h / 2 - 7, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#2c3e50"; ctx.lineWidth = 1.8;
  if (jumping) { ctx.fillStyle = "#e17055"; ctx.beginPath(); ctx.ellipse(9, -h / 2 + 5, 4, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(9, -h / 2 + 3, 5, 0.1, Math.PI - 0.1); ctx.stroke(); }
  const la = grounded ? Math.sin(frame * 0.25) * 5 : 0;
  ctx.strokeStyle = "#2c3e50"; ctx.lineWidth = 3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-6, 8 + la); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(6, 8 - la); ctx.stroke();
  ctx.fillStyle = "#d35400";
  ctx.beginPath(); ctx.ellipse(-7, 10 + la, 5, 3, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(7, 10 - la, 5, 3, 0.2, 0, Math.PI * 2); ctx.fill();
  const aw = Math.sin(frame * 0.2) * (grounded ? 4 : 8);
  ctx.strokeStyle = "#2c3e50"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 2, -h / 2); ctx.lineTo(-w / 2 - 6, -h / 2 + 10 + aw); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w / 2 - 2, -h / 2); ctx.lineTo(w / 2 + 6, -h / 2 + 10 - aw); ctx.stroke();
  ctx.restore();
  if (jumping) { ctx.fillStyle = "rgba(200,200,200,0.25)"; ctx.beginPath(); ctx.ellipse(cx, y + h + 6, 14, 5, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// ─── GOAL ───
function drawGoal(ctx, x, y, frame, accent) {
  const wave = Math.sin(frame * 0.07) * 5;
  ctx.strokeStyle = "#2c3e50"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y + 45); ctx.lineTo(x, y - 14); ctx.stroke();
  ctx.fillStyle = accent; ctx.strokeStyle = accent + "cc"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 14);
  ctx.quadraticCurveTo(x + 16 + wave, y - 8, x + 30 + wave, y - 4 + wave / 3);
  ctx.lineTo(x, y + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  const ss = 14 + Math.sin(frame * 0.08) * 2;
  ctx.fillStyle = "#f1c40f"; ctx.font = `${ss}px serif`; ctx.fillText("★", x - 7, y - 20);
}

// ─── HP BAR ───
function drawHP(ctx, hp, maxHp, shakeT) {
  const bx = CW / 2 - 60, by = 10, bw = 120, bh = 18;
  // Bg
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  ctx.beginPath();
  ctx.moveTo(bx + 8, by); ctx.lineTo(bx + bw - 8, by); ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + 8);
  ctx.lineTo(bx + bw, by + bh - 8); ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - 8, by + bh);
  ctx.lineTo(bx + 8, by + bh); ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - 8);
  ctx.lineTo(bx, by + 8); ctx.quadraticCurveTo(bx, by, bx + 8, by); ctx.fill();
  // Hearts
  const heartSize = 16;
  const startX = bx + (bw - maxHp * (heartSize + 8)) / 2 + 4;
  for (let i = 0; i < maxHp; i++) {
    const hx = startX + i * (heartSize + 8);
    const hy = by + bh / 2;
    const filled = i < hp;
    const bounce = (filled && shakeT > 0 && i === hp - 1) ? Math.sin(shakeT * 0.5) * 2 : 0;
    // Heart shape
    ctx.save(); ctx.translate(hx + heartSize / 2, hy + bounce);
    const s = heartSize / 2;
    ctx.fillStyle = filled ? "#e74c3c" : "rgba(0,0,0,0.08)";
    ctx.strokeStyle = filled ? "#c0392b" : "rgba(0,0,0,0.12)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s, -s * 0.3, -s, -s * 0.8, 0, -s * 0.45);
    ctx.bezierCurveTo(s, -s * 0.8, s, -s * 0.3, 0, s * 0.35);
    ctx.fill(); ctx.stroke();
    // Shine
    if (filled) {
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath(); ctx.arc(-2, -3, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

// ─── BACKGROUND ───
function drawBG(ctx, lvl, camX, frame) {
  const grd = ctx.createLinearGradient(0, 0, 0, CH);
  grd.addColorStop(0, lvl.bg1); grd.addColorStop(1, lvl.bg2);
  ctx.fillStyle = grd; ctx.fillRect(0, 0, CW, CH);
  ctx.strokeStyle = "rgba(0,0,0,0.025)"; ctx.lineWidth = 1;
  for (let y = 30; y < CH; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CW, y); ctx.stroke(); }
  ctx.fillStyle = "rgba(0,0,0,0.02)";
  for (let dx = 0; dx < CW; dx += 20) for (let dy = 0; dy < CH; dy += 20) ctx.fillRect(dx, dy, 1.5, 1.5);

  if (lvl.sky === "sun") {
    ctx.fillStyle = "#f1c40f25"; ctx.beginPath(); ctx.arc(650, 80, 50, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f1c40f18"; ctx.beginPath(); ctx.arc(650, 80, 70, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f1c40f15"; ctx.lineWidth = 2;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
      ctx.beginPath(); ctx.moveTo(650 + Math.cos(a + frame * 0.003) * 55, 80 + Math.sin(a + frame * 0.003) * 55);
      ctx.lineTo(650 + Math.cos(a + frame * 0.003) * 80, 80 + Math.sin(a + frame * 0.003) * 80); ctx.stroke();
    }
  } else if (lvl.sky === "clouds") {
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    [{ x: 100, y: 60, s: 1 }, { x: 400, y: 90, s: 0.7 }, { x: 650, y: 50, s: 0.85 }].forEach(c => {
      const cx2 = ((c.x + frame * 0.15) % (CW + 100)) - 50;
      ctx.beginPath(); ctx.arc(cx2, c.y, 22 * c.s, 0, Math.PI * 2);
      ctx.arc(cx2 + 20 * c.s, c.y - 8 * c.s, 16 * c.s, 0, Math.PI * 2);
      ctx.arc(cx2 + 35 * c.s, c.y, 20 * c.s, 0, Math.PI * 2); ctx.fill();
    });
  } else if (lvl.sky === "embers") {
    ctx.fillStyle = "#e74c3c30";
    for (let i = 0; i < 12; i++) {
      const ex2 = ((i * 97 + frame * 0.3) % CW), ey2 = ((i * 53 + frame * -0.5) % CH + CH) % CH;
      ctx.beginPath(); ctx.arc(ex2, ey2, 1.5 + Math.sin(frame * 0.1 + i), 0, Math.PI * 2); ctx.fill();
    }
  } else if (lvl.sky === "sparkles" || lvl.sky === "stars") {
    ctx.fillStyle = lvl.accent + "25";
    for (let i = 0; i < 20; i++) {
      const sx2 = (i * 137 + 50) % CW, sy2 = (i * 79 + 20) % (CH - 100);
      const ss2 = 1 + Math.sin(frame * 0.08 + i * 2) * 1.5;
      if (ss2 > 0.5) { ctx.beginPath(); ctx.arc(sx2, sy2, ss2, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  ctx.fillStyle = "rgba(0,0,0,0.018)"; ctx.beginPath(); ctx.moveTo(0, CH);
  for (let hx = 0; hx <= CW; hx += 4) ctx.lineTo(hx, 380 + Math.sin((hx + camX * 0.1) * 0.008) * 50 + Math.sin((hx + camX * 0.1) * 0.02) * 15);
  ctx.lineTo(CW, CH); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.012)"; ctx.beginPath(); ctx.moveTo(0, CH);
  for (let hx = 0; hx <= CW; hx += 4) ctx.lineTo(hx, 430 + Math.sin((hx + camX * 0.2) * 0.01) * 30);
  ctx.lineTo(CW, CH); ctx.fill();
  lvl.hints.forEach(h => {
    const hx2 = h.x - camX;
    if (hx2 > -150 && hx2 < CW + 150) {
      ctx.save(); ctx.translate(hx2, h.y); ctx.rotate(Math.sin(frame * 0.02 + h.x) * 0.03);
      ctx.font = "15px 'Segoe Print','Comic Sans MS',cursive"; ctx.fillStyle = "rgba(0,0,0,0.15)"; ctx.fillText(h.text, 0, 0); ctx.restore();
    }
  });
  ctx.strokeStyle = "rgba(0,0,0,0.12)"; ctx.lineWidth = 1.5; ctx.setLineDash([8, 5]);
  ctx.beginPath(); ctx.moveTo(0, 558); ctx.lineTo(CW, 558); ctx.stroke(); ctx.setLineDash([]);
}

// ─── RECT COLLISION (tight) ───
function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// ─── MAIN ───
export default function DoodleDash() {
  const canvasRef = useRef(null);
  const [screen, setScreen] = useState("title");
  const [curLvl, setCurLvl] = useState(0);
  const [deaths, setDeaths] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [times, setTimes] = useState(Array(LEVELS.length).fill(null));
  const [bestTimes, setBestTimes] = useState(Array(LEVELS.length).fill(null));
  const [cleared, setCleared] = useState([]);

  const g = useRef({
    p: { x: 0, y: 0, vx: 0, vy: 0, jumps: 0, grounded: false, dead: false, right: true, hp: MAX_HP, invuln: 0 },
    keys: {}, camX: 0, frame: 0, particles: [], startTime: 0, elapsed: 0,
    shakeTimer: 0, levelDone: false, cCoins: [], lCoins: 0, mPlats: [],
  });

  const startLevel = useCallback((idx) => {
    const lvl = LEVELS[idx];
    const r = g.current;
    r.p = { x: lvl.spawn.x, y: lvl.spawn.y, vx: 0, vy: 0, jumps: 0, grounded: false, dead: false, right: true, hp: MAX_HP, invuln: 0 };
    r.camX = Math.max(0, lvl.spawn.x - 200);
    r.particles = []; r.startTime = performance.now(); r.elapsed = 0;
    r.shakeTimer = 0; r.levelDone = false; r.cCoins = []; r.lCoins = 0;
    r.mPlats = lvl.movPlats.map(mp => ({ ...mp, baseX: mp.x }));
    setCurLvl(idx); setScreen("playing");
  }, []);

  useEffect(() => {
    const r = g.current;
    const dn = (e) => {
      if (e.code === "Space" || e.key === "ArrowUp" || e.key.toLowerCase() === "w") { e.preventDefault(); r.keys.up = true; r.keys.upP = true; }
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") r.keys.left = true;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") r.keys.right = true;
    };
    const up = (e) => {
      if (e.code === "Space" || e.key === "ArrowUp" || e.key.toLowerCase() === "w") r.keys.up = false;
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") r.keys.left = false;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") r.keys.right = false;
    };
    window.addEventListener("keydown", dn); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", dn); window.removeEventListener("keyup", up); };
  }, []);

  useEffect(() => {
    if (screen !== "playing") return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;

    const loop = () => {
      const r = g.current; const lvl = LEVELS[curLvl]; const p = r.p;
      r.frame++;
      if (!r.levelDone) r.elapsed = performance.now() - r.startTime;
      r.mPlats.forEach(mp => { mp.x = mp.baseX + Math.sin(r.frame * mp.speed) * mp.rangeX; });

      if (p.invuln > 0) p.invuln--;

      if (!p.dead && !r.levelDone) {
        if (r.keys.left) { p.vx = -MOVE_SPEED; p.right = false; }
        else if (r.keys.right) { p.vx = MOVE_SPEED; p.right = true; }
        else p.vx *= 0.72;

        if (r.keys.upP && p.jumps < 2) {
          p.vy = p.jumps === 0 ? JUMP_FORCE : JUMP2_FORCE;
          if (p.jumps === 1) for (let i = 0; i < 10; i++) r.particles.push(new Particle(p.x + PW / 2, p.y + PH, (Math.random() - 0.5) * 4, -Math.random() * 3, "rgba(200,200,200,0.6)", 0.8, 2 + Math.random() * 3));
          p.jumps++;
        }
        r.keys.upP = false;

        p.vy += GRAVITY; if (p.vy > 14) p.vy = 14;
        p.x += p.vx; p.y += p.vy;

        // Platform collision
        const allP = [...lvl.platforms, ...r.mPlats];
        p.grounded = false;
        allP.forEach(pl => {
          if (p.x + PW > pl.x && p.x < pl.x + pl.w) {
            if (p.vy >= 0 && p.y + PH > pl.y && p.y + PH < pl.y + pl.h + p.vy + 3) {
              p.y = pl.y - PH; p.vy = 0; p.grounded = true; p.jumps = 0;
            } else if (p.vy < 0 && p.y < pl.y + pl.h && p.y > pl.y) { p.y = pl.y + pl.h; p.vy = 1; }
          }
          if (p.y + PH > pl.y + 5 && p.y < pl.y + pl.h - 5) {
            if (p.vx > 0 && p.x + PW > pl.x && p.x + PW < pl.x + 14) { p.x = pl.x - PW; p.vx = 0; }
            else if (p.vx < 0 && p.x < pl.x + pl.w && p.x > pl.x + pl.w - 14) { p.x = pl.x + pl.w; p.vx = 0; }
          }
        });

        // Spikes → instant death
        lvl.spikes.forEach(s => {
          if (p.x + PW > s.x + 6 && p.x < s.x + s.w - 6 && p.y + PH > s.y + 14) {
            p.dead = true; r.shakeTimer = 14;
            for (let i = 0; i < 20; i++) r.particles.push(new Particle(p.x + PW / 2, p.y + PH / 2, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7, "#c0392b", 1, 2 + Math.random() * 3));
          }
        });

        // Eagles → lose 1 HP (with invulnerability)
        if (p.invuln <= 0) {
          lvl.eagles.forEach(e => {
            const ep = getEaglePos(e, r.frame);
            // Eagle hitbox: centered at ep, size ~30x20
            if (rectsOverlap(p.x + 4, p.y + 4, PW - 8, PH - 8, ep.x - 15, ep.y - 10, 30, 20)) {
              p.hp--;
              p.invuln = INVULN_TIME;
              r.shakeTimer = 4;
              // Knockback
              p.vy = -6;
              p.vx = (p.x + PW / 2 < ep.x) ? -5 : 5;
              for (let i = 0; i < 10; i++) r.particles.push(new Particle(p.x + PW / 2, p.y + PH / 2, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, "#e74c3c", 0.8, 2 + Math.random() * 2));
              if (p.hp <= 0) {
                p.dead = true; r.shakeTimer = 14;
                for (let i = 0; i < 15; i++) r.particles.push(new Particle(p.x + PW / 2, p.y + PH / 2, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7, "#c0392b", 1, 3));
              }
            }
          });
        }

        // Fireballs → lose 1 HP
        if (p.invuln <= 0) {
          lvl.fireballs.forEach(fb => {
            const fp = getFireballPos(fb, r.frame);
            if (rectsOverlap(p.x + 4, p.y + 4, PW - 8, PH - 8, fp.x - 9, fp.y - 9, 18, 18)) {
              p.hp--; p.invuln = INVULN_TIME; r.shakeTimer = 4;
              p.vy = -6; p.vx = (p.x + PW / 2 < fp.x) ? -5 : 5;
              for (let i = 0; i < 10; i++) r.particles.push(new Particle(p.x + PW / 2, p.y + PH / 2, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, "#f39c12", 0.8, 2 + Math.random() * 2));
              if (p.hp <= 0) {
                p.dead = true; r.shakeTimer = 14;
                for (let i = 0; i < 15; i++) r.particles.push(new Particle(p.x + PW / 2, p.y + PH / 2, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7, "#e74c3c", 1, 3));
              }
            }
          });
        }

        // Coins
        lvl.coins.forEach((c, ci) => {
          if (r.cCoins.includes(ci)) return;
          const dx = (p.x + PW / 2) - c.x, dy = (p.y + PH / 2) - c.y;
          if (Math.sqrt(dx * dx + dy * dy) < COIN_R + 14) {
            r.cCoins.push(ci); r.lCoins++;
            setTotalCoins(tc => tc + 1);
            for (let i = 0; i < 8; i++) r.particles.push(new Particle(c.x, c.y, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, "#f1c40f", 0.8, 2 + Math.random() * 2));
          }
        });

        // Fall
        if (p.y > 620) { p.dead = true; r.shakeTimer = 10; }

        // Goal
        if (p.x + PW > lvl.goal.x - 12 && p.x < lvl.goal.x + 35 && p.y + PH > lvl.goal.y && p.y < lvl.goal.y + 50) {
          r.levelDone = true;
          for (let i = 0; i < 35; i++) r.particles.push(new Particle(lvl.goal.x, lvl.goal.y, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, ["#f1c40f", "#e74c3c", "#3498db", "#2ecc71", "#9b59b6"][i % 5], 1.2, 3 + Math.random() * 3));
          const time = r.elapsed;
          setTimes(prev => { const n = [...prev]; n[curLvl] = time; return n; });
          setBestTimes(prev => { const n = [...prev]; if (!n[curLvl] || time < n[curLvl]) n[curLvl] = time; return n; });
          setCleared(prev => prev.includes(curLvl) ? prev : [...prev, curLvl]);
          setTimeout(() => { setScreen(curLvl >= LEVELS.length - 1 ? "allClear" : "levelClear"); }, 1600);
        }

        const tCam = p.x - CW * 0.35;
        r.camX += (tCam - r.camX) * 0.08;
        if (r.camX < 0) r.camX = 0;
      }

      // Always decrement shake timer
      if (r.shakeTimer > 0) r.shakeTimer--;

      if (p.dead) {
        if (r.shakeTimer <= 0) {
          setDeaths(d => d + 1);
          r.p = { x: lvl.spawn.x, y: lvl.spawn.y, vx: 0, vy: 0, jumps: 0, grounded: false, dead: false, right: true, hp: MAX_HP, invuln: 0 };
          r.camX = Math.max(0, lvl.spawn.x - 200); r.particles = []; r.cCoins = []; r.lCoins = 0;
        }
      }

      r.particles.forEach(pt => pt.update());
      r.particles = r.particles.filter(pt => pt.life > 0);

      // ─── DRAW ───
      ctx.save();
      if (r.shakeTimer > 0) ctx.translate((Math.random() - 0.5) * Math.min(r.shakeTimer, 4) * 1.5, (Math.random() - 0.5) * Math.min(r.shakeTimer, 4) * 1.5);
      ctx.clearRect(-10, -10, CW + 20, CH + 20);
      drawBG(ctx, lvl, r.camX, r.frame);
      ctx.save(); ctx.translate(-r.camX, 0);
      r.mPlats.forEach(mp => drawPlat(ctx, mp, lvl, r.frame));
      lvl.platforms.forEach(pl => drawPlat(ctx, pl, lvl, r.frame));
      lvl.spikes.forEach(s => drawSpike(ctx, s.x, s.y, s.w, r.frame));
      lvl.coins.forEach((c, ci) => { if (!r.cCoins.includes(ci)) drawCoin(ctx, c.x, c.y, r.frame); });
      // Eagles
      lvl.eagles.forEach(e => { const ep = getEaglePos(e, r.frame); drawEagle(ctx, ep.x, ep.y, r.frame); });
      // Fireballs
      lvl.fireballs.forEach(fb => { const fp = getFireballPos(fb, r.frame); drawFireball(ctx, fp.x, fp.y, r.frame); });
      drawGoal(ctx, lvl.goal.x, lvl.goal.y, r.frame, lvl.accent);
      if (!p.dead) drawPlayer(ctx, p.x, p.y, PW, PH, p.right, p.grounded, !p.grounded, r.frame, p.invuln);
      r.particles.forEach(pt => pt.draw(ctx));
      ctx.restore();

      // HUD
      ctx.fillStyle = "rgba(0,0,0,0.04)";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(180, 0); ctx.lineTo(170, 36); ctx.lineTo(0, 36); ctx.fill();
      ctx.font = "bold 13px 'Segoe Print','Comic Sans MS',cursive";
      ctx.fillStyle = lvl.accent + "90"; ctx.fillText(lvl.name, 12, 23);
      ctx.font = "15px 'Courier New',monospace"; ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillText("⏱ " + (r.elapsed / 1000).toFixed(1) + "s", CW - 95, 22);
      ctx.font = "12px 'Segoe Print',cursive"; ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillText("💀 " + deaths, CW - 95, 42);
      ctx.fillStyle = "#f1c40f90"; ctx.font = "14px 'Segoe Print',cursive";
      ctx.fillText("🪙 " + r.lCoins + " / " + lvl.coins.length, CW - 190, 22);
      // HP
      drawHP(ctx, p.hp, MAX_HP, r.shakeTimer);
      // Jump dots
      ctx.font = "11px 'Segoe Print',cursive"; ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillText("跳躍 " + (p.jumps === 0 ? "●●" : p.jumps === 1 ? "●○" : "○○"), 12, CH - 12);
      ctx.restore();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [screen, curLvl, deaths]);

  // ─── UI SCREENS ───
  const bs = (color, bg = "none") => ({
    background: bg, border: `2.5px solid ${color}`, color,
    padding: "12px 32px", fontSize: 17, borderRadius: 10, cursor: "pointer",
    fontFamily: "'Segoe Print','Comic Sans MS',cursive",
    boxShadow: "3px 3px 0 rgba(0,0,0,0.08)", transition: "all 0.2s",
  });
  const font = "'Segoe Print','Comic Sans MS',cursive";

  if (screen === "title") {
    return (
      <div style={{ width: "100%", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(160deg,#fdf6e3 0%,#ffeaa7 50%,#f7f1e3 100%)", fontFamily: font, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(transparent,transparent 27px,rgba(0,0,0,0.03) 27px,rgba(0,0,0,0.03) 28px)" }} />
        <div style={{ position: "absolute", left: 60, top: 0, bottom: 0, width: 2, background: "rgba(220,80,80,0.12)" }} />
        {["✏️", "📐", "🎨", "⭐", "🌸", "☁️"].map((e, i) => (
          <div key={i} style={{ position: "absolute", left: `${15 + i * 14}%`, top: `${20 + (i % 3) * 25}%`,
            fontSize: 28 + i * 4, opacity: 0.08, animation: `float${i % 2 ? "A" : "B"} ${4 + i}s ease-in-out infinite` }}>{e}</div>
        ))}
        <div style={{ textAlign: "center", zIndex: 1, animation: "fadeIn 0.8s ease" }}>
          <div style={{ fontSize: 80, marginBottom: 4, filter: "drop-shadow(3px 3px 0 rgba(0,0,0,0.08))" }}>🏃‍♂️</div>
          <h1 style={{ fontSize: 54, color: "#2c3e50", margin: "0 0 4px", fontWeight: 400, textShadow: "3px 3px 0 rgba(0,0,0,0.05)", transform: "rotate(-2deg)" }}>塗鴉跑酷</h1>
          <p style={{ color: "#95a5a6", fontSize: 18, margin: "0 0 8px", letterSpacing: 3 }}>Doodle Dash ✏️</p>
          <p style={{ color: "#bdc3c7", fontSize: 13, margin: "0 0 6px" }}>空白鍵跳躍（可二段跳）· 方向鍵移動</p>
          <p style={{ color: "#e74c3c90", fontSize: 12, margin: "0 0 32px" }}>❤️ 每關 3 條命 · 老鷹/火球扣血 · 尖刺即死</p>
          <button onClick={() => setScreen("levelSelect")}
            style={{ ...bs("#2c3e50"), fontSize: 22, padding: "14px 48px", transform: "rotate(-1deg)" }}
            onMouseEnter={e => { e.target.style.background = "#2c3e50"; e.target.style.color = "#fdf6e3"; }}
            onMouseLeave={e => { e.target.style.background = "none"; e.target.style.color = "#2c3e50"; }}
          >開始遊戲</button>
          {totalCoins > 0 && <div style={{ marginTop: 20, color: "#f39c12", fontSize: 15 }}>🪙 已收集 {totalCoins} 枚金幣</div>}
        </div>
        <style>{`
          @keyframes fadeIn{from{opacity:0;transform:translateY(20px)}to{opacity:1}}
          @keyframes floatA{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-15px) rotate(5deg)}}
          @keyframes floatB{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-10px) rotate(-4deg)}}
        `}</style>
      </div>
    );
  }

  if (screen === "levelSelect") {
    return (
      <div style={{ width: "100%", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(160deg,#fdf6e3,#e8dcc8)", fontFamily: font,
        backgroundImage: "repeating-linear-gradient(transparent,transparent 27px,rgba(0,0,0,0.03) 27px,rgba(0,0,0,0.03) 28px)", padding: 20, gap: 14 }}>
        <h2 style={{ color: "#2c3e50", fontWeight: 400, fontSize: 34, margin: 0, transform: "rotate(-1deg)" }}>✏️ 選擇關卡</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 420, width: "100%" }}>
          {LEVELS.map((lvl, i) => {
            const unlocked = i === 0 || cleared.includes(i - 1);
            const done = cleared.includes(i);
            return (
              <button key={i} disabled={!unlocked} onClick={() => startLevel(i)} style={{
                background: done ? `${lvl.accent}10` : unlocked ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.02)",
                border: `2.5px solid ${done ? lvl.accent : unlocked ? lvl.accent + "80" : "#ccc"}`,
                borderRadius: 12, padding: "14px 18px", cursor: unlocked ? "pointer" : "default",
                textAlign: "left", fontFamily: "inherit", opacity: unlocked ? 1 : 0.4,
                boxShadow: unlocked ? "3px 3px 0 rgba(0,0,0,0.05)" : "none", transition: "all 0.2s",
                transform: `rotate(${i % 2 === 0 ? -0.5 : 0.5}deg)`,
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 16, color: "#2c3e50" }}>{unlocked ? `${i + 1}.` : "🔒"} {lvl.name}</div>
                    <div style={{ fontSize: 12, color: "#95a5a6", marginTop: 2 }}>{lvl.subtitle}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {done && <div style={{ color: lvl.accent, fontSize: 13 }}>✓ 通關</div>}
                    {bestTimes[i] && <div style={{ color: "#7f8c8d", fontSize: 11 }}>最佳 {(bestTimes[i] / 1000).toFixed(1)}s</div>}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <button onClick={() => setScreen("title")} style={{ ...bs("#bdc3c7"), fontSize: 13, padding: "8px 20px" }}>← 返回標題</button>
      </div>
    );
  }

  if (screen === "levelClear") {
    const t = times[curLvl]; const lvl = LEVELS[curLvl];
    return (
      <div style={{ width: "100%", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: `linear-gradient(160deg,${lvl.bg1},${lvl.bg2})`, fontFamily: font }}>
        <div style={{ textAlign: "center", animation: "fadeIn 0.6s ease" }}>
          <div style={{ fontSize: 72 }}>🎉</div>
          <h2 style={{ color: "#2c3e50", fontWeight: 400, fontSize: 38, margin: "8px 0" }}>通關！</h2>
          <p style={{ color: "#7f8c8d", fontSize: 16, margin: "4px 0 8px" }}>{lvl.name} — {t ? (t / 1000).toFixed(1) : "?"}s</p>
          <p style={{ color: "#e74c3c", fontSize: 14, margin: "0 0 4px" }}>
            ❤️ 剩餘血量：{g.current.p.hp} / {MAX_HP}
          </p>
          <p style={{ color: "#f39c12", fontSize: 15, margin: "0 0 28px" }}>🪙 {g.current.lCoins} / {lvl.coins.length} 枚金幣</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => startLevel(curLvl)} style={bs("#e67e22")}>再玩一次</button>
            <button onClick={() => startLevel(curLvl + 1)} style={{ ...bs("#fdf6e3", "#2c3e50"), borderColor: "#2c3e50" }}>下一關 →</button>
          </div>
          <button onClick={() => setScreen("levelSelect")} style={{ marginTop: 16, background: "none", border: "none", color: "#bdc3c7", fontSize: 13, cursor: "pointer", fontFamily: "inherit", textDecoration: "underline" }}>回到關卡列表</button>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(20px)}to{opacity:1}}`}</style>
      </div>
    );
  }

  if (screen === "allClear") {
    return (
      <div style={{ width: "100%", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg,#fdf6e3,#ffeaa7,#f0e0ff)", fontFamily: font }}>
        <div style={{ textAlign: "center", animation: "fadeIn 0.8s ease" }}>
          <div style={{ fontSize: 90 }}>🏆</div>
          <h2 style={{ color: "#2c3e50", fontWeight: 400, fontSize: 44, margin: "12px 0 8px" }}>全部通關！</h2>
          <p style={{ color: "#7f8c8d", fontSize: 17 }}>你太強了！💪</p>
          <p style={{ color: "#95a5a6", fontSize: 14, margin: "8px 0 32px" }}>💀 死亡 {deaths} 次 · 🪙 金幣 {totalCoins} 枚</p>
          <button onClick={() => { setDeaths(0); setScreen("levelSelect"); }} style={{ ...bs("#2c3e50"), fontSize: 18 }}>挑戰最佳時間</button>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:scale(1)}}`}</style>
      </div>
    );
  }

  // ─── PLAYING ───
  return (
    <div style={{ width: "100%", minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", background: LEVELS[curLvl].bg2, fontFamily: font }}>
      <canvas ref={canvasRef} width={CW} height={CH} tabIndex={0} autoFocus
        style={{ border: `3px solid ${LEVELS[curLvl].accent}80`, borderRadius: 10,
          boxShadow: `4px 4px 0 rgba(0,0,0,0.06),0 0 30px ${LEVELS[curLvl].accent}10`,
          maxWidth: "100%", background: LEVELS[curLvl].bg1 }} />
      <div style={{ marginTop: 10, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <button onClick={() => setScreen("levelSelect")} style={{ ...bs("#bdc3c7"), fontSize: 12, padding: "6px 14px" }}>↩ 關卡</button>
        <button onClick={() => startLevel(curLvl)} style={{ ...bs(LEVELS[curLvl].accent), fontSize: 12, padding: "6px 14px" }}>🔄 重來</button>
        <span style={{ color: "#bdc3c7", fontSize: 12 }}>← → 移動 · 空白鍵跳躍(可二段跳)</span>
      </div>
      <div style={{ marginTop: 14, display: "flex", gap: 10, userSelect: "none" }}>
        {[{ label: "←", key: "left" }, { label: "→", key: "right" }, { label: "跳", key: "up", press: "upP" }].map(btn => (
          <button key={btn.label}
            onTouchStart={e => { e.preventDefault(); const r = g.current; r.keys[btn.key] = true; if (btn.press) r.keys[btn.press] = true; }}
            onTouchEnd={e => { e.preventDefault(); g.current.keys[btn.key] = false; }}
            onMouseDown={() => { const r = g.current; r.keys[btn.key] = true; if (btn.press) r.keys[btn.press] = true; }}
            onMouseUp={() => { g.current.keys[btn.key] = false; }}
            style={{ width: 60, height: 60, borderRadius: 14, border: `2.5px solid ${LEVELS[curLvl].accent}`,
              background: "rgba(255,255,255,0.85)", color: LEVELS[curLvl].accent,
              fontSize: 22, fontFamily: "inherit", cursor: "pointer", boxShadow: "2px 2px 0 rgba(0,0,0,0.05)",
              display: "flex", alignItems: "center", justifyContent: "center" }}
          >{btn.label}</button>
        ))}
      </div>
    </div>
  );
}
