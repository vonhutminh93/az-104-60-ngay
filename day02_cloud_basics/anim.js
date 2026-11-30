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
  { end: 13, name: '1 · CLOUD LÀ GÌ', color: '#0078d4' },
  { end: 33, name: '2 · IAAS · PAAS · SAAS', color: '#e8a33d' },
  { end: 51, name: '3 · REGION & AZ', color: '#8661c5' },
  { end: 64, name: '4 · CHỐT', color: '#3f8f5f' },
];
// [start, end, text] — phụ đề NGẮN trên hình; lời thoại TTS chi tiết hơn trong narration.json
const SUBS = [
  [0.5, 4.8, 'Chào bạn, ngày 2 đây! Hôm nay nói chuyện cloud nha.'],
  [5.0, 9.2, 'Cloud = thuê tài nguyên qua internet, dùng tới đâu trả tới đó.'],
  [9.4, 12.8, 'Khỏi mua server, khỏi lo phòng máy lạnh.'],
  [13.2, 17.0, 'Ba mô hình dịch vụ: IaaS, PaaS, SaaS.'],
  [17.2, 21.4, 'IaaS: thuê máy ảo — bạn tự quản hệ điều hành.'],
  [21.6, 26.0, 'PaaS: thuê nền tảng — chỉ cần mang code của bạn tới.'],
  [26.2, 30.0, 'SaaS: dùng luôn phần mềm, như Microsoft 365.'],
  [30.2, 32.8, 'Càng lên cao, bạn càng đỡ phải lo.'],
  [33.2, 37.4, 'Region là cụm datacenter theo khu vực địa lý.'],
  [37.6, 41.8, 'Mỗi region có ít nhất 3 Availability Zones.'],
  [42.0, 46.2, 'Mỗi AZ là datacenter riêng: điện, mạng, làm mát độc lập.'],
  [46.4, 50.8, 'Đặt máy ảo ở 2 AZ khác nhau, một chỗ cháy máy kia vẫn chạy.'],
  [51.2, 54.8, 'IaaS tự quản nhiều, SaaS gần như khỏi lo gì.'],
  [55.0, 57.8, 'AZ-104 hỏi rất nhiều về chọn mô hình và region đó.'],
  [58.0, 61.0, 'Mai mình học bộ công cụ quản trị Azure nha.'],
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
  txt(ctx, 'DAY 02 · CLOUD CƠ BẢN', 46, 62, 38, C.ink, { weight: 800 });
  txt(ctx, 'IaaS, PaaS, SaaS & region — nền tảng trước khi vào AZ-104', 46, 92, 20, C.ink, { weight: 600, alpha: 0.85 });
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

/* ---------- NỘI DUNG DAY 02 ---------- */
const sceneAlpha = (t, a, b) => Math.min(seg(t, a, a + 0.6), 1 - seg(t, b - 0.6, b));

// đám mây tiện dụng
function cloud(c, x, y, s, color) {
  c.save(); c.fillStyle = color;
  c.beginPath();
  c.arc(x - 26 * s, y + 6 * s, 18 * s, 0, TAU);
  c.arc(x, y - 8 * s, 25 * s, 0, TAU);
  c.arc(x + 26 * s, y + 6 * s, 17 * s, 0, TAU);
  c.fill();
  c.fillRect(x - 42 * s, y + 4 * s, 84 * s, 20 * s);
  c.restore();
}

/* P1 (0–13s): cloud = thuê tài nguyên qua internet, pay-as-you-go */
function drawP1(t) {
  const al = sceneAlpha(t, 0, 13);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;

  // đám mây lớn giữa
  const k = easeOutBack(seg(t, 0.5, 1.5));
  if (k > 0) {
    ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
    cloud(ctx, 640, 260, 2.6, C.azure);
    txt(ctx, 'AZURE', 640, 268, 30, '#fff', { align: 'center', weight: 800 });
    ctx.restore();
  }
  // laptop người dùng (trái) nối lên mây
  const kl = easeOut(seg(t, 2.0, 2.8));
  if (kl > 0) {
    ctx.save(); ctx.globalAlpha *= kl;
    rr(ctx, 150, 420, 150, 92, 8); ctx.fillStyle = '#2b3a46'; ctx.fill();
    rr(ctx, 160, 430, 130, 72, 4); ctx.fillStyle = '#9fd3f0'; ctx.fill();
    rr(ctx, 130, 512, 190, 12, 6); ctx.fillStyle = '#42525e'; ctx.fill();
    txt(ctx, 'Bạn', 225, 560, 20, C.ink, { align: 'center', weight: 700 });
    arrow(ctx, 300, 440, 520, 300, C.azure, 5, 13, kl, true);
    ctx.restore();
  }
  // server + tiền (phải): pay-as-you-go
  const ks = easeOut(seg(t, 5.2, 6.0));
  if (ks > 0) {
    ctx.save(); ctx.globalAlpha *= ks;
    for (let i = 0; i < 3; i++) {
      rr(ctx, 960, 380 + i * 46, 180, 38, 6);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#8fa0a8'; ctx.stroke();
      ctx.beginPath(); ctx.arc(985, 399 + i * 46, 5, 0, TAU);
      ctx.fillStyle = i === 1 ? C.green : '#b9c6cc'; ctx.fill();
      txt(ctx, 'server ' + (i + 1), 1010, 405 + i * 46, 16, '#4a5a62', { weight: 700 });
    }
    arrow(ctx, 760, 300, 970, 380, C.azure, 5, 13, ks, true);
    txt(ctx, 'Microsoft lo phần cứng', 1050, 560, 19, C.ink, { align: 'center', weight: 700 });
    ctx.restore();
  }
  // thẻ pay-as-you-go
  const kp = easeOut(seg(t, 8.0, 8.8));
  if (kp > 0) {
    ctx.save(); ctx.globalAlpha *= kp;
    rr(ctx, 430, 420, 420, 96, 16); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = C.green; ctx.stroke();
    txt(ctx, 'PAY-AS-YOU-GO', 640, 458, 24, C.green, { align: 'center', weight: 800 });
    txt(ctx, 'Dùng tới đâu · trả tiền tới đó', 640, 492, 19, '#4a5a62', { align: 'center' });
    ctx.restore();
  }
  ctx.restore();
}

/* P2 (13–33s): kim tự tháp 3 tầng IaaS / PaaS / SaaS + thanh trách nhiệm */
const TIERS = [
  { key: 'IaaS', y: 430, w: 760, c: '#0078d4', ex: 'Azure VM', you: 'Bạn quản: OS, runtime, app, data' },
  { key: 'PaaS', y: 330, w: 580, c: '#e8a33d', ex: 'App Service', you: 'Bạn quản: app + data' },
  { key: 'SaaS', y: 230, w: 400, c: '#3f8f5f', ex: 'Microsoft 365', you: 'Bạn chỉ: dùng & cấu hình' },
];
function drawP2(t) {
  const al = sceneAlpha(t, 13, 33);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  const cx = 470;
  txt(ctx, 'BA MÔ HÌNH DỊCH VỤ', cx, 172, 26, C.ink, { align: 'center', weight: 800 });

  // thứ tự hiện: IaaS (17.2) → PaaS (21.6) → SaaS (26.2)
  const t0s = [17.2, 21.6, 26.2];
  TIERS.forEach((tr, i) => {
    const k = easeOutBack(seg(t, t0s[i], t0s[i] + 0.8));
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
    const x = cx - tr.w / 2, h = 84;
    rr(ctx, x, tr.y, tr.w, h, 12); ctx.fillStyle = tr.c; ctx.fill();
    txt(ctx, tr.key, x + 26, tr.y + 52, 30, '#fff', { weight: 800 });
    txt(ctx, 'ví dụ: ' + tr.ex, x + tr.w - 24, tr.y + 52, 20, '#fff', { align: 'right', weight: 700 });
    ctx.restore();
  });
  // panel phải: bạn quản gì (theo tier đang nói)
  const idx = t >= 26.2 ? 2 : t >= 21.6 ? 1 : t >= 17.2 ? 0 : -1;
  if (idx >= 0) {
    const tr = TIERS[idx];
    const k = easeOut(seg(t, t0s[idx] + 0.3, t0s[idx] + 1.0));
    ctx.save(); ctx.globalAlpha *= k;
    rr(ctx, 900, 230, 340, 284, 16); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = tr.c; ctx.stroke();
    txt(ctx, 'BẠN QUẢN GÌ?', 1070, 268, 20, C.ink, { align: 'center', weight: 800 });
    const rows = ['Ứng dụng & dữ liệu', 'Runtime & middleware', 'Hệ điều hành', 'Phần cứng & mạng'];
    // mức bạn quản: IaaS 3 hàng đầu (trừ phần cứng), PaaS chỉ hàng 0, SaaS không hàng nào
    const mine = idx === 0 ? [true, true, true, false] : idx === 1 ? [true, false, false, false] : [false, false, false, false];
    rows.forEach((r, j) => {
      const y = 306 + j * 50;
      rr(ctx, 920, y - 22, 300, 38, 8);
      ctx.fillStyle = mine[j] ? '#fdeee3' : '#e9f5ee'; ctx.fill();
      txt(ctx, mine[j] ? '✋ Bạn' : '☁ Microsoft', 934, y + 3, 15, mine[j] ? '#c05621' : C.green, { weight: 800 });
      txt(ctx, r, 1032, y + 3, 15, C.ink, { weight: 600 });
    });
    ctx.restore();
  }
  // mũi tên "càng lên cao càng đỡ lo"
  const ka = easeOut(seg(t, 30.0, 30.8));
  if (ka > 0) {
    arrow(ctx, 120, 480, 120, 480 - 220 * ka, C.green, 6, 14, ka);
    ctx.save(); ctx.globalAlpha *= ka;
    ctx.translate(88, 380); ctx.rotate(-Math.PI / 2);
    txt(ctx, 'ĐỠ LO DẦN', 0, 0, 17, C.green, { align: 'center', weight: 800 });
    ctx.restore();
  }
  ctx.restore();
}

/* P3 (33–51s): region chứa 3 AZ, mỗi AZ là datacenter độc lập */
function drawP3(t) {
  const al = sceneAlpha(t, 33, 51);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;

  // khung region
  const k = easeOut(seg(t, 33.4, 34.2));
  if (k > 0) {
    ctx.save(); ctx.globalAlpha *= k;
    rr(ctx, 140, 170, 1000, 330, 20);
    ctx.fillStyle = '#ece7f6'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#8661c5'; ctx.stroke();
    txt(ctx, 'REGION · ví dụ: Southeast Asia (Singapore)', 640, 210, 24, '#5b3f96', { align: 'center', weight: 800 });
    ctx.restore();
  }
  // 3 AZ
  const azX = [230, 545, 860];
  azX.forEach((x, i) => {
    const ka = easeOutBack(seg(t, 37.6 + i * 0.7, 38.4 + i * 0.7));
    if (ka <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(ka, 0, 1);
    rr(ctx, x, 240, 250, 220, 14); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#8661c5'; ctx.stroke();
    txt(ctx, 'AZ ' + (i + 1), x + 125, 274, 22, '#5b3f96', { align: 'center', weight: 800 });
    // toà nhà datacenter (mờ dần khi VM badge hiện)
    ctx.save();
    ctx.globalAlpha *= 1 - 0.8 * seg(t, 46.4, 47.2);
    rr(ctx, x + 85, 292, 80, 96, 6); ctx.fillStyle = '#c9bce6'; ctx.fill();
    for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 2; c2++) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 97 + c2 * 34, 304 + r * 28, 22, 16);
    }
    ctx.restore();
    // điện / mạng / làm mát độc lập
    txt(ctx, '⚡ điện · 🌐 mạng · ❄ làm mát', x + 125, 418, 14, '#4a5a62', { align: 'center', weight: 700 });
    txt(ctx, 'độc lập với các AZ khác', x + 125, 442, 13, '#8fa0a8', { align: 'center', weight: 600 });
    ctx.restore();
  });
  // kịch bản 2 VM ở 2 AZ (46.4s): AZ1 cháy, AZ3 vẫn chạy
  const kv = easeOut(seg(t, 46.4, 47.2));
  if (kv > 0) {
    ctx.save(); ctx.globalAlpha *= kv;
    // VM badge
    rr(ctx, azX[0] + 70, 300, 110, 34, 8); ctx.fillStyle = '#0078d4'; ctx.fill();
    txt(ctx, 'VM 1', azX[0] + 125, 323, 17, '#fff', { align: 'center', weight: 800 });
    rr(ctx, azX[2] + 70, 300, 110, 34, 8); ctx.fillStyle = '#0078d4'; ctx.fill();
    txt(ctx, 'VM 2', azX[2] + 125, 323, 17, '#fff', { align: 'center', weight: 800 });
    ctx.restore();
    // sự cố AZ1 nhấp nháy đỏ
    const kf = seg(t, 48.0, 48.6);
    if (kf > 0) {
      const blink = 0.5 + 0.5 * Math.sin(t * 6);
      ctx.save(); ctx.globalAlpha *= kf;
      rr(ctx, azX[0], 240, 250, 220, 14);
      ctx.fillStyle = 'rgba(217,79,61,' + (0.18 + 0.14 * blink) + ')'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = C.red; ctx.stroke();
      txt(ctx, '✕ SỰ CỐ', azX[0] + 125, 372, 22, C.red, { align: 'center', weight: 800 });
      // AZ3 xanh vẫn chạy
      rr(ctx, azX[2], 240, 250, 220, 14);
      ctx.lineWidth = 3; ctx.strokeStyle = C.green; ctx.stroke();
      txt(ctx, '✓ VẪN CHẠY', azX[2] + 125, 372, 22, C.green, { align: 'center', weight: 800 });
      ctx.restore();
    }
  }
  const kcap = easeOut(seg(t, 49.4, 50.2));
  if (kcap > 0) txt(ctx, 'Nhiều AZ = ứng dụng sống sót khi một datacenter gặp sự cố', W / 2, 548, 21, C.ink,
    { align: 'center', weight: 700, alpha: kcap });
  ctx.restore();
}

