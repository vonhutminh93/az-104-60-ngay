/* DAY 07 — QUIZ 5 câu ôn Entra ID (ngày 4–6) */
'use strict';
const EP = { day: 7, title: 'QUIZ: ÔN ENTRA ID 🔁', sub: '5 câu hỏi nhanh — tự trả lời trước khi đáp án hiện!' };
const SCENES = [
    { end: 13, name: 'CÂU 1', color: '#38c8f0' },
    { end: 24, name: 'CÂU 2', color: '#ffb454' },
    { end: 35, name: 'CÂU 3', color: '#b18cff' },
    { end: 46, name: 'CÂU 4', color: '#2dd4bf' },
    { end: 57, name: 'CÂU 5', color: '#4f8ef7' },
    { end: 64, name: 'KẾT QUẢ', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Ngày 7 — quiz time! Năm câu ôn Entra nha.'],
    [5.0, 9.2, 'Câu 1: guest đăng nhập bằng danh tính ở đâu?'],
    [9.4, 12.8, 'Đáp án: danh tính của chính họ — không phải tenant bạn!'],
    [13.2, 17.0, 'Câu 2: group tự thêm user theo phòng ban là loại gì?'],
    [17.2, 21.4, 'Đáp án: dynamic membership — nhớ cần P1 nha.'],
    [21.6, 23.8, 'Assigned là thêm tay từng người.'],
    [24.2, 28.0, 'Câu 3: muốn user tự reset mật khẩu, bật gì?'],
    [28.2, 32.0, 'Đáp án: SSPR — self-service password reset.'],
    [32.2, 34.8, 'Không phải MFA đâu nha, đừng nhầm!'],
    [35.2, 39.0, 'Câu 4: gán license cho nghìn user nhanh nhất?'],
    [39.2, 43.0, 'Đáp án: gán theo group — một lần cả nhóm hưởng.'],
    [43.2, 45.8, 'Gán lẻ từng người là cách chậm nhất.'],
    [46.2, 50.0, 'Câu 5: username dạng user@domain gọi là gì?'],
    [50.2, 54.0, 'Đáp án: UPN — user principal name.'],
    [54.2, 56.8, 'Đây là thứ user gõ khi đăng nhập đó.'],
    [57.2, 60.8, 'Đúng mấy câu? Dưới 4 thì xem lại ngày 4 tới 6 nha.'],
    [61.0, 63.6, 'Mai sang RBAC — phân quyền Azure!'],
];

const QS = [
    {
        t0: 0.5, tAns: 9.4, q: 'Guest đăng nhập vào tenant của bạn\nbằng danh tính ở đâu?',
        opts: ['Tenant của bạn cấp', 'Danh tính của chính họ ✓', 'Microsoft cấp chung'], ok: 1, c: C.cyan,
        why: 'B2B: họ dùng tài khoản sẵn có — bạn chỉ quản quyền'
    },
    {
        t0: 13.2, tAns: 17.2, q: 'Group TỰ ĐỘNG thêm user khi\nphòng ban = CNTT. Loại membership?',
        opts: ['Assigned', 'Dynamic ✓', 'Direct'], ok: 1, c: C.amber,
        why: 'Dynamic rule: user.department -eq "CNTT" (cần P1)'
    },
    {
        t0: 24.2, tAns: 28.2, q: 'User quên mật khẩu, muốn TỰ lấy lại\nkhông gọi IT. Bật tính năng gì?',
        opts: ['MFA', 'SSPR ✓', 'Conditional Access'], ok: 1, c: C.purple,
        why: 'SSPR = tự reset · MFA = thêm lớp xác minh, khác nhau!'
    },
    {
        t0: 35.2, tAns: 39.2, q: 'Cấp license cho 1000 user mới\nnhanh nhất bằng cách nào?',
        opts: ['Gán lẻ từng user', 'Gán theo group ✓', 'Gửi mail nhờ Microsoft'], ok: 1, c: C.teal,
        why: 'Group-based licensing: vào nhóm là có, rời nhóm là thu hồi'
    },
    {
        t0: 46.2, tAns: 50.2, q: 'an@contoso.onmicrosoft.com —\nchuỗi user@domain này gọi là gì?',
        opts: ['UPN ✓', 'DNS record', 'Object ID'], ok: 0, c: C.blue,
        why: 'UPN = User Principal Name — thứ gõ ở màn đăng nhập'
    },
];

function drawQuiz(t) {
    QS.forEach((qz, qi) => {
        const tEnd = qi + 1 < QS.length ? QS[qi + 1].t0 : 57;
        const al = sceneAlpha(t, qz.t0, tEnd);
        if (al <= 0) return;
        ctx.save(); ctx.globalAlpha = al;
        // câu hỏi
        const k = easeOut(seg(t, qz.t0 + 0.2, qz.t0 + 0.9));
        if (k > 0) {
            ctx.save(); ctx.globalAlpha *= k;
            glowPanel(180, 140, 920, 130, qz.c);
            txt(ctx, 'CÂU ' + (qi + 1) + '/5', 210, 182, 16, qz.c, { weight: 800 });
            qz.q.split('\n').forEach((ln, j) =>
                txt(ctx, ln, 640, 196 + j * 34, 24, C.ink, { align: 'center', weight: 700 }));
            ctx.restore();
        }
        // options
        qz.opts.forEach((op, oi) => {
            const ko = easeOut(seg(t, qz.t0 + 1.0 + oi * 0.3, qz.t0 + 1.5 + oi * 0.3));
            if (ko <= 0) return;
            ctx.save(); ctx.globalAlpha *= ko;
            const x = 130 + oi * 360, y = 310;
            const revealed = t >= qz.tAns;
            const isOk = oi === qz.ok;
            const col = revealed ? (isOk ? C.green : C.faint) : qz.c;
            glowPanel(x, y, 330, 90, col, {
                glow: revealed && isOk ? 22 : 10, bar: false,
                fill: revealed && isOk ? '#12352a' : C.panel
            });
            txt(ctx, String.fromCharCode(65 + oi), x + 30, y + 54, 22, col, { weight: 800 });
            wrapLines(op.replace(' ✓', ''), 240, 17, 700).forEach((ln, j) =>
                txt(ctx, ln, x + 62, y + 44 + j * 24, 17, revealed && !isOk ? C.faint : C.ink, { weight: 700 }));
            if (revealed && isOk) txt(ctx, '✓', x + 296, y + 56, 26, C.green, { weight: 800 });
            ctx.restore();
        });
        // giải thích
        const kw = easeOut(seg(t, qz.tAns + 0.4, qz.tAns + 1.1));
        if (kw > 0) {
            ctx.save(); ctx.globalAlpha *= kw;
            glowPanel(230, 440, 820, 70, C.green, { bar: false });
            txt(ctx, qz.why, 640, 483, 19, C.ink, { align: 'center', weight: 600 });
            ctx.restore();
        }
        // đồng hồ đếm suy nghĩ
        if (t < qz.tAns) {
            const frac = 1 - seg(t, qz.t0 + 1.5, qz.tAns);
            ctx.save();
            ctx.strokeStyle = qz.c; ctx.lineWidth = 5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(640, 560, 22, -Math.PI / 2, -Math.PI / 2 + TAU * frac); ctx.stroke();
            txt(ctx, '🤔', 640, 568, 18, C.ink, { align: 'center' });
            ctx.restore();
        }
        ctx.restore();
    });
}

function drawResult(t) {
    const al = seg(t, 57.2, 58);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    const k = easeOutBack(seg(t, 57.4, 58.4));
    if (k > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(k, 0, 1);
        glowPanel(260, 180, 760, 200, C.green, { glow: 26 });
        txt(ctx, 'BẠN ĐÚNG MẤY CÂU?', W / 2, 240, 30, C.green, { align: 'center', weight: 800 });
        txt(ctx, '5/5: xuất sắc · 4/5: ổn áp · ≤3: xem lại ngày 4–6 nha', W / 2, 292, 21, C.ink, { align: 'center' });
        txt(ctx, 'Sai câu nào, mở lại video ngày đó — học lại đúng chỗ hổng', W / 2, 336, 18, C.dim, { align: 'center' });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 60.6, 61.4));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(260, 420, 760, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 08', 300, 456, 15, C.cyan, { weight: 800 });
        txt(ctx, 'RBAC: ai được làm gì, ở phạm vi nào', 300, 490, 23, C.ink, { weight: 800 });
        arrow(ctx, 920, 468, 980, 468, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawQuiz(t); drawResult(t); }