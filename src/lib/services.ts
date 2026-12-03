/** Nghiệp vụ: lượt làm bài, chấm, báo cáo (port từ bản Python, dùng Firestore). */
import { ApiError, Doc, db, nowIso, uid, audit, getDoc, getMany, parseIso } from "./core";
import { aiReady, gradeWriting, gradeSpeaking, LEVELS } from "./ai";

export const teacherClasses = async (u: Doc): Promise<Doc[]> => {
  const q = u.role === "admin" ? db.collection("classes") : db.collection("classes").where("teacherIds", "array-contains", u.id);
  return (await q.get()).docs.map(d => ({ id: d.id, ...d.data() }));
};
export const canManageStudent = async (u: Doc, sid: string) => (await teacherClasses(u)).some(c => c.studentIds.includes(sid));

const lessonVer = (L: Doc, n: number) => {
  const v = L.versions[String(n)];
  if (!v) throw new ApiError(404, "Không có phiên bản bài này.");
  return v;
};

// Bài tương tác (game / trang ngoài có cầu nối điểm): vào lại cùng MỘT lượt, không tốn thêm lượt, điểm được cộng dồn.
export const resumable = (L: Doc | null | undefined, ver: number): boolean => {
  const v = L?.versions?.[String(ver)];
  return L?.kind === "html_game" ? v?.integration === "postmessage" : L?.kind === "external" && !!v?.content?.bridge;
};
export async function startAttempt(u: Doc, o: { assignmentId?: string; lessonId?: string; previewVersion?: number }, now = new Date()): Promise<Doc> {
  const nowS = nowIso(now);
  let A: Doc | null = null, L: Doc | null, ver: number, mode: string;
  if (o.previewVersion != null) {
    if (!["teacher", "admin"].includes(u.role)) throw new ApiError(403, "Không có quyền.");
    L = await getDoc("lessons", o.lessonId || "");
    if (!L) throw new ApiError(404, "Không thấy bài.");
    ver = Number(o.previewVersion); mode = "preview";
  } else if (o.assignmentId) {
    A = await getDoc("assignments", o.assignmentId);
    if (!A || !A.assignedTo.includes(u.id)) throw new ApiError(403, "Bài này chưa được giao cho em.");
    if (nowS < A.opensAt) throw new ApiError(403, "Bài chưa mở.");
    if (nowS > A.dueAt && !A.allowLate) throw new ApiError(403, "Bài đã quá hạn.");
    const mine = (await db.collection("attempts").where("assignmentId", "==", A.id).where("userId", "==", u.id).get()).docs.map(d => ({ id: d.id, ...d.data() } as Doc));
    if (resumable(await getDoc("lessons", A.lessonId), A.version)) {   // mở lại đúng lượt đầu tiên để giữ điểm lần đầu
      const prev = mine.filter(a => !a.preview).sort((x, y) => (x.startedAt < y.startedAt ? -1 : 1))[0];
      if (prev) return prev;
    }
    const done = mine.filter(a => a.status === "submitted").length;
    if (A.maxAttempts && done >= A.maxAttempts) throw new ApiError(403, `Em đã dùng hết ${A.maxAttempts} lượt nộp.`);
    const open = mine.find(a => a.status === "in_progress" && !a.preview);
    if (open) return open;
    L = await getDoc("lessons", A.lessonId)!; ver = A.version; mode = "assigned";
  } else {
    L = await getDoc("lessons", o.lessonId || "");
    if (!L || L.status !== "published" || !L.publishedVersion) throw new ApiError(404, "Bài chưa xuất bản.");
    ver = L.publishedVersion; mode = "practice";
  }
  lessonVer(L!, ver);
  const a: Doc = { id: uid("lan"), userId: u.id, lessonId: L!.id, version: ver, assignmentId: A ? A.id : null, mode, preview: mode === "preview",
    startedAt: nowS, status: "in_progress", submissions: [], events: {} };
  await db.collection("attempts").doc(a.id).set(a);
  return a;
}

export async function attemptFor(u: Doc, aid: string): Promise<Doc> {
  const a = await getDoc("attempts", aid);
  if (!a || a.userId !== u.id) throw new ApiError(404, "Không thấy lượt làm bài."); // không lộ lượt của người khác
  return a;
}

/** Nội dung gửi cho học sinh – KHÔNG có đáp án. */
export function publicContent(L: Doc, ver: number): Doc {
  const c = L.versions[String(ver)].content;
  if (L.kind === "quiz") return { intro: c.intro || "", items: c.items.map((it: Doc, i: number) => ({ i, type: it.type, q: it.q, options: it.options ?? null, audioText: it.audioText ?? null, audioUrl: it.audioUrl ?? null, img: it.img ?? null })) };
  if (L.kind === "match") {
    const rights: string[] = c.pairs.map((p: Doc) => p.b);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = rights.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rights[i], rights[j]] = [rights[j], rights[i]]; }
    return { intro: c.intro || "", lefts: c.pairs.map((p: Doc) => p.a), rights };
  }
  if (L.kind === "writing") return { intro: c.intro || "", prompt: c.prompt, minWords: c.minWords || 0, rubric: c.rubric || [], level: c.level || "", mustCover: c.mustCover || [] };
  if (L.kind === "speaking") return { intro: c.intro || "", prompt: c.prompt, level: c.level || "A2", seconds: c.seconds || 60, clues: c.clues || [], wordBank: c.wordBank || [] };
  return {};
}


/** Firestore Emulator treo ~4 phút nếu ném lỗi giữa giao dịch. Nên bắt ApiError trong giao dịch, kết thúc bình thường, rồi ném lại ở ngoài. */
async function txApi<T>(fn: (tx: FirebaseFirestore.Transaction) => Promise<T>): Promise<T> {
  const r = await db.runTransaction(async tx => { try { return { ok: await fn(tx) }; } catch (e) { if (e instanceof ApiError) return { err: e }; throw e; } });
  if ("err" in r) throw r.err;
  return r.ok as T;
}

const norm = (s: unknown) => String(s).toLowerCase().trim().replace(/’/g, "'").split(/\s+/).join(" ");
const isLate = (A: Doc | null, at: string) => !!A && at > A.dueAt;

