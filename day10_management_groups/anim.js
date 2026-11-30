/* DAY 10 — Management groups & subscriptions */
'use strict';
const EP = { day: 10, title: 'MANAGEMENT GROUPS', sub: 'Cây tổ chức — quản nhiều subscription một lúc' };
const SCENES = [
    { end: 13, name: '1 · VẤN ĐỀ', color: '#38c8f0' },
    { end: 33, name: '2 · CÂY PHÂN CẤP', color: '#ffb454' },
    { end: 51, name: '3 · KẾ THỪA', color: '#b18cff' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 10! Công ty có chục subscription thì quản sao?'],
    [5.0, 9.2, 'Gán quyền từng cái một? Lại là bài toán cũ.'],
    [9.4, 12.8, 'Management group gom subscription theo cây.'],
    [13.2, 17.0, 'Đỉnh cây là root group — của cả tenant.'],
    [17.2, 21.4, 'Dưới root: các nhánh theo phòng ban, môi trường.'],
    [21.6, 26.0, 'Lá cây: subscription — và trong đó là resource group.'],
    [26.2, 30.0, 'Cây sâu tối đa sáu tầng, không tính root và subscription.'],
    [30.2, 32.8, 'Một subscription chỉ thuộc một nhánh tại một thời điểm.'],
    [33.2, 37.4, 'Gán policy ở nhánh Production...'],
    [37.6, 41.8, '...mọi subscription con tự động hưởng policy đó.'],
    [42.0, 46.2, 'RBAC cũng vậy: gán một lần, chảy xuống cả nhánh.'],
    [46.4, 50.8, 'Move subscription sang nhánh khác — quyền đổi theo.'],
    [51.2, 54.8, 'Exam tip: quyền kế thừa xuống, không đi ngược lên.'],
    [55.0, 57.8, 'Gán ở subscription thì management group không hưởng.'],
    [58.0, 61.0, 'Mai học resource group — cái thùng chứa gần gũi nhất.'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: nhiều subscription rời rạc */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOut(seg(t, 0.8, 1.6));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= k;
        const subs = ['Prod-01', 'Prod-02', 'Dev-01', 'Dev-02', 'Test-01', 'Finance'];
        subs.forEach((s, i) => {
            const x = 130 + (i % 3) * 380, y = 220 + Math.floor(i / 3) * 140;
            const ks = easeOut(seg(t, 1.2 + i * 0.3, 1.8 + i * 0.3));
            if (ks > 0) {
                ctx.save(); ctx.globalAlpha *= ks;
                glowPanel(x, y, 300, 90, C.faint, { glow: 6 });
                txt(ctx, '🔑 ' + s, x + 150, y + 52, 19, C.dim, { align: 'center', weight: 700, mono: true });
                ctx.restore();
            }
        });
        ctx.restore();
    }
    const kq = easeOut(seg(t, 5.0, 5.8));
    if (kq > 0) txt(ctx, '6 subscription = 6 lần gán quyền, 6 lần gán policy? 😵', W / 2, 540, 21, C.red, { align: 'center', weight: 700, alpha: kq });
    const kg = easeOutBack(seg(t, 9.4, 10.4));
    if (kg > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kg, 0, 1);
        glowPanel(340, 560, 600, 0.1, C.green); // spacer noop
        txt(ctx, 'MANAGEMENT GROUP: gom lại thành cây 🌲', W / 2, 592, 23, C.green, { align: 'center', weight: 800 });
        ctx.restore();
    }
    ctx.restore();
}

/* P2: cây phân cấp */
const TREE = {
    root: { x: 640, y: 170, label: 'ROOT GROUP', c: C.purple },
    mid: [
        { x: 340, y: 300, label: 'Production', c: C.red },
        { x: 940, y: 300, label: 'Non-Prod', c: C.teal },
    ],
    leaves: [
        { x: 200, y: 440, label: 'Prod-01', p: 0 }, { x: 480, y: 440, label: 'Prod-02', p: 0 },
        { x: 800, y: 440, label: 'Dev-01', p: 1 }, { x: 1080, y: 440, label: 'Test-01', p: 1 },
    ],
};
function drawTree(t, alphaBase) {
    const kr = easeOutBack(seg(t, 13.4, 14.2));
    if (kr > 0) {
        ctx.save(); ctx.globalAlpha *= alphaBase * clamp(kr, 0, 1);
        glowPanel(TREE.root.x - 130, TREE.root.y - 30, 260, 62, TREE.root.c, { glow: 20 });
        txt(ctx, TREE.root.label, TREE.root.x, TREE.root.y + 10, 19, TREE.root.c, { align: 'center', weight: 800 });
        ctx.restore();
    }
    TREE.mid.forEach((m, i) => {
        const k = easeOutBack(seg(t, 17.4 + i * 0.5, 18.2 + i * 0.5));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= alphaBase * clamp(k, 0, 1);
        arrow(ctx, TREE.root.x, TREE.root.y + 34, m.x, m.y - 30, C.faint, 2.5, 9, k);
        glowPanel(m.x - 120, m.y - 30, 240, 62, m.c);
        txt(ctx, m.label, m.x, m.y + 10, 18, m.c, { align: 'center', weight: 800 });
        ctx.restore();
    });
    TREE.leaves.forEach((lf, i) => {
        const k = easeOutBack(seg(t, 21.8 + i * 0.4, 22.5 + i * 0.4));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= alphaBase * clamp(k, 0, 1);
        const m = TREE.mid[lf.p];
        arrow(ctx, m.x, m.y + 34, lf.x, lf.y - 26, C.faint, 2, 8, k);
        glowPanel(lf.x - 105, lf.y - 26, 210, 54, C.blue, { glow: 8 });
        txt(ctx, '🔑 ' + lf.label, lf.x, lf.y + 8, 16, C.blue, { align: 'center', weight: 700, mono: true });
        // RG bên trong
        txt(ctx, 'rg-app · rg-data', lf.x, lf.y + 52, 12, C.faint, { align: 'center', mono: true });
        ctx.restore();
    });
}
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    drawTree(t, 1);
    const kn = easeOut(seg(t, 26.2, 27.0));
    if (kn > 0) txt(ctx, 'Tối đa 6 tầng management group · 1 subscription chỉ thuộc 1 nhánh', W / 2, 560, 19, C.dim, { align: 'center', weight: 700, alpha: kn });
    ctx.restore();
}

/* P3: policy + RBAC chảy xuống cây */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    drawTree(30, 1); // cây hiện sẵn (t=30 đã dựng xong)
    // policy gắn vào Production
    const kp = easeOutBack(seg(t, 33.4, 34.4));
    if (kp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kp, 0, 1);
        chip(180, 214, 320, 36, '📜 POLICY: chỉ cho tạo VM size B', C.amber, { size: 14 });
        arrow(ctx, 340, 252, 340, 268, C.amber, 3, 9, kp);
        ctx.restore();
    }
    // dòng chảy xuống 2 lá Production
    const kf = seg(t, 37.6, 39.4);
    if (kf > 0) {
        [200, 480].forEach((lx, i) => {
            const kfi = easeOut(seg(t, 37.8 + i * 0.5, 39.2 + i * 0.5));
            if (kfi > 0) {
                arrow(ctx, 340, 334, lx, 412, C.amber, 3.5, 11, kfi, true);
                if (kfi >= 1) chip(lx - 90, 500, 180, 30, 'policy áp dụng ✓', C.amber, { size: 12 });
            }
        });
        // Non-Prod không bị
        const knp = easeOut(seg(t, 39.6, 40.4));
        if (knp > 0) txt(ctx, 'Non-Prod: không bị policy này', 940, 520, 15, C.faint, { align: 'center', weight: 700, alpha: knp });
    }
    // RBAC chảy
    const kb = easeOutBack(seg(t, 42.0, 43.0));
    if (kb > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kb, 0, 1);
        chip(760, 214, 360, 36, '👤 RBAC: team Dev = Reader nhánh này', C.cyan, { size: 14 });
        [800, 1080].forEach((lx, i) => {
            const kbi = easeOut(seg(t, 43.2 + i * 0.4, 44.4 + i * 0.4));
            if (kbi > 0) arrow(ctx, 940, 334, lx, 412, C.cyan, 3.5, 11, kbi, true);
        });
        ctx.restore();
    }
    const km = easeOut(seg(t, 46.4, 47.2));
    if (km > 0) txt(ctx, 'Move subscription sang nhánh khác → kế thừa quyền & policy của nhánh mới', W / 2, 580, 18, C.ink, { align: 'center', weight: 700, alpha: km });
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
        txt(ctx, 'Kế thừa chỉ chảy XUỐNG — không đi ngược lên', W / 2, 274, 24, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'Gán ở root → cả tenant hưởng · gán ở subscription → chỉ nó hưởng', W / 2, 314, 19, C.dim, { align: 'center' });
        txt(ctx, 'Muốn chuẩn hoá nhiều subscription? Management group là câu trả lời', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 11', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'Resource groups: thùng chứa & chuyện move', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }