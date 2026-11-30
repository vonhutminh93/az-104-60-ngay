/* DAY 14 — Cost management: budget, alert, Advisor */
'use strict';
const EP = { day: 14, title: 'COST MANAGEMENT 💰', sub: 'Budget · alert · Azure Advisor — giữ ví tiền của bạn' };
const SCENES = [
    { end: 13, name: '1 · HOÁ ĐƠN TĂNG', color: '#ff6b6b' },
    { end: 33, name: '2 · BUDGET & ALERT', color: '#ffb454' },
    { end: 51, name: '3 · AZURE ADVISOR', color: '#38c8f0' },
    { end: 64, name: '4 · CHỐT', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Chào bạn, ngày 14! Chuyện tiền nong trên cloud.'],
    [5.0, 9.2, 'Quên tắt VM cuối tuần — hoá đơn tăng vù vù.'],
    [9.4, 12.8, 'Cloud tính tiền theo giờ chạy, không theo việc bạn dùng.'],
    [13.2, 17.0, 'Budget: đặt ngưỡng chi tiêu, ví dụ 50 đô một tháng.'],
    [17.2, 21.4, 'Alert: chạm 80% budget là có mail báo ngay.'],
    [21.6, 26.0, 'Cảnh báo theo chi phí thực, hoặc theo dự báo cuối tháng.'],
    [26.2, 30.0, 'Lưu ý: budget KHÔNG tự tắt máy — chỉ báo động.'],
    [30.2, 32.8, 'Muốn tự tắt? Kết hợp automation runbook nha.'],
    [33.2, 37.4, 'Azure Advisor: ông thầy chấm điểm hệ thống của bạn.'],
    [37.6, 41.8, 'Năm mảng: chi phí, bảo mật, tin cậy, hiệu năng, vận hành.'],
    [42.0, 46.2, 'Ví dụ: VM nhàn rỗi quá — Advisor khuyên tắt hoặc giảm size.'],
    [46.4, 50.8, 'Làm theo Advisor: vừa tiết kiệm vừa khoẻ hệ thống.'],
    [51.2, 54.8, 'Exam tip: budget alert không chặn chi tiêu!'],
    [55.0, 57.8, 'Vượt 100% máy vẫn chạy, tiền vẫn tính đều đều.'],
    [58.0, 61.0, 'Mai quiz 5 câu chốt cả governance nha!'],
    [61.2, 63.6, 'Hẹn bạn ngày mai!'],
];

/* P1: hoá đơn tăng */
function drawP1(t) {
    const al = sceneAlpha(t, 0, 13);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOut(seg(t, 0.8, 1.6));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= k;
        glowPanel(140, 170, 620, 340, C.red);
        txt(ctx, 'HOÁ ĐƠN THÁNG', 450, 214, 21, C.red, { align: 'center', weight: 800 });
        // chart cột tăng dần
        const bars = [30, 45, 55, 90, 140, 210];
        bars.forEach((b, i) => {
            const kb = easeOut(seg(t, 2.0 + i * 0.5, 2.7 + i * 0.5));
            if (kb > 0) {
                const h = b * kb;
                rr(ctx, 200 + i * 90, 460 - h, 56, h, 6);
                ctx.fillStyle = i >= 4 ? C.red : C.amber; ctx.fill();
                txt(ctx, ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'][i], 228 + i * 90, 486, 14, C.dim, { align: 'center' });
            }
        });
        ctx.restore();
    }
    const kv = easeOutBack(seg(t, 5.0, 6.0));
    if (kv > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kv, 0, 1);
        glowPanel(830, 200, 360, 180, C.amber);
        resIcon(920, 280, 1.7, C.blue, 'VM');
        txt(ctx, 'chạy 24/7...', 1030, 268, 17, C.ink, { align: 'center', weight: 700 });
        txt(ctx, '...nhưng chẳng ai dùng', 1030, 300, 15, C.dim, { align: 'center' });
        txt(ctx, '💸 tiền vẫn tính theo giờ', 1010, 348, 16, C.amber, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const kn = easeOut(seg(t, 9.4, 10.2));
    if (kn > 0) txt(ctx, 'Máy chạy = tiền chạy. Không dùng cũng trả tiền!', W / 2, 560, 22, C.ink, { align: 'center', weight: 700, alpha: kn });
    ctx.restore();
}

/* P2: budget + ngưỡng alert */
function drawP2(t) {
    const al = sceneAlpha(t, 13, 33);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k0 = easeOut(seg(t, 13.4, 14.2));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        glowPanel(140, 170, 1000, 200, C.amber);
        txt(ctx, 'BUDGET: $50 / tháng', 190, 214, 22, C.amber, { weight: 800 });
        // thanh chi tiêu
        rr(ctx, 190, 250, 900, 44, 10); ctx.fillStyle = C.bg; ctx.fill();
        ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.stroke();
        const spend = easeOut(seg(t, 14.6, 19.0)) * 0.83;
        if (spend > 0) {
            rr(ctx, 190, 250, 900 * spend, 44, 10);
            ctx.fillStyle = spend > 0.78 ? C.red : C.green; ctx.fill();
        }
        // vạch 80%
        ctx.strokeStyle = C.amber; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(190 + 720, 240); ctx.lineTo(190 + 720, 304); ctx.stroke();
        txt(ctx, '80% — ngưỡng alert', 910, 236, 15, C.amber, { align: 'center', weight: 700 });
        txt(ctx, '$' + Math.round(50 * spend), 190 + 900 * spend, 330, 18, C.ink, { align: 'center', weight: 800, mono: true });
        ctx.restore();
    }
    // mail alert
    const km = easeOutBack(seg(t, 19.4, 20.4));
    if (km > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(km, 0, 1);
        glowPanel(340, 400, 600, 90, C.red, { glow: 22 });
        txt(ctx, '📧 ALERT: "Đã chạm 80% budget tháng này!"', 640, 455, 21, C.red, { align: 'center', weight: 800 });
        ctx.restore();
    }
    const kf = easeOut(seg(t, 21.6, 22.4));
    if (kf > 0) {
        ctx.save(); ctx.globalAlpha *= kf;
        chip(240, 520, 380, 36, 'ACTUAL: chi phí thực đã chạm', C.cyan, { size: 14 });
        chip(660, 520, 380, 36, 'FORECAST: dự báo sẽ chạm', C.purple, { size: 14 });
        ctx.restore();
    }
    const kw = easeOut(seg(t, 26.2, 27.0));
    if (kw > 0) txt(ctx, '⚠ Budget chỉ BÁO ĐỘNG — không tự tắt máy, không chặn chi tiêu', W / 2, 592, 19, C.amber, { align: 'center', weight: 700, alpha: kw });
    ctx.restore();
}

/* P3: Advisor 5 mảng */
function drawP3(t) {
    const al = sceneAlpha(t, 33, 51);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k0 = easeOut(seg(t, 33.4, 34.2));
    if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0;
        txt(ctx, 'AZURE ADVISOR — ông thầy chấm hệ thống', W / 2, 170, 25, C.cyan, { align: 'center', weight: 800 });
        ctx.restore();
    }
    const cats = [
        { name: 'CHI PHÍ', icon: '💰', c: C.amber },
        { name: 'BẢO MẬT', icon: '🛡', c: C.red },
        { name: 'TIN CẬY', icon: '🏗', c: C.green },
        { name: 'HIỆU NĂNG', icon: '⚡', c: C.cyan },
        { name: 'VẬN HÀNH', icon: '⚙', c: C.purple },
    ];
    cats.forEach((ct, i) => {
        const k = easeOutBack(seg(t, 37.6 + i * 0.4, 38.3 + i * 0.4));
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        const x = 75 + i * 232;
        glowPanel(x, 210, 210, 130, ct.c);
        txt(ctx, ct.icon, x + 105, 268, 32, ct.c, { align: 'center' });
        txt(ctx, ct.name, x + 105, 314, 16, ct.c, { align: 'center', weight: 800 });
        ctx.restore();
    });
    const kr = easeOutBack(seg(t, 42.0, 43.0));
    if (kr > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(kr, 0, 1);
        glowPanel(180, 380, 920, 110, C.amber, { glow: 20 });
        txt(ctx, '💡 KHUYẾN NGHỊ CHI PHÍ', 220, 420, 18, C.amber, { weight: 800 });
        txt(ctx, '"VM này CPU dưới 5% suốt 2 tuần — tắt đi hoặc giảm size, tiết kiệm $40/tháng"', 220, 458, 17, C.ink);
        ctx.restore();
    }
    const ks = easeOut(seg(t, 46.4, 47.2));
    if (ks > 0) txt(ctx, 'Advisor miễn phí — vào đọc mỗi tuần là thói quen tốt của admin', W / 2, 560, 19, C.dim, { align: 'center', weight: 700, alpha: ks });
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
        txt(ctx, 'Budget alert KHÔNG chặn chi tiêu — vượt 100% tiền vẫn tính', W / 2, 274, 23, C.ink, { align: 'center', weight: 700 });
        txt(ctx, 'Alert có 2 kiểu: actual (đã chạm) và forecast (dự báo sẽ chạm)', W / 2, 314, 19, C.dim, { align: 'center' });
        txt(ctx, 'Muốn tự động tắt máy? Budget + action group + automation runbook', W / 2, 352, 18, C.blue, { align: 'center', weight: 700 });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 57.6, 58.5));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(220, 430, 840, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 15', 260, 466, 15, C.cyan, { weight: 800 });
        txt(ctx, 'QUIZ: 5 câu chốt Governance 🔁', 260, 500, 23, C.ink, { weight: 800 });
        arrow(ctx, 960, 478, 1020, 478, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawP1(t); drawP2(t); drawP3(t); drawP4(t); }