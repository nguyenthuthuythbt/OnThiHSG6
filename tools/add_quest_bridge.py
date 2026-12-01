#!/usr/bin/env python3
"""Gắn "cầu nối điểm" vào các trang Speaking Quest / Writing Quest của cô.
Trang mở TRONG web (có ?po=...) thì điểm gửi thẳng về web (vào tổng điểm, xếp hạng). Mở riêng như trước thì chạy y nguyên và vẫn gửi Google Sheet.
Chạy lại an toàn (trang đã gắn thì bỏ qua).
Dùng:  python3 tools/add_quest_bridge.py <thư mục hoặc file .html> [thêm thư mục khác...]  [--dry]"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SNIP = "<script>" + open(ROOT + "/src/lib/bridge.js.txt", encoding="utf-8").read() + open(ROOT + "/src/lib/quest-hooks.js.txt", encoding="utf-8").read() + "</script>\n"
dry = "--dry" in sys.argv
targets = [a for a in sys.argv[1:] if not a.startswith("--")]
if not targets: sys.exit(__doc__)
files = []
for t in targets:
    t = os.path.expanduser(t)
    if os.path.isfile(t): files.append(t)
    for d, _, fs in os.walk(t):
        if "/.git" in d or "node_modules" in d: continue
        files += [os.path.join(d, f) for f in fs if f.endswith(".html")]
done = skip = 0
for f in files:
    h = open(f, encoding="utf-8").read()
    speaking = "function sendScore(rep, manual)" in h and "function payloadOf(" in h
    writing = "function showResult(r, payload)" in h and "function markText(" in h
    if not (speaking or writing): continue
    if "__bridgeSend" in h: skip += 1; continue
    i = h.rfind("</body>")
    if i < 0: print("bỏ qua (không có </body>):", f); continue
    if not dry: open(f, "w", encoding="utf-8").write(h[:i] + SNIP + h[i:])
    done += 1; print(("[thử] " if dry else "đã gắn: ") + f)
print(f"Xong: gắn {done} trang, đã có sẵn {skip} trang.")
