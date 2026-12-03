// Kiểm thử luồng chính + phân quyền trên Next.js + Firebase Emulator.
//  - Có sẵn server:   BASE=http://localhost:3000 node e2e/run.mjs   (cần Emulator đang chạy; sẽ XOÁ & nạp lại dữ liệu demo)
//  - Tự chạy toàn bộ: npm test  (emulators:exec, tự bật Next.js ở cổng 3100; cần tắt Emulator đang mở)
import { spawn } from "node:child_process";
import test from "node:test";
import assert from "node:assert/strict";

let BASE = process.env.BASE, child;
const PORT = 3100;
if (!BASE) {
  BASE = `http://localhost:${PORT}`;
  child = spawn("node_modules/.bin/next", ["dev", "-p", String(PORT)], {
    env: { ...process.env, APP_ORIGIN: BASE, GAME_ORIGIN: `http://127.0.0.1:${PORT}`, FIREBASE_PROJECT_ID: "demo-tienganh" }, stdio: "ignore" });
  for (let i = 0; i < 90; i++) { try { await fetch(BASE + "/api/me"); break; } catch { await new Promise(r => setTimeout(r, 1000)); } }
}
const GAME = BASE.replace("localhost", "127.0.0.1");

class Client {
  constructor(base = BASE) { this.base = base; this.cookie = ""; }
  async call(method, path, body, headers = {}) {
    const r = await fetch(this.base + path, { method, redirect: "manual", headers: { "X-Requested-With": "fetch", "Content-Type": "application/json", ...(this.cookie ? { Cookie: this.cookie } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body) });
    const sc = r.headers.get("set-cookie");
    if (sc && sc.startsWith("sid=") && !sc.includes("Max-Age=0")) this.cookie = sc.split(";")[0];
    const buf = Buffer.from(await r.arrayBuffer()); let j = null;
    try { j = JSON.parse(buf.toString()); } catch {}
    return { s: r.status, j, buf, h: r.headers };
  }
  async login(u, p = "demo1234") { const r = await this.call("POST", "/api/login", { username: u, password: p }); assert.equal(r.s, 200, JSON.stringify(r.j)); return this; }
}
const asg = async (c, part) => (await c.call("GET", "/api/s/assignments")).j.assignments.find(a => a.title.includes(part));

test.before(async () => { const r = await new Client().call("POST", "/api/dev/seed", {}); assert.equal(r.s, 200, "seed: " + JSON.stringify(r.j)); });
test.after(() => { child?.kill(); setTimeout(() => process.exit(), 300); });

test("đăng nhập, chưa đăng nhập, CSRF, học sinh không vào API giáo viên", async () => {
  assert.equal((await new Client().call("POST", "/api/login", { username: "hs01", password: "sai" })).s, 401);
  assert.equal((await new Client().call("GET", "/api/s/assignments")).s, 401);
  const st = await new Client().login("hs01");
  assert.equal((await st.call("GET", "/api/t/report")).s, 403);
  assert.equal((await st.call("POST", "/api/login", { username: "hs01", password: "demo1234" }, { "X-Requested-With": "" })).s, 403);
});

test("cách ly học sinh/lớp", async () => {
  const a1 = await new Client().login("hs01"), a7 = await new Client().login("hs07");
  const A = await asg(a1, "Từ vựng");
  assert.equal((await a7.call("POST", "/api/attempts/start", { assignmentId: A.id })).s, 403);
  assert.equal((await a7.call("GET", "/api/s/assignments")).j.assignments.length, 0);
  const aid = (await a1.call("POST", "/api/attempts/start", { assignmentId: A.id })).j.attempt.id;
  assert.equal((await a7.call("GET", "/api/attempts/" + aid)).s, 404);
  assert.equal((await a7.call("POST", `/api/attempts/${aid}/submit`, { submitId: "x", answers: {} })).s, 404);
});

test("phạm vi giáo viên", async () => {
  const t1 = await new Client().login("gv.demo"), t2 = await new Client().login("gv.khac");
  const r1 = (await t1.call("GET", "/api/t/report")).j, r2 = (await t2.call("GET", "/api/t/report")).j;
  assert.equal(r2.summary.assigned, 0); assert.ok(r1.summary.assigned > 0);
  const aid = r1.rows.find(x => x.attemptId).attemptId;
  assert.equal((await t2.call("GET", "/api/t/attempts/" + aid)).s, 404);
  assert.equal((await t2.call("POST", `/api/t/attempts/${aid}/grade`, { score: 1 })).s, 404);
  assert.equal((await t2.call("POST", "/api/t/assignments", { lessonId: "sgk6-u4-vocab", classId: "cls_6a7", dueAt: "2099-01-01T10:00" })).s, 403);
});

test("trắc nghiệm: không lộ đáp án, nộp idempotent, hết lượt", async () => {
  const c = await new Client().login("hs05"), A = await asg(c, "Từ vựng");
  const at = (await c.call("POST", "/api/attempts/start", { assignmentId: A.id })).j.attempt;
  assert.ok(!JSON.stringify(at.content).includes('"answer"'));
  const body = { submitId: "sub-test-1", answers: { 0: 0, 1: 1, 2: 1, 3: 0, 4: "temple", 5: "quiet" } };
  const r = await c.call("POST", `/api/attempts/${at.id}/submit`, body);
  assert.equal(r.s, 200); assert.equal(r.j.submission.score, 6);
  assert.equal((await c.call("POST", `/api/attempts/${at.id}/submit`, body)).j.duplicate, true);
  assert.equal((await c.call("POST", `/api/attempts/${at.id}/submit`, { ...body, submitId: "other" })).s, 409);
  const h = (await c.call("GET", "/api/s/history")).j.history;
  assert.equal(h.filter(x => x.lesson.startsWith("Unit 4 – Vocab")).length, 1);
});

test("quá hạn: nộp muộn có nhãn, hết lượt, tắt nộp muộn thì chặn", async () => {
  const c = await new Client().login("hs06"), A = await asg(c, "Ghép cặp");
  assert.equal(A.overdue, true);
  const at = (await c.call("POST", "/api/attempts/start", { assignmentId: A.id })).j.attempt;
  const pairs = { cat: "con mèo", dog: "con chó", bird: "con chim", fish: "con cá", horse: "con ngựa" };
  const r = await c.call("POST", `/api/attempts/${at.id}/submit`, { submitId: "late-1", answers: { pairs } });
  assert.equal(r.j.submission.late, true); assert.equal(r.j.submission.score, 5);
  assert.equal((await c.call("POST", "/api/attempts/start", { assignmentId: A.id })).s, 403);
});

test("bài nháp không mở được; không giao bài chưa xuất bản; kiểm tra đầu vào", async () => {
  const c = await new Client().login("hs01"), t = await new Client().login("gv.demo");
  const r = await t.call("POST", "/api/t/lessons", { kind: "quiz", title: "Nháp thử", content: { items: [{ type: "mcq", q: "x?", options: ["a", "b"], answer: 0 }] } });
  const lid = r.j.lesson.id;
  assert.equal((await c.call("POST", "/api/attempts/start", { lessonId: lid })).s, 404);
  assert.equal((await t.call("POST", "/api/t/assignments", { lessonId: lid, classId: "cls_6a7", dueAt: "2099-01-01T10:00" })).s, 400);
  assert.equal((await t.call("POST", "/api/t/lessons", { kind: "quiz", title: "lỗi", content: { items: [{ type: "mcq", q: "x", options: ["a"], answer: 5 }] } })).s, 400);
});

test("bài viết: chờ chấm, chấm tay, sửa điểm cần lý do + dấu vết", async () => {
  const c = await new Client().login("hs05"), t = await new Client().login("gv.demo"), A = await asg(c, "Viết về");
  const at = (await c.call("POST", "/api/attempts/start", { assignmentId: A.id })).j.attempt;
  const r = await c.call("POST", `/api/attempts/${at.id}/submit`, { submitId: "w1", answers: { text: "My home is near a park. It is quiet." } });
  assert.equal(r.j.submission.gradeState, "pending");
  assert.ok((await t.call("GET", "/api/t/grading")).j.pending.some(p => p.id === at.id));
  assert.ok((await t.call("GET", "/api/t/report?assignmentId=" + A.id)).j.summary.pending >= 1);
  const g = b => t.call("POST", `/api/t/attempts/${at.id}/grade`, b);
  assert.equal((await g({ score: 99 })).s, 400);
  assert.equal((await g({ score: 7, comment: "Tốt" })).s, 200);
  assert.equal((await g({ score: 8 })).s, 400);
  assert.equal((await g({ score: 8, reason: "Cộng thêm ý" })).s, 200);
  assert.equal((await t.call("GET", "/api/t/attempts/" + at.id)).j.audit.length, 2);
});

test("báo cáo và CSV", async () => {
  const t = await new Client().login("gv.demo"), r = (await t.call("GET", "/api/t/report?method=last")).j, s = r.summary;
  assert.equal(s.assigned, r.rows.length);
  assert.equal(s.not_started + s.in_progress + s.submitted, s.assigned);
  assert.equal(s.submitRate, Math.round(1000 * s.submitted / s.assigned) / 10);
  assert.ok(r.rows.every(x => x.pct == null || (x.pct >= 0 && x.pct <= 100)));
  const csv = await t.call("GET", "/api/t/report.csv");
  assert.equal(csv.buf.subarray(0, 3).toString("hex"), "efbbbf"); assert.ok(csv.buf.toString().includes("Học sinh Mẫu"));
  assert.equal((await new Client().call("GET", "/api/t/report.csv")).s, 401);
  assert.equal((await t.call("GET", "/api/t/report?method=best")).j.method, "best");
});

test("game host: origin riêng, cần token, CSP, chống ../", async () => {
  const g = new Client(GAME);
  assert.equal((await g.call("GET", "/g/x/index.html")).s, 403);
  assert.equal((await g.call("GET", "/")).s, 403);                         // origin game không phục vụ trang chính
  assert.equal((await g.call("GET", "/api/me")).s, 403);                   // và không có API
  assert.equal((await new Client().call("GET", "/g/x/index.html")).s, 404); // origin trang chính không phục vụ /g
  const c = await new Client().login("hs01"), A = await asg(c, "Game nghe");
  const at = (await c.call("POST", "/api/attempts/start", { assignmentId: A.id })).j.attempt, u = new URL(at.gameUrl);
  assert.equal(u.host, new URL(GAME).host);
  const r = await g.call("GET", u.pathname); assert.equal(r.s, 200);
  const csp = r.h.get("content-security-policy"); assert.ok(csp.includes("connect-src 'none'") && csp.includes("frame-ancestors"));
  assert.ok(r.buf.toString().includes("function cfgGet() { return { url: '', secret: '' };"));  // Google Sheets bị chặn
  const tok = u.pathname.split("/")[2];
  assert.notEqual((await g.call("GET", `/g/${tok}/..%2f..%2f..%2fdata/x`)).s, 200);
  assert.equal((await g.call("GET", `/g/${tok.slice(0, -2)}xx/index.html`)).s, 403);  // sai chữ ký
  assert.equal(r.h.get("set-cookie"), null);
});

test("sự kiện game: kiểm tra dữ liệu, chống trùng, điểm luyện tập", async () => {
  const c = await new Client().login("hs02"), A = await asg(c, "Game nghe");
  const at = (await c.call("POST", "/api/attempts/start", { assignmentId: A.id })).j.attempt, u = `/api/attempts/${at.id}/events`;
  const ev = { submitId: "e1", taskId: "A", level: "A2", score: 5, max: 6, seconds: 40, answers: "1:a" };
  assert.equal((await c.call("POST", u, ev)).s, 200);
  assert.equal((await c.call("POST", u, ev)).j.duplicate, true);
  assert.equal((await c.call("POST", u, { ...ev, submitId: "e2", score: 9 })).s, 400);
  assert.equal((await c.call("POST", u, { ...ev, submitId: "e3", score: "x" })).s, 400);
  await c.call("POST", u, { ...ev, submitId: "e4", taskId: "B", score: 3, max: 4 });
  const h = (await c.call("GET", "/api/s/history")).j.history[0];
  assert.deepEqual([h.score, h.max, h.scoreType], [8, 10, "practice"]);
  assert.equal((await (await new Client().login("hs07")).call("POST", u, { ...ev, submitId: "z" })).s, 404);
});

test("quét imports an toàn khi chạy lại; game tiểu học có mặt", async () => {
  const t = await new Client().login("gv.demo");
  assert.ok(!(await t.call("POST", "/api/t/rescan", {})).j.log.some(e => e.level === "error"));
  const L = (await t.call("GET", "/api/t/lessons")).j.lessons;
  const g = L.find(l => l.id === "lq-g6-u1-my-new-school"); assert.equal(Object.keys(g.versions).length, 1);
  assert.ok(L.filter(l => l.id.startsWith("lq-g")).length >= 6);
});

test("Học với Ohmin: 21 ngày, tiến độ riêng từng học sinh, giáo viên xem được", async () => {
  const a = await new Client().login("hs01"), b = await new Client().login("hs09"), t = await new Client().login("gv.demo");
  const r = (await a.call("GET", "/api/s/ohmin")).j; assert.equal(r.days.length, 21); assert.equal(r.weeks.length, 3);
  assert.equal((await a.call("POST", "/api/s/ohmin/done", { day: 2 })).s, 200);
  assert.equal((await a.call("POST", "/api/s/ohmin/done", { day: 22 })).s, 400);
  assert.equal((await a.call("GET", "/api/s/ohmin")).j.days[1].doneAt != null, true);
  assert.equal((await b.call("GET", "/api/s/ohmin")).j.days[1].doneAt, null);     // không lẫn sang học sinh khác
  const rows = (await t.call("GET", "/api/t/ohmin-progress")).j.rows; assert.equal(rows.find(x => x.student.includes("01")).done, 1);
  assert.equal((await a.call("GET", "/api/t/ohmin-progress")).s, 403);
  assert.equal((await new Client().call("GET", "/api/s/ohmin")).s, 401);
  await a.call("POST", "/api/s/ohmin/done", { day: 2, done: false });
});

test("gia hạn và xóa bài giao: đúng quyền, bài hết hạn mở lại được", async () => {
  const t = await new Client().login("gv.demo"), other = await new Client().login("gv.khac"), s = await new Client().login("hs05");
  const lessonId = (await t.call("GET", "/api/t/lessons")).j.lessons.find(l => l.status === "published" && l.kind === "quiz").id;
  const A = (await t.call("POST", "/api/t/assignments", { lessonId, classId: "cls_6a7", title: "Hết hạn - gia hạn", opensAt: "2020-01-01T08:00", dueAt: "2020-01-02T08:00" })).j.assignment;
  assert.equal((await s.call("POST", "/api/attempts/start", { assignmentId: A.id })).s, 403);
  const body = { dueAt: "2099-01-01T10:00" };
  assert.equal((await other.call("POST", `/api/t/assignments/${A.id}/extend`, body)).s, 404);
  assert.equal((await s.call("POST", `/api/t/assignments/${A.id}/extend`, body)).s, 403);
  assert.equal((await t.call("POST", `/api/t/assignments/${A.id}/extend`, { dueAt: "2019-01-01T08:00" })).s, 400);
  assert.equal((await t.call("POST", `/api/t/assignments/${A.id}/extend`, body)).s, 200);
  assert.equal((await s.call("POST", "/api/attempts/start", { assignmentId: A.id })).s, 200);
  assert.equal((await other.call("POST", `/api/t/assignments/${A.id}/delete`)).s, 404);
  assert.equal((await s.call("POST", `/api/t/assignments/${A.id}/delete`)).s, 403);
  assert.equal((await t.call("POST", `/api/t/assignments/${A.id}/delete`)).s, 200);
  assert.ok(!(await s.call("GET", "/api/s/assignments")).j.assignments.some(a => a.id === A.id));
});

test("bài ôn HSG: vào lại cùng một lượt, điểm giữ lần làm đầu", async () => {
  const t = await new Client().login("gv.demo"), s = await new Client().login("hs05");
  const L = (await t.call("POST", "/api/t/lessons/link", { title: "HSG thử vào lại", url: "http://localhost:3000/web/hsg6/s1.html", skill: "grammar", bridge: true })).j.lesson;
  const A = (await t.call("POST", "/api/t/assignments", { lessonId: L.id, classId: "cls_6a7", title: "HSG vào lại", dueAt: "2099-01-01T10:00", maxAttempts: 1 })).j.assignment;
  const start = async () => (await s.call("POST", "/api/attempts/start", { assignmentId: A.id }));
  const first = await start(); assert.equal(first.s, 200);
  const id = first.j.attempt.id;
  const send = (submitId, taskId, score) => s.call("POST", `/api/attempts/${id}/events`, { submitId, taskId, level: "A", score, max: 10 });
  assert.equal((await send("e1", "T1", 4)).s, 200);
  const again = await start(); assert.equal(again.s, 200); assert.equal(again.j.attempt.id, id);      // thoát ra vào lại: đúng lượt cũ
  await new Promise(r => setTimeout(r, 1100));
  assert.equal((await send("e2", "T1", 10)).s, 200);                                                 // làm lại phần 1: không nâng điểm
  assert.equal((await send("e3", "T2", 8)).s, 200);                                                  // làm tiếp phần 2: được cộng
  const row = (await t.call("GET", "/api/t/report?assignmentId=" + A.id)).j.rows.find(x => x.attemptId);
  assert.equal(row.score, 12); assert.equal(row.max, 20);
  const mine = (await s.call("GET", "/api/s/assignments")).j.assignments.find(a => a.id === A.id);
  assert.equal(mine.canStart, true); assert.equal(mine.resume, true);
  await t.call("POST", `/api/t/assignments/${A.id}/delete`);
});
