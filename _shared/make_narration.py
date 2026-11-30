# -*- coding: utf-8 -*-
"""Sinh narration.json từ SUBS trong anim.js + lời thoại TTS riêng (nếu có).

Usage: python _shared/make_narration.py <day_folder> <video_name>
- Đọc SUBS = [[start, end, 'text'], ...] từ anim.js.
- Nếu folder có tts_lines.json (list 16 câu override) thì dùng thay text SUBS.
- next = start câu sau - 0.1 (câu cuối: total - 0.2).
"""
import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

day = Path(sys.argv[1])
video = sys.argv[2]
src = (day / "anim.js").read_text(encoding="utf-8")
m = re.search(r"const SUBS = \[(.*?)\];", src, re.S)
rows = re.findall(r"\[\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*'((?:[^'\\]|\\.)*)'\s*\]", m.group(1))
subs = [(float(a), float(b), t.replace("\\'", "'")) for a, b, t in rows]

tts_file = day / "tts_lines.json"
tts = json.loads(tts_file.read_text(encoding="utf-8")) if tts_file.exists() else None
if tts:
    assert len(tts) == len(subs), f"tts_lines {len(tts)} != SUBS {len(subs)}"

lines = []
for i, (a, b, text) in enumerate(subs):
    nxt = subs[i + 1][0] - 0.1 if i + 1 < len(subs) else 63.8
    lines.append({"start": a, "next": round(nxt, 2), "text": tts[i] if tts else text})

cfg = {
    "video_in": f"{video}.mp4",
    "video_out": f"{video}_thuyet_minh.mp4",
    "total": 64.0,
    "voice": "longanlufeng",
    "model": "qwen-audio-3.0-tts-plus",
    "instruction": "Hãy nói bằng tiếng Việt như đang trò chuyện thân mật với bạn bè, giọng nam trẻ trung ấm áp, vui vẻ tự nhiên, tốc độ vừa phải, nhấn nhẹ các con số.",
    "lines": lines,
}
(day / "narration.json").write_text(json.dumps(cfg, ensure_ascii=False, indent=4), encoding="utf-8")
print(f"OK {day}/narration.json — {len(lines)} câu")