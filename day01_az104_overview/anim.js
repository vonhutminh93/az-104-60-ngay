/* =====================================================================
   anim.js — TEMPLATE skill canvas-video.
   Sửa CONFIG / SCENES / SUBS và viết drawScene(t) theo kịch bản.
   Hook bắt buộc cho record.js/preview.js: __draw, __ready, __CONFIG.
   Animation phải deterministic theo t (RNG seed một lần, không random mỗi frame).
   ===================================================================== */
'use strict';
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;

/* ---------- cấu hình ---------- */
const CONFIG = { total: 64, fps: 30 };
const SCENES = [
  { end: 13, name: '1 · AZ-104 LÀ GÌ', color: '#0078d4' },
  { end: 33, name: '2 · 5 MẢNG KIẾN THỨC', color: '#e8a33d' },
  { end: 51, name: '3 · LỘ TRÌNH 60 NGÀY', color: '#8661c5' },
  { end: 64, name: '4 · HỌC = CHIA SẺ', color: '#3f8f5f' },
];
// [start, end, text] — phụ đề trên hình; cũng là nguồn lời thoại cho narration.json
const SUBS = [
  [0.5, 4.8, 'Chào bạn! Cùng mình chinh phục AZ-104 nha!'],
  [5.0, 9.2, 'Đây là chứng chỉ quản trị viên Azure của Microsoft.'],
  [9.4, 12.8, 'Thi một bài, đủ 700 trên 1000 điểm là đậu.'],
  [13.2, 16.8, 'Đề thi có 5 mảng, trọng số khác nhau.'],
  [17.0, 21.2, 'Nặng nhất: danh tính quản trị và compute, tới 25%.'],
  [21.4, 26.0, 'Tức là 1 trong 4 câu hỏi rơi vào mỗi mảng này đó!'],
  [26.2, 30.0, 'Lưu trữ và mạng: 15 đến 20% mỗi mảng.'],
  [30.2, 32.8, 'Giám sát nhẹ nhất, nhưng đừng chủ quan nha.'],
  [33.2, 37.2, 'Lộ trình 60 ngày của tụi mình chia làm 6 giai đoạn.'],
  [37.4, 41.6, 'Mỗi giai đoạn ôm trọn một mảng, học xong là chắc tay.'],
  [42.0, 46.0, 'Mỗi ngày: học lý thuyết, rồi làm lab ngay cho nóng.'],
  [46.2, 50.6, 'Tự tay bấm trên portal thì kiến thức mới ngấm lâu.'],
  [51.2, 54.6, 'Học đến đâu, dạy đến đó — bí quyết của mình đó.'],
  [54.8, 57.8, 'Giải thích được cho người khác là hiểu thật sự.'],
  [58.0, 61.0, 'Mai tụi mình học cloud cơ bản nha.'],
  [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

const FONT = '"Segoe UI", "Be Vietnam Pro", "Noto Sans", Arial, sans-serif';
const C = {
  paper: '#f2f6f9', ink: '#1b2a38', green: '#3f8f5f', accent: '#0078d4',
  azure: '#0078d4', red: '#d94f3d', subBg: 'rgba(22,32,38,0.82)', subText: '#fff'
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
const rnd = mulberry32(1234);
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function txt(c, s, x, y, size, color, o = {}) { c.save(); c.font = `${o.weight || 600} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = o.align || 'left'; c.textBaseline = o.baseline || 'alphabetic'; if (o.alpha !== undefined) c.globalAlpha *= o.alpha; c.fillText(s, x, y); c.restore(); }
function wrapLines(s, maxWidth, size, weight) { ctx.font = `${weight || 600} ${size}px ${FONT}`; const words = s.split(' '); const lines = []; let cur = ''; for (const w of words) { const test = cur ? cur + ' ' + w : w; if (ctx.measureText(test).width > maxWidth && cur) { lines.push(cur); cur = w; } else cur = test; } if (cur) lines.push(cur); return lines; }
function arrow(c, x1, y1, x2, y2, color, lw, headLen, alpha = 1) { const ang = Math.atan2(y2 - y1, x2 - x1); c.save(); c.globalAlpha *= alpha; c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - headLen * Math.cos(ang - 0.45), y2 - headLen * Math.sin(ang - 0.45)); c.lineTo(x2 - headLen * Math.cos(ang + 0.45), y2 - headLen * Math.sin(ang + 0.45)); c.closePath(); c.fill(); c.restore(); }
// nhãn chỉ dẫn: đường dẫn neo từ mép khối chữ; t1 = mốc biến mất (đừng để lingering)
function callout(t, t0, t1, text, tx, ty, px, py, color, size = 19) {
  const k = Math.min(seg(t, t0, t0 + 0.7), 1 - seg(t, t1 - 0.6, t1));
  if (k <= 0) return;
  const lines = text.split('\n');
  ctx.save(); ctx.font = `700 ${size}px ${FONT}`;
  const maxW = Math.max(...lines.map(l => ctx.measureText(l).width));
  const ax = px >= tx ? tx + maxW + 10 : tx - 10;
  const ay = ty + ((lines.length - 1) * (size + 5)) / 2 - 6;
  ctx.globalAlpha = k; ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + px) / 2, Math.min(ay, py) - 22, px, py); ctx.stroke();
  ctx.beginPath(); ctx.arc(px, py, 3.4, 0, TAU); ctx.fillStyle = color; ctx.fill();
  lines.forEach((ln, i) => txt(ctx, ln, tx, ty + i * (size + 5), size, color, { weight: 700 }));
  ctx.restore();
}

/* ---------- header / phụ đề / progress ---------- */
function drawHeader(t) {
  txt(ctx, 'DAY 01 · AZ-104 LÀ GÌ?', 46, 62, 38, C.ink, { weight: 800 });
  txt(ctx, '60 ngày chinh phục Azure Administrator — mỗi ngày 1 video', 46, 92, 20, C.ink, { weight: 600, alpha: 0.85 });
  const sc = SCENES.find(s => t < s.end) || SCENES[SCENES.length - 1];
  ctx.save(); ctx.globalAlpha = 0.95;
  rr(ctx, W - 268, 34, 222, 40, 20); ctx.fillStyle = sc.color; ctx.fill();
  txt(ctx, sc.name, W - 157, 60, 19, '#fff', { weight: 800, align: 'center' });
  ctx.restore();
}
function drawSubs(t) {
  const s = SUBS.find(s => t >= s[0] && t <= s[1]);
  if (!s) return;
  const alpha = Math.min(seg(t, s[0], s[0] + 0.45), 1 - seg(t, s[1] - 0.4, s[1]));
  const lines = wrapLines(s[2], 1000, 25, 600);
  const bh = lines.length * 34 + 22;
  ctx.save(); ctx.globalAlpha = alpha;
  rr(ctx, (W - 1060) / 2, H - 34 - bh, 1060, bh, 14); ctx.fillStyle = C.subBg; ctx.fill();
  ctx.fillStyle = C.green; ctx.fillRect((W - 1060) / 2, H - 34 - bh, 6, bh);
  lines.forEach((ln, i) => txt(ctx, ln, W / 2, H - 34 - bh + 34 + i * 34, 25, C.subText, { align: 'center' }));
  ctx.restore();
}
function drawProgress(t) {
  ctx.save();
  ctx.fillStyle = 'rgba(38,52,59,0.18)'; ctx.fillRect(0, H - 8, W, 8);
  ctx.fillStyle = C.green; ctx.fillRect(0, H - 8, W * (t / CONFIG.total), 8);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  SCENES.slice(0, -1).forEach(s => ctx.fillRect(W * (s.end / CONFIG.total) - 1, H - 8, 2, 8));
  ctx.restore();
}

/* ---------- NỘI DUNG DAY 01 ---------- */
const sceneAlpha = (t, a, b) => Math.min(seg(t, a, a + 0.6), 1 - seg(t, b - 0.6, b));

/* P1 (0–13s): thẻ chứng chỉ AZ-104 + đồng hồ điểm đậu 700/1000 */
function drawP1(t) {
  const al = sceneAlpha(t, 0, 13);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;

  // --- thẻ chứng chỉ (trái) ---
  const k = easeOutBack(seg(t, 0.4, 1.5));
  if (k > 0) {
    ctx.save();
    ctx.globalAlpha *= clamp(k, 0, 1);
    const cx = 355, cy = 335, s = 0.85 + 0.15 * clamp(k, 0, 1);
    ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
    rr(ctx, 120, 160, 470, 350, 22);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = C.azure; ctx.stroke();
    // huy hiệu tròn + đám mây Azure
    ctx.beginPath(); ctx.arc(cx, 248, 52, 0, TAU); ctx.fillStyle = C.azure; ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx - 16, 252, 13, 0, TAU); ctx.arc(cx + 2, 244, 17, 0, TAU);
    ctx.arc(cx + 18, 254, 11, 0, TAU); ctx.fill();
    ctx.fillRect(cx - 27, 252, 54, 12);
    txt(ctx, 'AZ-104', cx, 352, 56, C.ink, { align: 'center', weight: 800 });
    txt(ctx, 'Microsoft Certified:', cx, 390, 20, '#4a5a62', { align: 'center' });
    txt(ctx, 'Azure Administrator Associate', cx, 420, 23, C.azure, { align: 'center', weight: 800 });
    rr(ctx, cx - 150, 448, 300, 36, 18); ctx.fillStyle = '#e8f1fb'; ctx.fill();
    txt(ctx, 'Associate · gia hạn mỗi năm', cx, 472, 17, C.azure, { align: 'center', weight: 700 });
    ctx.restore();
  }

  // --- đồng hồ điểm (phải) ---
  const kg = easeOut(seg(t, 6.6, 7.4));
  if (kg > 0) {
    ctx.save(); ctx.globalAlpha *= kg;
    const gx = 920, gy = 400, R = 150;
    txt(ctx, 'ĐIỂM ĐẬU', gx, 205, 24, C.ink, { align: 'center', weight: 800 });
    // cung nền + cung điểm (180° → 360°, nửa trên)
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(gx, gy, R, Math.PI, TAU);
    ctx.lineWidth = 26; ctx.strokeStyle = '#d7e3ea'; ctx.stroke();
    const fill = easeOut(seg(t, 7.2, 10.5)) * 0.7;   // 700/1000
    if (fill > 0) {
      ctx.beginPath(); ctx.arc(gx, gy, R, Math.PI, Math.PI + Math.PI * fill);
      ctx.lineWidth = 26; ctx.strokeStyle = C.green; ctx.stroke();
    }
    // vạch 700
    const a7 = Math.PI + Math.PI * 0.7;
    ctx.beginPath();
    ctx.moveTo(gx + Math.cos(a7) * (R - 24), gy + Math.sin(a7) * (R - 24));
    ctx.lineTo(gx + Math.cos(a7) * (R + 24), gy + Math.sin(a7) * (R + 24));
    ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
    const shown = Math.round(700 * easeOut(seg(t, 7.2, 10.5)));
    txt(ctx, String(shown), gx, gy - 18, 64, C.green, { align: 'center', weight: 800 });
    txt(ctx, '/ 1000 điểm', gx, gy + 16, 22, '#4a5a62', { align: 'center' });
    txt(ctx, '0', gx - R, gy + 40, 18, '#8fa0a8', { align: 'center' });
    txt(ctx, '1000', gx + R, gy + 40, 18, '#8fa0a8', { align: 'center' });
    txt(ctx, '≈ 55 câu hỏi · 100 phút', gx, gy + 82, 20, C.ink, { align: 'center', weight: 700 });
    const kc = easeOut(seg(t, 10.8, 11.6));
    if (kc > 0) {
      ctx.globalAlpha *= kc;
      rr(ctx, gx - 165, gy + 104, 330, 38, 19); ctx.fillStyle = '#e9f5ee'; ctx.fill();
      txt(ctx, '✓ Gia hạn miễn phí hằng năm', gx, gy + 129, 18, C.green, { align: 'center', weight: 700 });
    }
    ctx.restore();
  }
  ctx.restore();
}

/* P2 (13–33s): donut 5 domain + legend trọng số */
const DOMAINS = [
  { vi: 'Danh tính & quản trị', en: 'Identity & governance', w: '20–25%', mid: 22.5, color: '#0078d4' },
  { vi: 'Lưu trữ', en: 'Storage', w: '15–20%', mid: 17.5, color: '#2aa0a4' },
  { vi: 'Compute (máy ảo, app)', en: 'Compute', w: '20–25%', mid: 22.5, color: '#e8a33d' },
  { vi: 'Mạng ảo', en: 'Networking', w: '15–20%', mid: 17.5, color: '#8661c5' },
  { vi: 'Giám sát & bảo trì', en: 'Monitor & maintain', w: '10–15%', mid: 12.5, color: '#3f8f5f' },
];
const WSUM = DOMAINS.reduce((s, d) => s + d.mid, 0);
function drawP2(t) {
  const al = sceneAlpha(t, 13, 33);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  const cx = 370, cy = 360, R = 168, HOLE = 96;
  let a0 = -Math.PI / 2;
  const hiA = t >= 19.4 && t < 25.8;   // spotlight identity + compute
  const hiB = t >= 26.2 && t < 32.6;   // spotlight 3 mảng còn lại
  const pulse = 0.55 + 0.45 * Math.sin(t * 5);

  DOMAINS.forEach((d, i) => {
    const frac = d.mid / WSUM;
    const k = easeOut(seg(t, 14 + i * 1.0, 14.85 + i * 1.0));
    const a1 = a0 + frac * TAU;
    if (k > 0) {
      const hot = (hiA && (i === 0 || i === 2)) || (hiB && (i === 1 || i === 3 || i === 4));
      const rOut = R + (hot ? 8 * pulse : 0);
      ctx.beginPath();
      ctx.arc(cx, cy, rOut, a0, a0 + (a1 - a0) * k);
      ctx.arc(cx, cy, HOLE, a0 + (a1 - a0) * k, a0, true);
      ctx.closePath();
      ctx.fillStyle = d.color; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = C.paper; ctx.stroke();
      // % giữa cung
      if (k > 0.95) {
        const am = (a0 + a1) / 2, rm = (R + HOLE) / 2 + 4;
        txt(ctx, d.w, cx + Math.cos(am) * rm, cy + Math.sin(am) * rm + 6, 16, '#fff',
          { align: 'center', weight: 800 });
      }
    }
    // legend
    const ly = 172 + i * 76;
    const kl = easeOut(seg(t, 14.2 + i * 1.0, 14.9 + i * 1.0));
    if (kl > 0) {
      ctx.save(); ctx.globalAlpha *= kl;
      const hot = (hiA && (i === 0 || i === 2)) || (hiB && (i === 1 || i === 3 || i === 4));
      if (hot) {
        rr(ctx, 640, ly - 26, 600, 64, 12);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.55 + 0.4 * pulse) + ')'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = d.color; ctx.stroke();
      }
      rr(ctx, 656, ly - 14, 22, 22, 6); ctx.fillStyle = d.color; ctx.fill();
      txt(ctx, d.vi, 692, ly + 4, 23, C.ink, { weight: 800 });
      txt(ctx, d.en, 692, ly + 27, 16, '#6b7a85', { weight: 600 });
      txt(ctx, d.w, 1224, ly + 6, 24, d.color, { align: 'right', weight: 800 });
      if (hiA && (i === 0 || i === 2)) {
        rr(ctx, 1010, ly - 22, 118, 26, 13); ctx.fillStyle = C.red; ctx.fill();
        txt(ctx, 'NẶNG NHẤT', 1069, ly - 4, 14, '#fff', { align: 'center', weight: 800 });
      }
      ctx.restore();
    }
    a0 = a1;
  });
  // tâm donut
  const kc = easeOut(seg(t, 13.6, 14.4));
  if (kc > 0) {
    ctx.save(); ctx.globalAlpha *= kc;
    txt(ctx, '5 MẢNG', cx, cy - 4, 30, C.ink, { align: 'center', weight: 800 });
    txt(ctx, 'kiến thức', cx, cy + 26, 19, '#6b7a85', { align: 'center' });
    ctx.restore();
  }
  ctx.restore();
}

/* P3 (33–51s): timeline 7 giai đoạn + chu trình mỗi ngày */
const PHASES = [
  { d: '1–3', n: 'Khởi động', c: '#5a7d9a', v: 3 },
  { d: '4–16', n: 'Identity &\nGovernance', c: '#0078d4', v: 13 },
  { d: '17–27', n: 'Storage', c: '#2aa0a4', v: 11 },
  { d: '28–41', n: 'Compute', c: '#e8a33d', v: 14 },
  { d: '42–52', n: 'Networking', c: '#8661c5', v: 11 },
  { d: '53–58', n: 'Monitor &\nBackup', c: '#3f8f5f', v: 6 },
  { d: '59–60', n: 'Về đích', c: '#d94f3d', v: 2 },
];
function drawP3(t) {
  const al = sceneAlpha(t, 33, 51);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  txt(ctx, 'LỘ TRÌNH 60 NGÀY · 60 VIDEO', W / 2, 160, 28, C.ink, { align: 'center', weight: 800 });

  const bw = 154, gap = 10, x0 = 70, by = 190, bh = 158;
  PHASES.forEach((p, i) => {
    const k = easeOutBack(seg(t, 34 + i * 0.8, 34.75 + i * 0.8));
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k, 0, 1);
    const x = x0 + i * (bw + gap);
    const s = 0.8 + 0.2 * clamp(k, 0, 1);
    ctx.translate(x + bw / 2, by + bh / 2); ctx.scale(s, s); ctx.translate(-(x + bw / 2), -(by + bh / 2));
    rr(ctx, x, by, bw, bh, 14); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = p.c; ctx.stroke();
    rr(ctx, x, by, bw, 10, 5); ctx.fillStyle = p.c; ctx.fill();
    txt(ctx, 'NGÀY ' + p.d, x + bw / 2, by + 40, 17, p.c, { align: 'center', weight: 800 });
    p.n.split('\n').forEach((ln, j) =>
      txt(ctx, ln, x + bw / 2, by + 70 + j * 24, 19, C.ink, { align: 'center', weight: 700 }));
    rr(ctx, x + bw / 2 - 44, by + bh - 42, 88, 28, 14); ctx.fillStyle = p.c; ctx.fill();
    txt(ctx, p.v + ' video', x + bw / 2, by + bh - 22, 15, '#fff', { align: 'center', weight: 800 });
    ctx.restore();
  });

  // chu trình mỗi ngày: Học → Lab → Hiểu sâu
  const steps = [
    { x: 280, title: 'HỌC 60 PHÚT', sub: 'Microsoft Learn + ghi chú', c: '#0078d4', icon: 'book' },
    { x: 640, title: 'LAB THẬT', sub: 'Thực hành trên Azure portal', c: '#e8a33d', icon: 'cloud' },
    { x: 1000, title: 'HIỂU SÂU', sub: 'Tự giải thích lại bằng lời của bạn', c: '#3f8f5f', icon: 'check' },
  ];
  steps.forEach((s2, i) => {
    const k = easeOutBack(seg(t, 42.4 + i * 1.1, 43.1 + i * 1.1));
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
    const cw = 300, ch = 118, x = s2.x - cw / 2, y = 412;
    rr(ctx, x, y, cw, ch, 16); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = s2.c; ctx.stroke();
    // icon
    const ix = x + 46, iy = y + ch / 2;
    ctx.fillStyle = s2.c; ctx.strokeStyle = s2.c;
    if (s2.icon === 'book') {
      ctx.lineWidth = 3;
      ctx.strokeRect(ix - 18, iy - 20, 16, 40); ctx.strokeRect(ix + 2, iy - 20, 16, 40);
      ctx.beginPath(); ctx.moveTo(ix, iy - 20); ctx.lineTo(ix, iy + 20); ctx.stroke();
    } else if (s2.icon === 'cloud') {
      ctx.beginPath();
      ctx.arc(ix - 12, iy + 4, 11, 0, TAU); ctx.arc(ix + 2, iy - 4, 15, 0, TAU);
      ctx.arc(ix + 15, iy + 5, 10, 0, TAU); ctx.fill();
      ctx.fillRect(ix - 22, iy + 4, 46, 11);
    } else {
      ctx.beginPath(); ctx.arc(ix, iy, 22, 0, TAU); ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ix - 10, iy + 1); ctx.lineTo(ix - 3, iy + 9); ctx.lineTo(ix + 11, iy - 8);
      ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
    txt(ctx, s2.title, x + 84, y + 50, 22, C.ink, { weight: 800 });
    txt(ctx, s2.sub, x + 84, y + 80, 16, '#6b7a85', { weight: 600 });
    ctx.restore();
    // mũi tên nối
    if (i < 2) {
      const ka = easeOut(seg(t, 43.2 + i * 1.1, 43.8 + i * 1.1));
      if (ka > 0) arrow(ctx, s2.x + 158, y + ch / 2, s2.x + 158 + 44 * ka, y + ch / 2, '#8fa0a8', 5, 12, ka);
    }
  });
  const kcap = easeOut(seg(t, 46.2, 47));
  if (kcap > 0) txt(ctx, 'Mỗi ngày 1 chủ đề — học chắc từng mảng kiến thức', W / 2, 572, 21, C.ink,
    { align: 'center', weight: 700, alpha: kcap });
  ctx.restore();
}

/* P4 (51–64s): thẻ chốt + tập tiếp theo + confetti */
const CONFETTI = [];
{
  const cols = ['#0078d4', '#2aa0a4', '#e8a33d', '#8661c5', '#3f8f5f', '#d94f3d'];
  for (let i = 0; i < 46; i++) {
    CONFETTI.push({
      x: rnd() * W, off: rnd() * 700, sp: 40 + rnd() * 70,
      sz: 4 + rnd() * 6, c: cols[i % cols.length], rot: rnd() * TAU
    });
  }
}
function drawP4(t) {
  const al = seg(t, 51.2, 52);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  // confetti rơi (deterministic theo t)
  CONFETTI.forEach(p => {
    const y = ((t - 51) * p.sp + p.off) % 760 - 20;
    ctx.save();
    ctx.translate(p.x, y); ctx.rotate(p.rot + t * 1.5);
    ctx.fillStyle = p.c; ctx.globalAlpha = al * 0.75;
    ctx.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2);
    ctx.restore();
  });
  // thẻ chốt
  const k = easeOutBack(seg(t, 51.6, 52.6));
  if (k > 0) {
    ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
    rr(ctx, 220, 168, 840, 232, 22); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = C.green; ctx.stroke();
    txt(ctx, 'HỌC ĐẾN ĐÂU — DẠY ĐẾN ĐÓ', W / 2, 252, 40, C.ink, { align: 'center', weight: 800 });
    txt(ctx, 'Learn in public: chia sẻ chính là cách học sâu nhất', W / 2, 300, 22, '#4a5a62', { align: 'center' });
    txt(ctx, '#60DaysOfAzure · #AZ104 · #LearnInPublic', W / 2, 352, 20, C.azure, { align: 'center', weight: 700 });
    ctx.restore();
  }
  // tập tiếp theo
  const k2 = easeOut(seg(t, 57.6, 58.5));
  if (k2 > 0) {
    ctx.save(); ctx.globalAlpha *= k2;
    rr(ctx, 220, 432, 840, 96, 18); ctx.fillStyle = '#e8f1fb'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = C.azure; ctx.stroke();
    txt(ctx, 'TIẾP THEO · NGÀY 02', 260, 468, 17, C.azure, { weight: 800 });
    txt(ctx, 'Cloud cơ bản: IaaS, PaaS, SaaS & region', 260, 502, 24, C.ink, { weight: 800 });
    arrow(ctx, 960, 480, 1020, 480, C.azure, 6, 14, k2);
    ctx.restore();
  }
  ctx.restore();
}

function drawScene(t) {
  drawP1(t);
  drawP2(t);
  drawP3(t);
  drawP4(t);
}

/* ---------- vòng lặp chính ---------- */
function draw(t) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
  drawScene(t);
  drawHeader(t);
  drawSubs(t);
  drawProgress(t);
}

/* ---------- hook record / live ---------- */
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
