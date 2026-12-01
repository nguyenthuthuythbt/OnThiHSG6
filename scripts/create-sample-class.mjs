// Tạo MỘT lớp thử và MỘT học sinh thử trên Firebase thật, gắn vào giáo viên cho trước. Dùng tên giả, không dùng tên học sinh thật.
// Dùng:  TEACHER_USER=co.giaovien STUDENT_USER=hs.thu node --env-file=.env.local scripts/create-sample-class.mjs   (mật khẩu học sinh hỏi ẩn khi chạy)
import crypto from "node:crypto";
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { askHidden as ask } from "./ask-hidden.mjs";
import { parseServiceAccount } from "../src/lib/sa.ts";
const { FIREBASE_SERVICE_ACCOUNT_JSON: sa, TEACHER_USER: tu, STUDENT_USER: su } = process.env;
if (!sa || !tu || !su) { console.error("Thiếu FIREBASE_SERVICE_ACCOUNT_JSON, TEACHER_USER hoặc STUDENT_USER."); process.exit(1); }
if (!/^[a-z0-9._-]{3,30}$/.test(su)) { console.error("Mã học sinh chỉ gồm a-z, 0-9, . _ - (3-30 ký tự)."); process.exit(1); }
const app = initializeApp({ credential: cert(parseServiceAccount(sa)) }), auth = getAuth(app), db = getFirestore(app);
const email = u => `${u}@hs.tienganh.local`, now = () => new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
const teacher = await auth.getUserByEmail(email(tu)).catch(() => null);
if (!teacher) { console.error("Không thấy giáo viên", tu); process.exit(1); }
if (!(await db.collection("users").where("username", "==", su).limit(1).get()).empty) { console.error("Mã học sinh đã tồn tại:", su); process.exit(1); }
const pw = await ask("Mật khẩu cho học sinh thử (ít nhất 8 ký tự): ");
if (pw.length < 8 || pw === "demo1234") { console.error("Mật khẩu quá ngắn hoặc là mật khẩu demo."); process.exit(1); }
if (pw !== await ask("Gõ lại mật khẩu: ")) { console.error("Hai lần gõ không giống nhau."); process.exit(1); }
const rec = await auth.createUser({ email: email(su), password: pw, displayName: "Học sinh thử" });
await auth.setCustomUserClaims(rec.uid, { role: "student" });
await db.collection("users").doc(rec.uid).set({ id: rec.uid, username: su, role: "student", displayName: "Học sinh thử", createdAt: now() });
const cid = "cls_" + crypto.randomBytes(5).toString("hex");
await db.collection("classes").doc(cid).set({ id: cid, name: "Lớp thử", grade: 6, teacherIds: [teacher.uid], studentIds: [rec.uid] });
console.log("Đã tạo lớp 'Lớp thử' (lớp 6) và học sinh", su);
