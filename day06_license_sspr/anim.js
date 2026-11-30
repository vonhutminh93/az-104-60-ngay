/* DAY 06 — License & SSPR */
'use strict';
const EP = { day: 6, title: 'LICENSE & SSPR', sub: 'Cấp phép theo nhóm · Self-Service Password Reset' };
const SCENES = [
    { end: 13, name: '1 · LICENSE', color: '#38c8f0' },
    { end: 33, name: '2 · SSPR LÀ GÌ', color: '#ffb454' },
    { end: 51, name: '3 · FLOW RESET', color: '#b18cff' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 6! Chuyện license và quên mật khẩu.'],
    [5.0, 9.2, 'License quyết định user dùng được tính năng gì.'],
    [9.4, 12.8, 'Free, P1, P2 — càng cao càng nhiều đồ chơi.'],
    [13.2, 17.0, 'P1 mở khóa: dynamic group và SSPR nâng cao.'],
    [17.2, 21.4, 'Gán license theo group — hôm qua mình học rồi đó.'],
    [21.6, 26.0, 'Giờ tới SSPR: user tự reset mật khẩu, khỏi gọi IT.'],
    [26.2, 30.0, 'IT đỡ ngàn cuộc gọi "anh ơi em quên mật khẩu".'],
    [30.2, 32.8, 'Bật cho: không ai, một nhóm, hoặc tất cả.'],
    [33.2, 37.4, 'Bước 1: user bấm "quên mật khẩu" ở màn đăng nhập.'],
    [37.6, 41.8, 'Bước 2: xác minh danh tính — email, SMS, app.'],
    [42.0, 46.2, 'Cấu hình yêu cầu một hoặc hai phương thức.'],
    [46.4, 50.8, 'Bước 3: đặt mật khẩu mới — xong, tự vào làm việc.'],
    [51.2, 54.8, 'Exam tip: SSPR khác MFA — đừng nhầm hai khái niệm.'],
    [55.0, 57.8, 'Reset là lấy lại quyền vào, MFA là lớp bảo vệ thêm.'],
    [58.0, 61.0, 'Mai có quiz 5 câu ôn Entra — nhớ làm nha!'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: bậc license */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const tiers = [
        { x: 120, h: 130, name: 'FREE', c: C.dim, feats: ['User / group cơ bản', 'SSPR cloud cơ bản'], t0: 1.0 },
        { x: 490, h: 210, name: 'P1', c: C.cyan, feats: ['Dynamic group', 'SSPR + writeback', 'Conditional Access'], t0: 5.0 },
        { x: 860, h: 290, name: 'P2', c: C.purple, feats: ['Tất cả của P1', 'Identity Protection', 'PIM — quyền just-in-time'], t0: 9.4 },
    ];
    tiers.forEach(tr => {
        const k = easeOutBack(seg(t, tr.t0, tr.t0 + 0.9));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        const y = 520 - tr.h;
        glowPanel(tr.x, y, 300, tr.h, tr.c);
        txt(ctx, tr.name, tr.x + 150, y + 44, 26, tr.c, { align: 'center', weight: 800 });
        tr.feats.forEach((f, j) => txt(ctx, '· ' + f, tr.x + 24, y + 82 + j * 30, 15, C.ink));
        ctx.restore();
    });
    const kc = easeOut(seg(t, 11.0, 11.8));
    if (kc > 0) txt(ctx, 'Cùng một user — license quyết định cửa nào mở', W / 2, 566, 20, C.dim, { align: 'center', weight: 700, alpha: kc });
    ctx.restore();
}

/* P2: nỗi đau IT helpdesk → SSPR */
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    // hàng user gọi IT
    const k0 = easeOut(seg(t, 13.4, 14.2));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        for (let i = 0; i < 4; i++) {
            person(150 + i * 80, 300, 1.2, C.dim);
            const kb = easeOut(seg(t, 14.5 + i * 0.4, 15.0 + i * 0.4));
            if (kb > 0) {
                rr(ctx, 110 + i * 80, 210, 120, 40, 10); ctx.fillStyle = C.panel2; ctx.fill();
                ctx.strokeStyle = C.red; ctx.lineWidth = 1.4; ctx.stroke();
                txt(ctx, 'quên mật khẩu!', 170 + i * 80, 235, 12, C.red, { align: 'center', weight: 700 });
            }
        }
        glowPanel(560, 230, 260, 140, C.red);
        txt(ctx, 'IT HELPDESK', 690, 280, 20, C.red, { align: 'center', weight: 800 });
        txt(ctx, 'ngập trong ticket 😩', 690, 320, 16, C.dim, { align: 'center' });
        ctx.restore();
    }
    // SSPR xuất hiện
    const ks = easeOutBack(seg(t, 21.6, 22.6));
    if (ks > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(ks, 0, 1);
        glowPanel(340, 400, 600, 130, C.green, { glow: 24 });
        txt(ctx, 'SSPR — SELF-SERVICE PASSWORD RESET', 640, 448, 23, C.green, { align: 'center', weight: 800 });
        txt(ctx, 'User tự xử — IT ngồi uống cà phê ☕', 640, 492, 18, C.ink, { align: 'center' });
        ctx.restore();
    }
    // scope bật
    const ksc = easeOut(seg(t, 30.2, 31.0));
    if (ksc > 0) {
        ctx.save(); ctx.globalAlpha *= ksc;
        chip(320, 556, 180, 34, 'NONE', C.dim, { size: 14 });
        chip(530, 556, 180, 34, 'SELECTED ✓', C.green, { solid: true, size: 14 });
        chip(740, 556, 180, 34, 'ALL', C.dim, { size: 14 });
        ctx.restore();
    }
    ctx.restore();
}

