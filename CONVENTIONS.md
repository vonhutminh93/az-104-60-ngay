# CONVENTIONS — quy trình sản xuất 1 video mỗi ngày

> **Định dạng chốt (2026-11-29):** video ngắn **45–70s, CÓ lồng tiếng TTS** + phụ đề.
> Video dài (10–15 phút) tạm bỏ qua. Quy trình đủ 6 bước bên dưới áp dụng cho mọi ngày.

## GIAI ĐOẠN 1+ (Day 04 trở đi): dùng shared dark theme

- `_shared/theme.js` — dark dashboard theme (nền navy, thẻ glow, grid chấm,
  progress đỉnh, số ngày ghost). index.html load theme TRƯỚC anim.js.
- anim.js mỗi ngày chỉ cần khai: `EP` (day/title/sub), `SCENES`, `SUBS`, `drawScene(t)`.
  Helpers có sẵn: glowPanel, chip, person, lockIcon, resIcon + bộ cũ (rr/txt/arrow...).
- `_shared/make_narration.py <folder> <video_name>` — sinh narration.json từ SUBS;
  lời thoại TTS riêng đặt trong `tts_lines.json` (cùng số câu với SUBS).
- `_shared/render_batch.sh` — render + TTS hàng loạt nhiều ngày.
- Quiz days (07/15): 5 câu, mỗi câu ~11s (cửa sổ hỏi 8.5s + đáp án 2.5s), cảnh kết 7s.

## 1. Tạo folder ngày mới

```bash
DAY=day02_cloud_basics   # theo master-plan.md
mkdir -p "$DAY"
cp ~/.copilot/skills/canvas-video/assets/template/{index.html,style.css,anim.js,package.json} "$DAY/"
```

## 2. Viết anim.js

- Sửa `CONFIG` (total ~45–70s, fps 30), `SCENES` (4–6 cảnh, badge góc phải).
- `SUBS`: `[start, end, text]` — phụ đề tiếng Việt **NGẮN GỌN trên hình** (~10–14 từ/câu).
- **Lời thoại TTS ≠ phụ đề**: narration.json nói CHI TIẾT HƠN slide (diễn giải, ví dụ,
  hệ quả kiểu "tức là cứ 4 câu có 1 câu..."), ~14–18 câu/64s, mỗi câu 2–5s.
- Giọng điệu gần gũi: xưng "mình", gọi "bạn", "tụi mình", "nha/nhé/đó".
- **Chỉ phiên âm CHỮ VIẾT TẮT trong text TTS** — từ tiếng Anh thường
  (Azure, cloud, portal, server, Bicep, PowerShell...) để nguyên, TTS tự đọc được.
  Bảng phiên âm chuẩn (chữ viết tắt):
  | Chữ gốc | Phiên âm TTS |
  |---|---|
  | AZ-104 | ây dét một trăm linh bốn |
  | AZ (availability zone) | ây zét |
  | **IaaS / PaaS / SaaS** | **ai át / pét át / sát át** (bắt buộc — TTS đọc sai nặng) |
  | CLI | xi el ai |
  | ARM | A-rờ-mờ |
  | ID (trong Entra ID) | ai đi |
  | RG / rg- | rờ gờ |
  | az (lệnh CLI) | ây dét |
  | New-AzResourceGroup | New Az ResourceGroup (tách chữ, Az đọc ây dét) |
- Phiên âm đọc dài hơn chữ gốc → rút gọn phần khác của câu để không tràn cửa sổ.
- KHÔNG nhắc chuyện "dựng video chia sẻ lại" trong nội dung video — đó là plan riêng của user.
- `drawScene(t)` deterministic theo `t` — RNG seed 1 lần, không `Math.random()` mỗi frame.
- Đổi title header theo ngày: `DAY NN · CHỦ ĐỀ` + dòng phụ.
- Giữ hook `__draw`, `__ready`, `__CONFIG`.
- Callout phải có mốc biến mất `t1` trước khi sang cảnh.

## 3. Duyệt hình

```bash
node ~/.copilot/skills/canvas-video/scripts/preview.js --dir "$DAY" 4 14 27 40 53
```
Mở PNG trong `$DAY/preview/` — kiểm tra: chữ tiếng Việt đủ dấu, không chồng lấn, không cắt chữ.

## 4. Render MP4

```bash
node ~/.copilot/skills/canvas-video/scripts/record.js --dir "$DAY" --out video.mp4
```

## 5. Lồng tiếng (bắt buộc — định dạng chốt)

Tạo `narration.json` — lời thoại MỞ RỘNG từ SUBS (chi tiết hơn slide, giọng gần gũi),
mốc start/next bám theo cửa sổ phụ đề tương ứng:

```json
{ "video_in": "video.mp4", "video_out": "video_thuyet_minh.mp4",
  "voice": "longanlufeng",
  "lines": [ {"start": 0.6, "next": 10.4, "text": "..."} ] }
```

```bash
# key nằm ở env Machine scope — nạp vào bash trước khi chạy:
export AI_CHAT_API_KEY=$(powershell -NoProfile -Command "[Environment]::GetEnvironmentVariable('AI_CHAT_API_KEY','Machine')")
.venv/Scripts/python.exe ~/.copilot/skills/canvas-video/scripts/narration.py "$DAY/narration.json"
```

## 6. Kiểm tra + dọn

- ffprobe duration/streams (dùng `imageio_ffmpeg` binary, không có ffmpeg trong PATH).
- Trích 1–2 frame từ MP4 cuối để xác nhận hình + không lỗi.
- `rm -rf "$DAY/.frames"` (có thể ~200MB).
- Tick checkbox trong README.md.

## Môi trường máy này (đã kiểm chứng 2026-11-29)

- Python 3.12.4 tại `.venv/` (uv), đã cài `imageio-ffmpeg`.
- Node v24.19.0; playwright + deps cài sẵn trong folder skill.
- `AI_CHAT_API_KEY` ở **Machine env scope** (bash không tự thấy — phải export như trên).
- ffmpeg không có trong PATH → scripts tự fallback `imageio_ffmpeg`.
- Giọng TTS đã chốt: **`longanlufeng` (nam)** — dùng cho mọi ngày.
  (`longanlingxin` nữ là phương án dự phòng.)