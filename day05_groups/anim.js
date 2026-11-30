/* DAY 05 — Groups: Security vs M365, assigned vs dynamic */
'use strict';
const EP = { day: 5, title: 'GROUPS: GOM USER THÔNG MINH', sub: 'Assigned vs dynamic — gán quyền & license theo nhóm' };
const SCENES = [
    { end: 13, name: '1 · VÌ SAO CẦN GROUP', color: '#38c8f0' },
    { end: 33, name: '2 · ASSIGNED VS DYNAMIC', color: '#ffb454' },
    { end: 51, name: '3 · DYNAMIC RULE', color: '#b18cff' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 5! Hôm nay gom user vào nhóm nha.'],
    [5.0, 9.2, 'Gán quyền từng người một? Mười người thì được...'],
    [9.4, 12.8, 'Nhưng một nghìn người thì chịu! Dùng group thôi.'],
    [13.2, 17.0, 'Hai loại group: Security và Microsoft 365.'],
    [17.2, 21.4, 'Security: gán quyền tài nguyên — thi AZ-104 gặp nhiều.'],
    [21.6, 26.0, 'Microsoft 365: cộng tác — mail, Teams, SharePoint.'],
    [26.2, 30.0, 'Assigned: bạn tự tay thêm từng thành viên.'],
    [30.2, 32.8, 'Dynamic: rule tự hút user vào, khỏi tay ai.'],
    [33.2, 37.4, 'Rule ví dụ: phòng ban bằng CNTT.'],
    [37.6, 41.8, 'User mới vào phòng CNTT — tự động vào nhóm.'],
    [42.0, 46.2, 'Chuyển phòng ban? Tự động rời nhóm luôn.'],
    [46.4, 50.8, 'Dynamic group cần license Entra ID P1 đó nha.'],
    [51.2, 54.8, 'Exam tip: gán license theo group cho cả nghìn người.'],
    [55.0, 57.8, 'Sửa một chỗ, cả nhóm hưởng — nhàn hơn nhiều.'],
    [58.0, 61.0, 'Mai mình học license và tự reset mật khẩu.'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: nỗi đau gán lẻ vs group */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOut(seg(t, 0.8, 1.6));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= k;
        // 12 người lẻ + dây quyền rối
        for (let i = 0; i < 12; i++) {
            const x = 140 + (i % 6) * 90, y = 250 + Math.floor(i / 6) * 130;
            person(x, y, 1.2, C.dim);
            const ka = easeOut(seg(t, 2.0 + i * 0.2, 2.5 + i * 0.2));
            if (ka > 0) arrow(ctx, x + 16, y - 6, 830, 320, C.red, 1.5, 7, ka * 0.5);
        }
        glowPanel(850, 250, 320, 150, C.red);
        txt(ctx, 'GÁN LẺ TỪNG NGƯỜI', 1010, 300, 19, C.red, { align: 'center', weight: 800 });
        txt(ctx, '1000 user = 1000 lần gán 😵', 1010, 340, 17, C.dim, { align: 'center' });
        ctx.restore();
    }
    const kg = easeOutBack(seg(t, 9.4, 10.4));
    if (kg > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kg, 0, 1);
        glowPanel(340, 460, 600, 80, C.green, { glow: 22 });
        txt(ctx, 'GROUP: gán 1 lần — cả nhóm hưởng', 640, 510, 24, C.green, { align: 'center', weight: 800 });
        ctx.restore();
    }
    ctx.restore();
}

