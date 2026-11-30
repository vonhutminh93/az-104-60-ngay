/* DAY 15 — QUIZ 5 câu chốt Governance (ngày 8–14) */
'use strict';
const EP = { day: 15, title: 'QUIZ: CHỐT GOVERNANCE 🔁', sub: '5 câu RBAC · Policy · Locks · Cost — tự trả lời trước nhé!' };
const SCENES = [
    { end: 13, name: 'CÂU 1', color: '#38c8f0' },
    { end: 24, name: 'CÂU 2', color: '#ffb454' },
    { end: 35, name: 'CÂU 3', color: '#b18cff' },
    { end: 46, name: 'CÂU 4', color: '#2dd4bf' },
    { end: 57, name: 'CÂU 5', color: '#4f8ef7' },
    { end: 64, name: 'KẾT QUẢ', color: '#3ddc97' },
];
const SUBS = [
    [0.5, 4.8, 'Ngày 15 — quiz chốt governance! Năm câu nha.'],
    [5.0, 9.2, 'Câu 1: Contributor có gán quyền cho người khác được không?'],
    [9.4, 12.8, 'Đáp án: KHÔNG — cần Owner hoặc User Access Admin.'],
    [13.2, 17.0, 'Câu 2: muốn chặn tạo VM sai size, dùng effect gì?'],
    [17.2, 21.4, 'Đáp án: Deny — chặn ngay từ lúc tạo.'],
    [21.6, 23.8, 'Audit chỉ ghi sổ, không chặn đâu nha.'],
    [24.2, 28.0, 'Câu 3: lock nào vẫn cho sửa nhưng cấm xoá?'],
    [28.2, 32.0, 'Đáp án: CanNotDelete.'],
    [32.2, 34.8, 'ReadOnly là cấm cả sửa lẫn xoá.'],
    [35.2, 39.0, 'Câu 4: tag dán ở RG có tự xuống tài nguyên không?'],
    [39.2, 43.0, 'Đáp án: KHÔNG — phải dùng policy để ép.'],
    [43.2, 45.8, 'Lock thì có kế thừa, tag thì không — nhớ nhé!'],
    [46.2, 50.0, 'Câu 5: vượt 100% budget thì Azure làm gì?'],
    [50.2, 54.0, 'Đáp án: chỉ gửi alert — máy vẫn chạy, tiền vẫn tính.'],
    [54.2, 56.8, 'Budget không phải cái phanh chi tiêu nha.'],
    [57.2, 60.8, 'Đúng mấy câu? Dưới 4 thì ôn lại ngày 8 tới 14 nha.'],
    [61.0, 63.6, 'Mai lab tổng hợp cả mảng — rồi sang Storage!'],
];

const QS = [
    {
        t0: 0.5, tAns: 9.4, q: 'An có role Contributor.\nAn gán quyền cho Bình được không?',
        opts: ['Được — full quyền mà', 'KHÔNG ✓', 'Được nếu Bình là guest'], ok: 1, c: C.cyan,
        why: 'Gán quyền cần Owner hoặc User Access Administrator'
    },
    {
        t0: 13.2, tAns: 17.2, q: 'Công ty muốn CHẶN tạo VM\nngoài size cho phép. Effect nào?',
        opts: ['Audit', 'Deny ✓', 'Append'], ok: 1, c: C.amber,
        why: 'Deny chặn từ đầu · Audit chỉ ghi nhận vi phạm'
    },
    {
        t0: 24.2, tAns: 28.2, q: 'Lock nào cho phép SỬA tài nguyên\nnhưng CẤM xoá?',
        opts: ['ReadOnly', 'CanNotDelete ✓', 'Deny assignment'], ok: 1, c: C.purple,
        why: 'CanNotDelete = sửa ✓ xoá ✕ · ReadOnly = chỉ đọc'
    },
    {
        t0: 35.2, tAns: 39.2, q: 'Dán tag cost-center ở resource group.\nVM bên trong tự có tag đó?',
        opts: ['Có — tự kế thừa', 'KHÔNG ✓', 'Có nếu VM cùng region'], ok: 1, c: C.teal,
        why: 'Tag không kế thừa — dùng Azure Policy (append/modify) để ép'
    },
    {
        t0: 46.2, tAns: 50.2, q: 'Chi tiêu vượt 100% budget.\nAzure tự động làm gì?',
        opts: ['Tắt hết máy ảo', 'Chỉ gửi alert ✓', 'Khoá subscription'], ok: 1, c: C.blue,
        why: 'Budget = chuông báo, không phải cái phanh. Muốn tắt máy: automation'
    },
];

function drawQuiz(t) {
    QS.forEach((qz, qi) => {
        const tEnd = qi + 1 < QS.length ? QS[qi + 1].t0 : 57;
        const al = sceneAlpha(t, qz.t0, tEnd);
        if (al <= 0) return;
        ctx.save(); ctx.globalAlpha = al;
        const k = easeOut(seg(t, qz.t0 + 0.2, qz.t0 + 0.9));
        if (k > 0) {
            ctx.save(); ctx.globalAlpha *= k;
            glowPanel(180, 140, 920, 130, qz.c);
            txt(ctx, 'CÂU ' + (qi + 1) + '/5', 210, 182, 16, qz.c, { weight: 800 });
            qz.q.split('\n').forEach((ln, j) =>
                txt(ctx, ln, 640, 196 + j * 34, 24, C.ink, { align: 'center', weight: 700 }));
            ctx.restore();
        }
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
        const kw = easeOut(seg(t, qz.tAns + 0.4, qz.tAns + 1.1));
        if (kw > 0) {
            ctx.save(); ctx.globalAlpha *= kw;
            glowPanel(230, 440, 820, 70, C.green, { bar: false });
            txt(ctx, qz.why, 640, 483, 19, C.ink, { align: 'center', weight: 600 });
            ctx.restore();
        }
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
        txt(ctx, 'GOVERNANCE — XONG MẢNG NẶNG NHẤT! 🎉', W / 2, 240, 27, C.green, { align: 'center', weight: 800 });
        txt(ctx, '5/5: xuất sắc · 4/5: ổn áp · ≤3: ôn lại ngày 8–14', W / 2, 292, 21, C.ink, { align: 'center' });
        txt(ctx, 'Bạn vừa đi qua 20–25% đề thi đó — tự thưởng đi!', W / 2, 336, 18, C.dim, { align: 'center' });
        ctx.restore();
    }
    const k2 = easeOut(seg(t, 60.6, 61.4));
    if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        glowPanel(260, 420, 760, 92, C.cyan, { bar: false });
        txt(ctx, 'TIẾP THEO · NGÀY 16', 300, 456, 15, C.cyan, { weight: 800 });
        txt(ctx, 'Lab tổng hợp Identity & Governance', 300, 490, 23, C.ink, { weight: 800 });
        arrow(ctx, 920, 468, 980, 468, C.cyan, 5, 13, k2);
        ctx.restore();
    }
    ctx.restore();
}

function drawScene(t) { drawQuiz(t); drawResult(t); }