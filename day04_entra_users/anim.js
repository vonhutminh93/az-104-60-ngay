/* DAY 04 — Microsoft Entra ID: tenant, user, guest (B2B) */
'use strict';
const EP = { day: 4, title: 'ENTRA ID: TENANT · USER · GUEST', sub: 'Danh tính là cửa ngõ vào Azure — mảng 20–25% đề thi' };
const SCENES = [
    { end: 13, name: '1 · TENANT LÀ GÌ', color: '#38c8f0' },
    { end: 33, name: '2 · USER & GUEST', color: '#ffb454' },
    { end: 51, name: '3 · LAB TẠO USER', color: '#b18cff' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 4! Vào mảng nặng ký nhất: danh tính.'],
    [5.0, 9.2, 'Entra ID là dịch vụ quản lý danh tính của Azure.'],
    [9.4, 12.8, 'Mỗi công ty có một tenant — ngôi nhà danh tính riêng.'],
    [13.2, 17.0, 'Tenant gắn với domain, ví dụ contoso.onmicrosoft.com.'],
    [17.2, 21.4, 'User nội bộ: nhân viên, tạo trực tiếp trong tenant.'],
    [21.6, 26.0, 'Guest: người ngoài công ty, mời qua email bằng B2B.'],
    [26.2, 30.0, 'Guest dùng tài khoản có sẵn của họ để đăng nhập.'],
    [30.2, 32.8, 'Cùng vào tenant, nhưng nguồn danh tính khác nhau.'],
    [33.2, 37.4, 'Lab: tạo user mới, chỉ cần tên và username.'],
    [37.6, 41.8, 'Username dạng user@domain — gọi là UPN đó.'],
    [42.0, 46.2, 'Mật khẩu tự sinh, bắt đổi ở lần đăng nhập đầu.'],
    [46.4, 50.8, 'Gán chức danh, phòng ban — sau này làm dynamic group.'],
    [51.2, 54.8, 'Exam tip: guest không cần mật khẩu trong tenant của bạn.'],
    [55.0, 57.8, 'Đề hay hỏi phân biệt user và guest đó nha.'],
    [58.0, 61.0, 'Mai mình học groups — gom user thông minh.'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: tenant = ngôi nhà danh tính */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOutBack(seg(t, 0.6, 1.6));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(340, 150, 600, 360, C.cyan, { glow: 26 });
        txt(ctx, 'TENANT', 640, 208, 30, C.cyan, { align: 'center', weight: 800 });
        txt(ctx, 'ngôi nhà danh tính của tổ chức bạn', 640, 238, 18, C.dim, { align: 'center' });
        // các person bên trong
        for (let i = 0; i < 5; i++) {
            const kp = easeOut(seg(t, 2.0 + i * 0.35, 2.6 + i * 0.35));
            person(430 + i * 105, 330, 1.5, i < 4 ? C.blue : C.amber, kp);
        }
        ctx.restore();
    }
    const kd = easeOut(seg(t, 9.4, 10.2));
    if (kd > 0) {
        ctx.save(); ctx.globalAlpha *= kd;
        glowPanel(390, 420, 500, 62, C.purple, { bar: false });
        txt(ctx, 'contoso.onmicrosoft.com', 640, 459, 24, C.purple, { align: 'center', weight: 700, mono: true });
        txt(ctx, 'domain riêng của tenant', 640, 540, 17, C.dim, { align: 'center' });
        ctx.restore();
    }
    ctx.restore();
}

/* P2: user nội bộ vs guest B2B */
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    // tenant ở giữa
    const k0 = easeOut(seg(t, 13.2, 14.0));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        glowPanel(430, 200, 420, 300, C.cyan);
        txt(ctx, 'TENANT CONTOSO', 640, 246, 22, C.cyan, { align: 'center', weight: 800 });
        ctx.restore();
    }
    // user nội bộ (trái)
    const k1 = easeOutBack(seg(t, 17.2, 18.0));
    if (k1 > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(k1, 0, 1);
        glowPanel(80, 230, 300, 240, C.blue);
        txt(ctx, 'USER NỘI BỘ', 230, 272, 20, C.blue, { align: 'center', weight: 800 });
        person(230, 330, 1.7, C.blue);
        txt(ctx, 'Nhân viên công ty', 230, 396, 16, C.dim, { align: 'center' });
        txt(ctx, 'Tạo trực tiếp trong tenant', 230, 422, 15, C.dim, { align: 'center' });
        txt(ctx, 'an@contoso.com', 230, 452, 15, C.blue, { align: 'center', mono: true });
        arrow(ctx, 384, 350, 426, 350, C.blue, 4, 11, k1);
        ctx.restore();
    }
    // guest (phải)
    const k2 = easeOutBack(seg(t, 21.6, 22.4));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(k2, 0, 1);
        glowPanel(900, 230, 300, 240, C.amber);
        txt(ctx, 'GUEST (B2B)', 1050, 272, 20, C.amber, { align: 'center', weight: 800 });
        person(1050, 330, 1.7, C.amber);
        txt(ctx, 'Đối tác ngoài công ty', 1050, 396, 16, C.dim, { align: 'center' });
        txt(ctx, 'Mời qua email — họ tự đăng nhập', 1050, 422, 14, C.dim, { align: 'center' });
        txt(ctx, 'binh@gmail.com', 1050, 452, 15, C.amber, { align: 'center', mono: true });
        arrow(ctx, 896, 350, 854, 350, C.amber, 4, 11, k2, true);
        ctx.restore();
    }
    // thư mời bay
    const km = seg(t, 22.6, 24.2);
    if (km > 0 && km < 1) {
        const mx = lerp(890, 700, easeOut(km)), my = lerp(300, 280, km);
        ctx.save(); ctx.globalAlpha *= Math.min(1, km * 3);
        rr(ctx, mx - 22, my - 14, 44, 28, 4); ctx.fillStyle = C.amber; ctx.fill();
        ctx.strokeStyle = '#081018'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(mx - 22, my - 14); ctx.lineTo(mx, my + 2); ctx.lineTo(mx + 22, my - 14); ctx.stroke();
        ctx.restore();
    }
    const kc = easeOut(seg(t, 30.2, 31.0));
    if (kc > 0) txt(ctx, 'Cùng một tenant — nhưng danh tính đến từ hai nguồn khác nhau', W / 2, 552, 20, C.ink, { align: 'center', weight: 700, alpha: kc });
    ctx.restore();
}