/* P2: 2 loại group + 2 kiểu membership */
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const cards = [
        {
            x: 80, y: 150, title: 'SECURITY GROUP', c: C.blue, t0: 13.4,
            l1: 'Gán quyền RBAC vào tài nguyên', l2: 'AZ-104 tập trung loại này', tag: 'QUYỀN'
        },
        {
            x: 680, y: 150, title: 'MICROSOFT 365 GROUP', c: C.teal, t0: 21.6,
            l1: 'Cộng tác: mail, Teams, SharePoint', l2: 'Có hộp thư chung của nhóm', tag: 'CỘNG TÁC'
        },
    ];
    cards.forEach(cd => {
        const k = easeOutBack(seg(t, cd.t0, cd.t0 + 0.8));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(cd.x, cd.y, 520, 150, cd.c);
        txt(ctx, cd.title, cd.x + 24, cd.y + 44, 22, cd.c, { weight: 800 });
        chip(cd.x + 400, cd.y + 22, 96, 28, cd.tag, cd.c, { size: 12 });
        txt(ctx, cd.l1, cd.x + 24, cd.y + 84, 17, C.ink);
        txt(ctx, cd.l2, cd.x + 24, cd.y + 116, 16, C.dim);
        ctx.restore();
    });
    // assigned vs dynamic
    const ka = easeOutBack(seg(t, 26.2, 27.0));
    if (ka > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(ka, 0, 1);
        glowPanel(80, 340, 520, 180, C.amber);
        txt(ctx, 'ASSIGNED', 340, 384, 22, C.amber, { align: 'center', weight: 800 });
        person(200, 448, 1.2, C.amber);
        arrow(ctx, 230, 445, 320, 445, C.amber, 3.5, 10, ka);
        rr(ctx, 330, 420, 130, 52, 10); ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.stroke();
        txt(ctx, 'GROUP', 395, 452, 16, C.amber, { align: 'center', weight: 800 });
        txt(ctx, 'Tay bạn thêm từng người', 340, 502, 15, C.dim, { align: 'center' });
        ctx.restore();
    }
    const kdy = easeOutBack(seg(t, 30.2, 31.0));
    if (kdy > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kdy, 0, 1);
        glowPanel(680, 340, 520, 180, C.purple);
        txt(ctx, 'DYNAMIC', 940, 384, 22, C.purple, { align: 'center', weight: 800 });
        txt(ctx, 'rule tự hút user ⚡', 940, 452, 19, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'Không ai phải thêm tay', 940, 502, 15, C.dim, { align: 'center' });
        ctx.restore();
    }
    ctx.restore();
}

/* P3: dynamic rule hút user theo department */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k0 = easeOut(seg(t, 33.2, 34.0));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        glowPanel(300, 140, 680, 74, C.purple);
        txt(ctx, 'RULE', 330, 186, 16, C.dim, { weight: 800 });
        txt(ctx, 'user.department -eq "CNTT"', 420, 188, 24, C.purple, { mono: true, weight: 700 });
        ctx.restore();
    }
    // group đích
    const kg = easeOut(seg(t, 34.2, 35.0));
    if (kg > 0) {
        ctx.save(); ctx.globalAlpha *= kg;
        glowPanel(880, 240, 300, 300, C.green);
        txt(ctx, 'GROUP CNTT', 1030, 282, 20, C.green, { align: 'center', weight: 800 });
        txt(ctx, 'dynamic membership', 1030, 306, 14, C.dim, { align: 'center' });
        ctx.restore();
    }
    // user: 3 CNTT bay vào (37.6), 1 Sales bị loại, 1 chuyển phòng rời nhóm (42)
    const users = [
        { y: 260, dep: 'CNTT', ok: true, t0: 37.6 },
        { y: 340, dep: 'CNTT', ok: true, t0: 38.4 },
        { y: 420, dep: 'SALES', ok: false, t0: 39.2 },
        { y: 500, dep: 'CNTT→SALES', ok: 'leave', t0: 42.0 },
    ];
    users.forEach((u, i) => {
        const k = easeOut(seg(t, u.t0, u.t0 + 0.6));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= k;
        let x = 160;
        const slotX = 940 + (i % 2) * 110, slotY = u.ok === true ? 360 + i * 80 : u.y;
        if (u.ok === true) x = lerp(160, slotX, easeOut(seg(t, u.t0 + 0.4, u.t0 + 1.6)));
        if (u.ok === 'leave') {
            const kl = easeOut(seg(t, 43.4, 44.8));
            x = lerp(940, 160, kl);
        }
        const y = u.ok === true ? lerp(u.y, slotY, easeOut(seg(t, u.t0 + 0.4, u.t0 + 1.6))) : u.y;
        const col = u.ok === false ? C.red : u.ok === 'leave' && t > 43.4 ? C.red : C.cyan;
        person(x, y, 1.2, col);
        txt(ctx, u.dep, x, y + 34, 13, col, { align: 'center', weight: 700, mono: true });
        if (u.ok === false && t > u.t0 + 1.0) txt(ctx, '✕ không khớp rule', 300, y + 5, 15, C.red, { weight: 700 });
        ctx.restore();
    });
    const kp = easeOut(seg(t, 46.4, 47.2));
    if (kp > 0) chip(300, 560, 420, 36, 'DYNAMIC GROUP cần license Entra ID P1', C.amber, { alpha: kp, size: 15 });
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
        txt(ctx, 'Gán LICENSE theo group = phát cho cả nghìn người một lúc', W / 2, 274, 23, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'Dynamic group tự cập nhật thành viên → license tự cấp / tự thu hồi', W / 2, 314, 19, C.dim, { align: 'center' });
        txt(ctx, 'Security group + RBAC là cặp đôi sẽ gặp lại ở ngày 8!', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 06', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'License & SSPR — tự reset mật khẩu', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }