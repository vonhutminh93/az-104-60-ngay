/* DAY 08 — RBAC cơ bản: role + principal + scope */
'use strict';
const EP = { day: 8, title: 'RBAC: AI · LÀM GÌ · Ở ĐÂU', sub: 'Role-based access control — bộ ba phân quyền Azure' };
const SCENES = [
    { end: 13, name: '1 · VẤN ĐỀ', color: '#38c8f0' },
    { end: 33, name: '2 · BỘ BA RBAC', color: '#ffb454' },
    { end: 51, name: '3 · BUILT-IN ROLES', color: '#b18cff' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 8! Phân quyền Azure với RBAC.'],
    [5.0, 9.2, 'Câu hỏi muôn thuở: ai được làm gì, ở đâu?'],
    [9.4, 12.8, 'RBAC trả lời bằng đúng ba mảnh ghép.'],
    [13.2, 17.0, 'Mảnh 1: security principal — người, nhóm, hoặc app.'],
    [17.2, 21.4, 'Mảnh 2: role — gói quyền, ví dụ chỉ được đọc.'],
    [21.6, 26.0, 'Mảnh 3: scope — phạm vi áp dụng quyền đó.'],
    [26.2, 30.0, 'Ghép lại: An + Reader + resource group demo.'],
    [30.2, 32.8, 'An chỉ ĐỌC được đồ trong nhóm đó, hết.'],
    [33.2, 37.4, 'Owner: toàn quyền, kể cả gán quyền cho người khác.'],
    [37.6, 41.8, 'Contributor: làm mọi thứ, trừ gán quyền.'],
    [42.0, 46.2, 'Reader: chỉ nhìn, không sờ vào được.'],
    [46.4, 50.8, 'Scope lồng nhau: quyền cấp trên chảy xuống dưới.'],
    [51.2, 54.8, 'Exam tip: Contributor KHÔNG gán được quyền cho ai.'],
    [55.0, 57.8, 'Muốn gán quyền? Phải Owner hoặc User Access Admin.'],
    [58.0, 61.0, 'Mai học custom role và deny assignment.'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: câu hỏi muôn thuở */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOutBack(seg(t, 0.8, 1.8));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        person(320, 320, 2.4, C.cyan);
        txt(ctx, 'An — nhân viên mới', 320, 400, 18, C.dim, { align: 'center' });
        // đám mây tài nguyên
        glowPanel(700, 200, 420, 260, C.purple);
        txt(ctx, 'TÀI NGUYÊN AZURE', 910, 244, 20, C.purple, { align: 'center', weight: 800 });
        resIcon(780, 310, 1.4, C.blue, 'VM'); resIcon(910, 310, 1.4, C.teal, 'ST'); resIcon(1040, 310, 1.4, C.amber, 'DB');
        txt(ctx, 'An được đụng vào cái nào?', 910, 400, 18, C.ink, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const kq = easeOut(seg(t, 5.0, 5.8));
    if (kq > 0) {
        ctx.save(); ctx.globalAlpha *= kq;
        glowPanel(340, 470, 600, 80, C.amber, { glow: 20 });
        txt(ctx, 'AI · được LÀM GÌ · ở phạm vi nào?', 640, 520, 25, C.amber, { align: 'center', weight: 800 });
        ctx.restore();
    }
    ctx.restore();
}

/* P2: bộ ba ghép thành assignment */
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const parts = [
        { x: 70, t0: 13.4, title: 'PRINCIPAL', c: C.cyan, big: '👤 An', sub: 'user · group · app' },
        { x: 470, t0: 17.4, title: 'ROLE', c: C.amber, big: 'Reader', sub: 'gói quyền: chỉ đọc' },
        { x: 870, t0: 21.8, title: 'SCOPE', c: C.purple, big: 'rg-demo', sub: 'phạm vi áp dụng' },
    ];
    parts.forEach((p, i) => {
        const k = easeOutBack(seg(t, p.t0, p.t0 + 0.8));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(p.x, 180, 340, 190, p.c);
        txt(ctx, p.title, p.x + 170, 224, 19, p.c, { align: 'center', weight: 800 });
        txt(ctx, p.big, p.x + 170, 292, 30, C.ink, { align: 'center', weight: 800 });
        txt(ctx, p.sub, p.x + 170, 336, 16, C.dim, { align: 'center' });
        ctx.restore();
        if (i < 2) {
            const kp = easeOut(seg(t, p.t0 + 1.0, p.t0 + 1.5));
            if (kp > 0) txt(ctx, '+', p.x + 372, 290, 34, C.faint, { align: 'center', weight: 800, alpha: kp });
        }
    });
    const ke = easeOut(seg(t, 26.2, 27.0));
    if (ke > 0) {
        ctx.save(); ctx.globalAlpha *= ke;
        txt(ctx, '=', 640, 420, 34, C.faint, { align: 'center', weight: 800 });
        glowPanel(240, 440, 800, 90, C.green, { glow: 22 });
        txt(ctx, 'ROLE ASSIGNMENT: An chỉ ĐỌC được đồ trong rg-demo', 640, 495, 23, C.green, { align: 'center', weight: 800 });
        ctx.restore();
    }
    const kn = easeOut(seg(t, 30.2, 31.0));
    if (kn > 0) txt(ctx, 'Ngoài phạm vi đó? An không thấy gì hết.', W / 2, 570, 19, C.dim, { align: 'center', weight: 700, alpha: kn });
    ctx.restore();
}

/* P3: 3 built-in roles + scope inheritance */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const roles = [
        { x: 70, t0: 33.4, name: 'OWNER', c: C.red, l: ['Toàn quyền ✓', 'Gán quyền cho người khác ✓'] },
        { x: 470, t0: 37.8, name: 'CONTRIBUTOR', c: C.amber, l: ['Tạo / sửa / xoá ✓', 'Gán quyền ✕'] },
        { x: 870, t0: 42.2, name: 'READER', c: C.cyan, l: ['Chỉ xem ✓', 'Sửa / xoá ✕'] },
    ];
    roles.forEach(r => {
        const k = easeOutBack(seg(t, r.t0, r.t0 + 0.8));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(r.x, 160, 340, 160, r.c);
        txt(ctx, r.name, r.x + 170, 206, 22, r.c, { align: 'center', weight: 800 });
        r.l.forEach((ln, j) => txt(ctx, ln, r.x + 30, 250 + j * 32, 16, ln.includes('✕') ? C.red : C.ink, { weight: 700 }));
        ctx.restore();
    });
    // scope lồng nhau
    const ks = easeOut(seg(t, 46.4, 47.2));
    if (ks > 0) {
        ctx.save(); ctx.globalAlpha *= ks;
        const boxes = [
            { x: 120, w: 1040, label: 'Management group', c: C.purple },
            { x: 180, w: 920, label: 'Subscription', c: C.blue },
            { x: 240, w: 800, label: 'Resource group', c: C.teal },
            { x: 300, w: 680, label: 'Resource (VM, storage...)', c: C.amber },
        ];
        boxes.forEach((b, i) => {
            const kb = easeOut(seg(t, 46.6 + i * 0.35, 47.1 + i * 0.35));
            if (kb <= 0) return;
            ctx.save(); ctx.globalAlpha *= kb;
            rr(ctx, b.x, 360 + i * 40, b.w, 36 + (3 - i) * 40, 8);
            ctx.strokeStyle = b.c; ctx.lineWidth = 1.6; ctx.stroke();
            txt(ctx, b.label, b.x + 14, 384 + i * 40, 14, b.c, { weight: 700 });
            ctx.restore();
        });
        arrow(ctx, 1180, 380, 1180, 520, C.green, 4, 12, ks);
        txt(ctx, 'quyền chảy xuống', 1180, 548, 13, C.green, { align: 'center', weight: 700 });
        ctx.restore();
    }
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
        txt(ctx, 'Contributor làm được mọi thứ — TRỪ gán quyền', W / 2, 274, 24, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'Gán quyền cần: Owner hoặc User Access Administrator', W / 2, 314, 19, C.dim, { align: 'center' });
        txt(ctx, 'Nguyên tắc: cấp quyền TỐI THIỂU vừa đủ việc (least privilege)', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 09', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'Custom role & deny assignment', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }