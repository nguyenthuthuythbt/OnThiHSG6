// Tạo tài khoản giáo viên THẬT trên Firebase thật (chạy một lần, trên máy cô, mật khẩu cô tự gõ).
// Dùng:  TEACHER_USER=co.giaovien TEACHER_NAME="Cô Giáo" node --env-file=.env.local scripts/create-teacher.mjs
// Mật khẩu: không đặt TEACHER_PASSWORD thì script hỏi và ẨN khi gõ (không lưu vào lịch sử lệnh), hỏi hai lần để khỏi gõ nhầm.
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { askHidden as ask } from "./ask-hidden.mjs";
const sa = process.env.FIREBASE_SERVICE_ACCOUNT_JSON, projectId = process.env.FIREBASE_PROJECT_ID;
const user = process.env.TEACHER_USER, name = process.env.TEACHER_NAME;
let pw = process.env.TEACHER_PASSWORD;
if (sa && projectId && user && name && !pw) {
  pw = await ask("Mật khẩu mới (ít nhất 10 ký tự): ");
  if (pw !== await ask("Gõ lại mật khẩu: ")) { console.error("Hai lần gõ không giống nhau. Chạy lại lệnh."); process.exit(1); }
}
if (!sa || !projectId || !user || !name || !pw) { console.error("Thiếu biến: FIREBASE_SERVICE_ACCOUNT_JSON, FIREBASE_PROJECT_ID, TEACHER_USER, TEACHER_NAME, TEACHER_PASSWORD."); process.exit(1); }
if (/emulator/i.test(Object.keys(process.env).join())) { console.error("Đang trỏ vào Emulator. Tạo ở Firebase thật thì bỏ các biến *_EMULATOR_HOST."); process.exit(1); }
if (pw.length < 10 || pw === "demo1234") { console.error("Mật khẩu cần dài ít nhất 10 ký tự và không dùng mật khẩu demo."); process.exit(1); }
const username = user.trim().toLowerCase();
if (!/^[a-z0-9._-]{3,40}$/.test(username)) { console.error("Mã tài khoản chỉ gồm chữ thường, số, dấu . _ - (3-40 ký tự)."); process.exit(1); }
const app = initializeApp({ projectId, credential: cert(JSON.parse(sa)) });
const rec = await getAuth(app).createUser({ email: `${username}@hs.tienganh.local`, password: pw, displayName: name });
await getAuth(app).setCustomUserClaims(rec.uid, { role: "teacher" });
await getFirestore(app).collection("users").doc(rec.uid).set({ id: rec.uid, username, role: "teacher", displayName: name, createdAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z") });
console.log("Đã tạo giáo viên:", username);
