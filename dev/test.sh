#!/bin/bash
# P=10 などを付けると、別の番号で、もう1つ同時に動かせる（towns.py だけ）
# 2人以上をつなぐテスト： bash dev/test.sh t1.py （まねサーバーを立てるので、本物のデータにはさわらない）
cd "$(dirname "$0")"; node rules.js testworldcode123456 testownerkey123456 > /tmp/r.json && node rt.js
[ -n "$NOMV" ] && node -e "const f='/tmp/r.json',r=require(f);for(const w of Object.values(r.rules.worlds))delete w.mv;require('fs').writeFileSync(f,JSON.stringify(r))" # 新しいルールを貼る前の街
node rules-open.js testownerkey123456 > /tmp/ro.json && node rt-open.js; node -e "const a=require('/tmp/r.json');Object.assign(a.rules.worlds,require('/tmp/ro.json').rules.worlds);require('fs').writeFileSync('/tmp/r2.json',JSON.stringify(a))" # towns.py は、2つの街を1つのまねサーバーに並べる
L=/tmp/mini$P.log; PORT=$((5555+${P:-0})) RULES=/tmp/r2.json node mini.js > $L 2>&1 & M=$!; (cd ..; exec python3 -m http.server $((8124+${P:-0})) >/dev/null 2>&1) & H=$!; sleep 1.5
timeout 300 python3 "tests/$1" "${@:2}" 2>&1 | grep -viE 'agent-proxy|accounts.google|connect_rejected'; echo "ルールで断られた数 $(grep -c DENY $L)"; kill $M $H 2>/dev/null