/* P4 (51–64s): chốt + teaser ngày 3 */
const CONFETTI2 = [];
{
  const cols = ['#0078d4', '#2aa0a4', '#e8a33d', '#8661c5', '#3f8f5f', '#d94f3d'];
  for (let i = 0; i < 46; i++) {
    CONFETTI2.push({
      x: rnd() * W, off: rnd() * 700, sp: 40 + rnd() * 70,
      sz: 4 + rnd() * 6, c: cols[i % cols.length], rot: rnd() * TAU
    });
  }
}
function drawP4(t) {
  const al = seg(t, 51.2, 52);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  CONFETTI2.forEach(p => {
    const y = ((t - 51) * p.sp + p.off) % 760 - 20;
    ctx.save();
    ctx.translate(p.x, y); ctx.rotate(p.rot + t * 1.5);
    ctx.fillStyle = p.c; ctx.globalAlpha = al * 0.75;
    ctx.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2);
    ctx.restore();
  });
  const k = easeOutBack(seg(t, 51.6, 52.6));
  if (k > 0) {
    ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
    rr(ctx, 220, 168, 840, 232, 22); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = C.green; ctx.stroke();
    txt(ctx, 'CHỌN ĐÚNG MÔ HÌNH & VÙNG', W / 2, 244, 36, C.ink, { align: 'center', weight: 800 });
    txt(ctx, 'IaaS linh hoạt nhất · SaaS nhàn nhất · ≥ 2 AZ cho hệ thống quan trọng', W / 2, 294, 21, '#4a5a62', { align: 'center' });
    txt(ctx, 'Đây là nền tảng để hiểu mọi dịch vụ Azure phía sau', W / 2, 344, 20, C.azure, { align: 'center', weight: 700 });
    ctx.restore();
  }
  const k2 = easeOut(seg(t, 57.6, 58.5));
  if (k2 > 0) {
    ctx.save(); ctx.globalAlpha *= k2;
    rr(ctx, 220, 432, 840, 96, 18); ctx.fillStyle = '#e8f1fb'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = C.azure; ctx.stroke();
    txt(ctx, 'TIẾP THEO · NGÀY 03', 260, 468, 17, C.azure, { weight: 800 });
    txt(ctx, 'Bộ công cụ admin: Portal, Cloud Shell, CLI, Bicep', 260, 502, 24, C.ink, { weight: 800 });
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
