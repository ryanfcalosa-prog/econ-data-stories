#!/usr/bin/env bash
# Overnight test loop on the Spark: refresh the code from the branch, make one Short (Muse picks the
# topic), repeat until STOP_AT (local time HH:MM). Results stay in build/night-*/ ; nothing is queued
# or uploaded. Alternates Muse thinking off/on to compare quality. Log: build/night.log
#   nohup bash tools/night_loop.sh 07:45 > /dev/null 2>&1 &
set -uo pipefail
MK="$(cd "$(dirname "$0")/.." && pwd)"
STOP_AT="${1:-07:45}"
BRANCH="claude/project-thread-3hvyts"
export PATH="$MK/.node/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH="$MK/.pw-browsers"
PY="$HOME/shorts-lab/.venv/bin/python"
MODEL="${MODEL:-$(curl -s http://127.0.0.1:8885/v1/models | python3 -c 'import json,sys;print(json.load(sys.stdin)["data"][0]["id"])' 2>/dev/null || echo qwen3.8-27b-sglang)}"
i=0
while [ "$(date +%H:%M)" \< "$STOP_AT" ] || [ "$(date +%H)" -ge 20 ]; do
  i=$((i+1))
  cd "$MK"
  # pick up fixes pushed during the night (keeps .node, .pw-browsers, node_modules, assets pack, build/)
  curl -fsSL "https://codeload.github.com/ryanfcalosa-prog/econ-data-stories/tar.gz/refs/heads/$BRANCH" \
    | tar xz --strip-components=2 --wildcards '*/shorts-lab/*' 2>>build/night.log || true
  node molikit/dump_catalog.js >/dev/null 2>&1
  [ -f STOP ] && break
  THINK=""; [ $((i % 2)) -eq 0 ] && THINK="--think"
  OUT="build/night-$(date +%H%M)-$i"
  echo "=== run $i $(date '+%F %T') $THINK -> $OUT" >> build/night.log
  timeout 45m "$PY" tools/make_short.py "$OUT" --model "$MODEL" $THINK --avoid "$(ls build/night-*/spec.json 2>/dev/null | xargs -r -n1 python3 -c 'import json,sys;print(json.load(open(sys.argv[1])).get("title",""))' | tr '\n' ';')" >> build/night.log 2>&1
  echo "=== run $i exit $? $(date '+%T')" >> build/night.log
  python3 - "$OUT" >> build/night.log 2>&1 <<'PY'
import json, sys
r = json.load(open(sys.argv[1] + "/report.json"))
s = {}
try: s = json.load(open(sys.argv[1] + "/spec.json"))
except Exception: pass
print("RESULT", json.dumps({"out": sys.argv[1], "ok": r.get("ok"), "title": s.get("title"), "held": r.get("held_because"), "stages": r.get("stages"), "problems": r.get("problems", [])[:6]}))
PY
done
echo "night loop finished $(date '+%F %T')" >> build/night.log
