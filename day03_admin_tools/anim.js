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
  { end: 13, name: '1 · 4 CÔNG CỤ', color: '#0078d4' },
  { end: 33, name: '2 · 1 VIỆC · 4 CÁCH', color: '#e8a33d' },
  { end: 51, name: '3 · KHI NÀO DÙNG GÌ', color: '#8661c5' },
  { end: 64, name: '4 · CHỐT', color: '#3f8f5f' },
];
// [start, end, text] — phụ đề NGẮN trên hình; lời thoại TTS chi tiết hơn trong narration.json
const SUBS = [
  [0.5, 4.8, 'Chào bạn, ngày 3! Hôm nay làm quen đồ nghề quản trị Azure.'],
  [5.0, 9.2, 'Bốn công cụ: Portal, Cloud Shell, CLI và Bicep.'],
  [9.4, 12.8, 'Cùng một việc, bạn chọn cách làm hợp nhất.'],
  [13.2, 17.0, 'Thử thách: tạo resource group tên rg-demo.'],
  [17.2, 21.4, 'Portal: bấm chuột từng bước, dễ cho người mới.'],
  [21.6, 26.0, 'CLI: một dòng lệnh az group create là xong.'],
  [26.2, 30.0, 'PowerShell: New-AzResourceGroup, hợp dân Windows.'],
  [30.2, 32.8, 'Bicep: viết file, triển khai bao nhiêu lần cũng được.'],
  [33.2, 37.4, 'Học & khám phá: Portal là số một.'],
  [37.6, 41.8, 'Làm nhanh, lặp lại: CLI hoặc PowerShell.'],
  [42.0, 46.2, 'Hạ tầng lặp lại, có version: Bicep hoặc ARM template.'],
  [46.4, 50.8, 'Cloud Shell: trình duyệt có sẵn CLI, khỏi cài gì.'],
  [51.2, 54.8, 'Đề thi AZ-104 hỏi cả CLI lẫn Bicep đó nha.'],
  [55.0, 57.8, 'Lab hôm nay: tạo rg-demo bằng cả 4 cách!'],
  [58.0, 61.0, 'Mai bắt đầu Entra ID — danh tính trên Azure.'],
  [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

const FONT = '"Segoe UI", "Be Vietnam Pro", "Noto Sans", Arial, sans-serif';
const C = {
  paper: '#f2f6f9', ink: '#1b2a38', green: '#3f8f5f', accent: '#0078d4',
  azure: '#0078d4', red: '#d94f3d', subBg: 'rgba(22,32,38,0.82)', subText: '#fff',
  term: '#1e2b33', termText: '#d7e6ee'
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
  txt(ctx, 'DAY 03 · BỘ CÔNG CỤ ADMIN', 46, 62, 38, C.ink, { weight: 800 });
  txt(ctx, 'Portal · Cloud Shell · CLI · PowerShell · Bicep', 46, 92, 20, C.ink, { weight: 600, alpha: 0.85 });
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

/* ---------- NỘI DUNG DAY 03 ---------- */
const sceneAlpha = (t, a, b) => Math.min(seg(t, a, a + 0.6), 1 - seg(t, b - 0.6, b));

/* P1 (0–13s): 4 thẻ công cụ */
const TOOLS = [
  { name: 'Azure Portal', sub: 'Giao diện web, bấm chuột', c: '#0078d4', icon: 'browser' },
  { name: 'Cloud Shell', sub: 'Terminal trong trình duyệt', c: '#2aa0a4', icon: 'shell' },
  { name: 'CLI / PowerShell', sub: 'Lệnh trên máy bạn', c: '#e8a33d', icon: 'cmd' },
  { name: 'Bicep / ARM', sub: 'Hạ tầng bằng file code', c: '#8661c5', icon: 'file' },
];
function toolIcon(c, kind, x, y, col) {
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3; c.lineCap = 'round';
  if (kind === 'browser') {
    rr(c, x - 24, y - 18, 48, 36, 5); c.stroke();
    c.beginPath(); c.moveTo(x - 24, y - 8); c.lineTo(x + 24, y - 8); c.stroke();
    c.beginPath(); c.arc(x - 17, y - 13, 2, 0, TAU); c.fill();
  } else if (kind === 'shell') {
    rr(c, x - 24, y - 18, 48, 36, 5); c.stroke();
    c.beginPath(); c.moveTo(x - 14, y - 4); c.lineTo(x - 6, y + 2); c.lineTo(x - 14, y + 8); c.stroke();
    c.beginPath(); c.moveTo(x - 2, y + 8); c.lineTo(x + 12, y + 8); c.stroke();
  } else if (kind === 'cmd') {
    c.font = `800 26px ${FONT}`; c.textAlign = 'center';
    c.fillText('>_', x, y + 9);
  } else {
    rr(c, x - 18, y - 22, 36, 44, 4); c.stroke();
    for (let j = 0; j < 3; j++) {
      c.beginPath(); c.moveTo(x - 10, y - 10 + j * 10); c.lineTo(x + 10, y - 10 + j * 10); c.stroke();
    }
  }
  c.restore();
}
function drawP1(t) {
  const al = sceneAlpha(t, 0, 13);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  txt(ctx, 'ĐỒ NGHỀ CỦA AZURE ADMIN', W / 2, 180, 28, C.ink, { align: 'center', weight: 800 });
  TOOLS.forEach((tl, i) => {
    const k = easeOutBack(seg(t, 1.0 + i * 0.9, 1.8 + i * 0.9));
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
    const cw = 272, gap = 18, x = 62 + i * (cw + gap), y = 230, ch = 250;
    const s = 0.85 + 0.15 * clamp(k, 0, 1);
    ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(s, s); ctx.translate(-(x + cw / 2), -(y + ch / 2));
    rr(ctx, x, y, cw, ch, 16); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = tl.c; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + cw / 2, y + 74, 42, 0, TAU);
    ctx.fillStyle = tl.c + '22'; ctx.fill();
    toolIcon(ctx, tl.icon, x + cw / 2, y + 74, tl.c);
    txt(ctx, tl.name, x + cw / 2, y + 168, 22, C.ink, { align: 'center', weight: 800 });
    wrapLines(tl.sub, cw - 36, 16, 600).forEach((ln, j) =>
      txt(ctx, ln, x + cw / 2, y + 200 + j * 22, 16, '#6b7a85', { align: 'center' }));
    ctx.restore();
  });
  const kcap = easeOut(seg(t, 9.6, 10.4));
  if (kcap > 0) txt(ctx, 'Cùng một việc — chọn cách làm hợp nhất với bạn', W / 2, 548, 21, C.ink,
    { align: 'center', weight: 700, alpha: kcap });
  ctx.restore();
}

/* P2 (13–33s): tạo rg-demo bằng 4 cách — panel tuần tự */
function termBox(x, y, w, h, title, col) {
  rr(ctx, x, y, w, h, 10); ctx.fillStyle = C.term; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.stroke();
  rr(ctx, x, y, w, 30, 10); ctx.fillStyle = col; ctx.fill();
  ctx.fillRect(x, y + 18, w, 12);
  txt(ctx, title, x + 14, y + 21, 14, '#fff', { weight: 800 });
}
function typeText(s, x, y, k, size, col) {
  const n = Math.floor(s.length * clamp(k, 0, 1));
  ctx.save();
  ctx.font = `600 ${size}px Consolas, "Courier New", monospace`;
  ctx.fillStyle = col; ctx.textAlign = 'left';
  ctx.fillText(s.slice(0, n), x, y);
  if (k > 0 && k < 1 && Math.sin(k * 40) > 0) {
    const w = ctx.measureText(s.slice(0, n)).width;
    ctx.fillRect(x + w + 2, y - size + 3, size * 0.5, size);
  }
  ctx.restore();
}
function drawP2(t) {
  const al = sceneAlpha(t, 13, 33);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  // đề bài
  const k0 = easeOut(seg(t, 13.2, 13.9));
  if (k0 > 0) {
    ctx.save(); ctx.globalAlpha *= k0;
    rr(ctx, 340, 148, 600, 52, 26); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke();
    txt(ctx, 'NHIỆM VỤ: tạo resource group  rg-demo', W / 2, 181, 21, C.ink, { align: 'center', weight: 800 });
    ctx.restore();
  }
  // 4 panel 2x2
  const PW = 560, PH = 168, X1 = 64, X2 = 656, Y1 = 222, Y2 = 408;
  // Portal (17.2)
  const k1 = easeOut(seg(t, 17.2, 17.9));
  if (k1 > 0) {
    ctx.save(); ctx.globalAlpha *= k1;
    termBox(X1, Y1, PW, PH, '1 · AZURE PORTAL — bấm chuột', '#0078d4');
    // form giả
    rr(ctx, X1 + 20, Y1 + 44, 300, 30, 6); ctx.fillStyle = '#2b3a46'; ctx.fill();
    txt(ctx, 'Name: rg-demo', X1 + 32, Y1 + 65, 15, '#9fd3f0', { weight: 600 });
    rr(ctx, X1 + 20, Y1 + 84, 300, 30, 6); ctx.fillStyle = '#2b3a46'; ctx.fill();
    txt(ctx, 'Region: Southeast Asia', X1 + 32, Y1 + 105, 15, '#9fd3f0', { weight: 600 });
    const kb = easeOut(seg(t, 19.0, 19.6));
    rr(ctx, X1 + 20, Y1 + 124, 150, 32, 8);
    ctx.fillStyle = kb > 0.5 ? '#2e6b47' : '#0078d4'; ctx.fill();
    txt(ctx, kb > 0.5 ? '✓ Created!' : 'Review + create', X1 + 95, Y1 + 145, 14, '#fff', { align: 'center', weight: 800 });
    txt(ctx, 'Dễ nhìn, hợp người mới', X1 + PW - 20, Y1 + 70, 16, '#9fb3bf', { align: 'right' });
    txt(ctx, 'Nhưng chậm khi làm nhiều', X1 + PW - 20, Y1 + 96, 16, '#9fb3bf', { align: 'right' });
    ctx.restore();
  }
  // CLI (21.6)
  const k2 = easeOut(seg(t, 21.6, 22.3));
  if (k2 > 0) {
    ctx.save(); ctx.globalAlpha *= k2;
    termBox(X2, Y1, PW, PH, '2 · AZURE CLI — một dòng lệnh', '#e8a33d');
    typeText('$ az group create \\', X2 + 20, Y1 + 66, seg(t, 22.2, 23.4), 17, '#ffd479');
    typeText('    --name rg-demo --location southeastasia', X2 + 20, Y1 + 94, seg(t, 23.4, 24.8), 17, C.termText);
    const kok = seg(t, 25.0, 25.5);
    if (kok > 0) txt(ctx, '✓ provisioningState: Succeeded', X2 + 20, Y1 + 132, 16, '#7fd6a2', { weight: 700, alpha: kok });
    ctx.restore();
  }
  // PowerShell (26.2)
  const k3 = easeOut(seg(t, 26.2, 26.9));
  if (k3 > 0) {
    ctx.save(); ctx.globalAlpha *= k3;
    termBox(X1, Y2, PW, PH, '3 · POWERSHELL — quen thuộc dân Windows', '#2aa0a4');
    typeText('PS> New-AzResourceGroup \\', X1 + 20, Y2 + 66, seg(t, 26.8, 28.0), 17, '#8fe3e6');
    typeText('    -Name rg-demo -Location southeastasia', X1 + 20, Y2 + 94, seg(t, 28.0, 29.2), 17, C.termText);
    const kok = seg(t, 29.4, 29.9);
    if (kok > 0) txt(ctx, '✓ ProvisioningState : Succeeded', X1 + 20, Y2 + 132, 16, '#7fd6a2', { weight: 700, alpha: kok });
    ctx.restore();
  }
  // Bicep (30.2)
  const k4 = easeOut(seg(t, 30.2, 30.9));
  if (k4 > 0) {
    ctx.save(); ctx.globalAlpha *= k4;
    termBox(X2, Y2, PW, PH, '4 · BICEP — hạ tầng là code', '#8661c5');
    typeText("resource rg 'Microsoft.Resources/...", X2 + 20, Y2 + 66, seg(t, 30.6, 31.4), 16, '#cdbcf0');
    typeText("  name: 'rg-demo'", X2 + 20, Y2 + 92, seg(t, 31.2, 31.8), 16, C.termText);
    typeText("  location: 'southeastasia'", X2 + 20, Y2 + 116, seg(t, 31.6, 32.2), 16, C.termText);
    const kok = seg(t, 32.2, 32.7);
    if (kok > 0) txt(ctx, '→ deploy lại 100 lần vẫn y hệt', X2 + 20, Y2 + 146, 15, '#7fd6a2', { weight: 700, alpha: kok });
    ctx.restore();
  }
  ctx.restore();
}

/* P3 (33–51s): bảng chọn công cụ theo tình huống + Cloud Shell */
const USECASES = [
  { when: 'Mới học, thích nhìn thấy mọi thứ', tool: 'PORTAL', c: '#0078d4', t0: 33.4 },
  { when: 'Việc nhanh, gõ vài lệnh là xong', tool: 'CLI / POWERSHELL', c: '#e8a33d', t0: 37.8 },
  { when: 'Hạ tầng chuẩn, lặp lại, có version', tool: 'BICEP / ARM', c: '#8661c5', t0: 42.2 },
];
function drawP3(t) {
  const al = sceneAlpha(t, 33, 51);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  txt(ctx, 'KHI NÀO DÙNG CÔNG CỤ NÀO?', 420, 172, 26, C.ink, { align: 'center', weight: 800 });
  USECASES.forEach((u, i) => {
    const k = easeOutBack(seg(t, u.t0, u.t0 + 0.8));
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
    const y = 210 + i * 104;
    rr(ctx, 80, y, 680, 84, 14); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = u.c; ctx.stroke();
    txt(ctx, u.when, 104, y + 36, 19, C.ink, { weight: 700 });
    rr(ctx, 104, y + 48, 250, 26, 13); ctx.fillStyle = u.c; ctx.fill();
    txt(ctx, u.tool, 229, y + 66, 14, '#fff', { align: 'center', weight: 800 });
    arrow(ctx, 620, y + 42, 700, y + 42, u.c, 5, 12, 1);
    ctx.restore();
  });
  // Cloud Shell (46.4)
  const kcs = easeOutBack(seg(t, 46.4, 47.2));
  if (kcs > 0) {
    ctx.save(); ctx.globalAlpha *= clamp(kcs, 0, 1);
    rr(ctx, 820, 210, 380, 292, 16); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#2aa0a4'; ctx.stroke();
    txt(ctx, 'CLOUD SHELL', 1010, 250, 24, '#1d7a7e', { align: 'center', weight: 800 });
    termBox(844, 270, 332, 120, 'shell.azure.com', '#2aa0a4');
    typeText('$ az --version', 858, 322, seg(t, 47.2, 48.0), 16, '#8fe3e6');
    const kok = seg(t, 48.2, 48.7);
    if (kok > 0) txt(ctx, 'azure-cli 2.x ✓ sẵn sàng', 858, 352, 15, '#7fd6a2', { weight: 700, alpha: kok });
    txt(ctx, 'CLI + PowerShell ngay trong trình duyệt', 1010, 424, 16, C.ink, { align: 'center', weight: 700 });
    txt(ctx, 'Khỏi cài đặt · đăng nhập sẵn · có chỗ lưu file', 1010, 452, 15, '#6b7a85', { align: 'center' });
    ctx.restore();
  }
  ctx.restore();
}

/* P4 (51–64s): chốt + lab + teaser ngày 4 */
const CONFETTI3 = [];
{
  const cols = ['#0078d4', '#2aa0a4', '#e8a33d', '#8661c5', '#3f8f5f', '#d94f3d'];
  for (let i = 0; i < 46; i++) {
    CONFETTI3.push({
      x: rnd() * W, off: rnd() * 700, sp: 40 + rnd() * 70,
      sz: 4 + rnd() * 6, c: cols[i % cols.length], rot: rnd() * TAU
    });
  }
}
function drawP4(t) {
  const al = seg(t, 51.2, 52);
  if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al;
  CONFETTI3.forEach(p => {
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
    txt(ctx, 'LAB HÔM NAY', W / 2, 236, 34, C.ink, { align: 'center', weight: 800 });
    txt(ctx, 'Tạo rg-demo bằng cả 4 cách — rồi xoá đi làm lại!', W / 2, 286, 23, '#4a5a62', { align: 'center' });
    txt(ctx, 'Exam tip: đề AZ-104 hỏi cả lệnh CLI lẫn đọc file Bicep', W / 2, 340, 20, C.azure, { align: 'center', weight: 700 });
    ctx.restore();
  }
  const k2 = easeOut(seg(t, 57.6, 58.5));
  if (k2 > 0) {
    ctx.save(); ctx.globalAlpha *= k2;
    rr(ctx, 220, 432, 840, 96, 18); ctx.fillStyle = '#e8f1fb'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = C.azure; ctx.stroke();
    txt(ctx, 'TIẾP THEO · NGÀY 04', 260, 468, 17, C.azure, { weight: 800 });
    txt(ctx, 'Microsoft Entra ID: tenant, user & guest', 260, 502, 24, C.ink, { weight: 800 });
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
