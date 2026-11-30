# AZ-104 — 60 ngày vừa học vừa chia sẻ (mỗi ngày 1 video)

Hành trình chinh phục chứng chỉ **Microsoft Certified: Azure Administrator Associate (AZ-104)**
theo lộ trình **60 ngày, mỗi ngày 1 video ngắn 45–70s** (canvas animation + thuyết minh tiếng Việt).

> **Định dạng chốt:** video ngắn 45–70s, 4–6 phân cảnh, **CÓ lồng tiếng TTS** + phụ đề.
> Video dài (10–15 phút) tạm bỏ qua. Kiến thức sâu nằm trong ghi chú học + lab;
> video là phần "kể lại" cô đọng nhất.

> Triết lý: **học đến đâu, dạy đến đó** (learn in public). Mỗi video = một khái niệm bạn vừa học,
> được kể lại bằng hình động + giọng đọc. Vừa củng cố kiến thức, vừa xây kênh content.

## Cấu trúc đề thi (Skills measured — cập nhật 17/04/2026)

| # | Domain | Trọng số |
|---|--------|----------|
| 1 | Manage Azure identities and governance | **20–25%** |
| 2 | Implement and manage storage | **15–20%** |
| 3 | Deploy and manage Azure compute resources | **20–25%** |
| 4 | Implement and manage virtual networking | **15–20%** |
| 5 | Monitor and maintain Azure resources | **10–15%** |

- Điểm đậu: **700 / 1000**. Khoảng ~55 câu, ~100 phút (có thể gồm case study).
- Chứng chỉ associate **hết hạn hàng năm** → renew miễn phí online trên Microsoft Learn.
- Nguồn chính thức: <https://learn.microsoft.com/credentials/certifications/resources/study-guides/az-104>
- Practice Assessment (mới): <https://aka.ms/AZ104-PA> · Sandbox: <https://aka.ms/examdemo>

## Lộ trình 60 ngày (6 giai đoạn)

| Giai đoạn | Ngày | Nội dung | Số video |
|-----------|------|----------|----------|
| **0 · Khởi động** | 1–3 | AZ-104 overview, cloud concepts, Portal/CLI/Bicep | 3 |
| **1 · Identity & Governance** | 4–16 | Entra ID, RBAC, Policy, locks, tags, cost | 13 |
| **2 · Storage** | 17–27 | Storage account, SAS, Files, Blob, tiers, AzCopy | 11 |
| **3 · Compute** | 28–41 | ARM/Bicep, VM, VMSS, ACR/ACI/Container Apps, App Service | 14 |
| **4 · Networking** | 42–52 | VNet, NSG, UDR, Bastion, Private Link, DNS, LB/AppGW | 11 |
| **5 · Monitor & Maintain** | 53–58 | Azure Monitor, alerts, Backup, Site Recovery | 6 |
| **6 · Về đích** | 59–60 | Luyện đề, chiến lược thi, tổng kết | 2 |

Chi tiết từng ngày (chủ đề + mục tiêu học + ý tưởng hình động): xem **[master-plan.md](master-plan.md)**.

## Cấu trúc thư mục

```
az_104_video_full/
├── README.md            # file này — tổng quan
├── master-plan.md       # lộ trình 60 ngày chi tiết
├── CONVENTIONS.md       # quy trình sản xuất 1 video (lặp lại mỗi ngày)
├── pyproject.toml       # uv venv Python 3.12
├── .venv/               # đã tạo (imageio-ffmpeg)
└── day01_az104_overview/   # mỗi ngày 1 folder
    ├── index.html  style.css  anim.js  package.json   # copy từ skill template
    ├── narration.json      # lời thoại TTS (sinh từ SUBS)
    ├── preview/            # PNG duyệt hình
    ├── audio/              # wav từng câu
    └── *.mp4               # video thô + video thuyết minh
```

## Sản xuất video (skill `canvas-video`)

Pipeline: canvas 1280×720 → bơm frame theo `t` (Playwright + Edge headless) → MP4 (ffmpeg)
→ **lồng tiếng Việt** (`qwen-audio-3.0-tts-plus`) → mux AAC. Xem **[CONVENTIONS.md](CONVENTIONS.md)**.

```bash
# 1. Duyệt hình vài mốc thời gian
node ~/.copilot/skills/canvas-video/scripts/preview.js --dir day01_az104_overview 4 14 27 40 53
# 2. Render MP4
node ~/.copilot/skills/canvas-video/scripts/record.js --dir day01_az104_overview
# 3. Lồng tiếng (key AI_CHAT_API_KEY ở Machine env — xem CONVENTIONS.md bước 5)
.venv/Scripts/python.exe ~/.copilot/skills/canvas-video/scripts/narration.py day01_az104_overview/narration.json
```

## 🌐 Web học tập chi tiết (`web/`)

**🔗 Online: <https://vonhutminh93.github.io/az-104-60-ngay/>** — mở bằng 4G/mobile được luôn.

Repo GitHub: <https://github.com/vonhutminh93/az-104-60-ngay> (public)
→ mỗi lần `git push` là GitHub Actions tự deploy lại web (workflow `.github/workflows/pages.yml`).

Toàn bộ 60 ngày được viết thành **kiến thức đọc được** (không phải video/animation)
trong một web tĩnh tiếng Việt: `web/index.html` (chạy offline, không cần server).

- **60 bài học chi tiết**: mục tiêu → nội dung + bảng so sánh → lệnh/cấu hình mẫu (copy 1 chạm)
  → ⚠ bẫy đề thi → lab từng bước → link Microsoft Learn
- **7 ngày quiz** (35 câu có giải thích) + **3 lab tổng hợp**
- Theo dõi tiến độ (đánh dấu ✓ đã học, lưu localStorage), tìm kiếm toàn bộ nội dung,
  deep-link `#day-N`, responsive mobile

```bash
# mở web
start web/index.html          # Windows
python -m http.server -d web  # hoặc serve nếu muốn
```

Cấu trúc: `web/data/phase*.js` (nội dung 60 ngày) · `web/app.js` (UI) · `web/style.css` (dark theme).

## Tiến độ

- [x] **Day 01** — AZ-104 là gì? Lộ trình 60 ngày ✅
  → `day01_az104_overview/day01_az104_thuyet_minh.mp4` (64s, giọng nam)
- [x] **Day 02** — Cloud cơ bản: IaaS/PaaS/SaaS & region/AZ ✅
  → `day02_cloud_basics/day02_cloud_thuyet_minh.mp4` (64s, giọng nam)
- [x] **Day 03** — Bộ công cụ admin: Portal/Cloud Shell/CLI/Bicep ✅
  → `day03_admin_tools/day03_tools_thuyet_minh.mp4` (64s, giọng nam)

**Giai đoạn 1 — Identity & Governance** (theme mới: dark dashboard, `_shared/theme.js`):
- [x] Day 04 — Entra ID: tenant/user/guest → `day04_entra_users/day04_thuyet_minh.mp4`
- [x] Day 05 — Groups: assigned vs dynamic → `day05_groups/day05_thuyet_minh.mp4`
- [x] Day 06 — License & SSPR → `day06_license_sspr/day06_thuyet_minh.mp4`
- [x] Day 07 — 🔁 Quiz Entra (5 câu) → `day07_quiz_entra/day07_thuyet_minh.mp4`
- [x] Day 08 — RBAC: bộ ba phân quyền → `day08_rbac_basics/day08_thuyet_minh.mp4`
- [x] Day 09 — Custom role & deny → `day09_rbac_advanced/day09_thuyet_minh.mp4`
- [x] Day 10 — Management groups → `day10_management_groups/day10_thuyet_minh.mp4`
- [x] Day 11 — Resource groups & move → `day11_resource_groups/day11_thuyet_minh.mp4`
- [x] Day 12 — Azure Policy → `day12_azure_policy/day12_thuyet_minh.mp4`
- [x] Day 13 — Locks & tags → `day13_locks_tags/day13_thuyet_minh.mp4`
- [x] Day 14 — Cost management → `day14_cost_management/day14_thuyet_minh.mp4`
- [x] Day 15 — 🔁 Quiz Governance (5 câu) → `day15_quiz_governance/day15_thuyet_minh.mp4`
- [ ] Day 16 — Lab tổng hợp Identity & Governance
- [ ] Day 17 … Day 60 (xem master-plan.md)