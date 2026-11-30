/* DAY 12 — Azure Policy: definition, effect, initiative, remediation */
'use strict';
const EP = { day: 12, title: 'AZURE POLICY', sub: 'Luật chơi tổ chức — chặn, dán nhãn, sửa tự động' };
const SCENES = [
    { end: 13, name: '1 · POLICY VS RBAC', color: '#38c8f0' },
    { end: 33, name: '2 · CÁC EFFECT', color: '#ffb454' },
    { end: 51, name: '3 · INITIATIVE & FIX', color: '#b18cff' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 12! Đặt luật cho cả tổ chức với Azure Policy.'],
    [5.0, 9.2, 'RBAC quản AI làm được gì. Policy quản ĐƯỢC TẠO CÁI GÌ.'],
    [9.4, 12.8, 'Ví dụ: cấm tạo VM đắt tiền, bắt mọi thứ phải có tag.'],
    [13.2, 17.0, 'Deny: chặn ngay từ đầu — request bị từ chối.'],
    [17.2, 21.4, 'Audit: cho qua, nhưng ghi sổ lại là vi phạm.'],
    [21.6, 26.0, 'Append: tự thêm trường còn thiếu, như tag mặc định.'],
    [26.2, 30.0, 'DeployIfNotExists: thiếu gì thì tự triển khai bù.'],
    [30.2, 32.8, 'Ví dụ: VM thiếu agent giám sát? Policy tự cài.'],
    [33.2, 37.4, 'Initiative: gom nhiều policy thành một bộ luật.'],
    [37.6, 41.8, 'Gán một initiative thay vì gán lẻ mười policy.'],
    [42.0, 46.2, 'Đồ cũ vi phạm từ trước? Dùng remediation task.'],
    [46.4, 50.8, 'Policy quét tài nguyên theo chu kỳ — không chỉ lúc tạo.'],
    [51.2, 54.8, 'Exam tip: muốn CHẶN tạo tài nguyên sai → effect Deny.'],
    [55.0, 57.8, 'Audit chỉ ghi nhận, không chặn gì hết nha.'],
    [58.0, 61.0, 'Mai học locks và tags — khoá chống xoá nhầm.'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: RBAC vs Policy + cổng kiểm soát */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOut(seg(t, 0.8, 1.6));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= k;
        glowPanel(90, 180, 500, 130, C.blue);
        txt(ctx, 'RBAC', 340, 224, 22, C.blue, { align: 'center', weight: 800 });
        txt(ctx, 'AI được làm gì với đồ ĐÃ CÓ', 340, 268, 17, C.ink, { align: 'center' });
        glowPanel(690, 180, 500, 130, C.amber);
        txt(ctx, 'POLICY', 940, 224, 22, C.amber, { align: 'center', weight: 800 });
        txt(ctx, 'ĐƯỢC TẠO đồ NHƯ THẾ NÀO', 940, 268, 17, C.ink, { align: 'center' });
        ctx.restore();
    }
    // request qua cổng
    const kg = easeOut(seg(t, 5.2, 6.0));
    if (kg > 0) {
        ctx.save(); ctx.globalAlpha *= kg;
        glowPanel(480, 360, 320, 160, C.amber, { glow: 22 });
        txt(ctx, '🛂 CỔNG POLICY', 640, 404, 20, C.amber, { align: 'center', weight: 800 });
        txt(ctx, 'mọi request tạo/sửa đi qua đây', 640, 444, 15, C.dim, { align: 'center' });
        ctx.restore();
    }
    const kr = seg(t, 7.0, 8.6);
    if (kr > 0) {
        const x = lerp(140, 470, easeOut(kr));
        chip(x - 90, 420, 180, 32, 'tạo VM size G đắt 💸', C.red, { size: 13, alpha: Math.min(1, kr * 4) });
        if (kr >= 1) {
            const blink = 0.6 + 0.4 * Math.sin(t * 6);
            txt(ctx, '✕ DENY — bị chặn!', 640, 570, 24, C.red, { align: 'center', weight: 800, alpha: blink });
        }
    }
    const kr2 = seg(t, 9.6, 11.2);
    if (kr2 > 0) {
        const x = lerp(140, 1100, easeOut(kr2));
        chip(x - 90, 330, 180, 32, 'tạo VM size B ✓', C.green, { solid: true, size: 13, alpha: Math.min(1, kr2 * 4) });
    }
    ctx.restore();
}

/* P2: 4 effect */
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const effs = [
        { x: 70, y: 160, t0: 13.4, name: 'DENY', c: C.red, icon: '✕', l1: 'Chặn ngay lập tức', l2: 'request bị từ chối' },
        { x: 670, y: 160, t0: 17.4, name: 'AUDIT', c: C.amber, icon: '📝', l1: 'Cho qua + ghi sổ vi phạm', l2: 'xem trong compliance' },
        { x: 70, y: 360, t0: 21.8, name: 'APPEND', c: C.cyan, icon: '➕', l1: 'Tự thêm trường thiếu', l2: 'vd: tag env=prod' },
        { x: 670, y: 360, t0: 26.2, name: 'DEPLOY IF NOT EXISTS', c: C.green, icon: '🔧', l1: 'Thiếu gì tự triển khai bù', l2: 'vd: tự cài agent giám sát' },
    ];
    effs.forEach(e => {
        const k = easeOutBack(seg(t, e.t0, e.t0 + 0.8));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(e.x, e.y, 540, 160, e.c);
        txt(ctx, e.icon, e.x + 50, e.y + 90, 34, e.c, { align: 'center' });
        txt(ctx, e.name, e.x + 100, e.y + 52, 21, e.c, { weight: 800 });
        txt(ctx, e.l1, e.x + 100, e.y + 92, 17, C.ink, { weight: 700 });
        txt(ctx, e.l2, e.x + 100, e.y + 124, 15, C.dim);
        ctx.restore();
    });
    const kn = easeOut(seg(t, 30.2, 31.0));
    if (kn > 0) txt(ctx, 'Còn Modify, Disabled... nhưng 4 effect này là trọng tâm đề thi', W / 2, 570, 18, C.dim, { align: 'center', weight: 700, alpha: kn });
    ctx.restore();
}

