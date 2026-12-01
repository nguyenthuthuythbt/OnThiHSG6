/** Dữ liệu GIẢ cho demo (không dùng tên thật). Chỉ gọi được khi chạy với Firebase Emulator. */
import { Doc, db, nowIso, uid, createAccount, audit, PROJECT_ID } from "./core";
import { scan } from "./imports";
import * as S from "./services";

export const DEMO_PW = "demo1234";

async function wipe() {
  const fs = process.env.FIRESTORE_EMULATOR_HOST, au = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  if (!fs || !au) throw new Error("Chỉ xoá dữ liệu khi dùng Emulator.");
  await fetch(`http://${fs}/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`, { method: "DELETE" });
  await fetch(`http://${au}/emulator/v1/projects/${PROJECT_ID}/accounts`, { method: "DELETE" });
}
const mc = (q: string, options: string[], answer: number, explain = "", type = "mcq", extra: Doc = {}) => ({ type, q, options, answer, explain, ...extra });

async function lesson(id: string, title: string, program: string, grade: number | null, book: string, unit: string, lessonName: string, skills: string[], kind: string, content: Doc, level: string | null = null) {
  await db.collection("lessons").doc(id).set({ id, title, program, grade, book, unit, lessonName, level, skills, kind, status: "published", sample: true,
    scoreType: kind === "writing" ? "manual" : "official", versions: { "1": { content, createdAt: nowIso() } }, latestVersion: 1, publishedVersion: 1, createdAt: nowIso(), createdBy: "seed" });
}

export async function seedAll() {
  await wipe();
  await scan();                                             // tạo bài game HTML (nháp) từ imports/
  const admin = await createAccount("quantri", DEMO_PW, "Quản trị demo", "admin");
  const t1 = await createAccount("gv.demo", DEMO_PW, "Giáo viên Demo", "teacher");
  const t2 = await createAccount("gv.khac", DEMO_PW, "Giáo viên Khác (demo)", "teacher");
  const cls = (id: string, name: string, grade: number, teacher: Doc) => ({ id, name, grade, teacherIds: [teacher.id], studentIds: [] as string[] });
  const c1 = cls("cls_6a7", "6A7", 6, t1), c2 = cls("cls_6a8", "6A8", 6, t2), c3 = cls("cls_3a1", "3A1", 3, t1);
  const names = ["An", "Bình", "Chi", "Dũng", "Giang", "Hà", "Khoa", "Lan", "Mai", "Nam"];
  const studs: Doc[] = [];
  for (let i = 1; i <= 10; i++) {
    const s = await createAccount(`hs${String(i).padStart(2, "0")}`, DEMO_PW, `Học sinh Mẫu ${String(i).padStart(2, "0")} (${names[i - 1]})`, "student");
    (i <= 6 ? c1 : i <= 8 ? c2 : c3).studentIds.push(s.id); studs.push(s);
  }
  for (const c of [c1, c2, c3]) await db.collection("classes").doc(c.id).set(c);

  await lesson("sgk6-u4-vocab", "Unit 4 – Vocabulary: Places in a neighbourhood", "sgk", 6, "Global Success", "Unit 4: My Neighbourhood", "Lesson 1 – A Closer Look 1", ["vocabulary"], "quiz",
    { intro: "Bài mẫu tự soạn (không phải nội dung SGK).", items: [
      mc("A place where we borrow books is a ____.", ["library", "market", "hospital"], 0, "Library = thư viện."),
      mc("We buy fruit and vegetables at the ____.", ["museum", "market", "temple"], 1, "Market = chợ."),
      mc("People go there when they are ill: the ____.", ["cinema", "hospital", "workshop"], 1, "Hospital = bệnh viện."),
      mc("We watch films at the ____.", ["cinema", "library", "market"], 0, "Cinema = rạp chiếu phim."),
      { type: "gap", q: "Complete: A ____ is a place where people pray. (t _ m p l e)", answer: ["temple"], explain: "Temple = đền, chùa." },
      { type: "gap", q: "Complete: My neighbourhood is very ____. (quiet / noisy: không ồn ào)", answer: ["quiet"], explain: "Quiet = yên tĩnh." }] });
  await lesson("cam-movers-listen1", "Movers – Nghe và chọn đáp án: Daily life", "cambridge", null, "Cambridge Young Learners", "A1 Movers", "Chủ đề: Daily life · 10 phút · Mức 1", ["listening"], "quiz",
    { intro: "Bài mẫu. Bấm 🔊 để nghe (giọng đọc của trình duyệt).", items: [
      mc("Nghe và chọn: What time does Tom get up?", ["6:30", "7:30", "8:30"], 1, "", "listen", { audioText: "Tom gets up at seven thirty every morning." }),
      mc("Nghe và chọn: What does Mary eat for breakfast?", ["rice", "bread", "noodles"], 2, "", "listen", { audioText: "Mary eats noodles for breakfast." }),
      mc("Nghe và chọn: How does Ben go to school?", ["by bike", "by bus", "on foot"], 0, "", "listen", { audioText: "Ben goes to school by bike." })] }, "A1 Movers");
  await lesson("cam-starters-match1", "Starters – Game ghép cặp: Animals", "cambridge", null, "Cambridge Young Learners", "Pre A1 Starters", "Chủ đề: Animals · 5 phút · Mức 1", ["vocabulary"], "match",
    { intro: "Bài mẫu. Chạm một từ rồi chạm nghĩa tương ứng.", pairs: [{ a: "cat", b: "con mèo" }, { a: "dog", b: "con chó" }, { a: "bird", b: "con chim" }, { a: "fish", b: "con cá" }, { a: "horse", b: "con ngựa" }] }, "Pre A1 Starters");
  await lesson("sgk6-u4-writing", "Unit 4 – Writing: My neighbourhood", "sgk", 6, "Global Success", "Unit 4: My Neighbourhood", "Mục Writing bổ sung", ["writing"], "writing",
    { intro: "Bài mẫu.", prompt: "Write 30–40 words about your neighbourhood. Use: there is/are, near, quiet/noisy.", minWords: 30, rubric: [{ name: "Nội dung", max: 4 }, { name: "Từ vựng & ngữ pháp", max: 4 }, { name: "Trình bày", max: 2 }] });
  await lesson("ext-demo-link", "Link ngoài (ví dụ) – Bài tập bên ngoài", "sgk", 6, "Global Success", "Unit 4: My Neighbourhood", "Bài chỉ mở link", ["reading"], "external", { url: "https://example.com/" });
  await db.collection("lessons").doc("ext-demo-link").update({ scoreType: "none" });

  // Demo: xuất bản sẵn các game đã nhập để thử ngay (bài nhập thật luôn vào kho ở dạng NHÁP).
  const games = (await db.collection("lessons").where("kind", "==", "html_game").get()).docs;
  for (const g of games) await g.ref.update({ status: "published", publishedVersion: g.data().latestVersion });

  const now = new Date(), H = 3600e3, D = 24 * H;
  const assign = async (lid: string, title: string, dueDays: number, cls: Doc, o: Doc = {}) => {
    const L = (await db.collection("lessons").doc(lid).get()).data()!;
    const A = { id: uid("asg"), lessonId: lid, version: L.publishedVersion, classId: cls.id, title, assignedTo: [...cls.studentIds], opensAt: nowIso(new Date(+now - 5 * D)),
      dueAt: nowIso(new Date(+now + dueDays * D)), maxAttempts: o.maxAttempts ?? 2, allowLate: o.allowLate ?? true, feedback: o.feedback ?? "full", createdBy: t1.id, createdAt: nowIso(new Date(+now - 5 * D)) };
    await db.collection("assignments").doc(A.id).set(A); return A;
  };
  const a1 = await assign("sgk6-u4-vocab", "Từ vựng Unit 4 (tuần này)", 3, c1);
  const a2 = await assign("cam-starters-match1", "Ghép cặp Animals (đã quá hạn hôm qua)", -1, c1, { maxAttempts: 1 });
  const a3 = await assign("sgk6-u4-writing", "Viết về khu phố của em", 5, c1, { maxAttempts: 1 });
  if (games.some(g => g.id === "lq-g6-u1-my-new-school")) await assign("lq-g6-u1-my-new-school", "Game nghe Unit 1 – Listening Quest", 6, c1, { maxAttempts: 0 });
  const g3 = games.find(g => g.id.startsWith("lq-g3-u1"));
  if (g3) await assign(g3.id, "Game nghe lớp 3 – Unit 1", 5, c3, { maxAttempts: 0 });

  const s = c1.studentIds.map(id => studs.find(x => x.id === id)!);
  const doIt = async (u: Doc, A: Doc, ans: Doc, when: Date) => {
    const a = await S.startAttempt(u, { assignmentId: A.id }, new Date(+when - 8 * 60e3));
    await S.submitBuiltin(u, a.id, uid("sub"), ans, when);
  };
  await doIt(s[0], a1, { 0: 0, 1: 1, 2: 1, 3: 0, 4: "temple", 5: "quiet" }, new Date(+now - 20 * H));
  await doIt(s[1], a1, { 0: 0, 1: 0, 2: 1, 3: 1, 4: "Temple", 5: "noisy" }, new Date(+now - 5 * H));
  await S.startAttempt(s[2], { assignmentId: a1.id }, new Date(+now - H));            // đang làm
  const pairs = { cat: "con mèo", dog: "con chó", bird: "con chim", fish: "con cá", horse: "con ngựa" };
  await doIt(s[0], a2, { pairs }, new Date(+now - 2 * D));
  await doIt(s[1], a2, { pairs: { ...pairs, fish: "con chó" } }, new Date(+now - 2 * H));  // nộp muộn
  await doIt(s[3], a3, { text: "My neighbourhood is quiet. There is a small park near my house. There are two shops and a library. I like it." }, new Date(+now - 3 * H));
  await audit(admin.id, "seed");
}