export async function submitBuiltin(u: Doc, aid: string, submitId: string, answers: Doc, now = new Date()): Promise<{ a: Doc; sub: Doc; dup: boolean }> {
  const nowS = nowIso(now);
  return txApi(async tx => {
    const ref = db.collection("attempts").doc(aid), snap = await tx.get(ref);
    const a = snap.exists ? ({ id: snap.id, ...snap.data() } as Doc) : null;
    if (!a || a.userId !== u.id) throw new ApiError(404, "Không thấy lượt làm bài.");
    const same = a.submissions.find((s: Doc) => s.submitId === submitId);
    if (same) return { a, sub: same, dup: true };               // trùng mã nộp: trả kết quả cũ, không ghi thêm
    if (a.status === "submitted") throw new ApiError(409, "Lượt này đã nộp rồi.");
    const A = a.assignmentId ? (await tx.get(db.collection("assignments").doc(a.assignmentId))).data() as Doc : null;
    if (A && nowS > A.dueAt && !A.allowLate) throw new ApiError(403, "Đã quá hạn nộp.");
    const L = (await tx.get(db.collection("lessons").doc(a.lessonId))).data() as Doc;
    const c = lessonVer(L, a.version).content;
    const sub: Doc = { submitId, answers: answers || {} };
    if (L.kind === "quiz") {
      let score = 0; const detail: Doc[] = [];
      c.items.forEach((it: Doc, i: number) => {
        const given = (answers || {})[String(i)];
        const ok = given != null && (it.type === "gap" ? it.answer.map(norm).includes(norm(given)) : Number(given) === it.answer);
        if (ok) score++;
        detail.push({ i, ok, given: given ?? null, correct: it.answer, explain: it.explain || "" });
      });
      Object.assign(sub, { score, max: c.items.length, gradeState: "graded", detail });
    } else if (L.kind === "match") {
      const got = (answers || {}).pairs || {};
      const detail = c.pairs.map((p: Doc) => ({ a: p.a, ok: got[p.a] === p.b, given: got[p.a] ?? null, correct: p.b }));
      Object.assign(sub, { score: detail.filter((d: Doc) => d.ok).length, max: c.pairs.length, gradeState: "graded", detail });
    } else if (L.kind === "writing") {
      const text = String((answers || {}).text || "").slice(0, 5000);
      Object.assign(sub, { text, words: text.split(/\s+/).filter(Boolean).length, gradeState: "pending", score: null,
        max: c.auto !== false && aiReady() ? 10 : ((c.rubric || []).reduce((t: number, r: Doc) => t + r.max, 0) || 10) });
    } else if (L.kind === "speaking") {
      const ans = answers || {}, secs = Math.max(0, Math.min(Math.trunc(Number(ans.seconds) || 0), 300));
      if (ans.typed) {
        // Gõ tay không phải là "nghe được": máy KHÔNG chấm, để cô xem
        const text = String(ans.text || "").slice(0, 4000), words = text.split(/\s+/).filter(Boolean).length;
        if (words < 10) throw new ApiError(400, "Please type a few sentences first.");
        Object.assign(sub, { text, words, seconds: 0, conf: [], typed: true, gradeState: "pending", score: null, max: 10 });
      } else {
        // Chỉ chấm phần máy NGHE RÕ: đoạn có độ tin cậy dưới ngưỡng của level bị loại, không được cộng điểm, không được đoán
        const gate = (LEVELS[c.level] || LEVELS.A2).pLo, segs = (Array.isArray(ans.segs) ? ans.segs : []).slice(0, 200).map((x: Doc) => ({ t: String(x?.t || "").trim().slice(0, 300), c: Math.max(0, Math.min(1, Number(x?.c) || 0)) })).filter((x: Doc) => x.t);
        const heard = segs.filter((x: Doc) => x.c >= gate), unclear = segs.filter((x: Doc) => x.c < gate).map((x: Doc) => x.t);
        const text = heard.map((x: Doc) => x.t).join(" ").slice(0, 4000), words = text.split(/\s+/).filter(Boolean).length;
        if (words < 10) throw new ApiError(400, "We could not hear you clearly enough to mark. Please speak again: closer to the microphone, in a quiet place, in complete sentences.");
        Object.assign(sub, { text, words, seconds: secs, conf: segs.map((x: Doc) => x.c), unclear, typed: false, gradeState: "pending", score: null, max: 10 });
      }    } else throw new ApiError(400, "Loại bài này không nộp theo cách này.");
    sub.scoreType = a.mode !== "practice" ? "official" : "practice";
    sub.at = nowS; sub.late = isLate(A, nowS);
    a.submissions.push(sub); a.status = "submitted"; a.lastSubmitAt = nowS; a.late = a.submissions.some((s: Doc) => s.late);
    tx.set(ref, a);
    return { a, sub, dup: false };
  });
}

export async function addGameEvent(u: Doc, aid: string, ev: Doc, now = new Date()): Promise<{ a: Doc; e: Doc; dup: boolean }> {
  const nowS = nowIso(now);
  return txApi(async tx => {
    const ref = db.collection("attempts").doc(aid), snap = await tx.get(ref);
    const a = snap.exists ? ({ id: snap.id, ...snap.data() } as Doc) : null;
    if (!a || a.userId !== u.id) throw new ApiError(404, "Không thấy lượt làm bài.");
    const L = (await tx.get(db.collection("lessons").doc(a.lessonId))).data() as Doc;
    const bridged = L.kind === "external" && !!L.versions?.[String(a.version)]?.content?.bridge;   // bài ngoài đã gắn cầu nối điểm
    if (L.kind !== "html_game" && !bridged) throw new ApiError(400, "Lượt này không phải game HTML.");
    const sid = String(ev.submitId || "").slice(0, 40);
    if (!sid) throw new ApiError(400, "Thiếu mã nộp.");
    if (a.events[sid]) return { a, e: a.events[sid], dup: true };
    const score = Number(ev.score), mx = Number(ev.max);
    if (!Number.isFinite(score) || !Number.isFinite(mx)) throw new ApiError(400, "Dữ liệu điểm không hợp lệ.");
    if (!(score >= 0 && score <= mx && mx <= 1000)) throw new ApiError(400, "Điểm ngoài phạm vi.");
    const secs = Math.max(0, Math.min(Math.trunc(Number(ev.seconds) || 0), 36000));
    const A = a.assignmentId ? (await tx.get(db.collection("assignments").doc(a.assignmentId))).data() as Doc : null;
    if (A && nowS > A.dueAt && !A.allowLate) throw new ApiError(403, "Đã quá hạn nộp.");
    const e: Doc = { submitId: sid, taskId: String(ev.taskId || "").slice(0, 10), level: String(ev.level || "").slice(0, 6), score, max: mx, seconds: secs,
      answers: String(ev.answers || "").slice(0, 1500), at: nowS, late: isLate(A, nowS) };
    a.events[sid] = e;
    // điểm lượt = tổng điểm tốt nhất mỗi nhiệm vụ/mức; là "Điểm luyện tập" (game tự chấm trong trình duyệt)
    const firstOnly = String(L.versions?.[String(a.version)]?.content?.url || "").includes("/web/hsg6/");
    const best = new Map<string, Doc>();
    for (const x of Object.values(a.events) as Doc[]) {
      if (x.level === "R") continue;   // lần sửa lại sau khi xem đáp án: chỉ lưu để cô xem, không tính vào điểm
      const k = x.taskId + "|" + x.level, r = x.max ? x.score / x.max : 0, cur = best.get(k);
      // Bài ôn thi HSG: điểm = lần làm ĐẦU của mỗi phần (mở lại làm tiếp thì phần đã làm không được nâng điểm). Game khác: lấy lần tốt nhất.
      if (!cur || (firstOnly ? x.at < cur.at : r >= (cur.max ? cur.score / cur.max : 0))) best.set(k, x);
    }
    const b = [...best.values()];
    const sub = { submitId: "game", score: b.reduce((t, x) => t + x.score, 0), max: b.reduce((t, x) => t + x.max, 0), gradeState: "graded", scoreType: "practice", tasks: b.length, at: nowS, late: b.some(x => x.late) };
    a.submissions = [sub]; a.status = "submitted"; a.lastSubmitAt = nowS; a.late = sub.late;
    tx.set(ref, a);
    return { a, e, dup: false };
  });
}

/** Máy chấm Writing/Speaking sau khi nộp. Lỗi/hết lượt/không có khóa → để "Chờ chấm" cho cô, bài của em vẫn được lưu. */
export async function autoGrade(aid: string, submitId: string): Promise<Doc | null> {
  if (!aiReady()) return null;
  const a0 = await getDoc("attempts", aid); if (!a0) return null;
  const sub0 = a0.submissions.find((x: Doc) => x.submitId === submitId);
  if (!sub0 || sub0.gradeState !== "pending") return sub0 || null;
  const L = await getDoc("lessons", a0.lessonId); if (!L || !["writing", "speaking"].includes(L.kind)) return sub0;
  const c = L.versions[String(a0.version)].content;
  if (L.kind === "writing" && c.auto === false) return sub0;
  if (L.kind === "speaking" && sub0.typed) return sub0;   // chỉ chấm lời nói máy nghe được
  let ai: Doc;
  try { ai = L.kind === "writing" ? await gradeWriting(c, sub0.text || "", 10) : await gradeSpeaking(c, { text: sub0.text || "", seconds: sub0.seconds || 0, conf: sub0.conf || [], typed: false, unclear: sub0.unclear || [] }); }
  catch (e) { console.error("autoGrade failed", String((e as Error)?.message || e)); return sub0; }
  return txApi(async tx => {
    const ref = db.collection("attempts").doc(aid), snap = await tx.get(ref), a = { id: snap.id, ...snap.data() } as Doc;
    const sub = a.submissions.find((x: Doc) => x.submitId === submitId);
    if (!sub || sub.gradeState !== "pending") return sub || null;   // cô đã chấm tay trong lúc chờ → giữ điểm của cô
    Object.assign(sub, { score: ai.score, max: ai.max, gradeState: "graded", scoreType: "auto", ai, comment: ai.comment, gradedBy: "ai", gradedAt: nowIso(), needsReview: !!ai.needsReview });
    tx.set(ref, a); return sub;
  });
}

