// Đặt lại mật khẩu cho một tài khoản trên Firebase thật. Mật khẩu cô tự gõ (ẩn), không đi qua chat.
// Dùng:  TEACHER_USER=co.giaovien node --env-file=.env.local scripts/reset-password.mjs
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { askHidden as ask } from "./ask-hidden.mjs";
const { FIREBASE_SERVICE_ACCOUNT_JSON: sa, TEACHER_USER: user } = process.env;
if (!sa || !user) { console.error("Thiếu FIREBASE_SERVICE_ACCOUNT_JSON hoặc TEACHER_USER."); process.exit(1); }
const pw = await ask("Mật khẩu mới (ít nhất 10 ký tự): ");
if (pw.length < 10 || pw === "demo1234") { console.error("Mật khẩu cần dài ít nhất 10 ký tự và không dùng mật khẩu demo."); process.exit(1); }
if (pw !== await ask("Gõ lại mật khẩu: ")) { console.error("Hai lần gõ không giống nhau. Chạy lại lệnh."); process.exit(1); }
const app = initializeApp({ credential: cert(JSON.parse(sa)) });
const a = getAuth(app), rec = await a.getUserByEmail(`${user.trim().toLowerCase()}@hs.tienganh.local`);
await a.updateUser(rec.uid, { password: pw }); await a.revokeRefreshTokens(rec.uid);
console.log("Đã đặt lại mật khẩu cho", user, "(các phiên đăng nhập cũ bị đăng xuất).");