/* P3: flow 3 bước */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const steps = [
        { x: 70, t0: 33.4, n: '1', title: 'QUÊN MẬT KHẨU', c: C.cyan, l1: 'Bấm link ở màn', l2: 'đăng nhập' },
        { x: 470, t0: 37.8, n: '2', title: 'XÁC MINH', c: C.amber, l1: 'Email · SMS · App', l2: '1 hoặc 2 phương thức' },
        { x: 870, t0: 46.6, n: '3', title: 'MẬT KHẨU MỚI', c: C.green, l1: 'Đặt lại và vào làm', l2: 'không cần chờ IT' },
    ];
    steps.forEach((s, i) => {
        const k = easeOutBack(seg(t, s.t0, s.t0 + 0.8));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(s.x, 220, 340, 240, s.c);
        ctx.beginPath(); ctx.arc(s.x + 170, 280, 30, 0, TAU);
        ctx.fillStyle = s.c + '26'; ctx.fill(); ctx.strokeStyle = s.c; ctx.lineWidth = 2; ctx.stroke();
        txt(ctx, s.n, s.x + 170, 291, 26, s.c, { align: 'center', weight: 800 });
        txt(ctx, s.title, s.x + 170, 356, 20, s.c, { align: 'center', weight: 800 });
        txt(ctx, s.l1, s.x + 170, 396, 16, C.ink, { align: 'center' });
        txt(ctx, s.l2, s.x + 170, 424, 15, C.dim, { align: 'center' });
        ctx.restore();
        if (i < 2) {
            const ka = easeOut(seg(t, s.t0 + 1.2, s.t0 + 1.8));
            if (ka > 0) arrow(ctx, s.x + 344, 340, s.x + 344 + 52 * ka, 340, C.faint, 4, 12, ka);
        }
    });
    const km = easeOut(seg(t, 42.0, 42.8));
    if (km > 0) chip(430, 500, 420, 36, 'Admin chọn: 1 method hoặc 2 methods', C.amber, { alpha: km, size: 15 });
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
        txt(ctx, 'SSPR ≠ MFA — hai tính năng khác nhau!', W / 2, 274, 24, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'SSPR: lấy lại quyền vào khi quên · MFA: thêm lớp xác minh khi vào', W / 2, 314, 19, C.dim, { align: 'center' });
        txt(ctx, 'SSPR writeback về AD on-prem cần P1 + Entra Connect', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 07', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'QUIZ: 5 câu ôn Entra ID 🔁', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }