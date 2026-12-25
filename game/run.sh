#!/usr/bin/env bash
# 一键自检：逻辑回归 + 无头对局 + 轨迹哈希；末行固定输出 RESULT: PASS|FAIL。
set -uo pipefail
cd "$(dirname "$0")"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
rc=0

echo "== 1/3 node --test tests/ =="
node --test tests/*.test.mjs > "$TMP/tests.log" 2>&1 || rc=1
grep -E "^# (tests|pass|fail|duration_ms)" "$TMP/tests.log" || sed -n '1,80p' "$TMP/tests.log"

echo "== 2/3 node tools/simulate.mjs =="
node tools/simulate.mjs > "$TMP/sim.log" 2>&1 || rc=1
grep -v '^RESULT:' "$TMP/sim.log" || true

echo "== 3/3 node tools/trace.mjs 11 900 =="
node tools/trace.mjs 11 900 > "$TMP/trace.log" 2>&1 || rc=1
grep -v '^RESULT:' "$TMP/trace.log" || true

if [ "$rc" -eq 0 ]; then
  echo "RESULT: PASS"
else
  echo "RESULT: FAIL"
fi
exit "$rc"