/** Chấm lại bằng máy một bài đang "Chờ chấm" (Gemini từng quá tải/lỗi). Học sinh được thử lại tối đa mỗi 60 giây; cô bấm thì chấm ngay. */
export async function regrade(aid: string, force = false): Promise<Doc | null> {
  const a = await getDoc("attempts", aid); if (!a) return null;
  const sub = a.submissions[a.submissions.length - 1];
  if (!sub || sub.gradeState !== "pending" || sub.typed) return sub || null;
  const now = Date.now();
  if (!force && ((sub.aiTriedAt && now - sub.aiTriedAt < 60000) || (sub.aiTries || 0) >= 20)) return sub;
  sub.aiTriedAt = now; sub.aiTries = (sub.aiTries || 0) + 1;
  await db.collection("attempts").doc(aid).set(a);
  return autoGrade(aid, sub.submitId);
}

/** Danh sách bài Writing/Speaking đang chờ mà máy có thể chấm (không tính bài gõ tay). */
export async function pendingForAi(teacher: Doc): Promise<Doc[]> {
  if (!aiReady()) return [];
  const cls = await teacherClasses(teacher), sids = cls.flatMap(k => k.studentIds as string[]), out: Doc[] = [], lc = new Map<string, Doc | null>();
  for (let i = 0; i < sids.length; i += 30) for (const d of (await db.collection("attempts").where("userId", "in", sids.slice(i, i + 30)).get()).docs) {
    const a = { id: d.id, ...d.data() } as Doc, sub = a.submissions?.[a.submissions.length - 1];
    if (a.preview || a.status !== "submitted" || !sub || sub.gradeState !== "pending" || sub.typed) continue;
    if (!lc.has(a.lessonId)) lc.set(a.lessonId, await getDoc("lessons", a.lessonId));
    const L = lc.get(a.lessonId);
    if (!L || !["writing", "speaking"].includes(L.kind) || (L.kind === "writing" && L.versions[String(a.version)].content.auto === false)) continue;
    out.push(a);
  }
  return out;
}

export async function gradeAttempt(teacher: Doc, aid: string, score: unknown, comment: string, reason: string, rubric?: unknown) {
  const a = await getDoc("attempts", aid);
  if (!a || !(await canManageStudent(teacher, a.userId))) throw new ApiError(404, "Không thấy bài nộp.");
  if (!a.submissions.length) throw new ApiError(400, "Chưa có bài nộp.");
  const sub = a.submissions[a.submissions.length - 1];
  if (sub.gradeState === "graded" && !reason) throw new ApiError(400, "Sửa điểm cần ghi lý do.");
  const sc = Number(score);
  if (!Number.isFinite(sc) || sc < 0 || sc > sub.max) throw new ApiError(400, `Điểm phải từ 0 đến ${sub.max}.`);
  await audit(teacher.id, "grade", { attemptId: aid, before: sub.score ?? null, after: sc, reason: reason || "chấm lần đầu" });
  Object.assign(sub, { score: sc, gradeState: "graded", comment, rubricScores: rubric ?? null, gradedBy: teacher.id, gradedAt: nowIso(), scoreType: "manual" });
  await db.collection("attempts").doc(aid).set(a);
}

// ---------- Báo cáo ----------
export const WORK: Doc = { not_started: "Chưa bắt đầu", in_progress: "Đang làm", submitted: "Đã nộp" };
export const TIMING: Doc = { open: "Còn hạn", on_time: "Đúng hạn", late: "Nộp muộn", overdue_missing: "Quá hạn chưa nộp" };
export const GRADE: Doc = { none: "—", pending: "Chờ chấm", graded: "Đã chấm", untracked: "Chưa theo dõi được kết quả" };
export const SCORET: Doc = { official: "Điểm bài tập", practice: "Điểm luyện tập", manual: "Giáo viên chấm", auto: "Máy chấm", "": "" };

export async function report(u: Doc, f: Doc, now = new Date()) {
  const nowS = nowIso(now), method = f.method === "best" ? "best" : "last";
  const classes = await teacherClasses(u), myCls = new Map(classes.map(c => [c.id as string, c]));
  const asgSnap = classes.length ? await Promise.all(chunk([...myCls.keys()], 30).map(ids => db.collection("assignments").where("classId", "in", ids).get())) : [];
  const assignments = asgSnap.flatMap(s => s.docs.map(d => ({ id: d.id, ...d.data() } as Doc)));
  const lessonIds = [...new Set(assignments.map(a => a.lessonId as string))];
  const lessons = new Map((await getMany("lessons", lessonIds)).map(l => [l.id as string, l]));
  const rows: Doc[] = [], pcts: number[] = [];
  const summary: Doc = { assigned: 0, not_started: 0, in_progress: 0, submitted: 0, overdue_missing: 0, late: 0, pending: 0, graded: 0, untracked: 0 };
  const wrong = new Map<string, { w: number; t: number; title: string }>();
  const userIds = [...new Set(assignments.flatMap(a => a.assignedTo as string[]))];
  const users = new Map((await getMany("users", userIds)).map(x => [x.id as string, x]));
  for (const A of assignments) {
    const L = lessons.get(A.lessonId)!, C = myCls.get(A.classId)!;
    if (f.classId && A.classId !== f.classId) continue;
    if (f.assignmentId && A.id !== f.assignmentId) continue;
    if (f.grade && String(C.grade) !== String(f.grade)) continue;
    if (f.program && L.program !== f.program) continue;
    if (f.skill && !(L.skills || []).includes(f.skill)) continue;
    if (f.from && A.dueAt.slice(0, 10) < f.from) continue;
    if (f.to && A.dueAt.slice(0, 10) > f.to) continue;
    const atts = (await db.collection("attempts").where("assignmentId", "==", A.id).get()).docs.map(d => ({ id: d.id, ...d.data() } as Doc)).filter(a => !a.preview);
    for (const sid of A.assignedTo as string[]) {
      if (f.studentId && sid !== f.studentId) continue;
      const mine = atts.filter(a => a.userId === sid), subs = mine.filter(a => a.status === "submitted");
      const work = subs.length ? "submitted" : mine.length ? "in_progress" : "not_started";
      const timing = subs.length ? (subs.every(a => a.late) ? "late" : "on_time") : (nowS > A.dueAt ? "overdue_missing" : "open");
      const last = (a: Doc) => a.submissions[a.submissions.length - 1];
      let gstate = "graded";
      if (!subs.length) gstate = "none";
      else if ((L.kind === "external" && !L.versions[String(A.version)]?.content?.bridge) || L.versions[String(A.version)]?.integration === "open-only") gstate = "untracked";
      else if (subs.some(a => last(a).gradeState === "pending") && !subs.some(a => last(a).gradeState === "graded")) gstate = "pending";
      const graded = subs.filter(a => last(a).gradeState === "graded").sort((x, y) => x.lastSubmitAt < y.lastSubmitAt ? -1 : 1);
      let pick: Doc | null = null;
      if (graded.length) pick = method === "best"
        ? graded.reduce((b, a) => (last(a).score / (last(a).max || 1) > last(b).score / (last(b).max || 1) ? a : b))
        : graded[graded.length - 1];
      let pct: number | null = null;
      if (pick) { const s = last(pick); pct = s.max ? Math.round(1000 * s.score / s.max) / 10 : null; if (pct != null) pcts.push(pct); }
      summary.assigned++; summary[work]++;
      if (timing === "overdue_missing") summary.overdue_missing++;
      if (timing === "late") summary.late++;
      if (["pending", "graded", "untracked"].includes(gstate)) summary[gstate]++;
      const ps = pick ? last(pick) : null;
      rows.push({ assignmentId: A.id, assignmentTitle: A.title, lesson: L.title, program: L.program, skills: L.skills || [], scoreType: ps?.scoreType ?? "", kind: L.kind,
        className: C.name, studentId: sid, student: users.get(sid)?.displayName ?? "?", username: users.get(sid)?.username ?? "?", work, timing, grade: gstate, attempts: subs.length,
        pct, score: ps ? ps.score : null, max: ps ? ps.max : null, lastAt: subs.map(a => a.lastSubmitAt).sort().pop() ?? null,
        attemptId: pick ? pick.id : subs.length ? subs[subs.length - 1].id : null, dueAt: A.dueAt });
      if (pick && ["quiz", "match"].includes(L.kind)) for (const d of last(pick).detail || []) {
        const key = L.id + "|" + (d.i ?? d.a), w = wrong.get(key) ?? { w: 0, t: 0, title: L.title };
        w.t++; if (!d.ok) w.w++; wrong.set(key, w);
      }
    }
  }
  summary.submitRate = summary.assigned ? Math.round(1000 * summary.submitted / summary.assigned) / 10 : null;
  summary.avgPct = pcts.length ? Math.round(10 * pcts.reduce((a, b) => a + b, 0) / pcts.length) / 10 : null;
  const hardItems = [...wrong.entries()].filter(([, v]) => v.w).sort((a, b) => b[1].w - a[1].w).slice(0, 8)
    .map(([k, v]) => { const it = k.split("|")[1]; return { item: /^\d+$/.test(it) ? Number(it) : it, lesson: v.title, wrong: v.w, total: v.t }; });
  return { summary, rows, hardItems, method, note: "Tỷ lệ nộp = số HS có ≥1 lần nộp / số HS được giao. Điểm = " + (method === "best" ? "điểm cao nhất" : "lần cuối hợp lệ đã chấm") + ", quy về %. Bài chờ chấm tính là đã nộp, chưa vào điểm TB." };
}
const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

export async function reportCsv(u: Doc, f: Doc): Promise<string> {
  const r = await report(u, f);
  const vn = (s: string | null) => s ? new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(s)).replace(",", "") : "";
  const q = (v: unknown) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const lines = [["Lớp", "Mã HS", "Họ tên", "Bài giao", "Chương trình", "Trạng thái làm bài", "Đúng hạn", "Tình trạng chấm", "Số lần nộp", "Điểm", "Tối đa", "%", "Loại điểm", "Nộp lần cuối (giờ VN)", "Hạn nộp (giờ VN)"].join(",")];
  for (const x of r.rows) lines.push([x.className, x.username, x.student, x.assignmentTitle, x.program === "sgk" ? "SGK" : x.program === "cambridge" ? "Cambridge" : x.program,
    WORK[x.work], TIMING[x.timing], GRADE[x.grade], x.attempts, x.score ?? "", x.max ?? "", x.pct ?? "", SCORET[x.scoreType] ?? "", vn(x.lastAt), vn(x.dueAt)].map(q).join(","));
  return "﻿" + lines.join("\r\n") + "\r\n"; // BOM để Excel đọc đúng tiếng Việt
}
export { parseIso };
