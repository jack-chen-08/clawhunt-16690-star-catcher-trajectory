#!/usr/bin/env bash
# 轨迹件 + 工程快照自检；末行固定输出 RESULT: PASS|FAIL。
set -uo pipefail
cd "$(dirname "$0")"
rc=0

echo "== 1/3 轨迹结构检查（verify_traj.py）=="
python3 tools/verify_traj.py > /tmp/vt_out.txt 2>&1 || rc=1
tail -4 /tmp/vt_out.txt | grep -v '^RESULT:' || true

echo "== 2/3 采样帧存在性 + 轨数 =="
python3 - <<'PY' || rc=1
import json, pathlib
cap = pathlib.Path("capture")
tl = json.loads((cap / "timeline.json").read_text())
need = ["video", "video_tsv", "inputs", "states"]
missing = [f"{s['id']}:{k}" for s in tl["sessions"] for k in need if not (cap / s[k]).exists()]
print(f"sessions={len(tl['sessions'])} frames_total={sum(s['frames'] for s in tl['sessions'])} missing={len(missing)}")
assert len(tl["sessions"]) == 3 and not missing
for s in tl["sessions"]:
    assert s["states_count"] == s["frames"] and s["inputs_count"] == s["frames"] - 1, s["id"]
print("ok")
PY

echo "== 3/3 工程快照回归（game/run.sh）=="
( cd game && bash run.sh > /tmp/game_run.txt 2>&1 ) || rc=1
grep -E "^# (tests|pass|fail)|^clears=|^RESULT" /tmp/game_run.txt || tail -20 /tmp/game_run.txt

if [ "$rc" -eq 0 ]; then
  echo "RESULT: PASS"
else
  echo "RESULT: FAIL"
fi
exit "$rc"
