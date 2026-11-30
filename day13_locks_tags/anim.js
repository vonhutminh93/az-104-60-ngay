/* DAY 13 — Resource locks & tags */
'use strict';
const EP = { day: 13, title: 'LOCKS & TAGS 🔒', sub: 'Chống xoá nhầm · dán nhãn để quản & tính tiền' };
const SCENES = [
    { end: 13, name: '1 · TAI NẠN XOÁ NHẦM', color: '#ff6b6b' },
    { end: 33, name: '2 · HAI LOẠI LOCK', color: '#ffb454' },
    { end: 51, name: '3 · TAGS', color: '#38c8f0' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 13! Chuyện xoá nhầm và dán nhãn.'],
    [5.0, 9.2, 'Ai đó bấm xoá nhầm RG production... toang!'],
    [9.4, 12.8, 'Owner cũng xoá được — quyền to không ngăn tay nhanh.'],
    [13.2, 17.0, 'CanNotDelete: sửa được, nhưng cấm xoá.'],
    [17.2, 21.4, 'ReadOnly: chỉ đọc — không sửa, không xoá.'],
    [21.6, 26.0, 'Lock đặt ở RG thì mọi đồ bên trong hưởng.'],
    [26.2, 30.0, 'Muốn xoá thật? Gỡ lock trước — cần quyền riêng.'],
    [30.2, 32.8, 'Lock thắng cả Owner — giống deny đó nha.'],
    [33.2, 37.4, 'Giờ tới tags: nhãn key-value dán lên tài nguyên.'],
    [37.6, 41.8, 'Ví dụ: env=prod, team=web, cost-center=123.'],
    [42.0, 46.2, 'Lọc theo tag, xem hoá đơn theo tag — cực tiện.'],
    [46.4, 50.8, 'Tag KHÔNG tự kế thừa từ RG — dùng policy để ép.'],
    [51.2, 54.8, 'Exam tip: ReadOnly chặn cả việc thêm ổ đĩa cho VM.'],
    [55.0, 57.8, 'Vì thêm đĩa là thao tác GHI — không chỉ chuyện xoá.'],
    [58.0, 61.0, 'Mai học cost management — giữ ví tiền của bạn.'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: tai nạn xoá nhầm */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOut(seg(t, 0.8, 1.6));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= k;
        glowPanel(340, 180, 600, 240, C.cyan);
        txt(ctx, 'rg-production', 640, 226, 23, C.cyan, { align: 'center', weight: 800, mono: true });
        resIcon(470, 320, 1.6, C.blue, 'VM'); resIcon(610, 320, 1.6, C.amber, 'DB'); resIcon(750, 320, 1.6, C.teal, 'ST');
        ctx.restore();
    }
    // nút delete bị bấm
    const kd = easeOut(seg(t, 5.0, 5.8));
    if (kd > 0) {
        ctx.save(); ctx.globalAlpha *= kd;
        chip(540, 460, 200, 40, '🗑 DELETE', C.red, { solid: true, size: 16 });
        ctx.restore();
    }
    // mọi thứ biến mất
    const kx = seg(t, 6.6, 8.0);
    if (kx > 0) {
        ctx.save(); ctx.globalAlpha *= kx;
        rr(ctx, 340, 180, 600, 240, 14); ctx.fillStyle = 'rgba(255,107,107,0.12)'; ctx.fill();
        txt(ctx, '💥 TOANG — mất sạch production', 640, 310, 26, C.red, { align: 'center', weight: 800 });
        ctx.restore();
    }
    const kn = easeOut(seg(t, 9.4, 10.2));
    if (kn > 0) txt(ctx, 'Quyền Owner không cứu được tay nhanh — cần LOCK', W / 2, 560, 22, C.ink, { align: 'center', weight: 700, alpha: kn });
    ctx.restore();
}

/* P2: 2 loại lock */
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const locks = [
        { x: 90, t0: 13.4, name: 'CanNotDelete', c: C.amber, rows: [['Đọc', true], ['Sửa', true], ['Xoá', false]] },
        { x: 690, t0: 17.4, name: 'ReadOnly', c: C.red, rows: [['Đọc', true], ['Sửa', false], ['Xoá', false]] },
    ];
    locks.forEach(lk => {
        const k = easeOutBack(seg(t, lk.t0, lk.t0 + 0.8));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(lk.x, 160, 500, 250, lk.c);
        lockIcon(lk.x + 60, 216, 1.6, lk.c);
        txt(ctx, lk.name, lk.x + 110, 224, 24, lk.c, { weight: 800, mono: true });
        lk.rows.forEach((r, j) => {
            const x = lk.x + 40 + j * 155;
            chip(x, 280, 130, 40, r[0] + (r[1] ? ' ✓' : ' ✕'), r[1] ? C.green : C.red, { size: 15 });
        });
        txt(ctx, lk.name === 'ReadOnly' ? 'cẩn thận: chặn cả thao tác ghi!' : 'khoá đúng nút nguy hiểm nhất', lk.x + 250, 372, 15, C.dim, { align: 'center' });
        ctx.restore();
    });
    const ki = easeOut(seg(t, 21.6, 22.4));
    if (ki > 0) {
        ctx.save(); ctx.globalAlpha *= ki;
        glowPanel(240, 440, 800, 66, C.purple, { bar: false });
        txt(ctx, 'Lock ở RG → kế thừa xuống MỌI tài nguyên bên trong', 640, 481, 20, C.purple, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const ku = easeOut(seg(t, 26.2, 27.0));
    if (ku > 0) txt(ctx, 'Gỡ lock cần quyền Microsoft.Authorization/locks/* — không phải ai cũng gỡ được', W / 2, 552, 17, C.dim, { align: 'center', weight: 700, alpha: ku });
    const kw = easeOut(seg(t, 30.2, 31.0));
    if (kw > 0) txt(ctx, 'Lock thắng cả Owner — tinh thần giống deny assignment', W / 2, 588, 18, C.red, { align: 'center', weight: 700, alpha: kw });
    ctx.restore();
}

/* P3: tags */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k0 = easeOut(seg(t, 33.4, 34.2));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        glowPanel(120, 180, 420, 300, C.cyan);
        txt(ctx, 'TÀI NGUYÊN', 330, 226, 20, C.cyan, { align: 'center', weight: 800 });
        resIcon(330, 320, 2.2, C.blue, 'VM');
        ctx.restore();
    }
    const tags = [
        { k: 'env', v: 'prod', c: C.red, t0: 37.6 },
        { k: 'team', v: 'web', c: C.green, t0: 38.4 },
        { k: 'cost-center', v: '123', c: C.amber, t0: 39.2 },
    ];
    tags.forEach((tg, i) => {
        const k = easeOutBack(seg(t, tg.t0, tg.t0 + 0.7));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        const x = lerp(700, 430, easeOut(seg(t, tg.t0, tg.t0 + 0.7)));
        chip(x, 260 + i * 60, 240, 40, tg.k + ' = ' + tg.v, tg.c, { size: 15 });
        ctx.restore();
    });
    const ku = easeOut(seg(t, 42.0, 42.8));
    if (ku > 0) {
        ctx.save(); ctx.globalAlpha *= ku;
        glowPanel(700, 180, 460, 300, C.green);
        txt(ctx, 'DÙNG TAG ĐỂ...', 930, 224, 19, C.green, { align: 'center', weight: 800 });
        txt(ctx, '🔍 Lọc: hiện mọi đồ env=prod', 730, 272, 17, C.ink);
        txt(ctx, '💰 Hoá đơn: team web tốn bao nhiêu?', 730, 312, 17, C.ink);
        txt(ctx, '🤖 Tự động: tắt máy dev cuối tuần', 730, 352, 17, C.ink);
        txt(ctx, '📋 Governance: policy bắt phải có tag', 730, 392, 17, C.ink);
        ctx.restore();
    }
    const kw = easeOut(seg(t, 46.4, 47.2));
    if (kw > 0) {
        ctx.save(); ctx.globalAlpha *= kw;
        glowPanel(200, 510, 880, 66, C.amber, { bar: false });
        txt(ctx, '⚠ Tag KHÔNG tự kế thừa từ RG xuống — dùng Azure Policy để ép', 640, 551, 20, C.amber, { align: 'center', weight: 700 });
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
        txt(ctx, 'ReadOnly chặn mọi thao tác GHI — kể cả thêm ổ đĩa', W / 2, 274, 24, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'CanNotDelete: vẫn sửa bình thường, chỉ cấm xoá', W / 2, 314, 19, C.dim, { align: 'center' });
        txt(ctx, 'Tag không kế thừa · lock có kế thừa — nhớ cặp đối lập này!', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 14', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'Cost management: budget & alert 💰', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }