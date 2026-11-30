/* DAY 09 — RBAC nâng cao: custom role, deny, effective permissions */
'use strict';
const EP = { day: 9, title: 'CUSTOM ROLE & DENY', sub: 'Tự may gói quyền · Deny luôn thắng Allow' };
const SCENES = [
    { end: 13, name: '1 · VÌ SAO CUSTOM', color: '#38c8f0' },
    { end: 33, name: '2 · JSON CUSTOM ROLE', color: '#ffb454' },
    { end: 51, name: '3 · DENY THẮNG ALLOW', color: '#ff6b6b' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 9! Built-in role không vừa ý? Tự may!'],
    [5.0, 9.2, 'Ví dụ: chỉ cho khởi động lại VM, không cho xoá.'],
    [9.4, 12.8, 'Reader thiếu, Contributor thừa — cần custom role.'],
    [13.2, 17.0, 'Custom role viết bằng JSON, có ba phần chính.'],
    [17.2, 21.4, 'Actions: những gì ĐƯỢC làm — ví dụ restart VM.'],
    [21.6, 26.0, 'NotActions: những gì bị trừ ra khỏi Actions.'],
    [26.2, 30.0, 'AssignableScopes: nơi role này được đem gán.'],
    [30.2, 32.8, 'Clone từ role có sẵn rồi sửa — nhanh nhất.'],
    [33.2, 37.4, 'Giờ tới deny assignment: lệnh CẤM cứng.'],
    [37.6, 41.8, 'An có Contributor — nhưng bị deny xoá storage.'],
    [42.0, 46.2, 'Kết quả: làm được mọi thứ, trừ xoá storage.'],
    [46.4, 50.8, 'Deny luôn thắng allow — kể cả Owner bị chặn.'],
    [51.2, 54.8, 'Exam tip: NotActions không phải lệnh cấm!'],
    [55.0, 57.8, 'Role khác cấp quyền thì NotActions không chặn được.'],
    [58.0, 61.0, 'Mai học management groups — cây tổ chức.'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: khoảng trống giữa Reader và Contributor */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOut(seg(t, 0.8, 1.6));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= k;
        glowPanel(90, 220, 320, 180, C.cyan);
        txt(ctx, 'READER', 250, 266, 22, C.cyan, { align: 'center', weight: 800 });
        txt(ctx, 'Chỉ xem — THIẾU', 250, 310, 17, C.dim, { align: 'center' });
        txt(ctx, 'không restart được VM', 250, 342, 15, C.dim, { align: 'center' });
        glowPanel(870, 220, 320, 180, C.amber);
        txt(ctx, 'CONTRIBUTOR', 1030, 266, 22, C.amber, { align: 'center', weight: 800 });
        txt(ctx, 'Full sửa xoá — THỪA', 1030, 310, 17, C.dim, { align: 'center' });
        txt(ctx, 'lỡ tay xoá VM thì sao?', 1030, 342, 15, C.dim, { align: 'center' });
        ctx.restore();
    }
    const kc = easeOutBack(seg(t, 5.0, 6.0));
    if (kc > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kc, 0, 1);
        glowPanel(450, 200, 380, 220, C.green, { glow: 26 });
        txt(ctx, 'CUSTOM ROLE', 640, 252, 24, C.green, { align: 'center', weight: 800 });
        txt(ctx, '"VM Restart Only"', 640, 300, 21, C.ink, { align: 'center', weight: 700, mono: true });
        txt(ctx, 'restart ✓ · xoá ✕ · sửa ✕', 640, 344, 17, C.dim, { align: 'center' });
        txt(ctx, 'may đo đúng nhu cầu', 640, 384, 16, C.green, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const kn = easeOut(seg(t, 9.4, 10.2));
    if (kn > 0) txt(ctx, 'Hơn 100 built-in roles — nhưng việc đặc thù thì tự may', W / 2, 560, 20, C.dim, { align: 'center', weight: 700, alpha: kn });
    ctx.restore();
}

/* P2: JSON custom role */
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k0 = easeOut(seg(t, 13.2, 14.0));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        glowPanel(120, 140, 620, 420, C.amber);
        txt(ctx, 'vm-restart-role.json', 150, 182, 17, C.amber, { mono: true, weight: 700 });
        ctx.restore();
    }
    const code = [
        { s: '{', c: C.dim, t0: 14.0 },
        { s: '  "Name": "VM Restart Only",', c: C.ink, t0: 14.4 },
        { s: '  "Actions": [', c: C.green, t0: 17.4 },
        { s: '    "Microsoft.Compute/virtualMachines/restart/action",', c: C.green, t0: 18.0 },
        { s: '    "Microsoft.Compute/virtualMachines/read"', c: C.green, t0: 18.6 },
        { s: '  ],', c: C.green, t0: 19.2 },
        { s: '  "NotActions": [', c: C.red, t0: 21.8 },
        { s: '    "Microsoft.Compute/virtualMachines/delete"', c: C.red, t0: 22.4 },
        { s: '  ],', c: C.red, t0: 23.0 },
        { s: '  "AssignableScopes": [', c: C.purple, t0: 26.4 },
        { s: '    "/subscriptions/xxx-xxx"', c: C.purple, t0: 27.0 },
        { s: '  ]', c: C.purple, t0: 27.6 },
        { s: '}', c: C.dim, t0: 28.0 },
    ];
    code.forEach((ln, i) => {
        const k = easeOut(seg(t, ln.t0, ln.t0 + 0.4));
        if (k > 0) txt(ctx, ln.s, 150, 216 + i * 26, 15.5, ln.c, { mono: true, alpha: k });
    });
    // giải thích bên phải
    const notes = [
        { t0: 17.6, y: 200, c: C.green, title: 'ACTIONS', body: 'Danh sách ĐƯỢC làm.\nCó read để nhìn thấy VM.' },
        { t0: 22.0, y: 320, c: C.red, title: 'NOTACTIONS', body: 'TRỪ RA khỏi Actions.\nKhông phải lệnh cấm tuyệt đối!' },
        { t0: 26.6, y: 440, c: C.purple, title: 'ASSIGNABLESCOPES', body: 'Role này đem gán được ở đâu.\nSubscription / management group.' },
    ];
    notes.forEach(n => {
        const k = easeOutBack(seg(t, n.t0, n.t0 + 0.7));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(790, n.y, 420, 100, n.c);
        txt(ctx, n.title, 814, n.y + 36, 17, n.c, { weight: 800 });
        n.body.split('\n').forEach((ln, j) => txt(ctx, ln, 814, n.y + 62 + j * 24, 15, C.ink));
        ctx.restore();
    });
    const kt = easeOut(seg(t, 30.2, 31.0));
    if (kt > 0) txt(ctx, 'Mẹo: clone role có sẵn trong portal rồi sửa — khỏi viết từ đầu', W / 2, 592, 18, C.dim, { align: 'center', weight: 700, alpha: kt });
    ctx.restore();
}

/* P3: deny thắng allow */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k0 = easeOut(seg(t, 33.4, 34.2));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        person(180, 300, 2.0, C.cyan);
        txt(ctx, 'An', 180, 370, 20, C.ink, { align: 'center', weight: 800 });
        chip(100, 390, 160, 32, 'CONTRIBUTOR', C.amber, { size: 13 });
        glowPanel(880, 220, 300, 180, C.teal);
        txt(ctx, 'STORAGE', 1030, 266, 20, C.teal, { align: 'center', weight: 800 });
        resIcon(1030, 330, 1.6, C.teal, 'ST');
        ctx.restore();
    }
    // cổng deny
    const kd = easeOutBack(seg(t, 37.6, 38.6));
    if (kd > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kd, 0, 1);
        glowPanel(480, 200, 280, 220, C.red, { glow: 26 });
        txt(ctx, 'DENY ASSIGNMENT', 620, 246, 18, C.red, { align: 'center', weight: 800 });
        lockIcon(620, 310, 2.2, C.red);
        txt(ctx, 'cấm: delete storage', 620, 386, 16, C.ink, { align: 'center', weight: 700 });
        ctx.restore();
    }
    // request đi qua: create OK, delete bị chặn
    const kr1 = seg(t, 39.0, 40.4);
    if (kr1 > 0 && kr1 < 1) {
        const x = lerp(240, 860, easeOut(kr1));
        chip(x - 60, 250, 120, 30, 'create ✓', C.green, { solid: true, size: 13, alpha: Math.min(1, kr1 * 4) });
    }
    const kr2 = seg(t, 42.0, 43.2);
    if (kr2 > 0) {
        const x = lerp(240, 470, easeOut(kr2));
        chip(x - 60, 330, 120, 30, 'delete', C.red, { size: 13, alpha: Math.min(1, kr2 * 4) });
        if (kr2 >= 1) {
            const blink = 0.6 + 0.4 * Math.sin(t * 6);
            txt(ctx, '✕ CHẶN', 620, 460, 24, C.red, { align: 'center', weight: 800, alpha: blink });
        }
    }
    const kw = easeOut(seg(t, 46.4, 47.2));
    if (kw > 0) {
        ctx.save(); ctx.globalAlpha *= kw;
        glowPanel(240, 490, 800, 70, C.red, { bar: false });
        txt(ctx, 'DENY > ALLOW — kể cả Owner cũng bị chặn bởi deny', 640, 533, 22, C.red, { align: 'center', weight: 800 });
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
        txt(ctx, 'NotActions ≠ Deny — bẫy kinh điển của đề!', W / 2, 274, 24, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'NotActions chỉ trừ quyền trong CHÍNH role đó', W / 2, 314, 19, C.dim, { align: 'center' });
        txt(ctx, 'User có role khác cho phép → vẫn làm được. Deny mới chặn tất cả.', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 10', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'Management groups — cây tổ chức nhiều tầng', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }