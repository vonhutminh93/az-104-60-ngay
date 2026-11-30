/* AZ-104 · 60 ngày — app logic (vanilla JS, localStorage progress) */
'use strict';

const PHASES = [
    { id: 0, name: 'Khởi động', range: 'Ngày 1–3', color: '#5a7d9a', weight: null, desc: 'AZ-104 overview, cloud cơ bản, bộ công cụ admin.' },
    { id: 1, name: 'Identity & Governance', range: 'Ngày 4–16', color: '#38c8f0', weight: '20–25%', desc: 'Entra ID, RBAC, Policy, locks, tags, cost — mảng nặng nhất đề.' },
    { id: 2, name: 'Storage', range: 'Ngày 17–27', color: '#2dd4bf', weight: '15–20%', desc: 'Storage account, SAS, Files, Blob, tiers, AzCopy.' },
    { id: 3, name: 'Compute', range: 'Ngày 28–41', color: '#ffb454', weight: '20–25%', desc: 'ARM/Bicep, VM, VMSS, containers, App Service.' },
    { id: 4, name: 'Networking', range: 'Ngày 42–52', color: '#b18cff', weight: '15–20%', desc: 'VNet, NSG, routing, Bastion, Private Link, DNS, LB.' },
    { id: 5, name: 'Monitor & Maintain', range: 'Ngày 53–58', color: '#3ddc97', weight: '10–15%', desc: 'Azure Monitor, alerts, Backup, Site Recovery.' },
    { id: 6, name: 'Về đích', range: 'Ngày 59–60', color: '#ff6b6b', weight: null, desc: 'Luyện đề, chiến lược phòng thi, tổng kết.' },
];
const WEIGHT_MID = { 1: 22.5, 2: 17.5, 3: 22.5, 4: 17.5, 5: 12.5 };
const DAYS = (window.DAYS || []).sort((a, b) => a.day - b.day);
// Gộp lab chi tiết (window.LABS) đè lab rút gọn ngay lúc nạp
if (window.LABS) DAYS.forEach(d => { if (window.LABS[d.day]) d.lab = window.LABS[d.day]; });
const STORE_KEY = 'az104_progress_v1';
const done = new Set(JSON.parse(localStorage.getItem(STORE_KEY) || '[]'));
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify([...done]));

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Cho phép 1 số tag định dạng an toàn; mọi token khác (vd placeholder <st>, <IP>) giữ nguyên dạng chữ.
const ALLOW_TAGS = new Set(['b', 'i', 'em', 'strong', 'code', 'u', 'small', 'mark', 'sub', 'sup', 'br', 'a']);
function rich(s) {
    let out = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    out = out.replace(/&lt;(\/?)([a-z0-9]+)((?:\s.*?)?)&gt;/gi, (m, slash, tag, rest) => {
        const t = tag.toLowerCase();
        if (!ALLOW_TAGS.has(t)) return m; // placeholder / tag lạ → hiển thị nguyên văn
        if (slash) return `</${t}>`;
        if (t === 'a') return `<a${rest || ''} rel="noopener noreferrer">`;
        return `<${t}${rest || ''}>`;
    });
    return out;
}
const typeLabel = { lesson: 'Bài học', quiz: '🔁 Quiz', lab: '🧪 Lab' };
const phaseOf = d => PHASES[d.phase];
// bỏ emoji dẫn đầu (🔁/🧪) an toàn với surrogate pair
const stripEmoji = s => s.replace(/^[\u{1F501}\u{1F9EA}]\s?/u, '');

/* ---------- sidebar ---------- */
function buildNav() {
    const nav = $('#phaseNav');
    nav.innerHTML = PHASES.map(p => {
        const days = DAYS.filter(d => d.phase === p.id);
        const doneN = days.filter(d => done.has(d.day)).length;
        return `<div class="phase-group" data-phase="${p.id}">
      <button class="phase-head" data-toggle="${p.id}">
        <span class="p-dot" style="background:${p.color}"></span>
        <span>${p.id} · ${esc(p.name)}</span>
        <span class="p-count">${doneN}/${days.length}</span>
        <span class="chev">▼</span>
      </button>
      <ul class="day-list">${days.map(d => `
        <li class="day-item ${done.has(d.day) ? 'done' : ''}" data-day="${d.day}" title="${esc(d.title)}">
          <span class="day-num">${String(d.day).padStart(2, '0')}</span>
          <span class="day-name">${d.type === 'quiz' ? '🔁 ' : d.type === 'lab' ? '🧪 ' : ''}${esc(stripEmoji(d.title).replace(/^Quiz:\s*/, ''))}</span>
          <span class="day-check">✓</span>
        </li>`).join('')}
      </ul>
    </div>`;
    }).join('');

    nav.querySelectorAll('.phase-head').forEach(b => b.addEventListener('click', () => {
        b.parentElement.classList.toggle('collapsed');
    }));
    nav.querySelectorAll('.day-item').forEach(li => li.addEventListener('click', () => {
        openDay(+li.dataset.day);
        closeNavMobile();
    }));
}

function refreshProgress() {
    $('#doneCount').textContent = done.size;
    const pct = Math.round(done.size / 60 * 100);
    $('#progressPct').textContent = pct + '% hoàn thành';
    $('#ringFg').style.strokeDashoffset = 213.6 * (1 - done.size / 60);
    document.querySelectorAll('.day-item').forEach(li => li.classList.toggle('done', done.has(+li.dataset.day)));
    document.querySelectorAll('.phase-group').forEach(g => {
        const pid = +g.dataset.phase;
        const days = DAYS.filter(d => d.phase === pid);
        g.querySelector('.p-count').textContent = days.filter(d => done.has(d.day)).length + '/' + days.length;
    });
}

/* ---------- overview ---------- */
function buildOverview() {
    const lessons = DAYS.filter(d => d.type === 'lesson').length;
    const quizzes = DAYS.filter(d => d.type === 'quiz').length;
    const labs = DAYS.filter(d => d.type === 'lab').length;
    const cmds = DAYS.reduce((n, d) => n + (d.commands?.length || 0), 0);
    const tips = DAYS.reduce((n, d) => n + (d.examTips?.length || 0), 0);
    $('#heroStats').innerHTML = [
        [lessons, 'bài học chi tiết'], [quizzes, 'quiz ôn tập'], [labs, 'lab tổng hợp'],
        [cmds, 'lệnh mẫu CLI/JSON'], [tips, 'bẫy đề thi'],
    ].map(([n, l]) => `<div class="stat-chip"><b>${n}</b>${l}</div>`).join('');

    $('#weightBars').innerHTML = PHASES.filter(p => p.weight).map(p => `
    <div class="wbar">
      <span class="wbar-name">${esc(p.name)}</span>
      <div class="wbar-track"><div class="wbar-fill" style="width:${WEIGHT_MID[p.id] / 25 * 100}%;background:${p.color}"></div></div>
      <span class="wbar-pct" style="color:${p.color}">${p.weight}</span>
    </div>`).join('');

    $('#phaseCards').innerHTML = PHASES.map(p => {
        const days = DAYS.filter(d => d.phase === p.id);
        const doneN = days.filter(d => done.has(d.day)).length;
        return `<div class="phase-card" data-phase="${p.id}">
      <div class="pc-top">
        <span class="pc-badge" style="background:${p.color}">GĐ ${p.id}</span>
        ${p.weight ? `<span class="chip chip-phase" style="color:${p.color};border-color:${p.color}">${p.weight} đề</span>` : ''}
        <span class="pc-days">${p.range}</span>
      </div>
      <h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
      <div class="pc-progress"><i style="width:${days.length ? doneN / days.length * 100 : 0}%"></i></div>
      <div class="pc-meta"><span>${doneN}/${days.length} ngày đã học</span><span>Xem →</span></div>
    </div>`;
    }).join('');
    document.querySelectorAll('.phase-card').forEach(c => c.addEventListener('click', () => {
        const first = DAYS.find(d => d.phase === +c.dataset.phase);
        if (first) openDay(first.day);
    }));
}

/* ---------- day rendering ---------- */
function renderTable(t) {
    return `<div class="tbl-wrap"><table class="tbl">
    <thead><tr>${t.head.map(h => `<th>${rich(h)}</th>`).join('')}</tr></thead>
    <tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}
function renderCommands(cmds) {
    return cmds.map((c, i) => `<div class="cmd-block">
    <div class="cmd-label">${esc(c.label)}<button class="cmd-copy" data-cmd="${i}">copy</button></div>
    <pre class="cmd" id="cmd-${i}">${esc(c.code)}</pre>
  </div>`).join('');
}

/* Lab chi tiết — hỗ trợ định dạng mới (tasks/checklist/cleanup) và cũ (steps) */
function renderLab(d, n) {
    const lab = d.lab;
    if (!lab) return '';
    if (!lab.tasks) {
        return `<div class="card"><h2><span class="h-ico">🧪</span>Lab: ${esc(lab.title)}</h2>
    <ol class="lab-steps">${lab.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>`;
    }
    const cid = (ti, ci) => `labcmd-${n}-${ti}-${ci}`;
    let h = `<div class="card"><h2><span class="h-ico">🧪</span>Lab thực hành: ${esc(lab.title)}</h2>`;
    if (lab.intro) h += `<div class="lab-intro">${rich(lab.intro)}</div>`;
    if (lab.prereq) h += `<div class="lab-sub">Cần chuẩn bị</div><ul class="lab-do">${lab.prereq.map(p => `<li>${rich(p)}</li>`).join('')}</ul>`;
    lab.tasks.forEach((t, ti) => {
        h += `<div class="lab-task">
      <div class="lab-task-head">
        <span class="lab-task-num">${ti + 1}</span>
        <span class="lab-task-title">${esc(t.t)}</span>
        ${t.time ? `<span class="lab-task-time">⏱ ${esc(t.time)}</span>` : ''}
      </div>
      <div class="lab-task-body">`;
        if (t.desc) h += `<p>${rich(t.desc)}</p>`;
        if (t.do?.length) h += `<div class="lab-sub">Việc cần làm</div><ul class="lab-do">${t.do.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
        if (t.cmds?.length) {
            h += `<div class="lab-sub">Lệnh chạy thử</div>`;
            t.cmds.forEach((c, ci) => {
                h += `<div class="lab-cmd"><span class="lab-cmd-name">${esc(c.label)}</span>
          <button class="cmd-copy" data-labcmd="${cid(ti, ci)}">copy</button></div>
          <pre class="lab-code" id="${cid(ti, ci)}">${esc(c.code)}</pre>`;
            });
        }
        if (t.expect) h += `<div class="lab-expect"><b>KẾT QUẢ CẦN THẤY</b>${rich(t.expect)}</div>`;
        if (t.warn) h += `<div class="lab-warn"><b>LƯU Ý / HAY GẶP LỖI</b>${rich(t.warn)}</div>`;
        h += `</div></div>`;
    });
    if (lab.checklist?.length) {
        h += `<div class="lab-sub">Tự kiểm tra — tick khi bạn tận mắt thấy điều này</div>
      <div class="lab-progress-hint"><span id="labTickInfo-${n}"></span></div>`;
        lab.checklist.forEach((c, i) => {
            h += `<label class="lab-check" data-lcheck="${i}"><input type="checkbox" data-lc="${i}"/><span>${rich(c)}</span></label>`;
        });
    }
    if (lab.cleanup?.length) {
        h += `<div class="lab-cleanup"><h4>🧹 Dọn dẹp sau lab (nên làm — tránh tiền chạy ngầm)</h4>
      <ol>${lab.cleanup.map(c => `<li>${rich(c)}</li>`).join('')}</ol></div>`;
    }
    return h + `</div>`;
}

function openDay(n) {
    const d = DAYS.find(x => x.day === n);
    if (!d) return;
    location.hash = 'day-' + n;
    $('#viewOverview').classList.add('hidden');
    $('#viewSearch').classList.add('hidden');
    const v = $('#viewDay');
    v.classList.remove('hidden');
    const p = phaseOf(d);
    $('#topbarTitle').textContent = `Ngày ${String(n).padStart(2, '0')} · ${stripEmoji(d.title)}`;

    let html = `<div class="day-hero">
    <div class="day-crumb">
      <span class="chip chip-phase" style="color:${p.color};border-color:${p.color}">GĐ ${p.id} · ${esc(p.name)}${p.weight ? ' · ' + p.weight : ''}</span>
      <span class="chip chip-type-${d.type}">${typeLabel[d.type]}</span>
      <span class="chip" style="color:var(--faint);border-color:var(--line)">NGÀY ${String(n).padStart(2, '0')}/60</span>
    </div>
    <h1>${esc(d.title)}</h1>
    <p class="day-summary">${esc(d.summary)}</p>
  </div>`;

    if (d.goals?.length) html += `<div class="card"><h2><span class="h-ico">🎯</span>Mục tiêu hôm nay</h2>
    <ul class="goals-list">${d.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>`;

    (d.sections || []).forEach(s => {
        html += `<div class="card"><h2>${esc(s.h)}</h2>`;
        (s.body || []).forEach(b => html += `<p>${rich(b)}</p>`);
        if (s.table) html += renderTable(s.table);
        (s.body2 || []).forEach(b => html += `<p>${rich(b)}</p>`);
        html += `</div>`;
    });

    if (d.type === 'quiz' && d.quiz) {
        html += `<div class="card"><h2><span class="h-ico">🔁</span>Tự trả lời trước — bấm chọn đáp án để kiểm tra</h2>
      <p style="color:var(--dim);font-size:13.5px">Điểm của bạn được tính ở cuối. Sai câu nào, mở lại ngày tương ứng học nhé.</p></div>`;
        html += d.quiz.map((q, qi) => `<div class="quiz-card" data-qi="${qi}">
      <div class="quiz-q"><span class="q-num">CÂU ${qi + 1}/${d.quiz.length}</span>${rich(q.q)}</div>
      <div class="quiz-opts">${q.opts.map((o, oi) => `<button class="quiz-opt" data-oi="${oi}">${String.fromCharCode(65 + oi)}. ${rich(o)}</button>`).join('')}</div>
      <div class="quiz-why hidden">${rich(q.why)}</div>
    </div>`).join('');
        html += `<div class="card quiz-score hidden" id="quizScore"></div>`;
    }

    if (d.commands?.length) html += `<div class="card"><h2><span class="h-ico">⌨</span>Lệnh & cấu hình mẫu</h2>${renderCommands(d.commands)}</div>`;
    if (d.examTips?.length) html += `<div class="card"><h2><span class="h-ico">⚠</span>Bẫy đề thi — nhớ kỹ!</h2>
    <ul class="tips-list">${d.examTips.map(t => `<li>${rich(t)}</li>`).join('')}</ul></div>`;
    html += renderLab(d, n);
    if (d.links?.length) html += `<div class="card"><h2><span class="h-ico">📚</span>Đọc thêm (Microsoft Learn)</h2>
    <ul class="links-list">${d.links.map(l => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join('')}</ul></div>`;

    html += `<div class="day-foot">
    <button class="btn-done ${done.has(n) ? 'is-done' : ''}" id="btnDone">${done.has(n) ? '✓ Đã học xong' : '✓ Đánh dấu đã học'}</button>
    <div class="day-nav-btns">
      ${n > 1 ? `<button class="btn-ghost" data-go="${n - 1}">← Ngày ${n - 1}</button>` : ''}
      ${n < 60 ? `<button class="btn-ghost" data-go="${n + 1}">Ngày ${n + 1} →</button>` : ''}
    </div>
  </div>`;

    v.innerHTML = html;
    window.scrollTo({ top: 0 });

    // wire
    $('#btnDone').addEventListener('click', () => {
        done.has(n) ? done.delete(n) : done.add(n);
        save(); refreshProgress();
        const b = $('#btnDone');
        b.classList.toggle('is-done', done.has(n));
        b.textContent = done.has(n) ? '✓ Đã học xong' : '✓ Đánh dấu đã học';
    });
    v.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => openDay(+b.dataset.go)));
    v.querySelectorAll('.cmd-copy').forEach(b => b.addEventListener('click', async (e) => {
        e.preventDefault();
        const sel = b.dataset.labcmd ? '#' + b.dataset.labcmd : '#cmd-' + b.dataset.cmd;
        const pre = v.querySelector(sel);
        if (!pre) return;
        try { await navigator.clipboard.writeText(pre.textContent); b.textContent = 'đã copy ✓'; }
        catch { b.textContent = 'lỗi'; }
        setTimeout(() => b.textContent = 'copy', 1500);
    }));

    // lab checklist tick + lưu theo ngày
    const labKey = 'az104_lab_' + n;
    const ticked = new Set(JSON.parse(localStorage.getItem(labKey) || '[]'));
    const info = v.querySelector('#labTickInfo-' + n);
    const boxes = [...v.querySelectorAll('.lab-check')];
    const updInfo = () => {
        if (!info) return;
        const c = boxes.filter(b => b.classList.contains('checked')).length;
        info.textContent = boxes.length ? `Đã tick ${c}/${boxes.length} mục — lab chỉ tính là xong khi đủ` : '';
    };
    boxes.forEach(lb => {
        const i = +lb.dataset.lcheck, inp = lb.querySelector('input');
        if (ticked.has(i)) { lb.classList.add('checked'); inp.checked = true; }
        inp.addEventListener('change', () => {
            inp.checked ? ticked.add(i) : ticked.delete(i);
            lb.classList.toggle('checked', inp.checked);
            localStorage.setItem(labKey, JSON.stringify([...ticked]));
            updInfo();
        });
    });
    updInfo();

    // quiz logic
    if (d.type === 'quiz' && d.quiz) {
        let answered = 0, correct = 0;
        v.querySelectorAll('.quiz-card').forEach(card => {
            const qi = +card.dataset.qi, q = d.quiz[qi];
            card.querySelectorAll('.quiz-opt').forEach(btn => btn.addEventListener('click', () => {
                if (card.dataset.locked) return;
                card.dataset.locked = '1';
                const oi = +btn.dataset.oi;
                card.querySelectorAll('.quiz-opt').forEach((b, i) => {
                    b.disabled = true;
                    if (i === q.ok) b.classList.add('correct');
                    else if (i === oi) b.classList.add('wrong');
                });
                card.querySelector('.quiz-why').classList.remove('hidden');
                answered++; if (oi === q.ok) correct++;
                if (answered === d.quiz.length) {
                    const sc = $('#quizScore');
                    sc.classList.remove('hidden');
                    const msg = correct === d.quiz.length ? '🏆 Xuất sắc! Sẵn sàng đi tiếp.' :
                        correct >= d.quiz.length - 1 ? '👍 Ổn áp! Xem lại câu sai rồi đi tiếp.' :
                            '📖 Nên mở lại các ngày tương ứng câu sai để học chắc hơn.';
                    sc.innerHTML = `Kết quả: <span style="color:var(--green)">${correct}/${d.quiz.length}</span> — ${msg}`;
                    sc.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }));
        });
    }

    document.querySelectorAll('.day-item').forEach(li => li.classList.toggle('active', +li.dataset.day === n));
    const grp = document.querySelector(`.phase-group[data-phase="${d.phase}"]`);
    if (grp) grp.classList.remove('collapsed');
    $('#prevDay').disabled = n <= 1;
    $('#nextDay').disabled = n >= 60;
    $('#prevDay').onclick = () => n > 1 && openDay(n - 1);
    $('#nextDay').onclick = () => n < 60 && openDay(n + 1);
}

function openOverview() {
    location.hash = '';
    $('#viewDay').classList.add('hidden');
    $('#viewSearch').classList.add('hidden');
    $('#viewOverview').classList.remove('hidden');
    $('#topbarTitle').textContent = 'Tổng quan lộ trình';
    document.querySelectorAll('.day-item').forEach(li => li.classList.remove('active'));
    buildOverview();
    window.scrollTo({ top: 0 });
}

/* ---------- search ---------- */
function dayText(d) {
    const parts = [d.title, d.summary, ...(d.goals || []), ...(d.examTips || [])];
    (d.sections || []).forEach(s => { parts.push(s.h, ...(s.body || []), ...(s.body2 || [])); if (s.table) parts.push(...s.table.head, ...s.table.rows.flat()); });
    (d.commands || []).forEach(c => parts.push(c.label, c.code));
    if (d.lab) {
        parts.push(d.lab.title, d.lab.intro || '', ...(d.lab.prereq || []), ...(d.lab.cleanup || []), ...(d.lab.checklist || []));
        (d.lab.tasks || []).forEach(t => parts.push(t.t, t.desc || '', ...(t.do || []), ...(t.cmds || []).map(c => c.label + ' ' + c.code), t.expect || '', t.warn || ''));
        (d.lab.steps || []).forEach(s => parts.push(s));
    }
    return parts.join(' \n ').replace(/<[^>]+>/g, '');
}
function doSearch(qRaw) {
    const q = qRaw.trim().toLowerCase();
    if (q.length < 2) { if (!$('#viewDay').classList.contains('hidden')) return; openOverview(); return; }
    $('#viewOverview').classList.add('hidden');
    $('#viewDay').classList.add('hidden');
    const v = $('#viewSearch');
    v.classList.remove('hidden');
    $('#topbarTitle').textContent = `Tìm kiếm: "${qRaw.trim()}"`;
    const hits = DAYS.map(d => {
        const text = dayText(d);
        const idx = text.toLowerCase().indexOf(q);
        return idx >= 0 ? { d, idx, text } : null;
    }).filter(Boolean);
    if (!hits.length) { v.innerHTML = `<p class="search-meta">Không tìm thấy "${esc(qRaw)}" — thử từ khác (vd: NSG, SAS, Bicep, backup...)</p>`; return; }
    v.innerHTML = `<p class="search-meta">${hits.length} ngày liên quan đến "<b>${esc(qRaw.trim())}</b>"</p>` + hits.map(({ d, idx, text }) => {
        const s = Math.max(0, idx - 60), frag = text.slice(s, idx + q.length + 90);
        const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
        return `<div class="search-hit" data-day="${d.day}">
      <span class="sh-day">NGÀY ${String(d.day).padStart(2, '0')} · ${esc(phaseOf(d).name)}</span>
      <h4>${esc(d.title)}</h4>
      <p>…${esc(frag).replace(re, '<mark>$1</mark>')}…</p>
    </div>`;
    }).join('');
    v.querySelectorAll('.search-hit').forEach(h => h.addEventListener('click', () => { $('#searchBox').value = ''; openDay(+h.dataset.day); }));
}

/* ---------- boot ---------- */
function closeNavMobile() { document.body.classList.remove('nav-open'); }
$('#menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
$('#overlay').addEventListener('click', closeNavMobile);
$('#searchBox').addEventListener('input', e => doSearch(e.target.value));
$('#resetProgress').addEventListener('click', () => {
    if (confirm('Xoá toàn bộ tiến độ đã đánh dấu?')) { done.clear(); save(); refreshProgress(); buildOverview(); }
});
$('.brand').addEventListener('click', openOverview);
$('.brand').style.cursor = 'pointer';

// banner disclaimer: ẩn nếu người dùng đã đóng trước đó (nhớ lựa chọn)
const banner = $('#disclaimerBanner');
try { if (localStorage.getItem('az104_disclaimer_closed') === '1' && banner) banner.style.display = 'none'; } catch (e) { }
$('#disclaimerClose')?.addEventListener('click', () => {
    if (banner) banner.style.display = 'none';
    try { localStorage.setItem('az104_disclaimer_closed', '1'); } catch (e) { }
});

buildNav();
refreshProgress();
buildOverview();
const m = location.hash.match(/day-(\d+)/);
if (m) openDay(+m[1]); else openOverview();
window.addEventListener('hashchange', () => {
    const mm = location.hash.match(/day-(\d+)/);
    if (mm) openDay(+mm[1]);
});