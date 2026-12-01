// Tạo lại dữ liệu demo (học sinh giả) – chỉ chạy được khi đang bật Firebase Emulator + `npm run dev`.
const base = process.env.APP_ORIGIN || "http://localhost:3000";
const r = await fetch(base + "/api/dev/seed", { method: "POST", headers: { "X-Requested-With": "fetch", "Content-Type": "application/json" }, body: "{}" });
console.log(r.status, await r.text());
