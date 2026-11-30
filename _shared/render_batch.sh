#!/usr/bin/env bash
# Render + TTS hàng loạt giai đoạn 1. Chạy từ workspace root.
set -u
SKILL=~/.copilot/skills/canvas-video/scripts
PY=.venv/Scripts/python.exe
export AI_CHAT_API_KEY=$(powershell -NoProfile -Command "[Environment]::GetEnvironmentVariable('AI_CHAT_API_KEY','Machine')")

declare -A DAYS=(
  [day04_entra_users]=day04
  [day05_groups]=day05
  [day06_license_sspr]=day06
  [day07_quiz_entra]=day07
  [day08_rbac_basics]=day08
  [day09_rbac_advanced]=day09
  [day10_management_groups]=day10
  [day11_resource_groups]=day11
  [day12_azure_policy]=day12
  [day13_locks_tags]=day13
  [day14_cost_management]=day14
  [day15_quiz_governance]=day15
)

for d in day04_entra_users day05_groups day06_license_sspr day07_quiz_entra day08_rbac_basics day09_rbac_advanced day10_management_groups day11_resource_groups day12_azure_policy day13_locks_tags day14_cost_management day15_quiz_governance; do
  v=${DAYS[$d]}
  echo "===== $d ====="
  node "$SKILL/record.js" --dir "$d" --out "$v.mp4" 2>&1 | tail -1
  mv "$v.mp4" "$d/$v.mp4"
  "$PY" "$SKILL/narration.py" "$d/narration.json" 2>&1 | grep -E "vượt|XONG" || true
  rm -rf "$d/.frames"
done
echo "ALL DONE"