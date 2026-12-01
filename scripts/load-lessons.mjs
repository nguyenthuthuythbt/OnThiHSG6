// Nạp bài từ content/lessons.json vào web (đăng nhập bằng tài khoản giáo viên, tạo bài + xuất bản).
// Dùng:  BASE=http://localhost:3000 TEACHER_USER=gv.demo TEACHER_PASSWORD=demo1234 node scripts/load-lessons.mjs [content/lessons.json] [--draft]
// Chạy lại không tạo trùng: bài có cùng tiêu đề + Unit đã tồn tại thì bỏ qua.
import fs from "node:fs";
const BASE = process.env.BASE || "http://localhost:3000", file = process.argv.find(a => a.endsWith(".json")) || "content/lessons.json", draft = process.argv.includes("--draft");
let cookie = "";
const call = async (m, p, b) => {
  const r = await fetch(BASE + p, { method: m, headers: { "Content-Type": "application/json", "X-Requested-With": "fetch", ...(cookie ? { cookie } : {}) }, body: b ? JSON.stringify(b) : undefined });
  const sc = r.headers.getSetCookie?.() || []; if (sc.length) cookie = sc.map(c => c.split(";")[0]).join("; ");
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${m} ${p} → ${r.status} ${j.error || ""}`); return j;
};
const data = JSON.parse(fs.readFileSync(file, "utf8")); const lessons = data.lessons || data;
await call("POST", "/api/login", { username: process.env.TEACHER_USER, password: process.env.TEACHER_PASSWORD });
const have = new Set((await call("GET", "/api/t/lessons")).lessons.map(l => `${l.title}|${l.unit}`));
let made = 0, skipped = 0, failed = 0;
for (const L of lessons) {
  const key = `${L.title}|${L.unit || ""}`;
  if (have.has(key)) { skipped++; continue; }
  try {
    const { lesson } = await call("POST", "/api/t/lessons", { program: "sgk", ...L });
    if (!draft) await call("POST", `/api/t/lessons/${lesson.id}/publish`, {});
    made++; console.log("✔", L.title);
  } catch (e) { failed++; console.error("✘", L.title, "-", e.message); }
}
console.log(`Xong: tạo ${made}, bỏ qua (đã có) ${skipped}, lỗi ${failed}.`);