/* P3: lab tạo user — form từng bước */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k0 = easeOut(seg(t, 33.2, 34.0));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        glowPanel(300, 140, 680, 380, C.purple);
        txt(ctx, 'NEW USER · Entra admin center', 640, 182, 21, C.purple, { align: 'center', weight: 800 });
        ctx.restore();
    }
    const fields = [
        { y: 214, label: 'Display name', val: 'Nguyen Van An', t0: 34.0, c: C.cyan },
        { y: 282, label: 'User principal name (UPN)', val: 'an@contoso.onmicrosoft.com', t0: 37.6, c: C.blue },
        { y: 350, label: 'Password', val: '••••••••  (auto-generate)', t0: 42.0, c: C.amber },
        { y: 418, label: 'Job title / Department', val: 'IT Admin / Phong CNTT', t0: 46.4, c: C.green },
    ];
    fields.forEach(f => {
        const k = easeOut(seg(t, f.t0, f.t0 + 0.7));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= k;
        txt(ctx, f.label, 330, f.y + 14, 14, C.dim, { weight: 700 });
        rr(ctx, 330, f.y + 22, 620, 36, 8); ctx.fillStyle = C.bg; ctx.fill();
        ctx.lineWidth = 1.4; ctx.strokeStyle = f.c; ctx.stroke();
        const n = Math.floor(f.val.length * seg(t, f.t0 + 0.3, f.t0 + 1.4));
        txt(ctx, f.val.slice(0, n), 344, f.y + 46, 17, f.c, { mono: true });
        ctx.restore();
    });
    const kb = easeOut(seg(t, 49.0, 49.7));
    if (kb > 0) chip(830, 540, 150, 36, '✓ CREATE', C.green, { solid: true, alpha: kb, size: 16 });
    ctx.restore();
}

/* P4: chốt */
function drawP4(t) {
    const al = seg(t, 51.2, 52);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOutBack(seg(t, 51.6, 52.6));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(220, 170, 840, 220, C.green, { glow: 24 });
        txt(ctx, 'EXAM TIP', W / 2, 226, 26, C.green, { align: 'center', weight: 800 });
        txt(ctx, 'Guest đăng nhập bằng danh tính CỦA HỌ', W / 2, 274, 24, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'Bạn không quản mật khẩu guest — chỉ quản quyền của họ', W / 2, 314, 19, C.dim, { align: 'center' });
        txt(ctx, 'User nội bộ ↔ mật khẩu nằm trong tenant của bạn', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 05', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'Groups: assigned vs dynamic — gom user tự động', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }