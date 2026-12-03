/** Bảng API (cùng hợp đồng JSON với bản Python để giao diện dùng lại nguyên vẹn). Mọi API kiểm tra quyền ở máy chủ. */
import crypto from "node:crypto";
import { ApiError, Doc, db, auth, nowIso, uid, clean, parseIso, publicUser, audit, getDoc, getMany, sign, signInWithPassword, createSessionCookie, createAccount, SESSION_MS, isEmulator } from "./core";
import * as S from "./services";
import { aiReady, pingAi } from "./ai";
import { scan } from "./imports";
import { seedAll } from "./seed";
import fs from "node:fs";
import path from "node:path";
import ohmin21 from "@/data/ohmin21.json";
import { putObject, sizeOf, streamObject, deleteObject, signedUploadUrl, canDirectUpload, storageReady, STORAGE_OFF_MSG } from "./storage";
import ohminFiles from "@/data/ohmin-files.json";

// Lưu mật khẩu học sinh dạng mã hóa (AES-256-GCM, khóa lấy từ SERVER_SECRET) để cô xem lại khi em quên.
const pwKey = () => crypto.createHash("sha256").update("studentPw:" + (process.env.SERVER_SECRET || "dev-only-secret-change-me")).digest();
function encPw(pw: string) { const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", pwKey(), iv); const ct = Buffer.concat([c.update(pw, "utf8"), c.final()]); return Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64"); }
function decPw(x: string) { try { const b = Buffer.from(x, "base64"), d = crypto.createDecipheriv("aes-256-gcm", pwKey(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"); } catch { return null; } }
async function savePw(id: string, pw: string) { await db.collection("studentPw").doc(id).set({ enc: encPw(pw), at: Date.now() }); }

export type Ctx = { req: Request; url: URL; user: Doc | null; body: Doc; query: Record<string, string>; setCookie?: string; raw?: { type: string; data: BodyInit; headers?: Record<string, string> } };
type Handler = (c: Ctx, p: Record<string, string>) => Promise<Doc | void>;
const routes: { m: string; rx: RegExp; roles?: string[]; fn: Handler }[] = [];
const R = (m: string, pat: string, roles: string[] | undefined, fn: Handler) =>
  routes.push({ m, rx: new RegExp("^" + pat.replace(/<(\w+)>/g, "(?<$1>[^/]+)") + "$"), roles, fn });
const ALL = ["student", "teacher", "admin"], T = ["teacher", "admin"];
const sessionName = "sid";

// ---------- Đăng nhập ----------
R("POST", "/api/login", undefined, async c => {
  const username = clean(c.body.username, 40).toLowerCase();
  const idToken = await signInWithPassword(username, String(c.body.password ?? ""));
  const cookie = await createSessionCookie(idToken);
  const decoded = await auth.verifySessionCookie(cookie);
  const u = await getDoc("users", decoded.uid);
  if (!u) throw new ApiError(401, "Tài khoản chưa có hồ sơ.");
  c.setCookie = `${sessionName}=${cookie}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MS / 1000}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
  return { user: publicUser(u) };
});
R("POST", "/api/logout", undefined, async c => { c.setCookie = `${sessionName}=; Path=/; Max-Age=0`; return { ok: true }; });
// Học sinh tự đổi mật khẩu. Mật khẩu mới vẫn được lưu mã hóa để cô xem lại khi em quên.
R("POST", "/api/me/password", ["student"], async c => {
  const cur = String(c.body.current ?? ""), pw = typeof c.body.password === "string" ? c.body.password.trim() : "";
  if (pw.length < 6) throw new ApiError(400, "Mật khẩu mới cần ít nhất 6 ký tự.");
  if (pw.length > 60) throw new ApiError(400, "Mật khẩu mới quá dài.");
  try { await signInWithPassword(c.user!.username, cur); } catch { throw new ApiError(400, "Mật khẩu hiện tại chưa đúng."); }
  await auth.updateUser(c.user!.id, { password: pw });
  await savePw(c.user!.id, pw);
  await auth.revokeRefreshTokens(c.user!.id);   // đăng xuất các máy khác
  const cookie = await createSessionCookie(await signInWithPassword(c.user!.username, pw));   // giữ phiên cho máy đang đổi
  c.setCookie = `${sessionName}=${cookie}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MS / 1000}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
  await audit(c.user!.id, "student_change_password", {});
  return { ok: true };
});
R("GET", "/api/me", ALL, async c => {
  const cl = c.user!.role === "student" ? (await db.collection("classes").where("studentIds", "array-contains", c.user!.id).get()).docs[0]?.data() : null;
  return { user: publicUser(c.user!), className: cl?.name ?? "", aiEnabled: process.env.AI_ENABLED === "true" };
});

// ---------- Khóa/mở bài trên trang chủ (cô bấm, cả lớp thấy) ----------
const LOCK_KEY = /^(u([1-9]|1[0-5])|r[1-5]|d[1-5])$/;
R("GET", "/api/locks", undefined, async () => {
  const d = (await db.collection("settings").doc("locks").get()).data() as Doc | undefined;
  return { locked: Object.keys(d?.keys || {}).filter(k => d!.keys[k] && LOCK_KEY.test(k)) };
});
R("POST", "/api/t/locks", T, async c => {
  const key = clean(c.body.key, 8), on = !!c.body.locked;
  if (!LOCK_KEY.test(key)) throw new ApiError(400, "Mã bài không đúng.");
  await db.collection("settings").doc("locks").set({ keys: { [key]: on }, at: nowIso() }, { merge: true });
  await audit(c.user!.id, on ? "lock_lesson" : "unlock_lesson", { key });
  return { ok: true, key, locked: on };
});

// ---------- Học sinh ----------
const card = (L: Doc) => ({ id: L.id, title: L.title, program: L.program, grade: L.grade ?? null, book: L.book, unit: L.unit, lessonName: L.lessonName, level: L.level ?? null, skills: L.skills, kind: L.kind, sample: !!L.sample, scoreType: L.scoreType });

R("GET", "/api/s/assignments", ["student"], async c => {
  const u = c.user!, nowS = nowIso();
  const asg = (await db.collection("assignments").where("assignedTo", "array-contains", u.id).get()).docs.map(d => ({ id: d.id, ...d.data() } as Doc));
  const lessons = new Map((await getMany("lessons", [...new Set(asg.map(a => a.lessonId))])).map(l => [l.id, l]));
  const out: Doc[] = [];
  for (const A of asg) {
    if (nowS < A.opensAt) continue;
    const atts = (await db.collection("attempts").where("assignmentId", "==", A.id).where("userId", "==", u.id).get()).docs.map(d => ({ id: d.id, ...d.data() } as Doc)).filter(a => !a.preview);
    const subs = atts.filter(a => a.status === "submitted").sort((x, y) => (x.lastSubmitAt < y.lastSubmitAt ? -1 : 1));
    const last = subs.length ? subs[subs.length - 1].submissions.at(-1) : null;
    const left = A.maxAttempts ? Math.max(0, A.maxAttempts - subs.length) : null, overdue = nowS > A.dueAt;
    const resume = S.resumable(lessons.get(A.lessonId), A.version);   // bài tương tác: vào lại làm tiếp, không tốn thêm lượt
    out.push({ resume, id: A.id, title: A.title, dueAt: A.dueAt, overdue, allowLate: A.allowLate, maxAttempts: A.maxAttempts, attemptsLeft: left, lesson: card(lessons.get(A.lessonId)!),
      state: subs.length ? "submitted" : atts.length ? "in_progress" : "not_started", canStart: (left !== 0 || (resume && atts.length > 0)) && (!overdue || A.allowLate), late: !!(subs.length && subs.at(-1)!.late),
      result: last && A.feedback !== "none" ? { score: last.score ?? null, max: last.max, gradeState: last.gradeState, scoreType: last.scoreType } : null, pending: !!(last && last.gradeState === "pending") });
  }
  out.sort((a, b) => (a.dueAt < b.dueAt ? -1 : a.dueAt > b.dueAt ? 1 : String(a.title).localeCompare(String(b.title), "vi", { numeric: true })));   // cùng hạn: Stage 1, 2, 3… rồi Unit Test
  return { assignments: out };
});
R("GET", "/api/s/catalog", ALL, async c => {
  const snap = await db.collection("lessons").where("status", "==", "published").get();
  return { lessons: snap.docs.map(d => d.data() as Doc).filter(L => L.publishedVersion && (!c.query.program || L.program === c.query.program)).map(card) };
});
R("GET", "/api/s/history", ["student"], async c => {
  const snap = await db.collection("attempts").where("userId", "==", c.user!.id).get();
  const as = snap.docs.map(d => ({ id: d.id, ...d.data() } as Doc)).filter(a => !a.preview && a.status === "submitted");
  const lessons = new Map((await getMany("lessons", [...new Set(as.map(a => a.lessonId))])).map(l => [l.id, l]));
  return { history: as.map(a => { const s = a.submissions.at(-1); return { id: a.id, lesson: lessons.get(a.lessonId)!.title, mode: a.mode, at: a.lastSubmitAt, late: a.late, score: s.score ?? null, max: s.max, gradeState: s.gradeState, scoreType: s.scoreType }; }).sort((x, y) => (x.at < y.at ? 1 : -1)) };
});

function gameUrl(c: Ctx, a: Doc, L: Doc, ver: Doc) {
  const tok = sign({ a: a.id, l: L.id, s: ver.sha, e: Math.floor(Date.now() / 1000) + 3 * 3600 });
  const origin = process.env.GAME_ORIGIN || "http://127.0.0.1:3000";
  return `${origin}/g/${tok}/index.html`;
}
async function attemptView(c: Ctx, a: Doc) {
  const L = (await getDoc("lessons", a.lessonId))!, ver = L.versions[String(a.version)];
  const A = a.assignmentId ? await getDoc("assignments", a.assignmentId) : null;
  const d: Doc = { id: a.id, status: a.status, mode: a.mode, lesson: card(L), assignment: A ? { id: A.id, title: A.title, dueAt: A.dueAt, feedback: A.feedback } : null };
  if (L.kind === "html_game") { if (ver.integration === "postmessage") d.gameUrl = gameUrl(c, a, L, ver); else d.openOnly = true; }
  else if (L.kind === "external") { if (ver.content.bridge) d.bridgeUrl = ver.content.url; else d.externalUrl = ver.content.url; }   // bridge: bài ngoài đã gắn cầu nối điểm, mở trong khung của web
  else d.content = S.publicContent(L, a.version);
  if (a.submissions.length) d.lastSubmission = await submissionView(a, a.submissions.at(-1));
  return d;
}
async function submissionView(a: Doc, s: Doc) {
  const A = a.assignmentId ? await getDoc("assignments", a.assignmentId) : null, fb = A ? A.feedback : "full";
  const o: Doc = { submitId: s.submitId, at: s.at, late: s.late, gradeState: s.gradeState, scoreType: s.scoreType ?? null };
  if (s.gradeState === "graded" && fb !== "none") {
    o.score = s.score; o.max = s.max;
    if (s.comment) o.comment = s.comment;
    if (fb === "full" && s.detail) o.detail = s.detail;
    if (fb === "full" && s.ai) o.ai = s.ai;
    o.scoreType = s.scoreType ?? null;
  }
  if (s.text && ["pending", "graded"].includes(s.gradeState)) o.text = s.text;
  if (s.gradeState === "pending") o.typed = !!s.typed;
  return o;
}
R("POST", "/api/attempts/start", ALL, async c => {
  const a = c.user!.role === "student"
    ? await S.startAttempt(c.user!, { assignmentId: c.body.assignmentId, lessonId: c.body.lessonId })
    : await S.startAttempt(c.user!, { lessonId: c.body.lessonId, previewVersion: c.body.version });
  return { attempt: await attemptView(c, a) };
});
R("GET", "/api/attempts/<aid>", ALL, async (c, p) => ({ attempt: await attemptView(c, await S.attemptFor(c.user!, p.aid)) }));
R("POST", "/api/attempts/<aid>/submit", ALL, async (c, p) => {
  const sid = clean(c.body.submitId, 40);
  if (!sid) throw new ApiError(400, "Thiếu mã nộp.");
  let { a, sub, dup } = await S.submitBuiltin(c.user!, p.aid, sid, c.body.answers || {});
  if (sub.gradeState === "pending") { const g = await S.autoGrade(a.id, sid); if (g) sub = g; }   // Writing/Speaking: máy chấm theo tiêu chí trong skill của cô
  return { ok: true, duplicate: dup, saved: true, attemptId: a.id, submission: await submissionView(a, sub) };
});
R("POST", "/api/attempts/<aid>/regrade", ["student"], async (c, p) => {
  const a = await S.attemptFor(c.user!, p.aid);       // chỉ lượt của chính em
  const cur = a.submissions.at(-1); if (!cur) throw new ApiError(400, "Chưa có bài nộp.");
  const sub = (await S.regrade(a.id)) || cur;
  return { submission: await submissionView(a, sub) };
});
R("POST", "/api/t/regrade-pending", T, async c => {            // mỗi lần gọi chấm 1 bài (để không vượt 60 giây); giao diện gọi lặp lại
  const list = await S.pendingForAi(c.user!);
  if (!list.length) return { tried: 0, done: 0, left: 0 };
  const g = await S.regrade(list[0].id, true), ok = !!g && g.gradeState === "graded";
  return { tried: 1, done: ok ? 1 : 0, left: list.length - (ok ? 1 : 0) };
});
R("POST", "/api/attempts/<aid>/events", ALL, async (c, p) => {
  const { e, dup } = await S.addGameEvent(c.user!, p.aid, c.body);
  return { ok: true, duplicate: dup, late: e.late, saved: true };
});

// ---------- Xếp hạng (học sinh xem vị trí của mình + top 5 cùng lớp) ----------
/** Điểm tốt nhất (tỉ lệ 0–1) của mỗi học sinh trong một bài giao; chỉ tính các bài đã có điểm. */
function bestByStudent(atts: Doc[]): Map<string, { pct: number; score: number; max: number }> {
  const m = new Map<string, { pct: number; score: number; max: number }>();
  for (const a of atts) {
    if (a.preview || a.status !== "submitted") continue;
    for (const s of a.submissions as Doc[]) {
      if (s.gradeState !== "graded" || s.score == null || !s.max) continue;
      const pct = s.score / s.max, cur = m.get(a.userId);
      if (!cur || pct > cur.pct) m.set(a.userId, { pct, score: s.score, max: s.max });
    }
  }
  return m;
}
const compRank = (vals: number[], mine: number) => 1 + vals.filter(v => v > mine + 1e-9).length;   // đồng điểm thì cùng hạng
async function myClass(uid_: string): Promise<Doc | null> {
  const snap = await db.collection("classes").where("studentIds", "array-contains", uid_).get();
  return snap.docs.length ? ({ id: snap.docs[0].id, ...snap.docs[0].data() } as Doc) : null;
}
R("GET", "/api/s/assignments/<aid>/ranking", ["student"], async (c, p) => {
  const A = await getDoc("assignments", p.aid);
  if (!A || !A.assignedTo.includes(c.user!.id)) throw new ApiError(404, "Không thấy bài giao.");
  const atts = (await db.collection("attempts").where("assignmentId", "==", A.id).get()).docs.map(d => ({ id: d.id, ...d.data() } as Doc));
  const best = bestByStudent(atts), me = best.get(c.user!.id);
  const entries = [...best.entries()].sort((x, y) => y[1].pct - x[1].pct);
  const names = new Map((await getMany("users", entries.slice(0, 5).map(e => e[0]))).map(u => [u.id as string, u.displayName as string]));
  const pcts = entries.map(e => e[1].pct);
  const top = entries.slice(0, 5).map(([id, v]) => ({ rank: compRank(pcts, v.pct), name: names.get(id) || "Student", score: Math.round(v.pct * 1000) / 100, you: id === c.user!.id }));
  const done = entries.length;
  return { title: A.title, assigned: A.assignedTo.length, done, top,
    me: me ? { rank: compRank(pcts, me.pct), of: done, score: Math.round(me.pct * 1000) / 100, ahead: Math.round(100 * pcts.filter(v => v < me.pct - 1e-9).length / Math.max(1, done - 1)) } : null };
});
R("GET", "/api/s/leaderboard", ["student"], async c => {
  const k = await myClass(c.user!.id);
  if (!k) return { className: null, top: [], me: null, students: 0 };
  const asg = (await db.collection("assignments").where("classId", "==", k.id).get()).docs.map(d => ({ id: d.id, ...d.data() } as Doc));
  const pts = new Map<string, { points: number; done: number }>(); for (const sid of k.studentIds as string[]) pts.set(sid, { points: 0, done: 0 });
  for (const A of asg) {
    const atts = (await db.collection("attempts").where("assignmentId", "==", A.id).get()).docs.map(d => ({ id: d.id, ...d.data() } as Doc));
    for (const [sid, v] of bestByStudent(atts)) { const t = pts.get(sid); if (t) { t.points += v.pct * 10; t.done += 1; } }   // mỗi bài tối đa 10 điểm
  }
  const rows = [...pts.entries()].map(([id, v]) => ({ id, points: Math.round(v.points * 10) / 10, done: v.done })).sort((x, y) => y.points - x.points);
  const vals = rows.map(r => r.points), meRow = rows.find(r => r.id === c.user!.id)!;
  const names = new Map((await getMany("users", rows.slice(0, 5).map(r => r.id))).map(u => [u.id as string, u.displayName as string]));
  return { className: k.name, students: rows.length, assignments: asg.length,
    top: rows.slice(0, 5).filter(r => r.done > 0).map(r => ({ rank: compRank(vals, r.points), name: names.get(r.id) || "Student", points: r.points, done: r.done, you: r.id === c.user!.id })),
    me: meRow ? { rank: compRank(vals, meRow.points), points: meRow.points, done: meRow.done } : null };
});

// ---------- Giáo viên ----------
const lessonFull = (L: Doc) => ({ ...card(L), status: L.status, latestVersion: L.latestVersion, publishedVersion: L.publishedVersion ?? null, source: L.source ?? null,
  versions: Object.fromEntries(Object.entries(L.versions as Doc).map(([k, v]: [string, Doc]) => { const { content, ...rest } = v; return [k, rest]; })) });

R("GET", "/api/t/classes", T, async c => {
  const cls = await S.teacherClasses(c.user!);
  return { classes: await Promise.all(cls.map(async k => ({ ...k, students: (await getMany("users", k.studentIds)).map(publicUser) }))) };
});
R("POST", "/api/t/classes", T, async c => {
  const name = clean(c.body.name, 20);
  if (!name) throw new ApiError(400, "Cần tên lớp.");
  const k = { id: uid("cls"), name, grade: parseInt(c.body.grade) || 6, teacherIds: [c.user!.id], studentIds: [] };
  await db.collection("classes").doc(k.id).set(k);
  return { class: k };
});
// Xóa lớp (giữ tài khoản học sinh; muốn xóa cả học sinh thì giao diện xóa từng em trước rồi mới gọi API này).
R("POST", "/api/t/classes/<cid>/delete", T, async (c, p) => {
  const k = (await S.teacherClasses(c.user!)).find(x => x.id === p.cid);
  if (!k) throw new ApiError(404, "Không thấy lớp.");
  for (const d of (await db.collection("assignments").where("classId", "==", k.id).get()).docs) await d.ref.delete();
  await db.collection("classes").doc(k.id).delete();
  await audit(c.user!.id, "delete_class", { classId: k.id, name: k.name, n: k.studentIds.length });
  return { ok: true };
});
R("POST", "/api/t/classes/<cid>/import", T, async (c, p) => {
  const k = (await S.teacherClasses(c.user!)).find(x => x.id === p.cid);
  if (!k) throw new ApiError(404, "Không thấy lớp.");
  const created: Doc[] = [], errors: string[] = [];
  const rows = String(c.body.csv ?? "").split(/\r?\n/);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i].split(",").map(x => x.trim());
    if (!row[0] || ["mã", "ma", "username", "mã hs"].includes(row[0].toLowerCase())) continue;
    if (row.length < 2) { errors.push(`Dòng ${i + 1}: cần 'mã tài khoản, họ tên'`); continue; }
    const un = row[0].toLowerCase();
    if (!/^[a-z0-9._-]{3,30}$/.test(un)) { errors.push(`Dòng ${i + 1}: mã '${row[0]}' không hợp lệ (a-z, 0-9, . _ -)`); continue; }
    const pw = row[2] || crypto.randomBytes(5).toString("base64url");
    if (pw.length < 6) { errors.push(`Dòng ${i + 1}: mật khẩu cần ≥ 6 ký tự`); continue; }
    const ex = await db.collection("users").where("username", "==", un).limit(1).get();
    if (!ex.empty) {
      // Tài khoản học sinh đã tạo ở lần nhập trước bị dở dang (chưa vào lớp nào): nhận lại vào lớp này thay vì báo lỗi.
      const old = { id: ex.docs[0].id, ...ex.docs[0].data() } as Doc;
      const inAny = !(await db.collection("classes").where("studentIds", "array-contains", old.id).limit(1).get()).empty;
      if (old.role !== "student" || inAny) { errors.push(`Dòng ${i + 1}: mã '${un}' đã tồn tại`); continue; }
      await auth.updateUser(old.id, { password: pw, displayName: row[1].slice(0, 60) });
      await db.collection("users").doc(old.id).update({ displayName: row[1].slice(0, 60) });
      await savePw(old.id, pw);
      k.studentIds.push(old.id); created.push({ username: un, displayName: row[1].slice(0, 60), password: pw });
      continue;
    }
    const u = await createAccount(un, pw, row[1].slice(0, 60), "student");
    await savePw(u.id, pw);
    k.studentIds.push(u.id); created.push({ username: un, displayName: u.displayName, password: pw });
  }
  await db.collection("classes").doc(k.id).update({ studentIds: k.studentIds });
  await audit(c.user!.id, "import_students", { classId: k.id, n: created.length });
  return { created, errors };
});
R("POST", "/api/t/students/<sid>/reset-password", T, async (c, p) => {
  if (!(await S.canManageStudent(c.user!, p.sid))) throw new ApiError(404, "Không thấy học sinh.");
  // Cô tự đặt mật khẩu mới (ít nhất 6 ký tự), không tự tạo ngẫu nhiên nữa.
  const pw = typeof c.body.password === "string" ? c.body.password.trim() : "";
  if (pw.length < 6) throw new ApiError(400, "Mật khẩu cần ít nhất 6 ký tự.");
  await auth.updateUser(p.sid, { password: pw });
  await savePw(p.sid, pw);   // để cô xem lại khi học sinh quên
  await auth.revokeRefreshTokens(p.sid);                         // đăng xuất mọi phiên cũ
  await audit(c.user!.id, "reset_password", { target: p.sid });
  return { password: pw };
});
R("GET", "/api/t/students/<sid>/password", T, async (c, p) => {
  if (!(await S.canManageStudent(c.user!, p.sid))) throw new ApiError(404, "Không thấy học sinh.");
  const d = await db.collection("studentPw").doc(p.sid).get();
  await audit(c.user!.id, "view_password", { target: p.sid });
  return { password: d.exists && (d.data() as Doc).enc ? decPw((d.data() as Doc).enc) : null };
});
// Chuyển học sinh sang lớp khác (chỉ giữa các lớp cô quản lý). Bài đã giao và bài đã làm vẫn giữ nguyên.
R("POST", "/api/t/students/<sid>/move", T, async (c, p) => {
  if (!(await S.canManageStudent(c.user!, p.sid))) throw new ApiError(404, "Không thấy học sinh.");
  const cls = await S.teacherClasses(c.user!);
  const to = cls.find(k => k.id === c.body.classId);
  if (!to) throw new ApiError(404, "Không thấy lớp đích.");
  for (const k of cls) if (k.id !== to.id && k.studentIds.includes(p.sid)) await db.collection("classes").doc(k.id).update({ studentIds: k.studentIds.filter((x: string) => x !== p.sid) });
  if (!to.studentIds.includes(p.sid)) await db.collection("classes").doc(to.id).update({ studentIds: [...to.studentIds, p.sid] });
  await audit(c.user!.id, "move_student", { target: p.sid, to: to.id });
  return { ok: true };
});
// Xóa hẳn học sinh: tài khoản đăng nhập, mật khẩu lưu, bài đã làm; gỡ khỏi lớp và bài đã giao. Không khôi phục được.
R("POST", "/api/t/students/<sid>/delete", T, async (c, p) => {
  if (!(await S.canManageStudent(c.user!, p.sid))) throw new ApiError(404, "Không thấy học sinh.");
  const u = await getDoc("users", p.sid);
  if (!u || u.role !== "student") throw new ApiError(400, "Chỉ xóa được tài khoản học sinh.");
  for (const k of await S.teacherClasses(c.user!)) if (k.studentIds.includes(p.sid)) await db.collection("classes").doc(k.id).update({ studentIds: k.studentIds.filter((x: string) => x !== p.sid) });
  for (const d of (await db.collection("assignments").where("assignedTo", "array-contains", p.sid).get()).docs) await d.ref.update({ assignedTo: (d.data().assignedTo as string[]).filter(x => x !== p.sid) });
  for (const d of (await db.collection("attempts").where("userId", "==", p.sid).get()).docs) await d.ref.delete();
  await db.collection("studentPw").doc(p.sid).delete();
  await db.collection("users").doc(p.sid).delete();
  try { await auth.deleteUser(p.sid); } catch { /* tài khoản đăng nhập đã mất thì bỏ qua */ }
  await audit(c.user!.id, "delete_student", { target: p.sid, username: u.username });
  return { ok: true };
});
// Tạo sẵn các bài NGHE (link GitHub Pages) thành bài đã xuất bản để cô bấm "Giao bài". Chạy lại an toàn (không tạo trùng).
// Lưu ý: bài mở ở trang ngoài nên web chưa ghi được điểm (xem cầu nối điểm).
R("POST", "/api/t/lessons/from-listening-links", T, async c => {
  const f = path.join(process.cwd(), "imports", "vault-links.json");
  if (!fs.existsSync(f)) throw new ApiError(404, "Chưa có imports/vault-links.json.");
  const list = ((JSON.parse(fs.readFileSync(f, "utf8")).items ?? []) as Doc[]).filter(it => (it.tags || []).some((t: string) => /listening|luyện nghe/i.test(t)) && !/trang chủ/i.test(String(it.title)));
  const bf = path.join(process.cwd(), "imports", "listening-bridge-urls.json");
  const bridged = new Set<string>(fs.existsSync(bf) ? (JSON.parse(fs.readFileSync(bf, "utf8")).urls ?? []) : []);   // bài đã gắn cầu nối (tools/patch_github_listening.py)
  let added = 0, existed = 0, upgraded = 0;
  for (const it of list) {
    let u: URL; try { u = new URL(String(it.url)); } catch { continue; }
    if (!["http:", "https:"].includes(u.protocol)) continue;
    const id = "lnk_" + crypto.createHash("sha1").update(u.href).digest("hex").slice(0, 10), ref = db.collection("lessons").doc(id);
    const have = await ref.get();
    if (have.exists) {
      existed++;
      const L0 = have.data() as Doc, v1 = L0.versions?.["1"];
      if (v1?.content && !!v1.content.bridge !== bridged.has(u.href)) { v1.content.bridge = bridged.has(u.href); await ref.set(L0); upgraded++; }
      continue;
    }
    const tags: string[] = it.tags || [], g = parseInt(it.grade) || null;
    const unit = (tags.find(t => /^unit \d+/i.test(t)) || "").replace(/^unit/i, "Unit") || (tags.find(t => /^book \d+/i.test(t)) || "").replace(/^book/i, "Book");
    const book = g && g <= 5 ? `Extra Listening English ${g}` : g ? "Listening Quest" : "Luyện nghe THCS";
    const part = /Part \d+/i.exec(String(it.title))?.[0] ?? "Nghe";
    await ref.set({ id, title: clean(it.title, 120), program: "sgk", grade: g, book, unit: unit || "", lessonName: part, level: null, skills: ["listening"], kind: "external", status: "published", sample: false,
      scoreType: "official", versions: { "1": { content: { url: u.href, bridge: bridged.has(u.href) }, createdAt: nowIso() } }, latestVersion: 1, publishedVersion: 1, source: "github", createdAt: nowIso(), createdBy: c.user!.id });
    added++;
  }
  await audit(c.user!.id, "lessons.from-listening-links", { added, existed, upgraded });
  return { added, existed, upgraded, bridged: bridged.size, total: list.length };
});
R("GET", "/api/t/lessons", T, async () => ({ lessons: (await db.collection("lessons").get()).docs.map(d => lessonFull(d.data())) }));
R("GET", "/api/t/lessons/<lid>/content", T, async (c, p) => {
  const L = await getDoc("lessons", p.lid);
  if (!L) throw new ApiError(404, "Không thấy bài.");
  return { content: L.versions[String(L.latestVersion)].content ?? null };
});

/** Cô dán link bài Speaking/Writing (HTML của cô). bridge=true nếu trang đã gắn "cầu nối" → điểm về thẳng web (Google Sheet vẫn nhận như cũ). */
R("POST", "/api/t/lessons/link", T, async c => {
  const b = c.body; let u: URL;
  try { u = new URL(String(b.url || "").trim()); } catch { throw new ApiError(400, "Link chưa đúng. Cô dán nguyên địa chỉ bắt đầu bằng https://"); }
  if (!["http:", "https:"].includes(u.protocol)) throw new ApiError(400, "Chỉ nhận link http/https.");
  const title = clean(b.title, 120); if (!title) throw new ApiError(400, "Cần tên bài.");
  const skill = ["speaking", "writing", "listening", "reading", "vocabulary", "grammar"].includes(b.skill) ? b.skill : "speaking";
  const id = uid("lnk");
  const L: Doc = { id, title, program: ["sgk", "cambridge"].includes(b.program) ? b.program : "sgk", grade: b.grade ?? null, book: clean(b.book, 60) || "Global Success", unit: clean(b.unit, 80), lessonName: clean(b.lessonName, 80) || (skill === "speaking" ? "Speaking" : skill === "writing" ? "Writing" : ""),
    level: clean(b.level, 40) || null, skills: [skill], kind: "external", status: "published", sample: false, scoreType: "practice",
    versions: { "1": { content: { url: u.href, bridge: !!b.bridge }, createdAt: nowIso() } }, latestVersion: 1, publishedVersion: 1, source: "link", createdAt: nowIso(), createdBy: c.user!.id };
  await db.collection("lessons").doc(id).set(L); await audit(c.user!.id, "lesson.link", { lessonId: id });
  return { lesson: lessonFull(L) };
});
function validateContent(kind: string, c: Doc) {
  if (kind === "quiz") {
    const items = c.items || [];
    if (items.length < 1 || items.length > 60) throw new ApiError(400, "Cần 1–60 câu.");
    items.forEach((it: Doc, i: number) => {
      if (!clean(it.q)) throw new ApiError(400, `Câu ${i + 1} thiếu đề.`);
      if (it.type === "gap") { if (!(it.answer || []).some((x: string) => clean(x))) throw new ApiError(400, `Câu ${i + 1} thiếu đáp án.`); }
      else { const o = it.options || []; if (o.length < 2 || !Number.isInteger(it.answer) || it.answer < 0 || it.answer >= o.length) throw new ApiError(400, `Câu ${i + 1}: cần ≥2 lựa chọn và đáp án hợp lệ.`); }
    });
  } else if (kind === "match") {
    const ps = c.pairs || [];
    if (ps.length < 2 || ps.length > 12) throw new ApiError(400, "Cần 2–12 cặp.");
    const lefts = ps.map((p: Doc) => clean(p.a));
    if (new Set(lefts).size !== lefts.length || lefts.includes("") || ps.some((p: Doc) => !clean(p.b))) throw new ApiError(400, "Các vế trái phải khác nhau và không để trống.");
  } else if (kind === "writing") { if (!clean(c.prompt)) throw new ApiError(400, "Cần đề bài."); }
  else if (kind === "speaking") { if (!clean(c.prompt)) throw new ApiError(400, "Cần đề bài nói."); }
  else throw new ApiError(400, "Loại bài không hỗ trợ trong trình soạn.");
}
const SKILLS = ["vocabulary", "grammar", "pronunciation", "listening", "speaking", "reading", "writing"];
R("POST", "/api/t/lessons", T, async c => {
  const b = c.body; validateContent(b.kind, b.content || {});
  const title = clean(b.title, 120);
  if (!title) throw new ApiError(400, "Cần tiêu đề.");
  const id = uid("les");
  const L: Doc = { id, title, program: ["sgk", "cambridge"].includes(b.program) ? b.program : "sgk", grade: b.grade ?? null, book: clean(b.book, 60), unit: clean(b.unit, 80), lessonName: clean(b.lessonName, 80),
    level: clean(b.level, 40) || null, skills: (b.skills || []).filter((s: string) => SKILLS.includes(s)), kind: b.kind, status: "draft", sample: false, scoreType: ["writing", "speaking"].includes(b.kind) ? "auto" : "official",
    versions: { "1": { content: b.content, createdAt: nowIso() } }, latestVersion: 1, publishedVersion: null, createdAt: nowIso(), createdBy: c.user!.id };
  await db.collection("lessons").doc(id).set(L);
  return { lesson: lessonFull(L) };
});
R("PUT", "/api/t/lessons/<lid>", T, async (c, p) => {
  const L = await getDoc("lessons", p.lid);
  if (!L) throw new ApiError(404, "Không thấy bài.");
  for (const k of ["title", "unit", "lessonName", "book", "level"]) if (k in c.body) L[k] = clean(c.body[k], 120);
  if (["draft", "archived"].includes(c.body.status)) L.status = c.body.status;
  if (L.kind === "external" && ("url" in c.body || "bridge" in c.body)) {
    const v = L.versions[String(L.latestVersion)], nu = "url" in c.body ? String(c.body.url || "").trim() : v.content.url;
    try { if (!["http:", "https:"].includes(new URL(nu).protocol)) throw 0; } catch { throw new ApiError(400, "Link chưa đúng."); }
    v.content = { ...v.content, url: nu, bridge: "bridge" in c.body ? !!c.body.bridge : !!v.content.bridge };
  }
  if (c.body.content != null) {
    if (!["quiz", "match", "writing", "speaking"].includes(L.kind)) throw new ApiError(400, "Bài này không sửa nội dung trong web.");
    validateContent(L.kind, c.body.content);
    L.latestVersion += 1; L.versions[String(L.latestVersion)] = { content: c.body.content, createdAt: nowIso() };
  }
  await db.collection("lessons").doc(L.id).set(L); await audit(c.user!.id, "edit_lesson", { lessonId: L.id });
  return { lesson: lessonFull(L) };
});
R("POST", "/api/t/lessons/<lid>/publish", T, async (c, p) => {
  const L = await getDoc("lessons", p.lid);
  if (!L) throw new ApiError(404, "Không thấy bài.");
  const v = Number(c.body.version || L.latestVersion);
  if (!L.versions[String(v)]) throw new ApiError(400, "Không có phiên bản này.");
  L.status = "published"; L.publishedVersion = v;                 // lượt đang làm dở vẫn giữ bản cũ (đã khóa trong lượt)
  await db.collection("lessons").doc(L.id).set(L); await audit(c.user!.id, "publish", { lessonId: L.id, version: v });
  return { lesson: lessonFull(L) };
});
R("GET", "/api/t/scanlog", T, async () => ({ log: (await db.collection("scanLog").orderBy("at", "desc").limit(20).get()).docs.map(d => d.data()) }));
R("POST", "/api/t/rescan", T, async () => ({ log: await scan() }));

R("GET", "/api/t/assignments", T, async c => {
  const cls = await S.teacherClasses(c.user!), mine = new Map(cls.map(k => [k.id as string, k]));
  const out: Doc[] = [];
  for (const ids of chunks([...mine.keys()], 30)) for (const d of (await db.collection("assignments").where("classId", "in", ids).get()).docs) {
    const A = { id: d.id, ...d.data() } as Doc, L = (await getDoc("lessons", A.lessonId))!;
    out.push({ ...A, className: mine.get(A.classId)!.name, lessonTitle: L.title, unit: L.unit || "", program: L.program, latestVersion: L.latestVersion, newerVersion: L.latestVersion > A.version });
  }
  out.sort((a, b) => (a.dueAt < b.dueAt ? 1 : -1));
  return { assignments: out };
});
const chunks = <X,>(a: X[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
R("POST", "/api/t/assignments", T, async c => {
  const b = c.body, k = (await S.teacherClasses(c.user!)).find(x => x.id === b.classId);
  if (!k) throw new ApiError(403, "Không có quyền với lớp này.");
  if (typeof b.lessonId !== "string" || !b.lessonId) throw new ApiError(400, "Cô chưa chọn bài. Vào Kho bài, tạo bài rồi bấm Xuất bản trước khi giao.");
  const L = await getDoc("lessons", b.lessonId);
  if (!L || L.status !== "published") throw new ApiError(400, "Chỉ giao bài đã xuất bản.");
  const ids: string[] = b.studentIds?.length ? b.studentIds : k.studentIds;
  if (!ids.length) throw new ApiError(400, "Lớp này chưa có học sinh nào. Cô nhập học sinh vào lớp trước khi giao bài.");
  if (ids.some(s => !k.studentIds.includes(s))) throw new ApiError(403, "Có học sinh không thuộc lớp.");
  let opens: string, due: string;
  try { opens = b.opensAt ? nowIso(parseIso(b.opensAt)) : nowIso(); due = nowIso(parseIso(b.dueAt)); } catch { throw new ApiError(400, "Thời gian không hợp lệ."); }
  if (due <= opens) throw new ApiError(400, "Hạn nộp phải sau giờ mở.");
  const A = { id: uid("asg"), lessonId: L.id, version: L.publishedVersion, classId: k.id, title: clean(b.title, 120) || L.title, assignedTo: ids, opensAt: opens, dueAt: due,
    maxAttempts: Math.max(0, Math.min(Number(b.maxAttempts ?? 1) || 0, 20)), allowLate: !!b.allowLate, feedback: ["none", "score", "full"].includes(b.feedback) ? b.feedback : "score", createdBy: c.user!.id, createdAt: nowIso() };
  await db.collection("assignments").doc(A.id).set(A); await audit(c.user!.id, "assign", { assignmentId: A.id });
  return { assignment: A };
});
R("POST", "/api/t/assignments/<aid>/update-version", T, async (c, p) => {
  const A = await getDoc("assignments", p.aid), cls = await S.teacherClasses(c.user!);
  if (!A || !cls.some(k => k.id === A.classId)) throw new ApiError(404, "Không thấy bài giao.");
  const L = (await getDoc("lessons", A.lessonId))!;
  A.version = L.publishedVersion;                                 // chỉ ảnh hưởng LƯỢT MỚI; lượt đã bắt đầu giữ bản cũ
  await db.collection("assignments").doc(A.id).set(A); await audit(c.user!.id, "assignment_update_version", { assignmentId: A.id, version: A.version });
  return { assignment: A };
});
// Gia hạn bài đã giao (kể cả bài đã hết hạn).
R("POST", "/api/t/assignments/<aid>/extend", T, async (c, p) => {
  const A = await getDoc("assignments", p.aid), cls = await S.teacherClasses(c.user!);
  if (!A || !cls.some(k => k.id === A.classId)) throw new ApiError(404, "Không thấy bài giao.");
  let due: string;
  try { due = nowIso(parseIso(c.body.dueAt)); } catch { throw new ApiError(400, "Thời gian không hợp lệ."); }
  if (due <= A.opensAt) throw new ApiError(400, "Hạn nộp phải sau giờ mở.");
  const patch = { dueAt: due, allowLate: "allowLate" in c.body ? !!c.body.allowLate : !!A.allowLate };
  await db.collection("assignments").doc(A.id).update(patch); await audit(c.user!.id, "assignment_extend", { assignmentId: A.id, ...patch });
  return { ok: true, ...patch };
});
// Xóa bài giao cùng các lượt làm của học sinh trong bài đó.
R("POST", "/api/t/assignments/<aid>/delete", T, async (c, p) => {
  const A = await getDoc("assignments", p.aid), cls = await S.teacherClasses(c.user!);
  if (!A || !cls.some(k => k.id === A.classId)) throw new ApiError(404, "Không thấy bài giao.");
  const atts = (await db.collection("attempts").where("assignmentId", "==", A.id).get()).docs;
  for (const d of atts) await d.ref.delete();
  await db.collection("assignments").doc(A.id).delete();
  await audit(c.user!.id, "delete_assignment", { assignmentId: A.id, title: A.title, attempts: atts.length });
  return { ok: true, attempts: atts.length };
});

const filt = (q: Record<string, string>) => Object.fromEntries(["classId", "grade", "studentId", "assignmentId", "program", "skill", "from", "to", "method"].map(k => [k, q[k] ?? ""]));
R("GET", "/api/t/report", T, async c => S.report(c.user!, filt(c.query)));
R("GET", "/api/t/report.csv", T, async c => { c.raw = { type: "text/csv; charset=utf-8", data: await S.reportCsv(c.user!, filt(c.query)), headers: { "Content-Disposition": 'attachment; filename="bao-cao.csv"' } }; });

R("GET", "/api/t/attempts/<aid>", T, async (c, p) => {
  const a = await getDoc("attempts", p.aid);
  if (!a || !(await S.canManageStudent(c.user!, a.userId))) throw new ApiError(404, "Không thấy bài nộp.");
  const L = (await getDoc("lessons", a.lessonId))!, u = (await getDoc("users", a.userId))!, content = L.versions[String(a.version)].content || {};
  const au = (await db.collection("audit").where("attemptId", "==", a.id).get()).docs.map(d => d.data()).sort((x, y) => (x.at < y.at ? -1 : 1));
  return { attempt: { ...a, student: u.displayName, lessonTitle: L.title, kind: L.kind, rubric: L.kind === "writing" ? content.rubric : null, prompt: ["writing", "speaking"].includes(L.kind) ? content.prompt : null }, audit: au };
});
R("GET", "/api/t/grading", T, async c => {
  const cls = await S.teacherClasses(c.user!), sids = cls.flatMap(k => k.studentIds as string[]), out: Doc[] = [];
  for (const ids of chunks(sids, 30)) for (const d of (await db.collection("attempts").where("userId", "in", ids).get()).docs) {
    const a = { id: d.id, ...d.data() } as Doc;
    if (a.status !== "submitted" || a.preview || a.submissions.at(-1).gradeState !== "pending") continue;
    out.push({ id: a.id, student: (await getDoc("users", a.userId))!.displayName, lesson: (await getDoc("lessons", a.lessonId))!.title, at: a.lastSubmitAt, late: a.late });
  }
  return { pending: out };
});
R("POST", "/api/t/attempts/<aid>/grade", T, async (c, p) => {
  await S.gradeAttempt(c.user!, p.aid, c.body.score, clean(c.body.comment, 1000), clean(c.body.reason, 300), c.body.rubric);
  return { ok: true };
});
R("GET", "/api/t/ai/status", T, async c => c.query.test ? { ready: aiReady(), ...(await pingAi()) } : { ready: aiReady() });
R("POST", "/api/t/ai/draft", T, async () => { throw new ApiError(501, "Tính năng AI đang tắt (mặc định). Xem README, mục Gemini."); });


// ---------- Học với Ohmin: Thử thách nói 21 ngày ----------
// Video đặt tại public/ohmin/day-01.mp4 hoặc Ohmin_Day_01.mp4 … 21 (chưa có file thì nút xem video ẩn). Tiến độ lưu theo từng học sinh trong Firestore.
R("GET", "/api/s/ohmin", ["student"], async c => {
  const snap = await db.collection("ohminProgress").doc(c.user!.id).get(), done = (snap.data()?.days ?? {}) as Doc;
  const days = ohmin21.days.map(d => {
    // Chấp nhận cả hai kiểu tên: day-01.mp4 hoặc Ohmin_Day_01.mp4 (tên cô đang dùng)
    const nn = String(d.n).padStart(2, "0");
    // Trên Vercel, thư mục public/ không đọc được lúc chạy → dùng danh sách video lập sẵn lúc build (scripts/list-ohmin.mjs); trên máy thì kiểm tra thẳng.
    const f = [`day-${nn}.mp4`, `Ohmin_Day_${nn}.mp4`].find(x => (ohminFiles as string[]).includes(x) || fs.existsSync(path.join(process.cwd(), "public", "ohmin", x)));
    return { ...d, videoUrl: f ? `/ohmin/${f}` : null, doneAt: done[String(d.n)] ?? null };
  });
  return { title: ohmin21.title, weeks: ohmin21.weeks, days };
});
R("POST", "/api/s/ohmin/done", ["student"], async c => {
  const n = Number(c.body.day);
  if (!Number.isInteger(n) || n < 1 || n > ohmin21.days.length) throw new ApiError(400, "Ngày không hợp lệ.");
  const ref = db.collection("ohminProgress").doc(c.user!.id);
  await db.runTransaction(async tx => {
    const cur = ((await tx.get(ref)).data()?.days ?? {}) as Doc;
    if (c.body.done === false) delete cur[String(n)]; else cur[String(n)] = cur[String(n)] ?? nowIso();   // đánh dấu lại không đổi giờ gốc
    tx.set(ref, { days: cur });
  });
  return { ok: true };
});
R("GET", "/api/t/ohmin-progress", T, async c => {
  const cls = await S.teacherClasses(c.user!), rows: Doc[] = [];
  for (const k of cls) for (const u of await getMany("users", k.studentIds)) {
    const days = ((await db.collection("ohminProgress").doc(u.id).get()).data()?.days ?? {}) as Doc;
    rows.push({ className: k.name, student: u.displayName, done: Object.keys(days).length, total: ohmin21.days.length, lastAt: Object.values(days).sort().pop() ?? null });
  }
  return { rows };
});

// ---------- Kho tài liệu riêng của cô ----------
// Mỗi giáo viên chỉ thấy tài liệu CỦA MÌNH (kiểm tra createdBy ở mọi API). Học sinh không có đường vào nào.
// Tệp lưu qua src/lib/storage.ts (khóa "vault/<id>.<đuôi>": ổ đĩa data/ trên máy, Firebase Storage khi chạy thật); thông tin lưu ở Firestore, bộ sưu tập "vault".
const vaultKey = (id: string, ext: string) => `vault/${id}.${ext}`;
const VAULT_MAX = 100 * 1024 * 1024;
const VAULT_TYPES: Record<string, string> = {
  pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  html: "text/html; charset=utf-8", htm: "text/html; charset=utf-8", txt: "text/plain; charset=utf-8", md: "text/plain; charset=utf-8",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", mp3: "audio/mpeg", mp4: "video/mp4", zip: "application/zip" };
const VAULT_CATS = ["interactive", "slides", "worksheet", "test", "media", "other"];
const VAULT_GRADES = ["", "1", "2", "3", "4", "5", "6", "7", "8", "9", "clc", "cambridge", "comm"];
const vaultMeta = (b: Doc) => ({
  title: clean(b.title, 160), category: VAULT_CATS.includes(b.category) ? b.category : "other", grade: VAULT_GRADES.includes(String(b.grade ?? "")) ? String(b.grade ?? "") : "",
  tags: String(b.tags ?? "").split(",").map(t => clean(t, 30)).filter(Boolean).slice(0, 10) });
const vaultCard = (v: Doc) => ({ id: v.id, title: v.title, category: v.category, grade: v.grade, tags: v.tags, kind: v.kind, url: v.url ?? null, fileName: v.fileName ?? null, ext: v.ext ?? null, size: v.size ?? null, createdAt: v.createdAt });
async function ownVault(c: Ctx, id: string): Promise<Doc> {
  const v = await getDoc("vault", id);
  if (!v || v.createdBy !== c.user!.id) throw new ApiError(404, "Không tìm thấy tài liệu.");   // người khác (kể cả giáo viên khác) nhận 404
  return v;
}
R("GET", "/api/t/vault", T, async c => {
  const snap = await db.collection("vault").where("createdBy", "==", c.user!.id).get();
  return { items: snap.docs.map(d => vaultCard({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)) };
});
R("POST", "/api/t/vault/link", T, async c => {
  const m = vaultMeta(c.body), url = clean(c.body.url, 1000);
  if (!m.title) throw new ApiError(400, "Cần nhập tên tài liệu.");
  let u: URL; try { u = new URL(url); } catch { throw new ApiError(400, "Đường link không hợp lệ."); }
  if (!["http:", "https:"].includes(u.protocol)) throw new ApiError(400, "Chỉ nhận link http hoặc https.");
  const id = uid("vlt"), v = { id, ...m, kind: "link", url: u.href, createdBy: c.user!.id, createdAt: nowIso() };
  await db.collection("vault").doc(id).set(v); await audit(c.user!.id, "vault.add", { id, kind: "link" });
  return { item: vaultCard(v) };
});
// Nhập danh mục link GitHub Pages (tạo bằng tools/make_vault_links.py → imports/vault-links.json). Chạy lại an toàn:
// mã bài cố định theo link nên không tạo trùng, và không ghi đè phần cô đã sửa.
R("POST", "/api/t/vault/import-links", T, async c => {
  const f = path.join(process.cwd(), "imports", "vault-links.json");
  if (!fs.existsSync(f)) throw new ApiError(404, "Chưa có imports/vault-links.json. Chạy: python3 tools/make_vault_links.py");
  const list = (JSON.parse(fs.readFileSync(f, "utf8")).items ?? []) as Doc[];
  let added = 0, existed = 0;
  for (let i = 0; i < list.length; i += 20) {
    await Promise.all(list.slice(i, i + 20).map(async it => {
      let u: URL; try { u = new URL(String(it.url)); } catch { return; }
      if (!["http:", "https:"].includes(u.protocol)) return;
      const id = "vlt_" + crypto.createHash("sha1").update(c.user!.id + "|" + u.href).digest("hex").slice(0, 10), ref = db.collection("vault").doc(id);
      if ((await ref.get()).exists) { existed++; return; }
      const m = vaultMeta({ ...it, tags: (it.tags || []).join(",") });
      if (!m.title) return;
      await ref.set({ id, ...m, kind: "link", url: u.href, source: "github", createdBy: c.user!.id, createdAt: nowIso() }); added++;
    }));
  }
  await audit(c.user!.id, "vault.import-links", { added, existed });
  return { added, existed, total: list.length };
});
// Tải tệp lên: gửi nguyên nội dung tệp (PUT), thông tin đi theo query (xem handle: không đọc JSON cho đường này).
R("PUT", "/api/t/vault/upload", T, async c => {
  if (!storageReady) throw new ApiError(503, STORAGE_OFF_MSG);
  const name = clean(c.query.name, 200), ext = (name.split(".").pop() || "").toLowerCase();
  if (!VAULT_TYPES[ext]) throw new ApiError(400, "Loại tệp này chưa được phép: " + (ext || "không có đuôi") + ". Cho phép: " + Object.keys(VAULT_TYPES).join(", ") + ".");
  const declared = Number(c.req.headers.get("content-length") || 0);
  if (declared > VAULT_MAX) throw new ApiError(413, "Tệp quá lớn (tối đa 100 MB).");
  const buf = Buffer.from(await c.req.arrayBuffer());
  if (!buf.length) throw new ApiError(400, "Tệp rỗng.");
  if (buf.length > VAULT_MAX) throw new ApiError(413, "Tệp quá lớn (tối đa 100 MB).");
  // Chống tệp bị cắt âm thầm (giới hạn 10 MB mặc định của Next nếu chưa cấu hình): nhận ít byte hơn đã khai báo thì từ chối.
  if (declared && buf.length !== declared) throw new ApiError(413, `Tệp bị cắt khi tải lên (nhận ${buf.length} / ${declared} byte). Cần khởi động lại máy chủ sau khi đổi cấu hình giới hạn tệp.`);
  const m = vaultMeta({ ...c.query, title: c.query.title || name.replace(/\.[^.]+$/, "") }), id = uid("vlt");
  await putObject(vaultKey(id, ext), buf, VAULT_TYPES[ext]);
  const v = { id, ...m, kind: "file", fileName: name, ext, size: buf.length, createdBy: c.user!.id, createdAt: nowIso() };
  await db.collection("vault").doc(id).set(v); await audit(c.user!.id, "vault.add", { id, kind: "file", size: buf.length });
  return { item: vaultCard(v) };
});
// Tải tệp lớn: bước 1 xin "link tải thẳng" lên Storage (khi chạy thật). Bước 2 sau khi trình duyệt tải xong thì báo lại để ghi vào kho.
// Trên máy / Emulator trả mode "proxy": giao diện dùng đường PUT /upload ở trên như cũ.
R("POST", "/api/t/vault/upload-url", T, async c => {
  if (!storageReady) throw new ApiError(503, STORAGE_OFF_MSG);
  const name = clean(c.body.name, 200), ext = (name.split(".").pop() || "").toLowerCase(), size = Number(c.body.size || 0);
  if (!VAULT_TYPES[ext]) throw new ApiError(400, "Loại tệp này chưa được phép: " + (ext || "không có đuôi") + ".");
  if (!(size > 0)) throw new ApiError(400, "Tệp rỗng.");
  if (size > VAULT_MAX) throw new ApiError(413, "Tệp quá lớn (tối đa 100 MB).");
  if (!canDirectUpload) return { mode: "proxy" };
  const id = uid("vlt");
  return { mode: "direct", id, url: await signedUploadUrl(vaultKey(id, ext), VAULT_TYPES[ext]), contentType: VAULT_TYPES[ext] };
});
R("POST", "/api/t/vault/upload-done", T, async c => {
  const id = clean(c.body.id, 40), name = clean(c.body.name, 200), ext = (name.split(".").pop() || "").toLowerCase();
  if (!/^vlt_[0-9a-f]{10}$/.test(id) || !VAULT_TYPES[ext]) throw new ApiError(400, "Thông tin tệp không hợp lệ.");
  if ((await getDoc("vault", id))) throw new ApiError(409, "Tệp này đã được ghi vào kho.");
  const size = await sizeOf(vaultKey(id, ext));
  if (size == null) throw new ApiError(400, "Chưa thấy tệp trên máy chủ. Hãy tải lại.");
  if (size > VAULT_MAX) { await deleteObject(vaultKey(id, ext)); throw new ApiError(413, "Tệp quá lớn (tối đa 100 MB)."); }
  const m = vaultMeta({ ...c.body, title: c.body.title || name.replace(/\.[^.]+$/, "") });
  const v = { id, ...m, kind: "file", fileName: name, ext, size, createdBy: c.user!.id, createdAt: nowIso() };
  await db.collection("vault").doc(id).set(v); await audit(c.user!.id, "vault.add", { id, kind: "file", size });
  return { item: vaultCard(v) };
});
R("GET", "/api/t/vault/<id>/file", T, async (c, p) => {
  const v = await ownVault(c, p.id);
  if (v.kind !== "file") throw new ApiError(400, "Đây là link, không phải tệp.");
  const body = await streamObject(vaultKey(v.id, v.ext));
  if (!body) throw new ApiError(404, "Tệp đã bị mất trên máy chủ.");
  const type = VAULT_TYPES[v.ext] ?? "application/octet-stream", isHtml = v.ext === "html" || v.ext === "htm";
  const inline = c.query.download !== "1" && ["pdf", "html", "htm", "txt", "md", "png", "jpg", "jpeg", "gif", "webp", "mp3", "mp4"].includes(v.ext);
  const headers: Record<string, string> = { "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(v.fileName)}`, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" };
  // HTML của cô chạy trong "hộp cát": chạy được script nhưng không đọc được cookie đăng nhập của trang.
  if (isHtml) headers["Content-Security-Policy"] = "sandbox allow-scripts allow-popups allow-forms allow-modals allow-downloads";
  if (v.size) headers["Content-Length"] = String(v.size);
  c.raw = { type, data: body, headers };
});
R("POST", "/api/t/vault/<id>/update", T, async (c, p) => {
  const v = await ownVault(c, p.id), m = vaultMeta({ ...v, ...c.body, tags: c.body.tags ?? (v.tags || []).join(",") });
  if (!m.title) throw new ApiError(400, "Cần nhập tên tài liệu.");
  await db.collection("vault").doc(v.id).update(m);
  return { item: vaultCard({ ...v, ...m }) };
});
R("POST", "/api/t/vault/<id>/delete", T, async (c, p) => {
  const v = await ownVault(c, p.id);
  if (v.kind === "file") await deleteObject(vaultKey(v.id, v.ext));
  await db.collection("vault").doc(v.id).delete(); await audit(c.user!.id, "vault.delete", { id: v.id });
  return { ok: true };
});

// Chỉ chạy khi dùng Firebase Emulator: xoá và tạo lại dữ liệu demo (học sinh giả).
R("POST", "/api/dev/seed", undefined, async () => {
  if (!isEmulator) throw new ApiError(404, "Không có API này.");
  await seedAll();
  return { ok: true };
});

// ---------- Điều phối ----------
export async function handle(req: Request): Promise<Response> {
  const url = new URL(req.url), method = req.method === "HEAD" ? "GET" : req.method;
  const json = (code: number, body: Doc, extra: Record<string, string> = {}) =>
    new Response(JSON.stringify(body), { status: code, headers: { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store", ...extra } });
  try {
    let body: Doc = {};
    if (method === "POST" || method === "PUT") {
      if (req.headers.get("x-requested-with") !== "fetch") return json(403, { error: "Thiếu tiêu đề bảo vệ CSRF." });
      const isUpload = method === "PUT" && url.pathname === "/api/t/vault/upload";   // đường này nhận nguyên tệp, không phải JSON (trên máy / tệp nhỏ)
      const text = isUpload ? "" : await req.text();
      if (text.length > 2_000_000) return json(413, { error: "Dữ liệu quá lớn." });
      try { body = text ? JSON.parse(text) : {}; } catch { return json(400, { error: "JSON không hợp lệ." }); }
    }
    const cookie = /(?:^|;\s*)sid=([^;]*)/.exec(req.headers.get("cookie") || "")?.[1] || "";
    let user: Doc | null = null;
    if (cookie) { try { const d = await auth.verifySessionCookie(cookie, true); user = await getDoc("users", d.uid); } catch { user = null; } }
    for (const r of routes) {
      const m = r.m === method ? r.rx.exec(url.pathname) : null;
      if (!m) continue;
      if (r.roles && (!user || !r.roles.includes(user.role))) throw new ApiError(user ? 403 : 401, user ? "Không đủ quyền." : "Cần đăng nhập.");
      const c: Ctx = { req, url, user, body, query: Object.fromEntries(url.searchParams) };
      const out = await r.fn(c, m.groups || {});
      if (c.raw) return new Response(c.raw.data as BodyInit, { status: 200, headers: { "Content-Type": c.raw.type, ...c.raw.headers } });
      return json(200, out || {}, c.setCookie ? { "Set-Cookie": c.setCookie } : {});
    }
    throw new ApiError(404, "Không có API này.");
  } catch (e) {
    if (e instanceof ApiError) return json(e.code, { error: e.msg });
    console.error(e); return json(500, { error: "Lỗi máy chủ." });
  }
}
