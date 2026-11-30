/* =====================================================================
   theme.js — DARK DASHBOARD THEME · Giai đoạn 1 (Day 04–16)
   Đổi thiết kế so với phần 0 (paper sáng): nền navy, thẻ glow, grid chấm,
   progress trên đỉnh, số ngày ghost khổng lồ.
   Mỗi anim.js ngày chỉ cần: EP (meta), SUBS, SCENES, drawScene(t).
   ===================================================================== */
'use strict';
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
const CONFIG = { total: 64, fps: 30 };

/* ---------- palette ---------- */
const FONT = '"Segoe UI", "Be Vietnam Pro", "Noto Sans", Arial, sans-serif';
const MONO = 'Consolas, "Courier New", monospace';
const C = {
    bg: '#0b1220', bg2: '#0e1830', panel: '#131f36', panel2: '#182742',
    line: '#24365a', ink: '#e8f0fb', dim: '#8fa3c0', faint: '#5a6f92',
    cyan: '#38c8f0', blue: '#4f8ef7', green: '#3ddc97', amber: '#ffb454',
    red: '#ff6b6b', purple: '#b18cff', teal: '#2dd4bf',
    subBg: 'rgba(8,14,26,0.88)', subText: '#f2f7ff',
};

/* ---------- helpers ---------- */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeOut = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
const easeIn = t => { t = clamp(t, 0, 1); return t * t * t; };
const easeOutBack = t => { t = clamp(t, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function mulberry32(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = mulberry32(20261129);
const sceneAlpha = (t, a, b) => Math.min(seg(t, a, a + 0.6), 1 - seg(t, b - 0.6, b));

function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function txt(c, s, x, y, size, color, o = {}) { c.save(); c.font = `${o.weight || 600} ${size}px ${o.mono ? MONO : FONT}`; c.fillStyle = color; c.textAlign = o.align || 'left'; c.textBaseline = o.baseline || 'alphabetic'; if (o.alpha !== undefined) c.globalAlpha *= o.alpha; c.fillText(s, x, y); c.restore(); }
function wrapLines(s, maxWidth, size, weight) { ctx.font = `${weight || 600} ${size}px ${FONT}`; const words = s.split(' '); const lines = []; let cur = ''; for (const w of words) { const test = cur ? cur + ' ' + w : w; if (ctx.measureText(test).width > maxWidth && cur) { lines.push(cur); cur = w; } else cur = test; } if (cur) lines.push(cur); return lines; }
function arrow(c, x1, y1, x2, y2, color, lw, headLen, alpha = 1, dashed = false) { const ang = Math.atan2(y2 - y1, x2 - x1); c.save(); c.globalAlpha *= alpha; c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw; c.lineCap = 'round'; if (dashed) c.setLineDash([7, 6]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - headLen * Math.cos(ang - 0.45), y2 - headLen * Math.sin(ang - 0.45)); c.lineTo(x2 - headLen * Math.cos(ang + 0.45), y2 - headLen * Math.sin(ang + 0.45)); c.closePath(); c.fill(); c.restore(); }

/* thẻ panel glow đặc trưng theme mới */
function glowPanel(x, y, w, h, color, o = {}) {
    ctx.save();
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    ctx.shadowColor = color; ctx.shadowBlur = o.glow !== undefined ? o.glow : 18;
    rr(ctx, x, y, w, h, o.r || 14); ctx.fillStyle = o.fill || C.panel; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = o.lw || 1.6; ctx.strokeStyle = color; ctx.stroke();
    // thanh accent trên cùng
    if (o.bar !== false) { rr(ctx, x, y, w, 4, 2); ctx.fillStyle = color; ctx.fill(); }
    ctx.restore();
}
/* chip/badge nhỏ */
function chip(x, y, w, h, text, color, o = {}) {
    ctx.save();
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    rr(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = o.solid ? color : color + '26'; ctx.fill();
    ctx.lineWidth = 1.4; ctx.strokeStyle = color; ctx.stroke();
    txt(ctx, text, x + w / 2, y + h / 2 + 5, o.size || 14, o.solid ? '#081018' : color, { align: 'center', weight: 800 });
    ctx.restore();
}
/* icon người (đầu + vai) */
function person(x, y, s, color, alpha = 1) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y - 10 * s, 7 * s, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y + 10 * s, 12 * s, Math.PI, TAU); ctx.fill();
    ctx.fillRect(x - 12 * s, y + 9 * s, 24 * s, 4 * s);
    ctx.restore();
}
/* icon ổ khóa */
function lockIcon(x, y, s, color, open = false) {
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    if (open) ctx.arc(x + 4 * s, y - 8 * s, 8 * s, Math.PI * 0.9, Math.PI * 1.95);
    else ctx.arc(x, y - 8 * s, 8 * s, Math.PI, TAU);
    ctx.stroke();
    rr(ctx, x - 12 * s, y - 4 * s, 24 * s, 20 * s, 4 * s); ctx.fill();
    ctx.restore();
}
/* thẻ tài nguyên (hộp vuông có ký hiệu) */
function resIcon(x, y, s, color, label) {
    ctx.save();
    rr(ctx, x - 16 * s, y - 16 * s, 32 * s, 32 * s, 7 * s);
    ctx.fillStyle = color + '2e'; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = color; ctx.stroke();
    txt(ctx, label, x, y + 6 * s, 15 * s, color, { align: 'center', weight: 800 });
    ctx.restore();
}

/* ---------- nền / header / subs / progress ---------- */
const GRID = [];
for (let gx = 0; gx < 26; gx++) for (let gy = 0; gy < 15; gy++) GRID.push([32 + gx * 49, 26 + gy * 48]);

function drawBg(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, C.bg2); g.addColorStop(1, C.bg);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // lưới chấm thở nhẹ
    ctx.save();
    const pulse = 0.05 + 0.025 * Math.sin(t * 0.8);
    ctx.fillStyle = 'rgba(120,160,220,' + pulse + ')';
    GRID.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 1.4, 0, TAU); ctx.fill(); });
    ctx.restore();
    // số ngày ghost
    if (typeof EP !== 'undefined') {
        txt(ctx, String(EP.day).padStart(2, '0'), W - 40, H - 46, 210, 'rgba(90,120,180,0.07)', { align: 'right', weight: 800 });
    }
}
function drawHeader(t) {
    if (typeof EP === 'undefined') return;
    // progress trên đỉnh
    ctx.fillStyle = 'rgba(120,160,220,0.15)'; ctx.fillRect(0, 0, W, 5);
    const pg = ctx.createLinearGradient(0, 0, W, 0);
    pg.addColorStop(0, C.cyan); pg.addColorStop(1, C.purple);
    ctx.fillStyle = pg; ctx.fillRect(0, 0, W * (t / CONFIG.total), 5);
    // badge DAY
    chip(42, 30, 118, 34, 'DAY ' + String(EP.day).padStart(2, '0'), C.cyan, { solid: true, size: 16 });
    txt(ctx, EP.title, 178, 55, 30, C.ink, { weight: 800 });
    txt(ctx, EP.sub, 178, 84, 17, C.dim, { weight: 600 });
    // badge cảnh (phải)
    const sc = SCENES.find(s => t < s.end) || SCENES[SCENES.length - 1];
    ctx.save();
    rr(ctx, W - 300, 30, 258, 34, 17); ctx.fillStyle = sc.color + '22'; ctx.fill();
    ctx.lineWidth = 1.4; ctx.strokeStyle = sc.color; ctx.stroke();
    txt(ctx, sc.name, W - 171, 52, 15, sc.color, { weight: 800, align: 'center' });
    ctx.restore();
}
function drawSubs(t) {
    const s = SUBS.find(s => t >= s[0] && t <= s[1]);
    if (!s) return;
    const alpha = Math.min(seg(t, s[0], s[0] + 0.4), 1 - seg(t, s[1] - 0.35, s[1]));
    const lines = wrapLines(s[2], 1000, 24, 600);
    const bh = lines.length * 33 + 20;
    ctx.save(); ctx.globalAlpha = alpha;
    rr(ctx, (W - 1060) / 2, H - 32 - bh, 1060, bh, 13); ctx.fillStyle = C.subBg; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = C.line; ctx.stroke();
    ctx.fillStyle = C.cyan; ctx.fillRect((W - 1060) / 2, H - 32 - bh, 5, bh);
    lines.forEach((ln, i) => txt(ctx, ln, W / 2, H - 32 - bh + 32 + i * 33, 24, C.subText, { align: 'center' }));
    ctx.restore();
}

/* ---------- vòng lặp ---------- */
function draw(t) {
    drawBg(t);
    drawScene(t);
    drawHeader(t);
    drawSubs(t);
}
const RECORD = new URLSearchParams(location.search).has('record');
if (RECORD) {
    window.__draw = draw;
    window.__CONFIG = CONFIG;
    window.__ready = true;
} else {
    let t0 = null;
    const frame = now => { if (t0 === null) t0 = now; draw(((now - t0) / 1000) % CONFIG.total); requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
}