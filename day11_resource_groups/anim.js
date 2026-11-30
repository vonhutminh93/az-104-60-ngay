/* DAY 11 — Resource groups: vòng đời, move, metadata */
'use strict';
const EP = { day: 11, title: 'RESOURCE GROUPS', sub: 'Thùng chứa tài nguyên · move · vị trí metadata' };
const SCENES = [
    { end: 13, name: '1 · RG LÀ GÌ', color: '#38c8f0' },
    { end: 33, name: '2 · LOCATION ≠ REGION', color: '#ffb454' },
    { end: 51, name: '3 · MOVE & XOÁ', color: '#b18cff' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 11! Cái thùng bạn đụng mỗi ngày: resource group.'],
    [5.0, 9.2, 'Mọi tài nguyên Azure phải nằm trong đúng một RG.'],
    [9.4, 12.8, 'Gom theo vòng đời: cùng dự án, cùng nhau xoá.'],
    [13.2, 17.0, 'RG có location — nhưng đừng hiểu nhầm!'],
    [17.2, 21.4, 'Location của RG là nơi lưu METADATA của nó.'],
    [21.6, 26.0, 'Tài nguyên bên trong nằm region nào cũng được.'],
    [26.2, 30.0, 'RG ở Singapore, VM ở Nhật? Hoàn toàn hợp lệ.'],
    [30.2, 32.8, 'Metadata là sổ sách, không phải bản thân tài nguyên.'],
    [33.2, 37.4, 'Move tài nguyên sang RG khác: được, có điều kiện.'],
    [37.6, 41.8, 'Cả hai RG bị khoá ghi trong lúc move.'],
    [42.0, 46.2, 'Move sang subscription khác cũng được — cùng tenant.'],
    [46.4, 50.8, 'Xoá RG là xoá SẠCH mọi thứ bên trong. Cẩn thận!'],
    [51.2, 54.8, 'Exam tip: xoá RG không hỏi lại từng tài nguyên đâu.'],
    [55.0, 57.8, 'Muốn chống xoá nhầm? Học resource lock ngày 13 nha.'],
    [58.0, 61.0, 'Mai học Azure Policy — luật chơi của tổ chức.'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: RG = thùng chứa theo vòng đời */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOut(seg(t, 0.8, 1.6));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= k;
        glowPanel(340, 200, 600, 280, C.cyan, { glow: 22 });
        txt(ctx, 'rg-webapp-prod', 640, 248, 24, C.cyan, { align: 'center', weight: 800, mono: true });
        ctx.restore();
    }
    const items = [
        { x: 440, label: 'VM', c: C.blue, t0: 2.2 },
        { x: 570, label: 'DB', c: C.amber, t0: 2.7 },
        { x: 700, label: 'ST', c: C.teal, t0: 3.2 },
        { x: 830, label: 'NET', c: C.purple, t0: 3.7 },
    ];
    items.forEach(it => {
        const ki = easeOutBack(seg(t, it.t0, it.t0 + 0.7));
        if (ki <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(ki, 0, 1);
        const y = lerp(140, 340, easeOut(seg(t, it.t0, it.t0 + 0.7)));
        resIcon(it.x, y, 1.7, it.c, it.label);
        ctx.restore();
    });
    const kc = easeOut(seg(t, 9.4, 10.2));
    if (kc > 0) {
        ctx.save(); ctx.globalAlpha *= kc;
        txt(ctx, 'Cùng dự án → cùng nhóm → cùng vòng đời', W / 2, 540, 22, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'Hết dự án? Xoá một phát sạch sẽ.', W / 2, 576, 18, C.dim, { align: 'center' });
        ctx.restore();
    }
    ctx.restore();
}

/* P2: location = metadata, resource ở region khác */
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k0 = easeOut(seg(t, 13.4, 14.2));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        glowPanel(120, 180, 460, 340, C.cyan);
        txt(ctx, 'rg-webapp', 350, 226, 22, C.cyan, { align: 'center', weight: 800, mono: true });
        chip(210, 250, 280, 34, 'location: Southeast Asia', C.cyan, { size: 14 });
        ctx.restore();
    }
    // sổ metadata
    const km = easeOutBack(seg(t, 17.4, 18.4));
    if (km > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(km, 0, 1);
        glowPanel(180, 320, 340, 150, C.purple);
        txt(ctx, '📒 METADATA', 350, 362, 18, C.purple, { align: 'center', weight: 800 });
        txt(ctx, 'sổ sách: tên, tag, ai tạo...', 350, 398, 15, C.ink, { align: 'center' });
        txt(ctx, 'lưu tại Singapore 🇸🇬', 350, 430, 16, C.purple, { align: 'center', weight: 700 });
        ctx.restore();
    }
    // VM ở Japan
    const kv = easeOutBack(seg(t, 21.8, 22.8));
    if (kv > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kv, 0, 1);
        glowPanel(720, 180, 440, 340, C.amber);
        txt(ctx, 'TÀI NGUYÊN THẬT', 940, 226, 20, C.amber, { align: 'center', weight: 800 });
        resIcon(830, 320, 2.0, C.blue, 'VM');
        txt(ctx, 'Japan East 🇯🇵', 830, 380, 17, C.blue, { align: 'center', weight: 700 });
        resIcon(1050, 320, 2.0, C.teal, 'ST');
        txt(ctx, 'West US 🇺🇸', 1050, 380, 17, C.teal, { align: 'center', weight: 700 });
        txt(ctx, 'region nào cũng được!', 940, 460, 17, C.ink, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const ke = easeOut(seg(t, 26.2, 27.0));
    if (ke > 0) {
        ctx.save(); ctx.globalAlpha *= ke;
        arrow(ctx, 584, 350, 716, 350, C.green, 4, 12, ke, true);
        txt(ctx, '✓ hợp lệ', 650, 330, 16, C.green, { align: 'center', weight: 800 });
        ctx.restore();
    }
    const kn = easeOut(seg(t, 30.2, 31.0));
    if (kn > 0) txt(ctx, 'Location RG = nơi giữ sổ sách · Region tài nguyên = nơi máy chạy', W / 2, 570, 20, C.dim, { align: 'center', weight: 700, alpha: kn });
    ctx.restore();
}

/* P3: move + xoá */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    // 2 RG
    const k0 = easeOut(seg(t, 33.2, 34.0));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        glowPanel(90, 190, 440, 220, C.cyan);
        txt(ctx, 'rg-cũ', 310, 234, 21, C.cyan, { align: 'center', weight: 800, mono: true });
        glowPanel(750, 190, 440, 220, C.green);
        txt(ctx, 'rg-mới', 970, 234, 21, C.green, { align: 'center', weight: 800, mono: true });
        ctx.restore();
    }
    // VM move
    const kmv = easeOut(seg(t, 34.2, 36.4));
    if (kmv > 0) {
        const x = lerp(310, 970, easeOut(kmv));
        resIcon(x, 320, 1.8, C.blue, 'VM');
    }
    // khoá ghi 2 RG
    const kl = easeOut(seg(t, 37.6, 38.4));
    if (kl > 0 && t < 41.8) {
        ctx.save(); ctx.globalAlpha *= kl;
        lockIcon(480, 250, 1.1, C.amber); lockIcon(800, 250, 1.1, C.amber);
        txt(ctx, '⏸ cả 2 RG khoá ghi trong lúc move', 640, 460, 18, C.amber, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const ks = easeOut(seg(t, 42.0, 42.8));
    if (ks > 0) txt(ctx, 'Move khác subscription: được — miễn cùng tenant & dịch vụ hỗ trợ', W / 2, 460, 18, C.ink, { align: 'center', weight: 700, alpha: ks });
    // cảnh báo xoá
    const kd = easeOutBack(seg(t, 46.4, 47.4));
    if (kd > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kd, 0, 1);
        glowPanel(240, 490, 800, 80, C.red, { glow: 24 });
        txt(ctx, '⚠ XOÁ RG = XOÁ SẠCH mọi tài nguyên bên trong', 640, 540, 23, C.red, { align: 'center', weight: 800 });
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
        txt(ctx, 'Location của RG ≠ region của tài nguyên bên trong', W / 2, 274, 24, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'RG chỉ định nơi lưu metadata — tài nguyên ở region bất kỳ', W / 2, 314, 19, C.dim, { align: 'center' });
        txt(ctx, 'Gom tài nguyên theo vòng đời để dọn dẹp một phát là sạch', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 12', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'Azure Policy: luật chơi của tổ chức', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }