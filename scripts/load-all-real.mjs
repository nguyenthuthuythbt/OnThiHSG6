// Nạp TẤT CẢ trang bài (Unit 1-15, Ôn tập, Đề) vào Kho bài của web THẬT. Hỏi mật khẩu giáo viên một lần (ẩn khi gõ).
// Dùng:  BASE=https://ten-web.vercel.app TEACHER_USER=co.thuy node scripts/load-all-real.mjs
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { askHidden } from "./ask-hidden.mjs";
const BASE = process.env.BASE, user = process.env.TEACHER_USER;
if (!BASE || !user || /localhost|127\.0\.0\.1/.test(BASE)) { console.error("Cần BASE là địa chỉ web thật và TEACHER_USER."); process.exit(1); }
const password = await askHidden("Mật khẩu giáo viên: ");
const files = fs.readdirSync("content").filter(f => /^stages(-u.+)?\.json$/.test(f))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
let fail = 0;
for (const f of files) {
  console.log("\n== " + f);
  const r = spawnSync(process.execPath, ["scripts/add-pages.mjs", "content/" + f], { stdio: "inherit", env: { ...process.env, TEACHER_PASSWORD: password } });
  if (r.status !== 0) { fail++; console.error("Lỗi ở " + f); if (fail >= 2) break; }
}
console.log(fail ? "\nCó lỗi, xem phía trên." : "\nXong tất cả.");
