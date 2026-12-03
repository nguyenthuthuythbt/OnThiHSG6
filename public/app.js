"use strict";
/* Tiếng Anh cùng cô Thủy – giao diện (JS thuần, không cần build) */
const $app = document.getElementById("app");
let ME = null, timer = null;
/* replaceChildren nhận cả mảng/null: tự làm phẳng và bỏ giá trị rỗng (tránh hiện chữ "[object HTMLDivElement]" hay "null") */
{ const rc = Element.prototype.replaceChildren; Element.prototype.replaceChildren = function (...a) { return rc.apply(this, a.flat(9).filter(x => x != null && x !== false)); }; }

function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "class") e.className = v;
    else if (k === "value") e.value = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
async function api(method, path, body) {
  const r = await fetch(path, { method, headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" }, body: body ? JSON.stringify(body) : undefined });
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (r.status === 401 && ME && path !== "/api/login") { ME = null; setTimeout(route, 0); }   // phiên hết hạn: về trang đăng nhập
  if (!r.ok) { const er = new Error(j.error || "Lỗi " + r.status); er.status = r.status; throw er; }
  return j;
}
const fmt = iso => iso ? new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" }).format(new Date(iso)) : "—";
const vnInput = d => { // giờ VN cho ô datetime-local
  const p = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" }).format(d); return p.replace(" ", "T");
};
const toIso = v => v ? v + ":00+07:00" : "";
const SK = { vocabulary: "Từ vựng", grammar: "Ngữ pháp", pronunciation: "Phát âm", listening: "Nghe", speaking: "Nói", reading: "Đọc", writing: "Viết" };
const KIND = { quiz: "Trắc nghiệm / điền từ", match: "Game ghép cặp", writing: "Viết (máy chấm)", speaking: "Nói (máy chấm)", html_game: "Game HTML", external: "Link ngoài" };
const WORK = { not_started: "Chưa bắt đầu", in_progress: "Đang làm", submitted: "Đã nộp" };
const TIMING = { open: "Còn hạn", on_time: "Đúng hạn", late: "Nộp muộn", overdue_missing: "Quá hạn chưa nộp" };
const GRADE = { none: "—", pending: "Chờ chấm", graded: "Đã chấm", untracked: "Results are not tracked for this lesson" };
const SCORET = { official: "Điểm bài tập", practice: "Điểm luyện tập", manual: "Giáo viên chấm" };
const SKE = { vocabulary: "Vocabulary", grammar: "Grammar", pronunciation: "Pronunciation", listening: "Listening", speaking: "Speaking", reading: "Reading", writing: "Writing" };
const isSt = () => ME && ME.role === "student";
const chips = L => [L.sample && h("span", { class: "chip sample" }, isSt() ? "Sample" : "Bài mẫu"), L.program === "cambridge" ? h("span", { class: "chip" }, L.level || "Cambridge") : h("span", { class: "chip" }, (isSt() ? "Grade " : "Lớp ") + (L.grade || "")), ...(L.skills || []).map(s => h("span", { class: "chip" }, (isSt() ? SKE : SK)[s] || s))];

function toast(msg, bad) { const t = h("div", { class: "save " + (bad ? "bad" : "ok"), style: "position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:30" }, msg); document.body.append(t); setTimeout(() => t.remove(), 3500); }
function modal(content) { const m = h("div", { class: "modal", onclick: e => e.target === m && m.remove() }, h("div", null, content)); document.body.append(m); return m; }

// Cô tự gõ mật khẩu (>= 6 ký tự). Không còn tự tạo ngẫu nhiên.
function askPassword(list, className) {
  const inp = h("input", { type: "text", placeholder: "Gõ mật khẩu mới (ít nhất 6 ký tự)", style: "width:100%;padding:10px;font-size:16px", autocomplete: "off" });
  const err = h("p", { class: "err" });
  const who = list.length === 1 ? list[0].username : `cả ${list.length} học sinh lớp ${className}`;
  const m = modal([h("h3", null, "Đặt mật khẩu cho " + who), inp, err,
    h("p", { class: "mu" }, "Cô tự đặt để dễ nhớ. Học sinh đang đăng nhập sẽ bị đăng xuất."),
    h("button", { class: "btn", onclick: async () => {
      const pw = inp.value.trim();
      if (pw.length < 6) { err.textContent = "Mật khẩu cần ít nhất 6 ký tự."; return; }
      try {
        for (const st of list) await api("POST", `/api/t/students/${st.id}/reset-password`, { password: pw });
        m.remove();
        modal([h("h3", null, "Đã đặt mật khẩu"), h("p", null, "Mật khẩu mới của " + who + ":"), h("h2", null, pw)]);
      } catch (e) { err.textContent = e.message; }
    } }, "Lưu mật khẩu")]);
  setTimeout(() => inp.focus(), 50);
}

// Chuyển học sinh sang lớp khác.
function moveStudent(st, classes, fromId) {
  const opts = classes.filter(k => k.id !== fromId);
  if (!opts.length) { toast("Chưa có lớp khác để chuyển. Hãy tạo lớp trước.", true); return; }
  const sel = h("select", { style: "width:100%;padding:10px;font-size:16px" }, opts.map(k => h("option", { value: k.id }, k.name)));
  const err = h("p", { class: "err" });
  const m = modal([h("h3", null, "Chuyển " + st.username + " (" + st.displayName + ") sang lớp:"), sel, err,
    h("button", { class: "btn", onclick: async () => { try { await api("POST", `/api/t/students/${st.id}/move`, { classId: sel.value }); m.remove(); toast("Đã chuyển lớp"); viewClasses(); } catch (e) { err.textContent = e.message; } } }, "Chuyển")]);
}
// Xóa hẳn học sinh (hỏi lại trước khi xóa).
function deleteStudent(st) {
  const err = h("p", { class: "err" });
  const m = modal([h("h3", null, "Xóa học sinh " + st.username + "?"),
    h("p", null, st.displayName + ": tài khoản, mật khẩu đã lưu và toàn bộ bài đã làm sẽ bị xóa hẳn, không khôi phục được."), err,
    h("div", { class: "row" }, h("button", { class: "btn", style: "background:#D64532", onclick: async () => { try { await api("POST", `/api/t/students/${st.id}/delete`); m.remove(); toast("Đã xóa học sinh"); viewClasses(); } catch (e) { err.textContent = e.message; } } }, "Xóa hẳn"),
      h("button", { class: "btn sec", onclick: () => m.remove() }, "Không xóa"))]);
}

// Học sinh tự đổi mật khẩu (cô vẫn xem lại được mật khẩu mới).
function changeMyPassword() {
  const cur = h("input", { type: "password", autocomplete: "current-password", placeholder: "Current password", style: "width:100%;padding:10px;font-size:16px" });
  const n1 = h("input", { type: "password", autocomplete: "new-password", placeholder: "New password (at least 6 characters)", style: "width:100%;padding:10px;font-size:16px;margin-top:8px" });
  const n2 = h("input", { type: "password", autocomplete: "new-password", placeholder: "Type the new password again", style: "width:100%;padding:10px;font-size:16px;margin-top:8px" });
  const err = h("p", { class: "err" });
  const m = modal([h("h3", null, "Change password"), cur, n1, n2, err,
    h("p", { class: "mu" }, "Ms Thuy can see your password to help if you forget it. Please do not use a password from another account."),
    h("div", { class: "row" }, h("button", { class: "btn", onclick: async () => {
      err.textContent = "";
      if (n1.value.trim().length < 6) { err.textContent = "The new password needs at least 6 characters."; return; }
      if (n1.value !== n2.value) { err.textContent = "The two new passwords are different."; return; }
      try { await api("POST", "/api/me/password", { current: cur.value, password: n1.value }); m.remove(); toast("Password changed"); } catch (e) { err.textContent = e.message; }
    } }, "Save new password"), h("button", { class: "btn sec", onclick: () => m.remove() }, "Cancel"))]);
  setTimeout(() => cur.focus(), 50);
}

// Xóa lớp: hỏi lại; chọn giữ hoặc xóa luôn tài khoản học sinh.
function deleteClass(c) {
  const n = c.students.length, err = h("p", { class: "err" }), msg = h("p", { class: "mu" });
  const run = async withStudents => {
    err.textContent = "";
    try {
      if (withStudents) for (let i = 0; i < c.students.length; i++) { msg.textContent = `Đang xóa học sinh ${i + 1}/${n}…`; await api("POST", `/api/t/students/${c.students[i].id}/delete`); }
      await api("POST", `/api/t/classes/${c.id}/delete`); m.remove(); toast("Đã xóa lớp " + c.name); viewClasses();
    } catch (e) { err.textContent = "Dừng giữa chừng: " + e.message + ". Cô thử lại, phần đã xóa sẽ không bị làm lại."; viewClasses(); }
  };
  const m = modal([h("h3", null, `Xóa lớp ${c.name}?`),
    h("p", null, n ? `Lớp có ${n} học sinh. Cô chọn:` : "Lớp trống, xóa là xong."), err, msg,
    n ? h("p", null, h("button", { class: "btn", onclick: () => run(false) }, "Xóa lớp, GIỮ tài khoản học sinh")) : null,
    n ? h("p", { class: "mu" }, "Học sinh vẫn còn tài khoản, nhưng chưa thuộc lớp nào. Nhập lại danh sách vào lớp mới thì các em tự vào lớp.") : null,
    h("p", null, h("button", { class: "btn", style: "background:#D64532", onclick: () => run(true) }, n ? "Xóa lớp VÀ xóa hẳn cả tài khoản, bài làm của học sinh" : "Xóa lớp")),
    n ? h("p", { class: "mu" }, "Không khôi phục được.") : null,
    h("p", null, h("button", { class: "btn sec", onclick: () => m.remove() }, "Không xóa"))]);
}

/* ============ Khung chung ============ */
/* Màu nhấn riêng cho từng mục của giáo viên (c: màu trang trí, d: nền nút, ink: chữ trên nút, s: nền nhạt). Học sinh giữ giao diện cũ. */
const SEC = {
  "#/t": { c: "#0C3DAE", d: "#08308E", ink: "#fff", s: "#DCE4F7" },
  "#/t/assign": { c: "#F5A800", d: "#FFD646", ink: "#3B2A00", s: "#FFF1C2" },
  "#/t/lessons": { c: "#3B82F6", d: "#2563EB", ink: "#fff", s: "#E3EEFF" },
  "#/t/grading": { c: "#F0624D", d: "#D64532", ink: "#fff", s: "#FFE6E1" },
  "#/t/classes": { c: "#8B5CF6", d: "#7C3AED", ink: "#fff", s: "#EFE8FF" },
  "#/t/ohmin": { c: "#EC4899", d: "#DB2777", ink: "#fff", s: "#FFE4F1" },
  "#/t/vault": { c: "#0EA5B7", d: "#0E7C8C", ink: "#fff", s: "#D9F3F7" } };
function shell(active, body) {
  const nav = ME.role === "student" ? [["#/", "My Assignments"], ["#/practice", "Practice"], ["#/ohmin", "Learn with Ohmin"], ["#/history", "My History"]]
    : [["#/t", "Báo cáo"], ["#/t/assign", "Giao bài"], ["#/t/lessons", "Kho bài"], ["#/t/grading", "Chấm bài"], ["#/t/classes", "Lớp & học sinh"], ["#/t/ohmin", "Ohmin 21 ngày"], ["#/t/vault", "🔒 Kho riêng của cô"]];
  const teacher = ME.role !== "student", sc = SEC[active] || SEC["#/t"];
  document.body.className = teacher ? "teacher" : "";
  if (teacher) for (const [k, v] of Object.entries({ "--ac": sc.c, "--ac-d": sc.d, "--ac-ink": sc.ink, "--ac-s": sc.s })) document.body.style.setProperty(k, v);
  $app.replaceChildren(
    h("div", { class: "top" }, h("a", { href: "/", style: "color:inherit;text-decoration:none" }, h("b", null, "Ms Thuy's English Class")), ...nav.map(([href, t]) => h("a", { href, class: active === href ? "on" : "", style: teacher && SEC[href] ? "--c:" + SEC[href].c : null }, t)), h("span", { class: "sp" }),
      h("span", { class: "mu", style: "color:#BECDEF" }, ME.displayName), ME.role === "student" ? h("button", { onclick: changeMyPassword }, "Change password") : null, h("button", { onclick: async () => { await api("POST", "/api/logout"); ME = null; document.body.className = ""; route(); } }, "Log out")),
    h("div", { class: "wrap" }, body));
}
const loading = () => h("p", { class: "empty" }, "Loading…");
const failed = (e, retry) => h("div", { class: "empty" }, h("p", { class: "err" }, "Không tải được: " + e.message), h("button", { class: "btn sec", onclick: retry }, "Thử lại"));

/* ============ Đăng nhập ============ */
function viewLogin() {
  const err = h("p", { class: "err" });
  const u = h("input", { id: "u", autocomplete: "username", autocapitalize: "none" }), p = h("input", { id: "p", type: "password", autocomplete: "current-password" });
  const go = async e => { e.preventDefault(); err.textContent = ""; try { await api("POST", "/api/login", { username: u.value, password: p.value }); await boot(); } catch (x) { err.textContent = x.message; } };
  $app.replaceChildren(h("div", { class: "wrap" },
    h("div", { class: "hero" }, h("img", { src: "/assets/brand/banner.jpg?v=6", alt: "Ms Thuy's English Class" })),
    h("form", { class: "form card", onsubmit: go }, h("h1", null, "Log in"),
      h("label", { for: "u" }, "Username"), u, h("label", { for: "p" }, "Password"), p, err,
      h("p", null, h("button", { class: "btn", type: "submit" }, "Start learning")),
      h("p", { class: "mu" }, "Your username and password are given by Ms Thuy."))));
}

/* ============ HỌC SINH ============ */
function tiles() {
  const go = (tab, grade) => () => { CAT_TAB = tab; CAT_GRADE = grade || ""; location.hash = "#/practice"; };
  const tile = (icon, title, sub, onclick, extra) => h("div", { class: "card tile", style: "cursor:pointer", onclick }, h("div", { style: "font-size:34px" }, icon), h("h3", null, title), h("p", { class: "mu" }, sub), extra);
  return h("div", { class: "grid", style: "margin:14px 0" },
    tile("📘", "Global Success", "Grades 1–9 · practice unit by unit", go("sgk"),
      h("div", null, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(g => h("button", { class: "chip", style: "border:0;cursor:pointer", onclick: e => { e.stopPropagation(); go("sgk", String(g))(); } }, "Grade " + g)))),
    tile("🎓", "Cambridge & Practice", "Starters · Movers · Flyers · Listening · Speaking · Writing · Pre-IELTS", go("cambridge")),
    tile("🧒", "Learn with Ohmin", "21-day speaking challenge, a few minutes a day", () => { location.hash = "#/ohmin"; }),
    tile("📈", "My History", "See your submitted work and scores", () => { location.hash = "#/history"; }));
}
async function viewHome() {
  shell("#/", [h("div", { class: "hero" }, h("img", { src: "/assets/brand/banner.jpg?v=6", alt: "Ms Thuy's English Class – Helping every student find their English voice" })),
    h("h1", null, "Hello, " + ME.displayName + "!"), tiles(), h("div", { id: "lb" }), h("div", { id: "list" }, loading())]);
  api("GET", "/api/s/leaderboard").then(r => { const b = document.getElementById("lb"); if (!b || !r.className) return; b.replaceChildren(h("h2", null, "🏆 Class Top 5 · " + r.className),
    h("div", { class: "card" }, r.top.length ? topList(r.top, "points", "Total points (up to 10 per task)") : h("p", { class: "mu" }, "No scores yet. Finish a task to start the race!"),
      r.me ? h("p", null, "Your position: ", h("b", null, "#" + r.me.rank), ` of ${r.students} · ${r.me.points} points · ${r.me.done} tasks marked`) : null)); }).catch(() => {});
  try {
    const { assignments } = await api("GET", "/api/s/assignments");
    const box = document.getElementById("list");
    if (!assignments.length) return box.replaceChildren(h("p", { class: "empty" }, "No assignments yet. You can try the Practice page."));
    box.replaceChildren(h("h2", null, "Assigned by Ms Thuy"), h("div", { class: "grid" }, assignments.map(a => {
      const st = a.state === "submitted" ? h("span", { class: "chip ok" }, "Submitted" + (a.late ? " (late)" : "")) : a.state === "in_progress" ? h("span", { class: "chip warn" }, "In progress") : h("span", { class: "chip" }, "Not started");
      const r = a.result;
      return h("div", { class: "card" }, h("h3", null, a.title), h("div", null, chips(a.lesson), st, a.overdue && a.state !== "submitted" && h("span", { class: "chip bad" }, "Overdue")),
        h("p", { class: "mu" }, "Due: " + fmt(a.dueAt) + (a.resume ? " · you can come back until the deadline" : a.maxAttempts ? ` · ${a.attemptsLeft}/${a.maxAttempts} tries left` : " · unlimited tries") + (a.overdue && a.allowLate ? " · late work accepted" : "")),
        a.pending && h("p", null, "⏳ Submitted. Waiting for marking."),
        r && r.gradeState === "graded" && h("p", null, h("b", null, `Score: ${r.score}/${r.max}`), r.scoreType === "practice" ? " (practice score)" : ""),
        a.state === "submitted" && h("button", { class: "btn sec sm", style: "margin-right:8px", onclick: () => modal([rankPanel(a.id)]) }, "🏅 My rank"), a.canStart ? h("button", { class: "btn", onclick: () => startAssigned(a.id) }, a.resume && a.state !== "not_started" ? "Continue" : a.state === "submitted" ? "Try again" : "Start") : h("button", { class: "btn", disabled: true }, a.overdue ? "Closed" : "No tries left"));
    })));
  } catch (e) { document.getElementById("list").replaceChildren(failed(e, viewHome)); }
}
async function startAssigned(id) { try { const { attempt } = await api("POST", "/api/attempts/start", { assignmentId: id }); location.hash = "#/do/" + attempt.id; } catch (e) { toast(e.message, true); } }
async function startPractice(id) { try { const { attempt } = await api("POST", "/api/attempts/start", { lessonId: id }); location.hash = "#/do/" + attempt.id; } catch (e) { toast(e.message, true); } }

let CAT_TAB = "sgk", CAT_GRADE = "";
async function viewPractice() {
  shell("#/practice", [h("h1", null, "Practice"), h("div", { id: "cat" }, loading())]);
  try {
    const { lessons } = await api("GET", "/api/s/catalog");
    const draw = () => {
      const L = lessons.filter(l => l.program === CAT_TAB && (CAT_TAB !== "sgk" || !CAT_GRADE || String(l.grade) === CAT_GRADE)), groups = {};
      for (const l of L) { const k = CAT_TAB === "sgk" ? `Grade ${l.grade} · ${l.book} · ${l.unit}` : `${l.level || l.unit} · ${l.book}`; (groups[k] = groups[k] || []).push(l); }
      document.getElementById("cat").replaceChildren(
        h("div", { class: "tabs" }, [["sgk", "Global Success"], ["cambridge", "Cambridge & Practice"]].map(([k, t]) => h("button", { class: CAT_TAB === k ? "on" : "", onclick: () => { CAT_TAB = k; draw(); } }, t))),
        CAT_TAB === "sgk" ? h("div", { style: "margin-bottom:8px" }, ["", 1, 2, 3, 4, 5, 6, 7, 8, 9].map(g => h("button", { class: "chip" + (CAT_GRADE === String(g) ? " ok" : ""), style: "border:0;cursor:pointer;font-size:15px;padding:6px 14px", onclick: () => { CAT_GRADE = String(g); draw(); } }, g === "" ? "All grades" : "Grade " + g))) : null,
        ...(!L.length ? [h("p", { class: "empty" }, "No lessons yet.")] : Object.entries(groups).map(([g, ls]) => h("div", null, h("h2", null, g), h("div", { class: "grid" }, ls.map(l => h("div", { class: "card" }, h("h3", null, l.title), chips(l), h("p", { class: "mu" }, l.lessonName || ""), h("button", { class: "btn", onclick: () => startPractice(l.id) }, "Practise now"))))))));
    }; draw();
  } catch (e) { document.getElementById("cat").replaceChildren(failed(e, viewPractice)); }
}
async function viewHistory() {
  shell("#/history", [h("h1", null, "My History"), h("div", { id: "hs" }, loading())]);
  try {
    const { history } = await api("GET", "/api/s/history");
    document.getElementById("hs").replaceChildren(!history.length ? h("p", { class: "empty" }, "You have not submitted anything yet.") :
      h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Lesson", "Type", "Submitted", "Result"].map(x => h("th", null, x)))),
        h("tbody", null, history.map(x => h("tr", null, h("td", null, x.lesson), h("td", null, x.mode === "practice" ? "Practice" : "Assigned"), h("td", null, fmt(x.at) + (x.late ? " (late)" : "")),
          h("td", null, x.gradeState === "pending" ? "Waiting for marking" : x.score != null ? `${x.score}/${x.max}${x.scoreType === "practice" ? " (practice)" : ""}` : "—")))))));
  } catch (e) { document.getElementById("hs").replaceChildren(failed(e, viewHistory)); }
}


/* ---- Kết quả máy chấm (Writing / Speaking) ---- */
const CRIT = { content: "Content", comm: "Communicative Achievement", org: "Organisation", lang: "Language", gv: "Grammar & Vocabulary (counts double)", dm: "Discourse Management", pr: "Pronunciation", ic: "Interactive Communication (fluency)" };
const ETYPE = { SP: "Spelling", P: "Punctuation / capitals", VF: "Verb form / tense", SVA: "Subject–verb agreement", ART: "Articles", PREP: "Prepositions", PL: "Plurals", WO: "Word order", WW: "Wrong word", MISS: "Missing word", EXTRA: "Extra word", FRAG: "Fragment / run-on", L1: "Vietnamese influence", CON: "Linking word" };
function aiReport(ai, s) {
  const crit = Object.entries(ai.criteria || {}).map(([k, v]) => h("div", { style: "margin:8px 0" }, h("b", null, CRIT[k] || k), "  ", v.score == null ? h("span", { class: "chip" }, "Not assessed") : h("span", null, v.score + " / 5"),
    v.score != null && h("div", { class: "bar" }, h("i", { style: `width:${v.score / 5 * 100}%` })), v.evidence && h("div", { class: "mu" }, v.evidence)));
  const ul = (t, a) => a && a.length ? h("div", null, h("h3", null, t), h("ul", null, a.map(x => h("li", null, x)))) : null;
  return h("div", null,
    h("div", { class: "card" }, h("div", { class: "row" }, h("h2", { class: "sp", style: "margin:0" }, `Score: ${s.score}/${s.max}`), ai.cefr ? h("span", { class: "chip ok" }, "CEFR estimate: " + ai.cefr) : null),
      ai.words != null && h("p", { class: "mu" }, `${ai.words} words` + (ai.seconds ? ` · ${ai.seconds} seconds` : "") + (ai.wpm ? ` · ${ai.wpm} words per minute` : "")),
      ai.comment && h("p", null, ai.comment), (ai.unclear || []).length ? h("p", { class: "mu" }, "🔇 The machine could not hear these parts clearly, so they were NOT marked: “" + ai.unclear.join("” · “") + "”") : null, (ai.caps || []).length ? h("p", { class: "mu" }, "Note: " + ai.caps.join("; ")) : null),
    h("div", { class: "card" }, h("h3", null, "Score for each criterion"), ...crit),
    (ai.coverage || []).length ? h("div", { class: "card" }, h("h3", null, "Points you covered"), ai.coverage.map(x => h("div", null, (x.covered ? "✅ " : "⬜ ") + x.point))) : null,
    (ai.errors || []).length ? h("div", { class: "card" }, h("h3", null, "Mistakes to fix"), ai.errors.map(e => h("p", null, h("s", { style: "color:#B91C1C" }, e.original), " → ", h("b", { style: "color:#166534" }, e.correction), h("span", { class: "chip", style: "margin-left:6px" }, ETYPE[e.type] || e.type), e.count > 1 ? " ×" + e.count : "", h("br"), h("span", { class: "mu" }, e.explain)))) : null,
    h("div", { class: "card" }, ul("What you did well", ai.strengths), ul("What to improve", ai.improve), ai.oneTask ? h("p", null, h("b", null, "Do this next: "), ai.oneTask) : null),
    h("p", { class: "mu" }, "Marked automatically by an AI assistant using Ms Thuy's marking criteria. Ms Thuy can check and change the mark."));
}

/* ---- Thứ hạng ---- */
function rankPanel(assignmentId) {
  const box = h("div", { class: "card" }, h("h3", null, "🏅 Where am I?"), h("p", { class: "mu" }, "Loading…"));
  api("GET", `/api/s/assignments/${assignmentId}/ranking`).then(r => {
    const mine = r.me ? h("p", { style: "font-size:20px" }, r.me.of < 2 ? "You are the first to finish this task! 🎉" : [`You are `, h("b", null, "#" + r.me.rank), ` of ${r.me.of} classmates who have finished this task.`], h("br"), h("span", { class: "mu" }, `Your score: ${r.me.score}/10` + (r.me.of < 2 ? "" : ` · You scored higher than ${r.me.ahead}% of them`) + ` · ${r.done}/${r.assigned} classmates have finished`))
      : h("p", null, "Finish this task to see your position. ", h("span", { class: "mu" }, `${r.done}/${r.assigned} classmates have finished.`));
    box.replaceChildren(h("h3", null, "🏅 Where am I?"), mine, topList(r.top, "score", "Top 5 on this task"));
  }).catch(() => box.replaceChildren(h("h3", null, "🏅 Where am I?"), h("p", { class: "mu" }, "Ranking is not available right now.")));
  return box;
}
function topList(rows, key, title) {
  if (!rows || !rows.length) return h("p", { class: "mu" }, "No scores yet.");
  const medal = ["🥇", "🥈", "🥉"];
  return h("div", null, h("h3", null, title), h("div", { class: "tw" }, h("table", null, h("tbody", null, rows.map(r => h("tr", { style: r.you ? "background:#FFF1C2;font-weight:800" : "" },
    h("td", null, medal[r.rank - 1] || "#" + r.rank), h("td", null, r.name + (r.you ? " (you)" : "")), h("td", null, key === "score" ? r.score + "/10" : r.points + " pts" + (r.done ? ` · ${r.done} tasks` : ""))))))));
}

/* ---- Làm bài ---- */
const outbox = { get: () => JSON.parse(localStorage.getItem("outbox") || "{}"), set: v => localStorage.setItem("outbox", JSON.stringify(v)) };
async function viewDo(aid) {
  shell("", [loading()]);
  let at; try { ({ attempt: at } = await api("GET", "/api/attempts/" + aid)); } catch (e) { return shell("", [failed(e, () => viewDo(aid))]); }
  const title = at.assignment ? at.assignment.title : at.lesson.title;
  const head = [h("p", null, h("a", { href: ME.role === "student" ? "#/" : "#/t/lessons" }, "← Back")), h("h1", null, title), h("div", null, chips(at.lesson)), at.mode === "preview" && h("p", { class: "chip warn" }, "Preview – not counted in reports")];
  const L = at.lesson;
  if (at.gameUrl || at.bridgeUrl) return shell("", [head, gameView(at)]);
  if (at.openOnly || at.externalUrl) return shell("", [head, h("div", { class: "card" }, h("p", null, "This lesson opens on another page."), h("p", { class: "chip warn" }, "Results are not tracked for this lesson"), h("p", null, h("a", { class: "btn", target: "_blank", rel: "noopener noreferrer", href: at.externalUrl || "#" }, "Open lesson")))]);
  const c = at.content, ans = {}, key = "sub_" + aid; let submitId = localStorage.getItem(key) || (localStorage.setItem(key, "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)), localStorage.getItem(key));
  const box = h("div"), status = h("div"), prog = h("div", { class: "bar" }, h("i", { style: "width:0" }));
  const update = () => { const n = L.kind === "match" ? Object.keys(ans.pairs || {}).length : (L.kind === "writing" || L.kind === "speaking") ? (ans.text ? 1 : 0) : Object.keys(ans).filter(k => ans[k] !== "").length, tot = L.kind === "match" ? c.lefts.length : (L.kind === "writing" || L.kind === "speaking") ? 1 : c.items.length; prog.firstChild.style.width = (100 * n / tot) + "%"; };
  const speak = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-GB"; u.rate = .9; speechSynthesis.speak(u); } catch (e) {} };
  if (L.kind === "quiz") box.append(...c.items.map(it => h("div", { class: "q" }, h("div", { class: "qt" }, (it.i + 1) + ". " + it.q), it.audioText && h("button", { class: "btn sec sm", onclick: () => speak(it.audioText), "aria-label": "Listen" }, "🔊 Listen"),
    it.type === "gap" ? h("div", null, h("input", { "aria-label": "Your answer", autocomplete: "off", oninput: e => { ans[it.i] = e.target.value; update(); } })) :
      h("div", { style: "margin-top:8px" }, it.options.map((o, oi) => h("button", { class: "opt", type: "button", onclick: e => { ans[it.i] = oi; [...e.currentTarget.parentNode.children].forEach(b => b.classList.remove("sel")); e.currentTarget.classList.add("sel"); update(); } }, String.fromCharCode(65 + oi) + ". " + o))))));
  if (L.kind === "match") {
    let pickL = null; ans.pairs = {}; const lb = {}, rb = {};
    box.append(h("p", null, "Tap a word on the left, then tap its match on the right."), h("div", { class: "pairs" },
      h("div", null, c.lefts.map(l => lb[l] = h("button", { class: "opt", type: "button", onclick: () => { if (ans.pairs[l]) return; pickL = l; Object.values(lb).forEach(b => b.classList.remove("sel")); lb[l].classList.add("sel"); } }, rich(l)))),
      h("div", null, c.rights.map(r => rb[r] = h("button", { class: "opt", type: "button", onclick: () => { if (!pickL || Object.values(ans.pairs).includes(r)) return; ans.pairs[pickL] = r; lb[pickL].classList.remove("sel"); lb[pickL].classList.add("done"); rb[r].classList.add("done"); lb[pickL].textContent = (pickL + " → " + r).replace(/\*\*/g, ""); pickL = null; update(); } }, rich(r))))));
  }
  if (L.kind === "writing") box.append(h("p", null, h("b", null, c.prompt)), c.minWords ? h("p", { class: "mu" }, "At least " + c.minWords + " words") : null, h("textarea", { "aria-label": "Your writing", oninput: e => { ans.text = e.target.value; update(); wc.textContent = e.target.value.trim().split(/\s+/).filter(Boolean).length + " words"; } }), (window.wc = h("span", { class: "mu" }, "0 words")));

  if (L.kind === "speaking") {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, maxS = c.seconds || 60;
    let rec = null, on = false, t0 = 0, tick = null, segs = [], interim = "", typedMode = !SR;
    const live = h("div", { class: "card", style: "min-height:90px;font-size:19px" }, h("span", { class: "mu" }, "Your words will appear here…"));
    const clock = h("div", { class: "chip", style: "font-size:18px" }, "0:00 / " + Math.floor(maxS / 60) + ":" + String(maxS % 60).padStart(2, "0"));
    const rb = h("button", { class: "btn", type: "button" }, "🎙 Start speaking");
    const typed = h("textarea", { "aria-label": "Type what you would say", placeholder: "Your browser cannot listen to you. Type what you would say. Typed answers are not marked by the machine: Ms Thuy will check them.", style: "display:" + (typedMode ? "block" : "none") });
    const paint = () => { const t = segs.map(x => x.t).join(" ") + (interim ? " " + interim : ""); live.replaceChildren(t.trim() ? document.createTextNode(t) : h("span", { class: "mu" }, "Your words will appear here…")); };
    const finish = () => { on = false; clearInterval(tick); try { rec && rec.stop(); } catch (e) {} rb.textContent = "🎙 Record again"; const text = segs.map(x => x.t).join(" ").trim(); ans.text = text; ans.segs = segs.map(x => ({ t: x.t, c: x.c })); ans.typed = false; ans.seconds = t0 ? Math.min(maxS, Math.round((Date.now() - t0) / 1000)) : 0; update(); };
    rb.onclick = () => {
      if (typedMode) return;
      if (on) return finish();
      segs = []; interim = ""; ans.text = ""; t0 = 0; paint();
      rec = new SR(); rec.lang = "en-US"; rec.continuous = true; rec.interimResults = true;
      rec.onresult = e => { if (!t0) t0 = Date.now(); interim = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) segs.push({ t: r[0].transcript.trim(), c: r[0].confidence || 0 }); else interim += r[0].transcript; } paint(); };
      rec.onerror = e => { if (e.error === "not-allowed" || e.error === "service-not-allowed") { toast("Please allow the microphone, then try again.", true); finish(); } };
      rec.onend = () => { if (on) { try { rec.start(); } catch (e) {} } };   // Chrome tự dừng khi im lặng → bật lại
      try { rec.start(); } catch (e) { toast("Could not start the microphone.", true); return; }
      on = true; rb.textContent = "⏹ Stop"; const s0 = Date.now();
      tick = setInterval(() => { const sec = Math.floor((Date.now() - s0) / 1000); clock.textContent = Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0") + " / " + Math.floor(maxS / 60) + ":" + String(maxS % 60).padStart(2, "0"); if (sec >= maxS) finish(); }, 250);
    };
    typed.oninput = () => { ans.text = typed.value; ans.segs = []; ans.typed = true; ans.seconds = 0; update(); };
    const clues = (c.clues || []).length ? h("div", { class: "card" }, h("h3", null, "Talk about:"), h("ul", null, c.clues.map(x => h("li", null, x)))) : null;
    const wb = (c.wordBank || []).length ? h("p", null, h("b", null, "Useful words: "), c.wordBank.map(w => h("span", { class: "chip" }, w))) : null;
    box.append(h("p", null, h("b", null, c.prompt)), clues, wb, h("p", { class: "mu" }, `Level ${c.level || "A2"} · speak for up to ${maxS} seconds.`), h("div", { class: "row" }, rb, clock), live, typed,
      !SR ? null : h("p", { class: "mu" }, "Use Chrome or Edge. Speak clearly in a quiet place."), SR ? h("p", null, h("button", { class: "btn sec sm", type: "button", onclick: () => { typedMode = true; typed.style.display = "block"; rb.disabled = true; } }, "My microphone does not work – I will type")) : null);
  }
  const btn = h("button", { class: "btn", onclick: () => send() }, "Submit");
  async function send() {
    btn.disabled = true; status.replaceChildren(h("div", { class: "save s" }, "⏳ Sending…"));
    try {
      const r = await api("POST", `/api/attempts/${aid}/submit`, { submitId, answers: ans });
      localStorage.removeItem(key); status.replaceChildren(); result(r.submission);
    } catch (e) {
      if (e.status && e.status < 500 && e.status !== 408) { status.replaceChildren(h("div", { class: "save bad" }, e.message)); btn.disabled = false; return; }
      status.replaceChildren(h("div", { class: "save bad" }, "⚠️ Could not send (network). Your work is still on this device. Code: " + submitId.slice(-6) + ". "), h("button", { class: "btn", onclick: send }, "Send again")); 
    }
  }
  function result(s) {
    box.replaceChildren(); btn.remove();
    const out = [h("div", { class: "save ok" }, "✅ Submitted" + (s.late ? " (late)" : "") + " at " + fmt(s.at))];
    if (s.gradeState === "pending") {
      const auto = ["writing", "speaking"].includes(L.kind) && !s.typed, note = h("p", null, auto ? "⏳ Your work is saved. The marking machine is busy, so it will try again automatically. Please keep this page open." : "⏳ Your work has been saved and is waiting to be marked.");
      out.push(note);
      if (auto) { let n = 0; const t = setInterval(async () => { if (!document.contains(note) || ++n > 12) return clearInterval(t); try { const r = await api("POST", `/api/attempts/${aid}/regrade`, {}); if (r.submission.gradeState === "graded") { clearInterval(t); result(r.submission); } } catch (e) {} }, 70000); }
    }
    else if (s.ai) out.push(aiReport(s.ai, s));
    else if (s.score != null) out.push(h("h2", null, `Score: ${s.score}/${s.max}`));
    else out.push(h("p", null, "Ms Thuy has received your work."));
    if (s.detail) out.push(...s.detail.map((d, i) => h("div", { class: "card" }, h("b", null, (d.i != null ? "Question " + (d.i + 1) : d.a) + (d.ok ? " ✔" : " ✘")), !d.ok && h("div", null, "Correct answer: " + (Array.isArray(d.correct) ? d.correct.join(" / ") : typeof d.correct === "number" ? String.fromCharCode(65 + d.correct) : d.correct)), d.explain && h("div", { class: "mu" }, d.explain))));
    if (s.comment && !s.ai) out.push(h("p", null, "Feedback: " + s.comment));
    if (at.assignment && ME.role === "student" && s.gradeState === "graded") out.push(rankPanel(at.assignment.id));
    out.push(h("p", null, h("a", { class: "btn", href: ME.role === "student" ? "#/" : "#/t/lessons" }, "Done")));
    status.replaceChildren(...out);
  }
  if (at.lastSubmission && at.status === "submitted") { result(at.lastSubmission); return shell("", [head, box, status]); }
  shell("", [head, prog, box, h("p", null, btn), status]); update();
}

/* **từ** → in đậm màu đỏ (dùng cho bài ghép cặp) */
function rich(t) { return String(t).split(/\*\*(.+?)\*\*/).map((x, i) => i % 2 ? h("b", { class: "hl" }, x) : x); }

/* ---- Game HTML qua postMessage (giao thức v1) ---- */
function gameView(at) {
  const gurl = at.gameUrl || at.bridgeUrl, origin = new URL(gurl).origin, fr = h("iframe", { src: gurl + "?po=" + encodeURIComponent(location.origin), title: "Game", sandbox: "allow-scripts allow-same-origin", allow: "microphone; fullscreen; autoplay", allowfullscreen: "" });
  const note = h("div"); const queue = []; let flushing = false;
  const ack = (m, extra) => fr.contentWindow && fr.contentWindow.postMessage(Object.assign({ v: 1, type: "GAME_ACK", submitId: m.submitId }, extra), origin);
  async function post(m) {
    const p = m.payload || {};
    try { const r = await api("POST", `/api/attempts/${at.id}/events`, { submitId: m.submitId, taskId: p.taskId, level: p.level, score: p.score, max: p.max, seconds: p.seconds, answers: p.answers }); ack(m, { ok: true, late: r.late }); return true; }
    catch (e) { if (e.status && e.status < 500) { ack(m, { ok: false, message: e.message }); return true; } ack(m, { ok: false, retry: true }); return false; }
  }
  async function flush() { if (flushing) return; flushing = true; while (queue.length) { if (await post(queue[0])) queue.shift(); else break; } flushing = false; if (queue.length) setTimeout(flush, 5000); }
  const onMsg = e => {
    if (!document.contains(fr)) return window.removeEventListener("message", onMsg);
    if (e.source !== fr.contentWindow || e.origin !== origin) return;            // đúng frame + đúng origin
    const m = e.data; if (!m || m.v !== 1 || typeof m.type !== "string") return;
    if (m.type === "GAME_READY") fr.contentWindow.postMessage({ v: 1, type: "GAME_INIT", attemptId: at.id, student: { displayName: ME.displayName, className: ME.className || "" } }, origin);
    else if (m.type === "GAME_SUBMIT") {
      if (m.attemptId !== at.id || !m.payload || typeof m.payload !== "object" || typeof m.submitId !== "string") return;  // đúng mã lượt đang hoạt động
      if (!queue.some(x => x.submitId === m.submitId)) queue.push(m); flush();
    }
  };
  window.addEventListener("message", onMsg);
  return h("div", null, h("div", { class: "row", style: "margin-bottom:8px" }, h("button", { class: "btn sec sm", onclick: () => (fr.requestFullscreen || fr.webkitRequestFullscreen).call(fr) }, "⛶ Full screen"), h("span", { class: "mu" }, "Game scores are practice scores. Your results are sent automatically when you finish each task.")), h("div", { class: "gamebox" }, fr), note, at.assignment ? h("p", null, h("button", { class: "btn sec sm", onclick: () => modal([rankPanel(at.assignment.id)]) }, "🏅 My rank")) : null);
}

/* ============ GIÁO VIÊN ============ */
let RP = { method: "last" }, RTIMER = null;
async function viewReport() {
  clearInterval(RTIMER);
  shell("#/t", [h("h1", null, "Báo cáo"), h("div", { id: "fl" }), h("div", { id: "rp" }, loading())]);
  const [{ classes }, { assignments }] = await Promise.all([api("GET", "/api/t/classes"), api("GET", "/api/t/assignments")]);
  const sel = (k, opts, label) => h("div", null, h("label", null, label), h("select", { onchange: e => { RP[k] = e.target.value; load(); } }, h("option", { value: "" }, "Tất cả"), opts.map(([v, t]) => h("option", { value: v, selected: RP[k] === v }, t))));
  const students = classes.flatMap(c => c.students.map(s => [s.id, c.name + " – " + s.displayName]));
  document.getElementById("fl").replaceChildren(h("div", { class: "filters" },
    sel("classId", classes.map(c => [c.id, c.name]), "Lớp"), sel("grade", [...new Set(classes.map(c => c.grade))].map(g => [String(g), "Khối " + g]), "Khối"), sel("studentId", students, "Học sinh"),
    sel("assignmentId", assignments.map(a => [a.id, a.title]), "Bài giao"), sel("program", [["sgk", "SGK"], ["cambridge", "Cambridge"]], "Chương trình"), sel("skill", Object.entries(SK), "Kỹ năng"),
    h("div", null, h("label", null, "Từ ngày (hạn)"), h("input", { type: "date", value: RP.from || "", onchange: e => { RP.from = e.target.value; load(); } })),
    h("div", null, h("label", null, "Đến ngày"), h("input", { type: "date", value: RP.to || "", onchange: e => { RP.to = e.target.value; load(); } })),
    h("div", null, h("label", null, "Cách tính điểm"), h("select", { onchange: e => { RP.method = e.target.value; load(); } }, h("option", { value: "last" }, "Lần cuối đã chấm (mặc định)"), h("option", { value: "best", selected: RP.method === "best" }, "Điểm cao nhất"))),
    h("a", { class: "btn sec sm", href: "/api/t/report.csv?" + new URLSearchParams(RP) }, "⬇ Xuất CSV")));
  async function load() {
    try {
      const r = await api("GET", "/api/t/report?" + new URLSearchParams(Object.fromEntries(Object.entries(RP).filter(([, v]) => v)))), s = r.summary;
      const st = (n, t) => h("div", { class: "stat" }, h("b", null, n == null ? "—" : n), h("span", null, t));
      document.getElementById("rp").replaceChildren(
        h("div", { class: "stats" }, st(s.assigned, "Được giao"), st(s.not_started, "Chưa bắt đầu"), st(s.in_progress, "Đang làm"), st(s.submitted, "Đã nộp"), st(s.overdue_missing, "Quá hạn chưa nộp"), st(s.late, "Nộp muộn"), st(s.pending, "Chờ chấm"), st(s.graded, "Đã chấm"),
          st(s.submitRate == null ? null : s.submitRate + "%", "Tỷ lệ nộp"), st(s.avgPct == null ? null : s.avgPct + "%", "Điểm TB (%)")),
        h("p", { class: "mu" }, r.note), s.untracked ? h("p", { class: "chip warn" }, s.untracked + " bài chỉ mở link: Chưa theo dõi được kết quả") : [],
        !r.rows.length ? h("p", { class: "empty" }, "Không có dữ liệu với bộ lọc này.") : h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Lớp", "Học sinh", "Bài giao", "Làm bài", "Hạn", "Chấm", "Lần nộp", "Điểm", "%", ""].map(x => h("th", null, x)))),
          h("tbody", null, r.rows.map(x => h("tr", null, h("td", null, x.className), h("td", null, x.student), h("td", null, x.assignmentTitle), h("td", null, WORK[x.work]),
            h("td", null, h("span", { class: "chip " + (x.timing === "late" ? "warn" : x.timing === "overdue_missing" ? "bad" : x.timing === "on_time" ? "ok" : "") }, TIMING[x.timing])),
            h("td", null, GRADE[x.grade]), h("td", null, x.attempts), h("td", null, x.score != null ? `${x.score}/${x.max}` + (x.scoreType === "practice" ? " (luyện tập)" : "") : "—"), h("td", null, x.pct != null ? x.pct + "%" : "—"),
            h("td", null, x.attemptId && h("button", { class: "btn sec sm", onclick: () => showAttempt(x.attemptId) }, "Xem"))))))),
        r.hardItems.length ? h("div", null, h("h2", null, "Câu sai nhiều"), r.hardItems.map(i => h("p", null, `${i.lesson} – câu/cặp “${typeof i.item === "number" ? i.item + 1 : i.item}”: sai ${i.wrong}/${i.total}`))) : []);
    } catch (e) { document.getElementById("rp").replaceChildren(failed(e, load)); }
  }
  await load(); RTIMER = setInterval(() => { if (!document.getElementById("rp")) clearInterval(RTIMER); else load(); }, 15000);
}
async function showAttempt(id) {
  const { attempt: a, audit } = await api("GET", "/api/t/attempts/" + id);
  modal([h("h3", null, a.student + " – " + a.lessonTitle), h("p", { class: "mu" }, "Bắt đầu: " + fmt(a.startedAt) + " · Phiên bản bài: " + a.version),
    ...a.submissions.map(s => h("div", { class: "card" }, h("b", null, "Nộp " + fmt(s.at) + (s.late ? " (muộn)" : "")), h("div", null, s.score != null ? `Điểm ${s.score}/${s.max} · ${SCORET[s.scoreType] || ""}` : "Chờ chấm"), s.text && h("p", null, s.text), s.comment && h("p", null, "Nhận xét: " + s.comment))),
    Object.keys(a.events || {}).length ? h("div", null, h("b", null, "Từng nhiệm vụ trong game:"), ...Object.values(a.events).map(e => h("div", { class: "mu" }, `${e.taskId} (${e.level}): ${e.score}/${e.max} · ${e.seconds}s · ${fmt(e.at)}`))) : null,
    audit.length ? h("div", null, h("b", null, "Lịch sử chỉnh điểm:"), ...audit.map(x => h("div", { class: "mu" }, `${fmt(x.at)}: ${x.before ?? "—"} → ${x.after} (${x.reason})`))) : null]);
}

async function viewGrading() {
  shell("#/t/grading", [h("h1", null, "Chấm bài viết / nói"), h("div", { id: "gr" }, loading())]);
  try {
    const { pending } = await api("GET", "/api/t/grading");
    const st = h("p", { class: "mu" }), runAi = async () => { let guard = 0; try { for (;;) { st.textContent = "🤖 Đang chấm lại các bài chờ bằng máy…"; const r = await api("POST", "/api/t/regrade-pending", {}); if (!r.tried) { st.textContent = ""; break; } if (!r.done || ++guard > 30) { st.textContent = r.left ? `🤖 Còn ${r.left} bài chờ máy (Gemini đang bận). Cô thử lại sau ít phút.` : ""; break; } if (!r.left) { st.textContent = ""; break; } } } catch (e) { st.textContent = ""; } if (guard) viewGrading(); };
    if (pending.length) runAi();
    document.getElementById("gr").replaceChildren(h("div", { class: "row" }, st, h("button", { class: "btn sec sm", onclick: runAi }, "🤖 Chấm lại bằng máy")),!pending.length ? h("p", { class: "empty" }, "Không có bài chờ chấm 🎉") : pending.map(p => h("div", { class: "card row" }, h("div", { class: "sp" }, h("b", null, p.student), h("div", { class: "mu" }, p.lesson + " · nộp " + fmt(p.at) + (p.late ? " (muộn)" : ""))), h("button", { class: "btn sm", onclick: () => gradeForm(p.id) }, "Chấm"))));
  } catch (e) { document.getElementById("gr").replaceChildren(failed(e, viewGrading)); }
}
async function gradeForm(id) {
  const { attempt: a } = await api("GET", "/api/t/attempts/" + id), s = a.submissions[a.submissions.length - 1], rub = a.rubric || [], inputs = rub.map(r => h("input", { type: "number", min: 0, max: r.max, value: 0, style: "width:80px" }));
  const total = h("b", null, "0"), cm = h("textarea", { style: "min-height:70px" }), rs = h("input", { placeholder: "Lý do (bắt buộc khi sửa điểm)" }), direct = h("input", { type: "number", min: 0, max: s.max, step: .5, value: s.score ?? 0, style: "width:90px" });
  const upd = () => { if (rub.length) direct.value = inputs.reduce((t, i) => t + (+i.value || 0), 0); }; inputs.forEach(i => i.oninput = upd);
  const m = modal([h("h3", null, a.student), h("p", { class: "mu" }, a.prompt), h("div", { class: "card" }, s.text), ...rub.map((r, i) => h("div", { class: "row" }, h("span", { class: "sp" }, `${r.name} (tối đa ${r.max})`), inputs[i])),
    h("label", null, `Tổng điểm (tối đa ${s.max})`), direct, h("label", null, "Nhận xét"), cm, rs, h("p", null, h("button", { class: "btn", onclick: async () => { try { await api("POST", `/api/t/attempts/${id}/grade`, { score: direct.value, comment: cm.value, reason: rs.value, rubric: rub.map((r, i) => ({ name: r.name, score: +inputs[i].value })) }); m.remove(); toast("Đã lưu điểm"); viewGrading(); } catch (e) { toast(e.message, true); } } }, "Lưu điểm"))]);
}

async function viewClasses() {
  shell("#/t/classes", [h("h1", null, "Lớp & học sinh"), h("div", { id: "cl" }, loading())]);
  try {
    const { classes } = await api("GET", "/api/t/classes");
    const name = h("input", { placeholder: "Tên lớp, ví dụ 6A9" });
    document.getElementById("cl").replaceChildren(h("div", { class: "card row" }, name, h("button", { class: "btn sm", onclick: async () => { try { await api("POST", "/api/t/classes", { name: name.value, grade: parseInt(name.value) || 6 }); viewClasses(); } catch (e) { toast(e.message, true); } } }, "Tạo lớp")),
      classes.map(c => { const ta = h("textarea", { placeholder: "mã,họ tên[,mật khẩu]\nhs101,Học sinh Mẫu 101", style: "min-height:80px" });
        return h("div", { class: "card" }, h("div", { class: "row" }, h("h3", { class: "sp" }, `${c.name} (${c.students.length} học sinh)`), h("button", { class: "btn sec sm", style: "color:#D64532", onclick: () => deleteClass(c) }, "Xóa lớp")), h("div", { class: "tw", style: "max-height:220px" }, h("table", null, h("tbody", null, c.students.map(s => h("tr", null, h("td", null, s.username), h("td", null, s.displayName), h("td", null, h("button", { class: "btn sec sm", onclick: async () => { try { const r = await api("GET", `/api/t/students/${s.id}/password`); modal([h("h3", null, "Mật khẩu của " + s.username), r.password ? h("h2", null, r.password) : h("p", null, "Chưa có mật khẩu lưu cho em này (tài khoản tạo trước khi có tính năng xem). Cô bấm “Đặt lại mật khẩu” để đặt mật khẩu mới, từ đó sẽ xem lại được.")]); } catch (e) { toast(e.message, true); } } }, "Xem mật khẩu"), " ", h("button", { class: "btn sec sm", onclick: () => askPassword([s], c.name) }, "Đặt lại mật khẩu"), " ", h("button", { class: "btn sec sm", onclick: () => moveStudent(s, classes, c.id) }, "Chuyển lớp"), " ", h("button", { class: "btn sec sm", style: "color:#D64532", onclick: () => deleteStudent(s) }, "Xóa"))))))),
          c.students.length ? h("button", { class: "btn sec sm", style: "margin-top:10px", onclick: () => askPassword(c.students, c.name) }, "Đặt mật khẩu chung cho cả lớp") : null, h("h3", { style: "margin-top:12px" }, "Nhập từ CSV"), ta, h("button", { class: "btn sm", onclick: async e => {
            const btn = e.currentTarget, lines = ta.value.split(/\r?\n/).filter(x => x.trim());
            if (!lines.length) { toast("Cô dán danh sách vào ô trước nhé", true); return; }
            btn.disabled = true; const created = [], errors = [];
            try {
              for (let i = 0; i < lines.length; i += 5) {   // nhập từng lô 5 em để không bị quá thời gian
                btn.textContent = `Đang nhập… ${Math.min(i + 5, lines.length)}/${lines.length}`;
                const r = await api("POST", `/api/t/classes/${c.id}/import`, { csv: lines.slice(i, i + 5).join("\n") });
                created.push(...r.created); errors.push(...r.errors);
              }
            } catch (err) { errors.push("Dừng giữa chừng: " + err.message + ". Cô bấm Nhập lại, những em đã tạo sẽ được giữ."); }
            btn.disabled = false; btn.textContent = "Nhập";
            const r = { created, errors };
            modal([h("h3", null, `Đã tạo ${r.created.length} tài khoản`), r.created.length ? h("div", { class: "tw", style: "max-height:320px" }, h("table", null, h("tbody", null, r.created.map(x => h("tr", null, h("td", null, x.username), h("td", null, x.displayName), h("td", null, x.password)))))) : null, r.errors.map(x => h("p", { class: "err" }, x)), h("p", { class: "mu" }, "Bấm “Tải danh sách” để lưu lại. Sau này cô vẫn xem lại mật khẩu bằng nút “Xem mật khẩu” cạnh từng em."), r.created.length ? h("div", { class: "row" },
              h("button", { class: "btn sm", onclick: () => { const rows = [["Mã tài khoản", "Họ tên", "Mật khẩu", "Lớp"], ...r.created.map(x => [x.username, x.displayName, x.password, c.name])]; const csv = "\uFEFF" + rows.map(z => z.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\r\n"); const a = h("a", { href: URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })), download: "tai-khoan-" + c.name + ".csv" }); document.body.append(a); a.click(); a.remove(); } }, "⬇ Tải danh sách (CSV)"),
              h("button", { class: "btn sec sm", onclick: async () => { try { await navigator.clipboard.writeText(r.created.map(x => `${x.username}\t${x.displayName}\t${x.password}`).join("\n")); toast("Đã sao chép, dán vào Excel hoặc Word được"); } catch { toast("Không sao chép được, hãy dùng Tải danh sách", true); } } }, "Sao chép")) : null]); viewClasses(); } }, "Nhập"));
      }));
  } catch (e) { document.getElementById("cl").replaceChildren(failed(e, viewClasses)); }
}

// Sắp bài theo lớp, sách, số Unit (Unit 2 trước Unit 10), rồi tên.
const unitNo = l => { const m = /(\d+)/.exec(String(l.unit || "")); return m ? +m[1] : 999; };
const lessonOrder = (a, b) => (a.grade ?? 99) - (b.grade ?? 99) || String(a.book || "").localeCompare(String(b.book || ""), "vi", { numeric: true }) || unitNo(a) - unitNo(b) || String(a.title).localeCompare(String(b.title), "vi", { numeric: true });

async function viewLessons() {
  shell("#/t/lessons", [h("div", { class: "row" }, h("h1", { class: "sp" }, "Kho bài"), h("button", { class: "btn", onclick: () => editor() }, "＋ Tạo bài mới"), h("button", { class: "btn sec", onclick: async e => { const b = e.currentTarget; b.disabled = true; try { const r = await api("POST", "/api/t/lessons/from-listening-links"); toast(`Đã tạo ${r.added} bài nghe (đã có sẵn ${r.existed})`); viewLessons(); } catch (x) { toast(x.message, true); b.disabled = false; } } }, "＋ Tạo bài nghe từ link GitHub"), h("button", { class: "btn sec", onclick: () => linkLesson() }, "＋ Thêm link bài Speaking/Writing (HTML của cô)"), h("button", { class: "btn sec", onclick: async e => { const b = e.currentTarget; b.disabled = true; b.textContent = "Đang thử…"; try { const r = await api("GET", "/api/t/ai/status?test=1"); const m = modal([h("h2", null, r.ok ? "✅ Máy chấm đã chạy" : "❌ Máy chấm chưa chạy"),
        h("p", null, r.ok ? "Writing và Speaking sẽ được chấm tự động theo tiêu chí của cô." : !r.ready ? "Web chưa thấy khóa GEMINI_API_KEY. Cô kiểm tra tên biến trên Vercel (viết đúng chữ hoa, có dấu gạch dưới) rồi Redeploy." : "Web đã có khóa nhưng Gemini không trả lời đúng."),
        !r.ok && r.why ? h("p", null, h("b", null, "Lý do máy báo: "), h("code", { style: "word-break:break-all" }, r.why)) : null,
        h("p", null, h("button", { class: "btn", onclick: () => m.remove() }, "Đóng"))]); } catch (x) { modal([h("h2", null, "❌ Không kiểm tra được"), h("p", null, h("code", { style: "word-break:break-all" }, x.message)), h("p", null, "Nếu là lỗi 504: Gemini trả lời quá chậm. Cô thử lại sau ít phút.")]); } b.disabled = false; b.textContent = "Kiểm tra máy chấm"; } }, "Kiểm tra máy chấm"), h("button", { class: "btn sec", onclick: scan }, "Quét imports/")), h("div", { id: "ls" }, loading())]);
  async function scan() { const { log } = await api("POST", "/api/t/rescan"); modal([h("h3", null, "Kết quả quét"), !log.length ? h("p", null, "Không có thay đổi.") : log.map(e => h("p", { class: e.level === "error" ? "err" : "mu" }, `[${e.level}] ${e.msg}`))]); viewLessons(); }
  try {
    const { lessons } = await api("GET", "/api/t/lessons");
    lessons.sort(lessonOrder);
    const q = h("input", { type: "search", placeholder: "Tìm bài theo tên…", style: "flex:1 1 220px;padding:9px" });
    const st = h("select", null, [["", "Mọi trạng thái"], ["published", "Đã xuất bản"], ["draft", "Nháp"]].map(([v, t]) => h("option", { value: v }, t)));
    const box = h("div");
    const openKeys = (viewLessons.open = viewLessons.open || new Set());
    const det = (key, force, summary, kids, cls) => h("details", { class: cls, open: force || openKeys.has(key), ontoggle: e => { e.target.open ? openKeys.add(key) : openKeys.delete(key); } }, h("summary", null, ...summary), ...kids);
    const row = l => {
      const lv = l.versions[l.latestVersion], newer = l.publishedVersion && l.latestVersion > l.publishedVersion;
      return h("div", { class: "vrow" }, h("span", { class: "vt", title: l.title }, l.title),
        h("span", { class: "chip " + (l.status === "published" ? "ok" : l.status === "missing" ? "bad" : "warn") }, { published: "Đã xuất bản", draft: "Nháp", missing: "Bị bỏ khỏi nguồn", archived: "Lưu trữ" }[l.status]), h("span", { class: "chip" }, KIND[l.kind]),
        newer ? h("span", { class: "chip warn" }, "Có bản mới chưa xuất bản") : null, lv && lv.integration === "open-only" ? h("span", { class: "chip warn" }, "Chỉ mở bài") : null,
        h("button", { class: "btn sec sm", onclick: async () => { const { attempt } = await api("POST", "/api/attempts/start", { lessonId: l.id, version: l.latestVersion }); location.hash = "#/do/" + attempt.id; } }, "Xem thử"),
        l.latestVersion !== l.publishedVersion && h("button", { class: "btn sm", onclick: async () => { await api("POST", `/api/t/lessons/${l.id}/publish`, { version: l.latestVersion }); toast("Đã xuất bản"); viewLessons(); } }, "Xuất bản"),
        l.status === "published" && h("a", { class: "btn sm", href: "#/t/assign?lesson=" + l.id }, "Giao bài"),
        ["quiz", "match", "writing"].includes(l.kind) && h("button", { class: "btn sec sm", onclick: () => editor(l.id) }, "Sửa"));
    };
    const draw = () => {
      const t = q.value.trim().toLowerCase(), searching = !!t || !!st.value;
      const list = lessons.filter(l => (!st.value || l.status === st.value) && (!t || (l.title + " " + (l.book || "") + " " + (l.unit || "")).toLowerCase().includes(t)));
      if (!list.length) { box.replaceChildren(h("p", { class: "empty" }, lessons.length ? "Không có bài nào khớp." : "Kho bài còn trống. Bấm “＋ Tạo bài mới” hoặc “＋ Tạo bài nghe từ link GitHub”.")); return; }
      const byGrade = new Map();
      for (const l of list) { const g = l.grade == null ? "" : String(l.grade); if (!byGrade.has(g)) byGrade.set(g, new Map()); const bk = l.book || "Khác"; if (!byGrade.get(g).has(bk)) byGrade.get(g).set(bk, []); byGrade.get(g).get(bk).push(l); }
      const gs = [...byGrade].sort((x, y) => (x[0] === "" ? 99 : +x[0]) - (y[0] === "" ? 99 : +y[0]));
      box.replaceChildren(h("div", { class: "vault" }, ...gs.map(([g, books]) => {
        const n = [...books.values()].reduce((t2, a2) => t2 + a2.length, 0), pub = [...books.values()].flat().filter(l => l.status === "published").length;
        return det("L" + g, searching, [h("b", null, g === "" ? "Chung / khác" : "Lớp " + g), h("span", { class: "chip" }, n + " bài"), h("span", { class: "chip ok" }, pub + " đã xuất bản")],
          [...books].map(([bk, arr]) => det("L" + g + "|" + bk, searching, [h("span", null, bk), h("span", { class: "chip" }, arr.length)], arr.map(row), "vgrp")), "vgrade");
      })));
    };
    q.oninput = draw; st.onchange = draw;
    document.getElementById("ls").replaceChildren(h("div", { class: "row", style: "margin-bottom:10px" }, q, st), box); draw();
  } catch (e) { document.getElementById("ls").replaceChildren(failed(e, viewLessons)); }
}

function linkLesson() {
  const title = h("input", { style: "width:100%", placeholder: "Ví dụ: Speaking – Unit 3 My friends" }), url = h("input", { style: "width:100%", placeholder: "https://… (link trang HTML của cô)" });
  const skill = h("select", null, [["speaking", "Speaking"], ["writing", "Writing"], ["listening", "Listening"], ["reading", "Reading"]].map(([v, t]) => h("option", { value: v }, t)));
  const grade = h("input", { type: "number", min: 1, max: 9, value: 6, style: "width:70px" }), unit = h("input", { placeholder: "Unit 3: My friends", style: "width:100%" });
  const bridge = h("input", { type: "checkbox", checked: true }), err = h("p", { class: "err" });
  const m = modal([h("h2", null, "Thêm link bài Speaking / Writing"), h("label", null, "Tên bài"), title, h("label", null, "Link"), url, h("div", { class: "row" }, h("div", null, h("label", null, "Kỹ năng"), skill), h("div", null, h("label", null, "Khối"), grade)), h("label", null, "Unit"), unit,
    h("label", { style: "display:flex;gap:8px;align-items:center;margin-top:12px" }, bridge, "Trang này đã gắn “cầu nối điểm” (điểm về thẳng web, vẫn gửi Google Sheet như cũ)"),
    h("p", { class: "mu" }, "Chưa gắn cầu nối thì bỏ tick: học sinh vẫn mở bài trong web nhưng điểm chỉ về Google Sheet, không vào xếp hạng."), err,
    h("p", { class: "row" }, h("button", { class: "btn", onclick: async () => { err.textContent = ""; try { await api("POST", "/api/t/lessons/link", { title: title.value, url: url.value, skill: skill.value, grade: +grade.value, unit: unit.value, bridge: bridge.checked }); m.remove(); toast("Đã thêm bài. Cô vào Giao bài để giao cho lớp."); viewLessons(); } catch (e) { err.textContent = e.message; } } }, "Lưu bài"), h("button", { class: "btn sec", onclick: () => m.remove() }, "Hủy"))]);
}
async function editor(id) {
  let lesson = null, content = null;
  if (id) { const { lessons } = await api("GET", "/api/t/lessons"); lesson = lessons.find(l => l.id === id); }
  const kindSel = h("select", { disabled: !!lesson }, Object.entries({ quiz: "Trắc nghiệm / nghe chọn / điền từ", match: "Game ghép cặp", writing: "Bài viết (máy chấm theo tiêu chí Cambridge)", speaking: "Bài nói (máy chấm theo tiêu chí Cambridge)" }).map(([k, v]) => h("option", { value: k, selected: lesson && lesson.kind === k }, v)));
  const title = h("input", { value: lesson ? lesson.title : "", style: "width:100%" }), prog = h("select", null, h("option", { value: "sgk" }, "Theo SGK"), h("option", { value: "cambridge", selected: lesson && lesson.program === "cambridge" }, "Cambridge / chuyên sâu"));
  const grade = h("input", { type: "number", min: 1, max: 9, value: lesson && lesson.grade || 6, style: "width:70px" }), unit = h("input", { value: lesson ? lesson.unit : "", placeholder: "Unit 4: My Neighbourhood" }), lname = h("input", { value: lesson ? lesson.lessonName : "", placeholder: "Lesson 1" });
  const skills = Object.entries(SK).map(([k, v]) => { const c = h("input", { type: "checkbox", value: k, checked: lesson ? lesson.skills.includes(k) : k === "vocabulary" }); return h("label", { style: "display:inline-flex;gap:4px;margin-right:10px;font-weight:400" }, c, v); });
  const body = h("div"); const items = [];
  const draw = () => {
    body.replaceChildren(); items.length = 0; const k = kindSel.value;
    const addQ = (q = { type: "mcq", q: "", options: ["", "", ""], answer: 0, explain: "" }) => {
      const t = h("select", null, [["mcq", "Trắc nghiệm"], ["listen", "Nghe chọn đáp án"], ["gap", "Điền từ"]].map(([v, n]) => h("option", { value: v, selected: q.type === v }, n)));
      const qi = h("input", { value: q.q, style: "width:100%", placeholder: "Câu hỏi" }), au = h("input", { value: q.audioText || "", style: "width:100%", placeholder: "Lời đọc cho phần nghe (trình duyệt sẽ đọc)" });
      const op = h("textarea", { style: "min-height:70px", placeholder: "Mỗi dòng một lựa chọn" }, ""); op.value = (q.options || []).join("\n");
      const an = h("input", { value: q.type === "gap" ? (q.answer || []).join(" | ") : (q.answer ?? 0) + 1, style: "width:100%", placeholder: "MCQ: số thứ tự đáp án đúng (1,2,3). Điền từ: các đáp án chấp nhận, ngăn cách bằng |" });
      const ex = h("input", { value: q.explain || "", style: "width:100%", placeholder: "Giải thích (hiện sau khi nộp)" });
      const box = h("div", { class: "card" }, t, qi, au, op, an, ex, h("button", { class: "btn danger sm", onclick: () => { items.splice(items.indexOf(get), 1); box.remove(); } }, "Xoá câu"));
      const get = () => { const type = t.value; const o = { type, q: qi.value, explain: ex.value }; if (type === "gap") o.answer = an.value.split("|").map(s => s.trim()).filter(Boolean); else { o.options = op.value.split("\n").map(s => s.trim()).filter(Boolean); o.answer = (parseInt(an.value) || 1) - 1; if (type === "listen") o.audioText = au.value; } return o; };
      items.push(get); body.append(box);
    };
    const addP = (p = { a: "", b: "" }) => { const a = h("input", { value: p.a, placeholder: "Từ" }), b = h("input", { value: p.b, placeholder: "Nghĩa" }); const r = h("div", { class: "row" }, a, b); const get = () => ({ a: a.value, b: b.value }); items.push(get); body.append(r); };
    const c = lesson ? null : null;
    if (k === "quiz") { (content && content.items ? content.items : [undefined]).forEach(addQ); body.append(h("button", { class: "btn sec sm", onclick: () => addQ() }, "＋ Thêm câu")); }
    if (k === "match") { (content && content.pairs ? content.pairs : [undefined, undefined]).forEach(addP); body.append(h("button", { class: "btn sec sm", onclick: () => addP() }, "＋ Thêm cặp")); }
    const lvSel = cur => h("select", null, ["A1", "A2", "B1", "B2"].map(v => h("option", { value: v, selected: v === (cur || "A2") }, v)));
    if (k === "writing") { const pr = h("textarea", null, ""); pr.value = content && content.prompt || ""; const mw = h("input", { type: "number", value: content && content.minWords || 30 }), lv = lvSel(content && content.level), mc = h("textarea", { style: "min-height:70px", placeholder: "Mỗi dòng một ý bắt buộc, ví dụ: Where you went" }), au = h("input", { type: "checkbox", checked: !content || content.auto !== false });
      mc.value = ((content && content.mustCover) || []).join("\n");
      items.push(() => ({ prompt: pr.value, minWords: +mw.value, level: lv.value, mustCover: mc.value.split("\n").map(x => x.trim()).filter(Boolean), auto: au.checked })); body.append(h("label", null, "Đề bài (học sinh thấy, nên viết bằng tiếng Anh)"), pr, h("label", null, "Số từ tối thiểu"), mw, h("label", null, "Trình độ mục tiêu (A1–B2)"), lv, h("label", null, "Các ý bắt buộc (nếu có)"), mc,
        h("label", { style: "display:flex;gap:8px;align-items:center" }, au, "Máy chấm tự động theo 4 tiêu chí: Content · Communicative Achievement · Organisation · Language (bỏ tick = cô chấm tay)")); }
    if (k === "speaking") { const pr = h("textarea", null, ""); pr.value = content && content.prompt || ""; const lv = lvSel(content && content.level), sec = h("input", { type: "number", min: 20, max: 120, value: content && content.seconds || 60 }), cl = h("textarea", { style: "min-height:70px", placeholder: "Mỗi dòng một ý em cần nói tới (3–4 ý)" }), wb = h("input", { value: ((content && content.wordBank) || []).join(", "), style: "width:100%", placeholder: "từ gợi ý, cách nhau bằng dấu phẩy" });
      cl.value = ((content && content.clues) || []).join("\n");
      items.push(() => ({ prompt: pr.value, level: lv.value, seconds: +sec.value || 60, clues: cl.value.split("\n").map(x => x.trim()).filter(Boolean), wordBank: wb.value.split(",").map(x => x.trim()).filter(Boolean) }));
      body.append(h("label", null, "Đề bài nói (tiếng Anh)"), pr, h("label", null, "Các ý em cần trả lời (clues)"), cl, h("label", null, "Từ gợi ý (word bank)"), wb, h("label", null, "Trình độ mục tiêu (A1–B2)"), lv, h("label", null, "Thời gian nói tối đa (giây)"), sec,
        h("p", { class: "mu" }, "Máy chấm 4 tiêu chí: Grammar & Vocabulary (tính gấp đôi), Discourse Management, Pronunciation (đo từ độ rõ của giọng nói), Interactive Communication (độ trôi chảy).")); }
  };
  kindSel.onchange = () => { content = null; draw(); };
  if (lesson) { try { const r = await fetch("/api/t/lessons/" + id + "/content", { headers: { "X-Requested-With": "fetch" } }); if (r.ok) content = (await r.json()).content; } catch (e) {} }
  draw();
  const m = modal([h("h2", null, lesson ? "Sửa bài (tạo phiên bản mới)" : "Tạo bài mới"), h("label", null, "Loại"), kindSel, h("label", null, "Tiêu đề"), title, h("div", { class: "row" }, h("div", null, h("label", null, "Chương trình"), prog), h("div", null, h("label", null, "Khối"), grade)), h("label", null, "Unit"), unit, h("label", null, "Lesson"), lname, h("label", null, "Kỹ năng"), h("div", null, skills),
    h("h3", { style: "margin-top:14px" }, "Nội dung"), body,
    h("p", { class: "row" }, h("button", { class: "btn", onclick: async () => { const k = kindSel.value; const c = k === "quiz" ? { items: items.map(f => f()) } : k === "match" ? { pairs: items.map(f => f()) } : items[0](); const meta = { title: title.value, program: prog.value, grade: +grade.value, unit: unit.value, lessonName: lname.value, skills: skills.map(l => l.firstChild).filter(i => i.checked).map(i => i.value) };
      try { if (lesson) await api("PUT", "/api/t/lessons/" + id, { ...meta, content: c }); else await api("POST", "/api/t/lessons", { ...meta, kind: k, content: c }); m.remove(); toast("Đã lưu nháp. Hãy xem thử rồi xuất bản."); viewLessons(); } catch (e) { toast(e.message, true); } } }, "Lưu nháp"), h("button", { class: "btn sec", onclick: () => m.remove() }, "Đóng"))]);
}

/* Gia hạn / xóa bài đã giao: một bài hoặc cả Unit của một lớp */
async function eachAsg(list, path, body, doneText) {
  let n = 0;
  try { for (const a of list) { await api("POST", `/api/t/assignments/${a.id}/${path}`, body); n++; } toast(doneText + (list.length > 1 ? ": " + n + " phần" : "")); }
  catch (e) { toast((n ? "Mới làm được " + n + "/" + list.length + " phần rồi bị lỗi: " : "") + e.message, true); }
  viewAssign();
}
function extendAsg(list, name) {
  const due = h("input", { type: "datetime-local", value: vnInput(new Date(Date.now() + 3 * 864e5)) }), late = h("input", { type: "checkbox", checked: list.every(a => a.allowLate) });
  const m = modal([h("h3", null, "Gia hạn " + name), h("label", null, "Hạn nộp mới"), due, h("label", null, h("span", null, late, " Cho phép nộp muộn")),
    h("p", { class: "row" }, h("button", { class: "btn", onclick: () => { if (!due.value) return toast("Cô chọn hạn nộp", true); m.remove(); eachAsg(list, "extend", { dueAt: toIso(due.value), allowLate: late.checked }, "Đã gia hạn"); } }, "Lưu hạn mới"), h("button", { class: "btn sec", onclick: () => m.remove() }, "Hủy"))]);
}
function deleteAsg(list, name) {
  if (!confirm("Xóa " + name + "?\nBài giao" + (list.length > 1 ? " (" + list.length + " phần)" : "") + " cùng mọi lượt làm và điểm của học sinh trong đó sẽ mất, KHÔNG khôi phục được.")) return;
  eachAsg(list, "delete", {}, "Đã xóa");
}
function unitBar(assignments) {
  const g = new Map();
  for (const a of assignments) if (a.unit) { const k = a.className + " · " + a.unit; if (!g.has(k)) g.set(k, []); g.get(k).push(a); }
  const keys = [...g].filter(([, l]) => l.length > 1).map(([k]) => k).sort((x, y) => x.localeCompare(y, "vi", { numeric: true }));
  if (!keys.length) return h("div");   // nằm thẳng trong replaceChildren nên không được trả null
  const sel = h("select", { style: "max-width:100%" }, keys.map(k => h("option", { value: k }, k + " (" + g.get(k).length + " phần)")));
  const name = () => "cả Unit “" + sel.value + "”";
  return h("div", { class: "row", style: "margin-bottom:10px;align-items:center;flex-wrap:wrap" }, h("b", null, "Làm cả Unit:"), sel,
    h("button", { class: "btn sec sm", onclick: () => extendAsg(g.get(sel.value), name()) }, "Gia hạn cả Unit"),
    h("button", { class: "btn danger sm", onclick: () => deleteAsg(g.get(sel.value), name()) }, "Xóa cả Unit"));
}

async function viewAssign() {
  shell("#/t/assign", [h("h1", null, "Giao bài"), h("div", { id: "as" }, loading())]);
  try {
    const [{ classes }, { lessons }, { assignments }] = await Promise.all([api("GET", "/api/t/classes"), api("GET", "/api/t/lessons"), api("GET", "/api/t/assignments")]);
    const want = new URLSearchParams(location.hash.split("?")[1] || "").get("lesson"), pub = lessons.filter(l => l.status === "published").sort(lessonOrder);
    const les = h("select", { style: "max-width:100%" }, (() => { const g = new Map(); for (const l of pub) { const k = (l.grade == null ? "Chung" : "Lớp " + l.grade) + " · " + (l.book || "Khác"); if (!g.has(k)) g.set(k, []); g.get(k).push(l); } return [...g].map(([k, arr]) => h("optgroup", { label: k }, arr.map(l => h("option", { value: l.id, selected: l.id === want }, l.title)))); })()), cls = h("select", null, classes.map(c => h("option", { value: c.id }, c.name)));
    const units = new Map(); for (const l of pub) if (l.unit) { const k = (l.book || "") + " · " + l.unit; if (!units.has(k)) units.set(k, []); units.get(k).push(l); }
    const wholes = [...units].filter(([, a]) => a.length > 1).map(([k, a]) => [k, a.sort((x, y) => x.title.localeCompare(y.title, "vi", { numeric: true }))]).sort((x, y) => x[1][0].unit.localeCompare(y[1][0].unit, "vi", { numeric: true }));
    if (wholes.length) les.prepend(h("optgroup", { label: "⭐ Giao CẢ UNIT (một lần bấm)" }, wholes.map(([k, a]) => h("option", { value: "unit:" + k }, "Cả " + a[0].unit + " (" + a.length + " phần)"))));
    const open = h("input", { type: "datetime-local", value: vnInput(new Date()) }), due = h("input", { type: "datetime-local", value: vnInput(new Date(Date.now() + 3 * 864e5)) }), mx = h("input", { type: "number", min: 0, max: 20, value: 1, style: "width:80px" }), late = h("input", { type: "checkbox" }), fb = h("select", null, [["score", "Chỉ điểm"], ["full", "Điểm + đáp án + giải thích"], ["none", "Chỉ xác nhận đã nộp"]].map(([v, t]) => h("option", { value: v }, t))), ttl = h("input", { placeholder: "Tiêu đề (để trống = tên bài)", style: "width:100%" });
    const stuBox = h("div"); const checks = {};
    const drawStu = () => { const c = classes.find(x => x.id === cls.value); for (const k of Object.keys(checks)) delete checks[k]; stuBox.replaceChildren(h("p", { class: "mu" }, "Tick chọn để giao bài cho học sinh cụ thể (không tick ai = giao cho cả lớp):"), ...c.students.map(s => h("label", { style: "display:inline-flex;gap:4px;margin-right:12px;font-weight:400" }, checks[s.id] = h("input", { type: "checkbox" }), s.displayName))); }; cls.onchange = drawStu; drawStu();
    document.getElementById("as").replaceChildren(
      h("div", { class: "card" }, h("h3", null, "Giao bài mới"), h("label", null, "Bài (chỉ bài đã xuất bản)"), pub.length ? les : h("p", { class: "err" }, "Chưa có bài nào được xuất bản. Cô vào ", h("a", { href: "#/t/lessons" }, "Kho bài"), ", tạo bài mới (hoặc bấm “Xuất bản” ở bài đã có), rồi quay lại đây để giao."), h("label", null, "Lớp"), cls, stuBox, h("label", null, "Tiêu đề"), ttl, h("div", { class: "row" }, h("div", null, h("label", null, "Mở lúc (giờ VN)"), open), h("div", null, h("label", null, "Hạn nộp (giờ VN)"), due), h("div", null, h("label", null, "Số lượt nộp (0 = không giới hạn)"), mx)),
        h("label", null, h("span", null, late, " Cho phép nộp muộn (lưu giờ thật, gắn nhãn)")), h("label", null, "Phản hồi sau khi nộp"), fb,
        h("p", null, h("button", { class: "btn", onclick: async e => { const btn = e.currentTarget; btn.disabled = true; let done = 0; try { const cl = classes.find(x => x.id === cls.value), picked0 = cl.students.filter(s => checks[s.id] && checks[s.id].checked).map(s => s.id); const picked = picked0.length === cl.students.length ? [] : picked0; if (!pub.length) throw new Error("Chưa có bài nào được xuất bản. Cô vào Kho bài để tạo và xuất bản bài trước."); const parts = les.value.startsWith("unit:") ? wholes.find(([k]) => "unit:" + k === les.value)[1] : null; for (const l of parts || [null]) { await api("POST", "/api/t/assignments", { lessonId: l ? l.id : les.value, classId: cls.value, title: l ? (ttl.value ? ttl.value + " · " + l.title : l.title) : ttl.value, studentIds: picked, opensAt: toIso(open.value), dueAt: toIso(due.value), maxAttempts: +mx.value, allowLate: late.checked, feedback: fb.value }); done++; } toast(parts ? "Đã giao cả Unit: " + done + " phần" : "Đã giao bài"); viewAssign(); } catch (e) { toast((done ? "Mới giao được " + done + " phần rồi bị lỗi: " : "") + e.message, true); btn.disabled = false; if (done) viewAssign(); } } }, "Giao bài"))),
      h("h2", null, "Bài đã giao"), unitBar(assignments), h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Bài giao", "Lớp", "HS", "Hạn", "Lượt", "Bản", "Thao tác"].map(x => h("th", null, x)))), h("tbody", null, assignments.map(a => h("tr", null, h("td", null, a.title), h("td", null, a.className), h("td", null, a.assignedTo.length), h("td", null, fmt(a.dueAt) + (a.allowLate ? " (cho nộp muộn)" : "")), h("td", null, a.maxAttempts || "∞"), h("td", null, a.version), h("td", null, a.newerVersion && h("button", { class: "btn sec sm", onclick: async () => { await api("POST", `/api/t/assignments/${a.id}/update-version`); toast("Lượt mới sẽ dùng bản mới"); viewAssign(); } }, "Dùng bản đang xuất bản"), " ", h("button", { class: "btn sec sm", onclick: () => extendAsg([a], "“" + a.title + "”") }, "Gia hạn"), " ", h("button", { class: "btn danger sm", onclick: () => deleteAsg([a], "“" + a.title + "”") }, "Xóa"))))))));
  } catch (e) { document.getElementById("as").replaceChildren(failed(e, viewAssign)); }
}


/* ============ HỌC VỚI OHMIN ============ */
async function viewOhmin() {
  shell("#/ohmin", [h("a", { href: "#/ohmin" }, h("img", { src: "/assets/brand/ohmin-learn-english.jpg", alt: "Learn English with Ohmin", style: "width:100%;border-radius:16px;display:block" })),
    h("h1", null, "Learn English with Ohmin"), h("p", { class: "mu" }, "Short, fun lessons. A few minutes every day."), h("div", { id: "oh" }, loading())]);
  try {
    const r = await api("GET", "/api/s/ohmin"), n = r.days.filter(d => d.doneAt).length;
    document.getElementById("oh").replaceChildren(h("div", { class: "grid" },
      h("a", { href: "#/ohmin/21", style: "text-decoration:none;color:inherit" }, h("div", { class: "card" }, h("img", { src: "/assets/brand/ohmin-21-day.jpg", alt: "21-Day Speaking Challenge with Ohmin", style: "width:100%;border-radius:12px" }),
        h("h3", { style: "margin-top:10px" }, r.title), h("div", { class: "bar" }, h("i", { style: `width:${100 * n / r.days.length}%` })), h("p", { class: "mu" }, `You have finished ${n}/${r.days.length} days`), h("span", { class: "btn" }, n ? "Continue" : "Start Day 1")))));
  } catch (e) { document.getElementById("oh").replaceChildren(failed(e, viewOhmin)); }
}
async function viewOhmin21() {
  shell("#/ohmin", [h("p", null, h("a", { href: "#/ohmin" }, "← Learn with Ohmin")), h("img", { src: "/assets/brand/ohmin-21-day.jpg", alt: "21-Day Speaking Challenge with Ohmin", style: "width:100%;border-radius:16px;display:block" }), h("div", { id: "oh" }, loading())]);
  try {
    const r = await api("GET", "/api/s/ohmin"), box = document.getElementById("oh");
    const draw = () => {
      const n = r.days.filter(d => d.doneAt).length;
      box.replaceChildren(h("h1", null, r.title), h("div", { class: "bar" }, h("i", { style: `width:${100 * n / r.days.length}%` })), h("p", null, h("b", null, `${n}/${r.days.length} days finished`)),
        ...r.weeks.map((w, wi) => h("div", null, h("h2", null, w), h("div", { class: "grid" }, r.days.slice(wi * 7, wi * 7 + 7).map(d => dayCard(d))))));
    };
    const dayCard = d => {
      const rec = recorder(d.n);
      return h("div", { class: "card" }, h("div", { class: "row" }, h("h3", { class: "sp" }, `Day ${d.n} · ${d.title}`), h("span", { class: "chip" }, `${d.weekday} ${d.date}`), d.doneAt && h("span", { class: "chip ok" }, "✔ Done")),
        h("p", null, h("b", null, "Task: "), d.task), d.line ? h("p", { class: "mu" }, "Ohmin says: “" + d.line + "”") : null, d.caption ? h("p", { class: "mu" }, d.caption) : null,
        d.videoUrl ? h("video", { src: d.videoUrl, controls: true, playsinline: true, preload: "none", style: "width:100%;border-radius:12px;max-height:50vh" }) : h("p", { class: "chip warn" }, "The video for this day is coming soon"),
        rec, h("p", null, h("button", { class: "btn" + (d.doneAt ? " sec" : ""), onclick: async () => { try { await api("POST", "/api/s/ohmin/done", { day: d.n, done: !d.doneAt }); d.doneAt = d.doneAt ? null : new Date().toISOString(); draw(); } catch (e) { toast(e.message, true); } } }, d.doneAt ? "Undo" : "I'm DONE")));
    };
    draw();
  } catch (e) { document.getElementById("oh").replaceChildren(failed(e, viewOhmin21)); }
}
/* Ghi âm luyện nói: chỉ nghe lại ngay trên máy em, KHÔNG gửi lên máy chủ. */
function recorder(n) {
  const out = h("div"), audio = h("audio", { controls: true, style: "width:100%;display:none" });
  let mr, chunks = [];
  const btn = h("button", { class: "btn sec sm", type: "button" }, "🎙 Record yourself");
  btn.onclick = async () => {
    if (mr && mr.state === "recording") { mr.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast("This device cannot record in the browser.", true);
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }); chunks = []; mr = new MediaRecorder(st);
      mr.ondataavailable = e => chunks.push(e.data);
      mr.onstop = () => { st.getTracks().forEach(t => t.stop()); audio.src = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType })); audio.style.display = "block"; btn.textContent = "🎙 Record again"; };
      mr.start(); btn.textContent = "⏹ Stop";
    } catch (e) { toast("Please allow the microphone.", true); }
  };
  out.append(btn, h("p", { class: "mu", style: "margin:4px 0" }, "Your recording stays on your device so you can listen again."), audio); return out;
}
async function viewOhminT() {
  shell("#/t/ohmin", [h("h1", null, "Thử thách Ohmin 21 ngày"), h("div", { id: "ot" }, loading())]);
  try {
    const { rows } = await api("GET", "/api/t/ohmin-progress");
    document.getElementById("ot").replaceChildren(!rows.length ? h("p", { class: "empty" }, "Chưa có học sinh.") : h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Lớp", "Học sinh", "Số ngày xong", "Lần cuối"].map(x => h("th", null, x)))),
      h("tbody", null, rows.map(x => h("tr", null, h("td", null, x.className), h("td", null, x.student), h("td", null, `${x.done}/${x.total}`), h("td", null, fmt(x.lastAt))))))));
  } catch (e) { document.getElementById("ot").replaceChildren(failed(e, viewOhminT)); }
}

/* ============ Kho tài liệu riêng của cô (chỉ chủ sở hữu mở được) ============ */
const VCAT = { interactive: "Bài giảng tương tác", slides: "Slide / PowerPoint", worksheet: "Phiếu bài tập / Word", test: "Đề kiểm tra", media: "Âm thanh / Video", other: "Khác" };
const VGRADE = { "": "Chung", ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(g => [String(g), "Lớp " + g])), clc: "Ôn thi vào lớp 6 CLC", cambridge: "Cambridge", comm: "Tiếng Anh giao tiếp" };
const vsize = n => n == null ? "" : n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1) + " MB";
const opts = (obj, cur) => Object.entries(obj).map(([k, v]) => h("option", { value: k, selected: k === cur }, v));
async function viewVault() {
  let items = [];
  const q = h("input", { placeholder: "Tìm theo tên hoặc thẻ…", style: "min-width:220px", oninput: draw });
  const fc = h("select", { onchange: draw }, h("option", { value: "" }, "Mọi loại"), opts(VCAT)), fg = h("select", { onchange: draw }, h("option", { value: "*" }, "Mọi lớp"), opts(VGRADE));
  shell("#/t/vault", [
    h("div", { class: "row" }, h("h1", { class: "sp" }, "🔒 Kho tài liệu riêng của cô"), h("button", { class: "btn", onclick: () => upForm() }, "＋ Tải tệp lên"), h("button", { class: "btn sec", onclick: () => linkForm() }, "＋ Thêm link"), h("button", { class: "btn sec", onclick: importGh }, "⬇ Nhập danh mục GitHub")),
    h("p", { class: "mu" }, "Chỉ tài khoản của cô thấy mục này. Học sinh và giáo viên khác không mở được. Bài giảng tương tác (.html) mở ra là chạy luôn, dùng để chiếu trên bảng."),
    h("div", { class: "row" }, q, fc, fg), h("div", { id: "vl" }, loading())]);
  // Gộp gọn: theo lớp → theo nhóm (phần tên đứng trước dấu "·"); bấm tên lớp / nhóm để mở hoặc đóng. Trạng thái mở được nhớ khi tải lại danh sách.
  const openKeys = new Set();
  const seg = v => (v.title || "").split(" · ");
  function draw() {
    const t = q.value.trim().toLowerCase(), searching = !!(t || fc.value || fg.value !== "*");
    const list = items.filter(v => (!fc.value || v.category === fc.value) && (fg.value === "*" || v.grade === fg.value) && (!t || (v.title + " " + (v.tags || []).join(" ")).toLowerCase().includes(t)));
    const box = document.getElementById("vl");
    if (!items.length) { box.replaceChildren(h("p", { class: "empty" }, "Kho còn trống. Bấm “Tải tệp lên” hoặc “Thêm link” để bắt đầu.")); return; }
    if (!list.length) { box.replaceChildren(h("p", { class: "empty" }, "Không có tài liệu nào khớp.")); return; }
    const det = (key, forceOpen, summary, kids, cls) => h("details", { class: cls, open: forceOpen || openKeys.has(key), ontoggle: e => { e.target.open ? openKeys.add(key) : openKeys.delete(key); } }, h("summary", null, ...summary), ...kids);
    const row = (v, label) => h("div", { class: "vrow" },
      h("span", { class: "vt", title: v.title }, label), h("span", { class: "chip" }, v.kind === "link" ? "link" : (v.ext || "tệp").toUpperCase()),
      h("a", { class: "btn sm", href: v.kind === "link" ? v.url : `/api/t/vault/${v.id}/file`, target: "_blank", rel: "noopener noreferrer" }, "Mở"),
      v.kind === "file" && h("a", { class: "btn sec sm", href: `/api/t/vault/${v.id}/file?download=1` }, "Tải về"),
      h("button", { class: "btn sec sm", onclick: () => editForm(v) }, "Sửa"),
      h("button", { class: "btn danger sm", onclick: async () => { if (!confirm("Xoá “" + v.title + "” khỏi kho? Không khôi phục được.")) return; try { await api("POST", `/api/t/vault/${v.id}/delete`); toast("Đã xoá"); load(); } catch (e) { toast(e.message, true); } } }, "Xoá"));
    const byGrade = new Map();
    for (const v of list) { const g = v.grade ?? ""; if (!byGrade.has(g)) byGrade.set(g, []); byGrade.get(g).push(v); }
    box.replaceChildren(h("div", { class: "vault" }, ...[...byGrade].map(([g, arr]) => {
      // Nhóm theo phần đầu của tên; nhóm quá lớn (>12 bài) thì tách tiếp theo phần thứ hai.
      const c1 = {}; for (const v of arr) { const k = seg(v)[0]; c1[k] = (c1[k] || 0) + 1; }
      const groups = new Map();
      for (const v of arr) { const s = seg(v), k = c1[s[0]] > 12 && s.length > 2 ? s[0] + " · " + s[1] : s[0], n = k.split(" · ").length;
        if (!groups.has(k)) groups.set(k, []); groups.get(k).push([v, s.slice(n).filter(x => !/^Lớp \d$/.test(x)).join(" · ") || v.title]); }
      return det("g" + g, searching, [h("b", null, VGRADE[g] ?? "Chung"), h("span", { class: "chip" }, arr.length + " bài")],
        [...groups].map(([k, rows]) => det("g" + g + "|" + k, searching, [h("span", null, k), h("span", { class: "chip" }, rows.length)], rows.map(([v, label]) => row(v, label)), "vgrp")), "vgrade");
    })));
  }
  async function importGh() {
    if (!confirm("Nhập danh mục link bài giảng từ GitHub của cô vào kho riêng? Chỉ thêm link, không sao chép bài, chạy lại không bị trùng.")) return;
    try { const r = await api("POST", "/api/t/vault/import-links"); toast(`Đã thêm ${r.added} link mới (${r.existed} đã có sẵn, tổng ${r.total})`); load(); } catch (e) { toast(e.message, true); }
  }
  const gk = g => g === "" ? 98 : /^\d$/.test(g) ? +g : g === "clc" ? 10 : g === "cambridge" ? 11 : 12;   // lớp 1-9, rồi CLC, Cambridge, giao tiếp, chung
  async function load() { try { items = (await api("GET", "/api/t/vault")).items.sort((a, b) => gk(a.grade) - gk(b.grade) || a.title.localeCompare(b.title, "vi", { numeric: true })); draw(); } catch (e) { document.getElementById("vl").replaceChildren(failed(e, viewVault)); } }
  const fields = (v = {}) => { const t = h("input", { value: v.title || "", style: "width:100%" }), c = h("select", null, opts(VCAT, v.category || "interactive")), g = h("select", null, opts(VGRADE, v.grade || "")), tg = h("input", { value: (v.tags || []).join(", "), placeholder: "ví dụ: Unit 4, nghe", style: "width:100%" }); return { t, c, g, tg, rows: [h("label", null, "Tên tài liệu"), t, h("label", null, "Loại"), c, h("label", null, "Lớp / mục"), g, h("label", null, "Thẻ (cách nhau bằng dấu phẩy)"), tg] }; };
  function upForm() {
    const f = fields(), file = h("input", { type: "file", accept: ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.html,.htm,.txt,.md,.png,.jpg,.jpeg,.gif,.webp,.mp3,.mp4,.zip" }), msg = h("p", { class: "mu" }), go = h("button", { class: "btn" }, "Tải lên");
    file.onchange = () => { if (file.files[0] && !f.t.value) f.t.value = file.files[0].name.replace(/\.[^.]+$/, ""); };
    go.onclick = async () => {
      const fl = file.files[0]; if (!fl) { msg.textContent = "Chọn một tệp trước."; return; }
      if (fl.size > 100 * 1048576) { msg.textContent = "Tệp quá lớn (tối đa 100 MB)."; return; }
      go.disabled = true; msg.textContent = "Đang tải lên…";
      try {
        const qs = new URLSearchParams({ name: fl.name, title: f.t.value, category: f.c.value, grade: f.g.value, tags: f.tg.value });
        // Chạy thật: tải thẳng lên Firebase Storage (tệp lớn). Chạy trên máy: gửi qua máy chủ như cũ.
        const pre = await api("POST", "/api/t/vault/upload-url", { name: fl.name, size: fl.size });
        if (pre.mode === "direct") {
          const up = await fetch(pre.url, { method: "PUT", headers: { "Content-Type": pre.contentType }, body: fl });
          if (!up.ok) throw new Error("Tải lên Storage thất bại (" + up.status + "). Nếu lỗi lặp lại, cần đặt CORS cho bucket (npm run cors).");
          await api("POST", "/api/t/vault/upload-done", { id: pre.id, name: fl.name, title: f.t.value, category: f.c.value, grade: f.g.value, tags: f.tg.value });
        } else {
          const r = await fetch("/api/t/vault/upload?" + qs, { method: "PUT", headers: { "X-Requested-With": "fetch", "Content-Type": "application/octet-stream" }, body: fl });
          const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Lỗi " + r.status);
        }
        m.remove(); toast("Đã thêm vào kho"); load();
      } catch (e) { msg.textContent = e.message; go.disabled = false; }
    };
    const m = modal([h("h3", null, "Tải tệp lên kho riêng"), h("label", null, "Chọn tệp (tối đa 100 MB)"), file, ...f.rows, msg, h("div", { class: "row" }, go, h("button", { class: "btn sec", onclick: () => m.remove() }, "Huỷ"))]);
  }
  function linkForm() {
    const f = fields(), url = h("input", { placeholder: "https://…", style: "width:100%" }), msg = h("p", { class: "err" }), go = h("button", { class: "btn" }, "Lưu link");
    go.onclick = async () => { try { await api("POST", "/api/t/vault/link", { title: f.t.value, url: url.value, category: f.c.value, grade: f.g.value, tags: f.tg.value }); m.remove(); toast("Đã thêm link"); load(); } catch (e) { msg.textContent = e.message; } };
    const m = modal([h("h3", null, "Thêm link vào kho riêng"), h("label", null, "Đường link (ví dụ trang GitHub của bài giảng)"), url, ...f.rows, msg, h("div", { class: "row" }, go, h("button", { class: "btn sec", onclick: () => m.remove() }, "Huỷ"))]);
  }
  function editForm(v) {
    const f = fields(v), msg = h("p", { class: "err" }), go = h("button", { class: "btn" }, "Lưu");
    go.onclick = async () => { try { await api("POST", `/api/t/vault/${v.id}/update`, { title: f.t.value, category: f.c.value, grade: f.g.value, tags: f.tg.value }); m.remove(); toast("Đã lưu"); load(); } catch (e) { msg.textContent = e.message; } };
    const m = modal([h("h3", null, "Sửa thông tin"), ...f.rows, msg, h("div", { class: "row" }, go, h("button", { class: "btn sec", onclick: () => m.remove() }, "Huỷ"))]);
  }
  load();
}

/* ============ Điều hướng ============ */
function route() {
  clearInterval(RTIMER);
  if (!ME) return viewLogin();
  const p = location.hash.slice(1).split("?")[0] || "/", isT = ME.role !== "student";
  if (p.startsWith("/do/")) return viewDo(p.slice(4));
  const T = { "/t": viewReport, "/t/lessons": viewLessons, "/t/classes": viewClasses, "/t/assign": viewAssign, "/t/grading": viewGrading, "/t/ohmin": viewOhminT, "/t/vault": viewVault }, S = { "/": viewHome, "/practice": viewPractice, "/ohmin": viewOhmin, "/ohmin/21": viewOhmin21, "/history": viewHistory };
  const f = (isT ? T : S)[p] || (isT ? viewReport : viewHome); f();
}
async function boot() { try { const r = await api("GET", "/api/me"); ME = { ...r.user, className: r.className }; } catch (e) { ME = null; } if (ME && ME.role !== "student" && !location.hash.startsWith("#/t") && !location.hash.startsWith("#/do/")) location.hash = "#/t"; route(); }
window.addEventListener("hashchange", route); boot();
