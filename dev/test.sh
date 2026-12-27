#!/bin/bash
# 2人以上をつなぐテスト： bash dev/test.sh t1.py （まねサーバーを立てるので、本物のデータにはさわらない）
cd "$(dirname "$0")"; node rules.js testworldcode123456 testownerkey123456 > /tmp/r.json && node rt.js
node mini.js > /tmp/mini.log 2>&1 & M=$!; (cd ..; exec python3 -m http.server 8124 >/dev/null 2>&1) & H=$!; sleep 1.5
timeout 300 python3 "tests/$1" 2>&1 | grep -viE 'agent-proxy|accounts.google|connect_rejected'; echo "ルールで断られた数 $(grep -c DENY /tmp/mini.log)"; kill $M $H 2>/dev/null
