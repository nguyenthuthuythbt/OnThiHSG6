// Thử Kho riêng + game khi lưu bằng Firebase Storage (Emulator). Chạy qua scripts/test-storage.sh
import assert from "node:assert/strict";
const BASE = process.env.BASE;
class C { constructor() { this.cookie = ""; }
  async call(method, path, body, raw) {
    const r = await fetch(BASE + path, { method, headers: { "X-Requested-With": "fetch", ...(raw ? { "Content-Type": "application/octet-stream" } : { "Content-Type": "application/json" }), ...(this.cookie ? { Cookie: this.cookie } : {}) }, body: raw ? raw : body === undefined ? undefined : JSON.stringify(body) });
    const sc = r.headers.get("set-cookie"); if (sc && sc.startsWith("sid=")) this.cookie = sc.split(";")[0];
    const buf = Buffer.from(await r.arrayBuffer()); let j = null; try { j = JSON.parse(buf.toString()); } catch {}
    return { s: r.status, j, buf, h: r.headers }; }
  async login(u) { const r = await this.call("POST", "/api/login", { username: u, password: "demo1234" }); assert.equal(r.s, 200); return this; } }
await new C().call("POST", "/api/dev/seed", {});
const t = await new C().login("gv.demo"), t2 = await new C().login("gv.khac"), st = await new C().login("hs01");
const big = Buffer.alloc(14 * 1024 * 1024, 7); big.write("%PDF-1.4 test");
const pre = await t.call("POST", "/api/t/vault/upload-url", { name: "bai.pdf", size: big.length });
assert.equal(pre.j.mode, "proxy", "Emulator phải trả mode proxy");
const up = await t.call("PUT", "/api/t/vault/upload?name=bai.pdf&title=Bai%20thu&category=worksheet&grade=6", undefined, big);
assert.equal(up.s, 200, JSON.stringify(up.j)); const id = up.j.item.id;
const get = await t.call("GET", `/api/t/vault/${id}/file`); assert.equal(get.s, 200); assert.equal(get.buf.length, big.length); assert.ok(get.buf.equals(big), "nội dung phải giống hệt"); 
assert.equal(get.h.get("content-type"), "application/pdf");
assert.equal((await t2.call("GET", `/api/t/vault/${id}/file`)).s, 404, "GV khác phải nhận 404");
assert.equal((await st.call("GET", `/api/t/vault/${id}/file`)).s, 403, "HS phải nhận 403");
assert.equal((await new C().call("GET", `/api/t/vault/${id}/file`)).s, 401);
const html = await t.call("PUT", "/api/t/vault/upload?name=g.html", undefined, Buffer.from("<h1>hi</h1>"));
const h = await t.call("GET", `/api/t/vault/${html.j.item.id}/file`); assert.match(h.h.get("content-security-policy") || "", /sandbox/);
assert.equal((await t.call("PUT", "/api/t/vault/upload?name=x.exe", undefined, Buffer.from("x"))).s, 400);
// upload-done: không có tệp → 400; id sai → 400
assert.equal((await t.call("POST", "/api/t/vault/upload-done", { id: "vlt_0123456789", name: "a.pdf" })).s, 400);
assert.equal((await t.call("POST", "/api/t/vault/upload-done", { id: "../x", name: "a.pdf" })).s, 400);
assert.equal((await t.call("POST", `/api/t/vault/${id}/delete`, {})).s, 200);
assert.equal((await t.call("GET", `/api/t/vault/${id}/file`)).s, 404);
console.log("VAULT-STORAGE OK");
