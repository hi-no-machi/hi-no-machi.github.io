#!/bin/bash
# P=10 などを付けると、別の番号で、もう1つ同時に動かせる（guard.py、names.py、login.py など）。OLDRULE=1 で、守りのルールを貼る前の街（rules-old.js）
# 2人以上をつなぐテスト： bash dev/test.sh t1.py （まねサーバーを立てるので、本物のデータにはさわらない）
cd "$(dirname "$0")"; R=/tmp/rs$P.json; node rules.js testworldcode123456 testownerkey123456 > /tmp/r.json && node rt.js && node rt-guard.js; cp /tmp/r.json $R; [ -n "$OLDRULE" ] && node rules-old.js testworldcode123456 testownerkey123456 > $R
[ -n "$NOMV" ] && node -e "const f=process.argv[1],r=require(f);for(const w of Object.values(r.rules.worlds))delete w.mv;require('fs').writeFileSync(f,JSON.stringify(r))" $R # mv のルールがない街
L=/tmp/mini$P.log; PORT=$((5555+${P:-0})) RULES=$R node mini.js > $L 2>&1 & M=$!; (cd ..; exec python3 -m http.server $((8124+${P:-0})) >/dev/null 2>&1) & H=$!; sleep 1.5
MINI=$M timeout 300 python3 "tests/$1" "${@:2}" 2>&1 | grep --line-buffered -viE 'agent-proxy|accounts.google|connect_rejected'; echo "ルールで断られた数 $(grep -c DENY $L)"; kill $M $H 2>/dev/null
