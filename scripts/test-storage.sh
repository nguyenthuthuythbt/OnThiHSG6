#!/bin/bash
# Thử bản lưu bằng Firebase Storage (Emulator) ở cổng riêng, không đụng bản đang chạy ở cổng 3000.
cd "$(dirname "$0")/.." && source tools/env.sh
export STORAGE_BUCKET=demo-tienganh.appspot.com NEXT_DIST_DIR=.next-test
exec npx -y firebase-tools@15.37.0 emulators:exec --config firebase.storage-test.json --only auth,firestore,storage --project demo-tienganh '
  export APP_ORIGIN=http://localhost:3200 GAME_ORIGIN=http://127.0.0.1:3200 FIREBASE_PROJECT_ID=demo-tienganh
  node_modules/.bin/next dev -p 3200 >/tmp/next-test.log 2>&1 & NP=$!
  for i in $(seq 1 90); do curl -s -o /dev/null localhost:3200/api/me && break; sleep 1; done
  BASE=http://localhost:3200 node e2e/run.mjs; A=$?
  BASE=http://localhost:3200 node e2e/vault-storage.mjs; B=$?
  kill $NP; exit $((A+B))'