/* P3: initiative + remediation */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    // gom policy vào initiative
    const k0 = easeOut(seg(t, 33.2, 34.0));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        const pols = ['bắt có tag', 'chỉ region ĐNA', 'cấm VM size G'];
        pols.forEach((p, i) => {
            const kp = easeOut(seg(t, 33.6 + i * 0.4, 34.2 + i * 0.4));
            if (kp > 0) chip(90, 200 + i * 70, 260, 40, '📜 ' + p, C.cyan, { size: 14, alpha: kp });
        });
        ctx.restore();
    }
    const ki = easeOutBack(seg(t, 35.4, 36.4));
    if (ki > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(ki, 0, 1);
        glowPanel(480, 200, 340, 220, C.purple, { glow: 22 });
        txt(ctx, 'INITIATIVE', 650, 248, 22, C.purple, { align: 'center', weight: 800 });
        txt(ctx, '"Chuẩn công ty"', 650, 292, 19, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'bộ 3 policy gom làm một', 650, 332, 15, C.dim, { align: 'center' });
        [0, 1, 2].forEach(i => arrow(ctx, 354, 220 + i * 70, 476, 300, C.faint, 2, 8, ki));
        ctx.restore();
    }
    const ka = easeOut(seg(t, 37.6, 38.4));
    if (ka > 0) {
        ctx.save(); ctx.globalAlpha *= ka;
        arrow(ctx, 824, 310, 900, 310, C.purple, 4, 12, ka);
        glowPanel(910, 250, 300, 120, C.green);
        txt(ctx, 'GÁN 1 LẦN', 1060, 296, 20, C.green, { align: 'center', weight: 800 });
        txt(ctx, 'vào management group', 1060, 332, 15, C.dim, { align: 'center' });
        ctx.restore();
    }
    // remediation
    const kr = easeOutBack(seg(t, 42.0, 43.0));
    if (kr > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kr, 0, 1);
        glowPanel(180, 460, 920, 90, C.amber, { glow: 20 });
        txt(ctx, '🔧 REMEDIATION TASK', 240, 496, 18, C.amber, { weight: 800 });
        txt(ctx, 'Đồ cũ vi phạm từ trước? Chạy một task sửa hàng loạt cho compliant.', 240, 528, 17, C.ink);
        ctx.restore();
    }
    const ks = easeOut(seg(t, 46.4, 47.2));
    if (ks > 0) txt(ctx, 'Policy quét định kỳ (~24h) — đồ đang chạy cũng bị soi, không chỉ lúc tạo', W / 2, 592, 17, C.dim, { align: 'center', weight: 700, alpha: ks });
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
        txt(ctx, 'Muốn CHẶN tạo sai chuẩn → Deny · muốn ghi nhận → Audit', W / 2, 274, 23, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'Policy ≠ RBAC: policy soi thuộc tính tài nguyên, RBAC soi hành động người dùng', W / 2, 314, 18, C.dim, { align: 'center' });
        txt(ctx, 'Thiếu agent/extension → DeployIfNotExists + remediation', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 13', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'Resource locks & tags 🔒', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }