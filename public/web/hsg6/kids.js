/* Bộ dựng "chặng học" vui cho học sinh tiểu học: linh vật, âm thanh, pháo giấy, đọc to tiếng Anh.
   KIDS(spec) — spec.steps là danh sách bước: teach | quick | sort | build | match | ex | test.
   Điểm gửi về app qua bridge.js (chỉ bước ex và test). */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  function el(t, a, ...k) { const e = document.createElement(t); for (const [x, y] of Object.entries(a || {})) { if (x === "class") e.className = y; else if (x === "html") e.innerHTML = y; else if (x.startsWith("on")) e[x] = y; else e.setAttribute(x, y); } k.flat().forEach(c => e.append(c && c.nodeType ? c : document.createTextNode(c == null ? "" : c))); return e; }
  const norm = s => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim();
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rich = t => String(t).split(/\*\*(.+?)\*\*/).map((x, i) => i % 2 ? el("b", { class: "hl" }, x) : x);   // **từ** → đậm đỏ
  const plain = t => String(t).replace(/\*\*/g, "");
  window.__bridgeInit = window.__bridgeInit || function () {};

  /* ---------- âm thanh (tự tạo bằng trình duyệt, không cần tệp) ---------- */
  let actx = null, muted = false; try { muted = localStorage.getItem("k_mute") === "1"; } catch (e) {}
  function tone(f, d, type, vol, delay) { if (muted) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const t0 = actx.currentTime + (delay || 0), o = actx.createOscillator(), g = actx.createGain(); o.type = type || "sine"; o.frequency.value = f; g.gain.setValueAtTime(vol || .15, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + d); o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + d); } catch (e) {} }
  const SND = { ok() { tone(660, .12, "triangle"); tone(880, .2, "triangle", .15, .1); }, no() { tone(200, .25, "sine", .13); }, pop() { tone(520, .06, "square", .04); }, win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, "triangle", .16, i * .13)); } };
  function speak(t) { if (muted || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>|\*\*/g, "")); u.lang = "en-US"; u.rate = .85; speechSynthesis.speak(u); } catch (e) {} }

  /* ---------- pháo giấy ---------- */
  let fx, fctx, parts = [], raf = 0;
  function confetti(n) {
    if (!fx) { fx = el("canvas", { id: "fx" }); document.body.append(fx); fctx = fx.getContext("2d"); }
    fx.width = innerWidth; fx.height = innerHeight;
    const cols = ["#ff5c8a", "#ffc83d", "#34c3ff", "#7be06b", "#a46bff", "#ff8a3d"];
    for (let i = 0; i < (n || 90); i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .55, vx: (Math.random() - .5) * 13, vy: -Math.random() * 15 - 4, s: 6 + Math.random() * 7, c: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 90 + Math.random() * 40 });
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() { fctx.clearRect(0, 0, fx.width, fx.height); parts = parts.filter(p => p.life-- > 0 && p.y < fx.height + 20); parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .5; p.r += p.vr; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillStyle = p.c; fctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .6); fctx.restore(); }); raf = parts.length ? requestAnimationFrame(tick) : 0; if (!raf) fctx.clearRect(0, 0, fx.width, fx.height); }

  const CHEER = ["Great! · Giỏi quá!", "Super! · Tuyệt vời!", "Awesome! · Hay lắm!", "Yes! · Đúng rồi!", "Well done! · Làm tốt lắm!"];
  const TRY = ["Almost! Try again · Gần đúng rồi, thử lại nhé!", "Don't give up! · Đừng bỏ cuộc!", "Look again · Nhìn kỹ lại nào!"];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const INSVI = {"Choose the best meaning.": "Chọn nghĩa đúng nhất.", "Choose the correct form of the verb.": "Chọn dạng đúng của động từ.", "Choose the sentence with the same meaning.": "Chọn câu có cùng nghĩa.", "Choose the word whose underlined ending “-s/ -es” is pronounced differently from the others.": "Chọn từ có đuôi -s/-es (gạch chân) đọc KHÁC các từ còn lại.", "Choose the word whose –ed ending is pronounced differently from the other three in each group.": "Trong mỗi nhóm, chọn từ có đuôi -ed đọc KHÁC ba từ còn lại.", "Circle the correct verb form.": "Chọn dạng đúng của động từ.", "Complete the passage with the correct form of the verbs in brackets.": "Điền động từ trong ngoặc ở dạng đúng.", "Complete the sentences using the correct form of used to / be used to / get used to and the verbs in brackets.": "Điền used to / be used to / get used to và động từ trong ngoặc ở dạng đúng.", "Complete the story using the correct form of used to / be used to / get used to and the verbs in brackets.": "Điền used to / be used to / get used to và động từ trong ngoặc ở dạng đúng.", "Each sentence below has ONE mistake. Underline and correct it.": "Mỗi câu có MỘT lỗi sai. Gạch chân từ sai và sửa lại.", "Find the mistake and correct it.": "Tìm lỗi sai và sửa lại.", "Give the correct form of the verbs in brackets using the past continuous or the past simple. Then identify the use of the past continuous.": "Chia động từ ở quá khứ tiếp diễn hoặc quá khứ đơn, rồi chọn cách dùng của quá khứ tiếp diễn.", "Match each sentence (1 – 10) with its meaning (A – C).": "Ghép mỗi câu (1–10) với nghĩa của nó (A–C).", "Put the verbs in brackets into the correct form of the past simple.": "Chia động từ trong ngoặc ở thì quá khứ đơn.", "Put the verbs in brackets into the correct form of the present continuous or the present simple.": "Chia động từ trong ngoặc ở hiện tại tiếp diễn hoặc hiện tại đơn.", "Put the verbs in brackets into the present simple or the present continuous.": "Chia động từ trong ngoặc ở hiện tại đơn hoặc hiện tại tiếp diễn.", "Read the diary entry of Toby, a boy living on Mars in the year 2050. Then, read the statements below and write T (True) or F (False).": "Đọc nhật ký của Toby, rồi chọn T (đúng) hoặc F (sai) cho các câu.", "Rewrite the sentences using used to / be used to / get used to.": "Viết lại câu bằng used to / be used to / get used to.", "There is one incorrect simple past verb form in each sentence or pair of sentences. Underline and correct the incorrect verb form.": "Mỗi câu có một động từ quá khứ đơn sai. Gạch chân và sửa lại.", "Write the base form of the verbs. Write R for a regular verb. Write I for an irregular verb. Write B for the verb be.": "Viết dạng gốc của động từ. R = có quy tắc, I = bất quy tắc, B = động từ be."};

  /* 🔒 Unit 2–15, Ôn tập (r1–r5) và Đề (d1–d5) chỉ dành cho; Unit 1 mở học thử cho tài khoản cô Thủy cấp; Unit 1–15 mở tự do */
  const LOCK_KEY = (function () { const m = location.pathname.match(/\/(?:u(\d+)|(r[1-5]|d[1-5])|)(?:s\d+|test)\.html$/); const f = location.pathname.split("/").pop(); const n = f.match(/^u(\d+)(s\d+|test)\.html$/), o = f.match(/^(r[1-5]|d[1-5])(s\d+|test)\.html$/), u1 = f.match(/^(s\d+|test)\.html$/); return n ? "u" + n[1] : o ? o[1] : u1 ? "u1" : ""; })();
  const LOCKED = !!LOCK_KEY && !new URLSearchParams(location.search).get("po");   // khóa/mở do cô bấm trên trang chủ
  function lockScreen() {
    document.body.innerHTML = '<div style="max-width:560px;margin:12vh auto;padding:0 20px;text-align:center;color:#fff;font-family:inherit"><div style="font-size:72px">🔒</div><h1 style="font-size:34px;margin:8px 0">Locked · Đã khóa</h1><p style="font-size:20px;line-height:1.5;color:#dbe8ff">Ms Thuy has locked this lesson for now.<br>Cô Thủy đang khóa bài này, em quay lại sau nhé.</p><p style="margin-top:26px"><a href="/app" style="display:inline-block;background:#ffc83d;color:#06235f;font-weight:900;font-size:22px;border-radius:99px;padding:12px 34px;text-decoration:none">Log in · Đăng nhập</a></p><p style="margin-top:14px"><a href="/web/index.html" style="color:#ffc83d;font-size:18px">← Back to home · Về trang chủ</a></p></div>';
  }
  const KIDS_RUN = function (spec) {
    const PAL = [["#13a9bd", "#0b7c8d", "#d9f5f8", "#fff"], ["#f07f13", "#b35a05", "#ffe9d2", "#fff"], ["#c2278a", "#8f1a65", "#fbe0f1", "#fff"], ["#6c2fa0", "#4d1f78", "#eadcf7", "#fff"], ["#2f9e4f", "#1f7338", "#dcf4e2", "#fff"], ["#1f7ed6", "#1559a0", "#dcebfb", "#fff"], ["#e0302b", "#a61f1b", "#fde0df", "#fff"], ["#f6b81a", "#b98100", "#fff3cf", "#3a2500"]];
    const pal = PAL[(spec.accent == null ? 0 : spec.accent) % PAL.length], rs = document.documentElement.style;
    rs.setProperty("--p", pal[0]); rs.setProperty("--pd", pal[1]); rs.setProperty("--pl", pal[2]); rs.setProperty("--pt", pal[3]);
    const app = $("#app"), steps = spec.steps; const cats = {}; let idx = 0, stars = 0, totalScore = 0, totalMax = 0, startT = Date.now(), stepDone = false, subs = {};
    document.body.prepend(el("div", { class: "bg" }, ["☀️", "🏠", "🌳", "🍂", "⭐", "🎈", "🌈"].map((e, i) => el("i", { style: `left:${8 + i * 14}%;top:${10 + (i * 37) % 70}%;animation-delay:${i * .8}s` }, e))));
    const starEl = el("span", { class: "stars" }, "⭐ 0"), muteB = el("button", { class: "mute", title: "Sound", onclick: () => { muted = !muted; try { localStorage.setItem("k_mute", muted ? "1" : "0"); } catch (e) {} muteB.textContent = muted ? "🔇" : "🔊"; } }, muted ? "🔇" : "🔊");
    const barIn = el("b"), bar = el("div", { class: "bar" }, barIn);
    const owl = el("div", { class: "owl", title: "Tap me!", onclick: () => speak(say.textContent.split(" · ")[0]) }, el("img", { src: "owl-mid.jpg?v=1", alt: "Owl · Cú", width: 72, height: 72 })), say = el("div", { class: "say" });
    const stage = el("div"), status = el("div", { class: "st" });
    const next = el("button", { class: "btn go", onclick: () => go(idx + 1) }, "Next ➜"), foot = el("div", { class: "foot" }, status, next);
    app.append(el("div", { class: "top" }, el("span", { class: "badge" }, spec.badge), el("span", { class: "ttl" }, spec.title), starEl, muteB), bar, el("div", { class: "mas" }, owl, say), stage);
    document.body.append(foot);

    const ctx = {
      done() { stepDone = true; next.disabled = false; next.classList.add("go"); },
      star(n) { stars += n || 1; starEl.textContent = "⭐ " + stars; },
      owl(msg, jump, pre) { say.textContent = msg; if (jump) { owl.classList.remove("jump"); void owl.offsetWidth; owl.classList.add("jump"); } speak((pre ? pre + ". " : "") + String(msg).split(" · ")[0]); },
      good() { SND.ok(); ctx.star(1); ctx.owl(pick(CHEER), true); }, bad() { SND.no(); ctx.owl(pick(TRY)); },
      send(p) { if ((p.level || "A") === "A") { totalScore += p.score; totalMax += p.max; } if (window.__bridgeSend) window.__bridgeSend(Object.assign({ level: "A", seconds: Math.round((Date.now() - startT) / 1000) }, p), status); }
    };

    function go(i) {
      idx = i; stage.innerHTML = ""; stepDone = false; try { window.speechSynthesis.cancel(); } catch (e) {}
      barIn.style.width = Math.round(i / steps.length * 100) + "%"; window.scrollTo({ top: 0 });
      if (i >= steps.length) return finish();
      const s = steps[i]; next.textContent = i === steps.length - 1 ? "Finish 🎉" : "Next ➜"; next.disabled = true; next.classList.remove("go");
      ctx.owl(s.say || "Let's go! · Bắt đầu nào!", false);
      (R[s.t] || R.teach)(s, stage, ctx); SND.pop();
    }
    function finish() {
      next.style.display = "none"; barIn.style.width = "100%"; SND.win(); confetti(160); ctx.owl("You did it! · Em giỏi quá!", true);
      const pct = totalMax ? Math.round(totalScore / totalMax * 100) : 100;
      stage.append(el("div", { class: "card end" }, el("div", { class: "big" }, pct >= 80 ? "🏆" : "🌟"), el("h2", null, spec.endTitle || "Stage complete!"), el("div", null, "⭐ " + stars + " stars"),
        totalMax ? el("div", { class: "result perfect" }, "Score: " + totalScore + " / " + totalMax) : "", el("div", { class: "vi" }, spec.endNote || "Em đã hoàn thành chặng này. Chuyển sang chặng tiếp theo trong danh sách bài nhé!")));
      const wrong = [...new Set(Object.keys(subs).filter(k => !subs[k]).map(k => cats[k]))];
      if (spec.pass != null) stage.append(el("div", { class: "card" }, el("h2", null, totalScore >= spec.pass ? "✅ Passed! · Đạt rồi!" : "💪 Almost there · Sắp đạt rồi"), wrong.length ? el("div", null, "Review these stages · Ôn lại các chặng: ", wrong.map(w => el("b", { class: "hl", style: "margin-right:10px" }, w))) : el("div", null, "No mistakes! · Không sai câu nào!")));
      /* mở trực tiếp trên web (không nhúng trong app): có nút sang chặng kế tiếp */
      if (!new URLSearchParams(location.search).get("po")) {
        const ratio = totalMax ? totalScore / totalMax : 1;   // chặng chỉ có lý thuyết (không có điểm) → mở thẳng
        if (ratio < 0.7) { stage.append(el("div", { class: "endnav" }, el("div", { class: "vi" }, "Em đạt " + Math.round(ratio * 100) + "% · cần từ 70% để sang chặng sau. Xem lại đáp án đúng ở trên rồi làm lại nhé! (Điểm gửi cô là điểm lần làm đầu.)"), el("button", { class: "btn go", onclick: () => location.reload() }, "↻ Try again · Làm lại chặng"))); return; }
      fetch("flow.json").then(r => r.json()).then(F => {
        const nx = F[location.pathname.split("/").pop()]; if (!nx) return;
        stage.append(el("div", { class: "endnav" }, el("a", { class: "btn go", href: nx === "HOME" ? "/web/index.html#lo-trinh" : nx }, nx === "HOME" ? "🏠 Back to roadmap · Về lộ trình" : "Next stage ➜ · Sang chặng tiếp")));
      }).catch(() => {});
      }
    }

    /* ======== các loại bước ======== */
    const R = {};
    const COLS = [["#d9f5f8", "#13a9bd"], ["#ffe9d2", "#f07f13"], ["#fbe0f1", "#c2278a"], ["#dcf4e2", "#2f9e4f"], ["#dcebfb", "#1f7ed6"]];
    R.teach = (s, box, c) => {
      const card = el("div", { class: "card" }, el("h2", null, s.title), s.vi ? el("div", { class: "vi" }, s.vi) : "");
      if (s.cards) {
        let seen = new Set();
        card.append(el("div", { class: "hintTap" }, "👆 Tap each card · Bấm vào từng thẻ"), el("div", { class: "grid" }, s.cards.map((k, i) => {
          const [bg, bd] = COLS[i % COLS.length];
          const d = el("div", { class: "flip", style: `--c:${bg};--cb:${bd};--fh:${k.ex.length > 120 ? 330 : k.ex.length > 80 ? 270 : k.ex.length > 50 ? 220 : 190}px`, onclick: e => { if (e.target.closest(".say2")) return; d.classList.toggle("flipped"); SND.pop(); seen.add(i); if (d.classList.contains("flipped")) speak(k.ex); if (seen.size === s.cards.length) c.done(); } },
            el("div", { class: "in" }, el("div", { class: "fa" }, el("span", { class: "em" }, k.em), el("b", null, k.t), el("span", { class: "vi" }, k.vi)),
              el("div", { class: "fb" }, el("div", { html: k.ex.replace(/\*\*(.+?)\*\*/g, '<b class="hl">$1</b>') }), el("button", { class: "say2", onclick: () => speak(k.ex) }, "🔊"))));
          return d;
        })));
      } else c.done();
      if (s.html) card.append(el("div", { html: s.html }));
      if (s.tip) card.append(el("div", { class: "tip", html: s.tip }));
      box.append(card);
      card.querySelectorAll("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));
    };

    R.quick = (s, box, c) => {
      let left = s.qs.length; box.append(el("div", { class: "card" }, el("h2", null, s.title || "Try it! · Thử nào!")));
      s.qs.forEach(q => {
        const card = el("div", { class: "card" }), why = el("div", { class: "why" }); let ok = false;
        card.append(el("div", { class: "q", html: q.q }), el("div", { class: "opts" }, q.o.map((o, i) => { const b = el("button", { class: "opt", onclick: () => { if (ok) return; if (i === q.a) { ok = true; b.classList.add("ok"); c.good(); confetti(25); why.textContent = "✔ " + (q.why || ""); if (--left === 0) c.done(); } else { b.classList.add("no"); c.bad(); } } }, el("span", { class: "l" }, "ABCD"[i]), el("span", { html: o })); return b; })), why);
        box.append(card);
      });
    };

    R.sort = (s, box, c) => {
      let sel = null, left = s.items.length;
      const card = el("div", { class: "card" }, el("h2", null, s.title), s.hint ? el("div", { class: "vi" }, s.hint) : ""), msg = el("div", { class: "msg" });
      const bEls = s.buckets.map((b, i) => { const [bg, bd] = COLS[i % COLS.length]; const e = el("div", { class: "bk", style: `--bg2:${bg};--bc:${bd}`, onclick: () => drop(b.k) }, el("b", null, b.t), b.s ? el("small", null, b.s) : "", el("div", { class: "got" })); e.k = b.k; return e; });
      const pool = el("div"), chips = shuffle(s.items).map(it => { const e = el("span", { class: "chip", onclick: () => { chips.forEach(x => x.classList.remove("sel")); sel = it; e.classList.add("sel"); SND.pop(); speak(plain(it.w)); msg.className = "msg"; msg.textContent = "Now tap the right box ⬇ · Chạm vào ô đúng"; } }, rich(it.w)); it.e = e; return e; });
      function drop(k) { if (!sel) { msg.textContent = "Tap a word first ⬆ · Chạm vào một từ trước"; return; } if (sel.k === k) { const b = bEls.find(x => x.k === k); b.querySelector(".got").append(...rich(sel.show || sel.w), "  "); sel.e.style.display = "none"; msg.className = "msg ok"; msg.textContent = "✔ " + (sel.why || ""); c.good(); sel = null; if (--left === 0) { confetti(70); c.done(); } } else { sel.e.classList.add("no"); const e = sel.e; setTimeout(() => e.classList.remove("no"), 450); c.bad(); msg.className = "msg bad"; msg.textContent = "Not this box · Chưa đúng ô này"; } }
      pool.append(...chips); card.append(pool, el("div", { class: "bks" }, bEls), msg); box.append(card);
    };

    R.build = (s, box, c) => {
      const card = el("div", { class: "card" }, el("h2", null, s.title)); let n = 0; const wrap = el("div"); card.append(wrap); box.append(card);
      const strip = t => t.toLowerCase().replace(/[.,!?"“”]/g, "").replace(/\s+/g, " ").trim();
      function load() {
        const it = s.sents[n], obj = typeof it === "object", sent = obj ? it.ok[0] : it, units = obj ? it.chips : sent.split(" ");
        const out = el("div", { class: "msg", style: "min-height:46px;border-bottom:4px solid var(--p);font-size:24px" }), msg = el("div", { class: "msg" }); let placed = []; wrap.innerHTML = "";
        wrap.append(el("div", { class: "vi" }, `Sentence ${n + 1} / ${s.sents.length} · ` + (obj ? "Xếp các cụm từ thành câu đúng" : "Xếp các từ thành câu đúng")), out);
        const bank = el("div"); shuffle(units.map((u, i) => ({ u, i }))).forEach(o => { const b = el("span", { class: "chip", onclick: () => {
          if (!obj) { if (units[placed.length] === o.u) { placed.push(o.u); out.append(o.u + " "); b.style.display = "none"; SND.pop(); if (placed.length === units.length) win(); } else { b.classList.add("no"); setTimeout(() => b.classList.remove("no"), 450); c.bad(); } }
          else { placed.push(o); out.append(o.u + " "); b.style.display = "none"; SND.pop(); if (placed.length === units.length) { const got = strip(placed.map(x => x.u).join(" ")); if (it.ok.some(x => strip(x) === got)) win(); else { c.bad(); msg.className = "msg bad"; msg.textContent = "Not quite — try another order · Chưa đúng, thử thứ tự khác"; wrap.append(el("button", { class: "btn alt", onclick: () => load() }, "↺ Try again")); } } } } }, o.u); bank.append(b); });
        function win() { c.good(); speak(sent); confetti(30); msg.className = "msg ok"; msg.textContent = "✔ " + sent; if (n < s.sents.length - 1) wrap.append(el("button", { class: "btn", onclick: () => { n++; load(); } }, "Next sentence ➜")); else c.done(); }
        wrap.append(bank, msg);
      }
      load();
    };

    R.match = (s, box, c) => {
      const card = el("div", { class: "card" }, el("h2", null, s.title), el("div", { class: "vi" }, s.hint || "Tap one on the left, then its partner on the right · Chạm bên trái, rồi chạm bên phải để ghép")), msg = el("div", { class: "msg" });
      const L = s.pairs.map(p => p[0]), Rr = shuffle(s.pairs.map(p => p[1])); let pl = null, left = L.length; const lb = {}, rb = {};
      const col = i => `hsl(${(i * 47) % 360} 70% 52%)`; let used = 0;
      const lEls = L.map((l, i) => { const b = el("button", { class: "pb", onclick: () => { if (b.classList.contains("done")) return; pl = i; Object.values(lb).forEach(x => x.classList.remove("sel")); b.classList.add("sel"); SND.pop(); } }, rich(l)); lb[i] = b; return b; });
      const rEls = Rr.map(r => { const b = el("button", { class: "pb", onclick: () => { if (pl == null || b.classList.contains("done")) return; const right = s.pairs[pl][1] === r; if (right) { const cc = col(used++); [lb[pl], b].forEach(x => { x.classList.remove("sel"); x.classList.add("done"); x.style.background = cc; }); c.good(); pl = null; if (--left === 0) { confetti(70); c.done(); } } else { b.classList.add("no"); setTimeout(() => b.classList.remove("no"), 450); c.bad(); msg.className = "msg bad"; msg.textContent = "Try another partner · Thử cặp khác nhé"; } } }, rich(r)); rb[r] = b; return b; });
      card.append(el("div", { class: "pairs" }, el("div", { class: "opts" }, lEls), el("div", { class: "opts" }, rEls)), msg); box.append(card);
    };

    /* bài tập nguyên văn của sách: ô điền, nút sổ xuống, chọn 1 trong 4 từ có gạch chân */
    R.ex = (s, box, c) => {
      const slots = []; let checked = false;
      function seg(parts) {
        const wrap = el("span", { class: "line" });
        parts.forEach(p0 => {
          const p = p0 && p0.menu ? { ...p0, rad: p0.menu, inl: true } : p0;   // danh sách thả xuống → nút bấm thẳng
          if (typeof p === "string") { wrap.append(...rich(p)); return; }
          if (p.in) {
            const cell = el("span", { class: "cell" }); if (p.n != null) cell.append(el("span", { class: "bn" }, p.n + ")"), " ");
            const inp = el("input", { type: "text", class: "blank", autocomplete: "off", autocapitalize: "off", spellcheck: "false", size: Math.max(6, Math.min(16, Math.max(...p.in.map(x => x.length)) + 2)) }), ans = el("span", { class: "ans" });
            cell.append(inp); if (p.hint) cell.append(" ", el("span", { class: "hint" }, "(" + p.hint + ")")); cell.append(ans); wrap.append(cell);
            slots.push({ done: () => inp.value.trim() !== "", ok: () => p.in.map(norm).includes(norm(inp.value)), mark(ok) { inp.classList.toggle("good", ok); inp.classList.toggle("bad", !ok); ans.textContent = ok ? "" : " → " + p.in[0]; }, reset() { inp.value = ""; inp.classList.remove("good", "bad"); ans.textContent = ""; }, lock(v) { inp.disabled = v; }, text: () => inp.value });
          } else if (p.sel) {            // kéo thả (hoặc chạm) từ vào ô trống
            let val = -1; const zone = el("span", { class: "drop", title: "drop here" }, "……"), ans = el("span", { class: "ans" }), bank = el("span", { class: "dbank" });
            const chips = p.sel.map((o, i) => { const ch = el("span", { class: "dchip", draggable: "true" }, o); ch.ondragstart = e => { e.dataTransfer.setData("text/plain", String(i)); }; ch.onclick = () => { if (!zone.classList.contains("lock")) put(i); }; return ch; });
            function put(i) { if (val >= 0) chips[val].classList.remove("used"); val = i; zone.textContent = p.sel[i]; zone.classList.add("full"); zone.classList.remove("good", "bad"); chips[i].classList.add("used"); SND.pop(); speak(p.sel[i]); }
            zone.ondragover = e => e.preventDefault(); zone.ondrop = e => { e.preventDefault(); if (!zone.classList.contains("lock")) put(Number(e.dataTransfer.getData("text/plain"))); };
            zone.onclick = () => { if (zone.classList.contains("lock") || val < 0) return; chips[val].classList.remove("used"); val = -1; zone.textContent = "……"; zone.classList.remove("full"); };
            bank.append(...chips); wrap.append(zone, ans, el("span", { class: "dbk" }, bank));
            slots.push({ done: () => val >= 0, ok: () => val === p.a, mark(ok) { zone.classList.toggle("good", ok); zone.classList.toggle("bad", !ok); ans.textContent = ok ? "" : " → " + p.sel[p.a]; }, reset() { if (val >= 0) chips[val].classList.remove("used"); val = -1; zone.textContent = "……"; zone.classList.remove("full", "good", "bad"); ans.textContent = ""; }, lock(v) { zone.classList.toggle("lock", v); }, text: () => val < 0 ? "" : p.sel[val] });
          } else if (p.rad) {            // chọn 1 trong vài nút nhỏ (ví dụ R / I / B)
            let val = -1; const row = el("span", { class: "rad" + (p.big ? " big" : p.inl ? " inl" : "") }), ans = el("span", { class: "ans" });
            p.rad.forEach((o, i) => { const b = el("button", { type: "button", class: "rb" + (p.big || p.inl ? " wide" : ""), onclick: () => { if (b.disabled) return; val = i;[...row.children].forEach((x, j) => x.classList.toggle("on", j === i)); SND.pop(); } }, ...rich(o)); row.append(b); });
            wrap.append(row, ans);
            slots.push({ done: () => val >= 0, ok: () => val === p.a, mark(ok) { [...row.children].forEach((x, j) => { x.classList.remove("good", "bad"); if (j === val) x.classList.add(ok ? "good" : "bad"); }); ans.textContent = ok ? "" : " → " + p.rad[p.a].replace(/\*\*/g, ""); }, reset() { val = -1;[...row.children].forEach(x => x.classList.remove("on", "good", "bad")); ans.textContent = ""; }, lock(v) { [...row.children].forEach(x => x.disabled = v); }, text: () => val < 0 ? "" : p.rad[val].replace(/\*\*/g, "") });
          } else if (p.menu) {           // danh sách thả xuống (đáp án dài)
            const sl = el("select", { class: "blank menu" }, el("option", { value: "" }, "Choose · Chọn…"), p.menu.map((o, i) => el("option", { value: i }, o))), ans = el("div", { class: "ans" });
            wrap.append(p.lab ? el("b", { class: "hint" }, p.lab + " ") : "", sl, ans);
            slots.push({ done: () => sl.value !== "", ok: () => sl.value !== "" && Number(sl.value) === p.a, mark(ok) { sl.classList.toggle("good", ok); sl.classList.toggle("bad", !ok); ans.textContent = ok ? "" : "→ " + p.menu[p.a]; }, reset() { sl.value = ""; sl.classList.remove("good", "bad"); ans.textContent = ""; }, lock(v) { sl.disabled = v; }, text: () => sl.value === "" ? "" : String(sl.value) });
          } else if (p.fix) {            // chạm vào (các) từ sai (gạch chân), rồi gõ phần sửa
            const sel = new Set(), toks = p.fix.text.split(" "), line = el("div", { class: "fixline" }), inp = el("input", { type: "text", class: "blank", autocomplete: "off", autocapitalize: "off", spellcheck: "false", size: 18, placeholder: "correct form…" }), ans = el("span", { class: "ans" });
            const clean = t => t.replace(/[.,!?"“”;]/g, "").toLowerCase();
            toks.forEach((t, i) => { const bt = el("span", { class: "tk", onclick: () => { if (inp.disabled) return; if (sel.has(i)) sel.delete(i); else sel.add(i); bt.classList.toggle("wrong", sel.has(i)); SND.pop(); } }, t); line.append(bt, " "); });
            wrap.append(line, el("div", null, el("span", { class: "hint" }, "✏️ Fix it: "), inp, ans));
            const good = () => sel.size > 0 && p.fix.alts.some(a => [...sel].every(i => a.w.includes(clean(toks[i]))) && a.a.map(norm).includes(norm(inp.value)));
            slots.push({ done: () => sel.size > 0 && inp.value.trim() !== "", ok: good, mark(ok) { inp.classList.toggle("good", ok); inp.classList.toggle("bad", !ok); ans.textContent = ok ? "" : " → " + p.fix.alts[0].w.join(" ") + " ➜ " + p.fix.alts[0].a[0]; }, reset() { sel.clear(); inp.value = ""; inp.classList.remove("good", "bad"); [...line.children].forEach(x => x.classList && x.classList.remove("wrong")); ans.textContent = ""; }, lock(v) { inp.disabled = v; }, text: () => [...sel].map(i => toks[i]).join("+") + ">" + inp.value });
          } else if (p.pick) {
            const row = el("span", { class: "pick" }), note = el("span", { class: "pnote" }); let ch = -1;
            p.pick.forEach((w, i) => { const b = el("button", { type: "button", class: "pw", onclick: () => { if (b.disabled) return; ch = i; SND.pop(); speak(w.w); [...row.children].forEach((x, j) => x.classList.toggle("on", j === i)); } }, el("span", { class: "pl2" }, "ABCD"[i] + "."), " ", w.w.slice(0, w.w.length - w.u.length), el("u", { class: "ul" }, w.u)); row.append(b); });
            wrap.append(row, note);
            slots.push({ done: () => ch >= 0, ok: () => ch === p.a, mark(ok) { [...row.children].forEach((x, j) => { x.classList.remove("good", "bad"); if (j === p.a) x.classList.add("good"); else if (j === ch) x.classList.add("bad"); }); note.textContent = p.why || ""; }, reset() { ch = -1;[...row.children].forEach(x => x.classList.remove("on", "good", "bad")); note.textContent = ""; }, lock(v) { [...row.children].forEach(x => x.disabled = v); }, text: () => ch < 0 ? "" : "ABCD"[ch] });
          }
        });
        return wrap;
      }
      const head = el("div", { class: "exhead" }, el("span", { class: "exno" }, s.label), el("span", { class: "exins" }, s.instr));
      const card = el("div", { class: "card" }, head, INSVI[s.instr] ? el("div", { class: "vi" }, "👉 " + INSVI[s.instr]) : "", s.vi ? el("div", { class: "vi" }, s.vi) : "", s.intro ? el("div", { class: "passage", html: s.intro }) : "", s.title ? el("h2", { style: "text-align:center" }, s.title) : "");
      if (s.paras) { const ps = el("div", { class: "passage" }); if (s.img) ps.append(el("div", { class: "pic" }, s.img)); s.paras.forEach(pa => ps.append(el("p", null, seg(pa)))); card.append(ps); }
      else { const ls = el("div", { class: "list" }); s.items.forEach((it, i) => ls.append(el("div", { class: "it" }, el("span", { class: "no" }, (s.start || 1) + i + "."), el("div", { class: "body" }, it.map(line => el("div", null, seg(line))))))); card.append(ls); }
      let firstTxt = ""; const note = el("div", { class: "vi" }), res = el("div", { class: "result" }), bAgain = el("button", { class: "btn alt", style: "display:none", onclick: again }, "↺ Fix the red ones · Sửa các câu đỏ");
      const bCheck = el("button", { class: "btn", onclick: check }, "✔ Check · Kiểm tra");
      card.append(el("div", { class: "row" }, bCheck, bAgain), res, note); box.append(card);
      let first = true;
      function check() {
        const blank = slots.filter(x => !x.done()).length; if (blank && !confirm("You still have " + blank + " empty. Check anyway? · Còn " + blank + " ô trống. Vẫn kiểm tra?")) return;
        let good = 0; slots.forEach(x => { const ok = x.ok(); if (ok) good++; x.mark(ok); });
        const perfect = good === slots.length;
        if (first) { res.className = "result" + (perfect ? " perfect" : ""); res.textContent = (perfect ? "🎉 Perfect! " : "⭐ ") + good + " / " + slots.length; firstTxt = res.textContent; }
        else { res.textContent = firstTxt + "   ·   ✏️ Practice: " + good + " / " + slots.length; }
        bAgain.style.display = perfect ? "none" : ""; if (perfect) { c.good(); confetti(80); } else { SND.ok(); c.owl(good >= slots.length * .7 ? "Nice try! Fix the red ones · Gần xong rồi, sửa các ô đỏ nhé!" : "Look at the green answers · Xem đáp án màu xanh rồi thử lại nhé!"); }
        c.send({ taskId: s.taskId, level: first ? "A" : "R", score: good, max: slots.length, answers: (first ? "" : "R:") + slots.map(x => x.text()).join("|").slice(0, 1400) });
        if (first) { note.textContent = "👩‍🏫 Your first try is saved for your teacher. Fixing mistakes is practice! · Điểm lần làm đầu được gửi cho cô. Sửa lại là để luyện thêm nhé!"; } first = false; checked = true; c.done();
      }
      function again() { slots.forEach(x => { if (!x.ok()) x.reset(); else x.lock(true); }); bAgain.style.display = "none"; res.textContent = "Fix the red ones, then check again · Sửa rồi kiểm tra lại"; }
    };

    R.write = (s, box, c) => {
      const card = el("div", { class: "card" }, el("div", { class: "exhead" }, el("span", { class: "exno" }, s.label), el("span", { class: "exins" }, s.instr)), el("div", { html: s.html || "" }));
      s.items.forEach((it, i) => card.append(el("div", { class: "wr" }, el("img", { src: it.img, alt: it.name }), el("div", null, el("b", null, (i + 1) + ". " + it.name), el("textarea", { rows: 2, placeholder: "Write a sentence… · Viết một câu…" })))));
      card.append(el("div", { class: "tip" }, "👩‍🏫 This one is for practice. Show your sentences to your teacher! · Bài này để luyện viết, em đưa cô xem nhé!"), el("button", { class: "btn", onclick: () => { c.good(); c.done(); } }, "✔ Done · Xong rồi"));
      box.append(card);
    };

    /* bài kiểm tra cuối Unit: mỗi màn 1 câu, không làm lại */
    R.test = (s, box, c) => {
      cats[s.no] = s.q.cat; const q = s.q, card = el("div", { class: "card" }), why = el("div", { class: "why" }); let ans = false;
      card.append(el("div", { class: "vi" }, `Question ${s.no} / ${s.of}`), el("div", { class: "q", html: q.q }), el("div", { class: "opts" }, q.o.map((o, i) => {
        const b = el("button", { class: "opt", onclick: () => { if (ans) return; ans = true; subs[s.no] = i === q.a; const all = [...b.parentNode.children]; all[q.a].classList.add("ok"); if (i === q.a) { c.good(); } else { b.classList.add("no"); SND.no(); c.owl("It's OK! Let's learn from it · Không sao, cùng xem đáp án nhé!"); } why.textContent = (i === q.a ? "✔ " : "→ ") + (q.why || ""); c.done(); if (s.no === s.of) { const sc = Object.values(subs).filter(Boolean).length; c.send({ taskId: s.taskId, score: sc, max: s.of, answers: Object.keys(subs).map(k => (subs[k] ? "1" : "0")).join("") }); if (sc >= s.pass) confetti(120); } } }, el("span", { class: "l" }, "ABCD"[i]), el("span", { html: o })); return b;
      })), why);
      box.append(card);
    };

    /* tổng kết bài test: nhóm theo chặng cần ôn */
    R.testend = (s, box, c) => { c.done(); };

    go(0);
    if (window.__bridgePostReady) window.__bridgePostReady();
  };
  window.KIDS = function (spec) {
    if (!LOCKED) return KIDS_RUN(spec);
    fetch("/api/locks", { credentials: "same-origin" }).then(r => r.json()).then(L => {
      if (!(L.locked || []).includes(LOCK_KEY)) return KIDS_RUN(spec);
      fetch("/api/me", { credentials: "same-origin" }).then(r => r.ok ? r.json() : null).then(m => (m && m.user && /teacher|admin/.test(m.user.role) ? KIDS_RUN(spec) : lockScreen())).catch(lockScreen);
    }).catch(() => KIDS_RUN(spec));
  };
})();
