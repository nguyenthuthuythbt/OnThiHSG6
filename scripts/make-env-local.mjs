// Dựng tệp .env.local từ tệp khóa JSON của Firebase, KHÔNG in khóa ra màn hình.
// Dùng:  node scripts/make-env-local.mjs "/đường/dẫn/tới/khoa.json" "WEB_API_KEY"
import fs from "node:fs";
import crypto from "node:crypto";
const [file, webKey] = process.argv.slice(2);
if (!file || !webKey) { console.error('Dùng: node scripts/make-env-local.mjs "đường-dẫn-khóa.json" "WEB_API_KEY"'); process.exit(1); }
if (fs.existsSync(".env.local")) { console.error(".env.local đã có. Đổi tên hoặc xóa nó trước (em không ghi đè)."); process.exit(1); }
let sa; try { sa = JSON.parse(fs.readFileSync(file, "utf8")); } catch { console.error("Không đọc được tệp JSON."); process.exit(1); }
if (sa.type !== "service_account" || !sa.private_key || !sa.project_id) { console.error("Đây không phải tệp khóa dịch vụ Firebase."); process.exit(1); }
if (!/^AIza[\w-]{30,}$/.test(webKey)) { console.error("Web API Key trông không đúng (thường bắt đầu bằng AIza)."); process.exit(1); }
const lines = [
  "# Tạo bởi scripts/make-env-local.mjs. KHÔNG đưa lên GitHub (đã nằm trong .gitignore).",
  `FIREBASE_PROJECT_ID=${sa.project_id}`,
  `FIREBASE_WEB_API_KEY=${webKey}`,
  `FIREBASE_SERVICE_ACCOUNT_JSON=${JSON.stringify(sa)}`,
  `SERVER_SECRET=${crypto.randomBytes(32).toString("hex")}`,
  "STORAGE_BUCKET=",
  "APP_ORIGIN=",
  "GAME_ORIGIN=",
  "AI_ENABLED=false", ""];
fs.writeFileSync(".env.local", lines.join("\n"), { mode: 0o600 });
console.log("Đã tạo .env.local cho dự án", sa.project_id, "(khóa không được in ra).");
