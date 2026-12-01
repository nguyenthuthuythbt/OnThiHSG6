/** Quét imports/<goi>/manifest.json → bản phát hành bất biến data/releases/<id>/<sha>/ + ghi danh mục vào Firestore.
 *  Chạy lại nhiều lần an toàn. Không ghi đè metadata/trạng thái giáo viên đã đổi. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { db, nowIso, Doc } from "./core";
import { hasObject, putObject, storageReady, STORAGE_OFF_MSG } from "./storage";

export const ROOT = process.cwd();
export const IMPORTS = path.join(ROOT, "imports");
/** Khóa lưu bản phát hành (ổ đĩa: data/releases/<bài>/<mã>/…; Storage: releases/<bài>/<mã>/…). */
export const releaseKey = (lessonId: string, sha: string) => `releases/${lessonId}/${sha}`;
export const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".webp": "image/webp", ".woff2": "font/woff2" };
const PATCH_VERSION = "p1";
const OLD_HOST = /github\.io|raw\.githubusercontent\.com|script\.google\.com/i;
const REF = /(?:src|href)\s*=\s*["']([^"']+)["']/gi;
const BRIDGE_JS = () => fs.readFileSync(path.join(ROOT, "src/lib/bridge.js.txt"), "utf8");

export function patchListeningQuest(html: string): [string, boolean] {
  const need = ["function cfgGet() {", "function send(payload, statusEl) {", "viewIntro();\n})();"];
  if (!need.every(n => html.includes(n))) return [html, false];
  html = html.replace("function cfgGet() {", "function cfgGet() { return { url: '', secret: '' };"); // không bao giờ gửi về Sheets
  html = html.replace("function send(payload, statusEl) {", "function send(payload, statusEl) { return window.__bridgeSend(payload, statusEl);");
  const tail = "window.__bridgeInit = function (st) { S.user = { name: String(st.displayName || 'Student').slice(0, 40), cls: String(st.className || '').slice(0, 12) }; viewHub(); };\n" +
    "if (window.__bridgeEmbedded) { window.__bridgePostReady(); } else { viewIntro(); }\n})();";
  const i = html.lastIndexOf("viewIntro();\n})();");
  html = html.slice(0, i) + tail + html.slice(i + "viewIntro();\n})();".length);
  const j = html.indexOf("<script>");
  html = html.slice(0, j) + "<script>" + BRIDGE_JS() + "</script>\n" + html.slice(j);
  return [html, true];
}

type Log = { level: string; pkg: string; msg: string };

export async function scan(): Promise<Log[]> {
  const log: Log[] = [], seen = new Map<string, string>(), found = new Set<string>();
  if (!storageReady) return [{ level: "warn", pkg: "-", msg: STORAGE_OFF_MSG }];
  const pkgs = fs.existsSync(IMPORTS) ? fs.readdirSync(IMPORTS).filter(p => fs.statSync(path.join(IMPORTS, p)).isDirectory()).sort() : [];
  for (const pkg of pkgs) {
    const pdir = path.join(IMPORTS, pkg), mf = path.join(pdir, "manifest.json");
    if (!fs.existsSync(mf)) { log.push({ level: "warn", pkg, msg: "Thiếu manifest.json – bỏ qua gói." }); continue; }
    let man: Doc;
    try { man = JSON.parse(fs.readFileSync(mf, "utf8")); } catch (e) { log.push({ level: "error", pkg, msg: `manifest.json lỗi: ${e}` }); continue; }
    for (const item of man.lessons || []) {
      const lid = String(item.id || "").trim();
      if (!/^[a-z0-9][a-z0-9-]{2,60}$/.test(lid)) { log.push({ level: "error", pkg, msg: `Mã bài không hợp lệ: ${lid}` }); continue; }
      if (seen.has(lid)) { log.push({ level: "error", pkg, msg: `Trùng mã bài ${lid} (đã có ở gói ${seen.get(lid)}).` }); continue; }
      const entry = path.resolve(pdir, item.entry || "");
      if (!entry.startsWith(path.resolve(pdir) + path.sep)) { log.push({ level: "error", pkg, msg: `${lid}: đường dẫn entry thoát khỏi thư mục gói.` }); continue; }
      if (!fs.existsSync(entry) || !fs.statSync(entry).isFile()) { log.push({ level: "error", pkg, msg: `${lid}: thiếu file đầu vào ${item.entry}.` }); continue; }
      seen.set(lid, pkg);
      const raw = fs.readFileSync(entry), html = raw.toString("utf8"), warns: string[] = [];
      for (const m of html.matchAll(REF)) {
        const ref = m[1];
        if (/^(data:|#|mailto:|javascript:)/.test(ref)) continue;
        if (/^https?:\/\//.test(ref)) { if (OLD_HOST.test(ref)) warns.push(`Còn trỏ về ${ref.slice(0, 70)}`); continue; }
        const tgt = path.resolve(path.dirname(entry), ref.split("?")[0].split("#")[0]);
        if (!tgt.startsWith(path.resolve(pdir) + path.sep) || !fs.existsSync(tgt)) warns.push(`Tài nguyên nội bộ thiếu/không hợp lệ: ${ref.slice(0, 70)}`);
      }
      if (OLD_HOST.test(html.replace(/data:[a-z/+\-0-9;]+;base64,[A-Za-z0-9+/=]+/g, ""))) warns.push("Mã còn nhắc github.io/raw/script.google.com (đã bị chặn khi chạy trong web).");
      const [patched, ok] = patchListeningQuest(html);
      const sha = crypto.createHash("sha256").update(Buffer.concat([raw, Buffer.from(PATCH_VERSION)])).digest("hex").slice(0, 12);
      const rel = releaseKey(lid, sha);
      if (!(await hasObject(`${rel}/index.html`))) {
        // Ghi các tệp phụ trước, index.html ghi SAU CÙNG: có index.html nghĩa là bản phát hành đã đủ.
        for (const a of item.assets || []) {
          const src = path.resolve(pdir, a);
          if (src.startsWith(path.resolve(pdir) + path.sep) && fs.existsSync(src) && fs.statSync(src).isFile())
            await putObject(`${rel}/${a.split(path.sep).join("/")}`, fs.readFileSync(src), TYPES[path.extname(src).toLowerCase()] || "application/octet-stream");
        }
        await putObject(`${rel}/index.html`, Buffer.from(patched), TYPES[".html"]);
        log.push({ level: "info", pkg, msg: `${lid}: tạo bản phát hành mới ${sha}.` });
      }
      const ref = db.collection("lessons").doc(lid);
      const snap = await ref.get();
      const ver = { sha, createdAt: nowIso(), integration: ok ? "postmessage" : "open-only", warnings: warns };
      let L: Doc;
      if (!snap.exists) {
        L = { id: lid, title: item.title || lid, program: item.program || "sgk", grade: item.grade ?? null, book: item.book || "", unit: item.unit || "", lessonName: item.lessonName || "",
          level: null, skills: item.skills || [], kind: "html_game", status: "draft", sample: false, scoreType: ok ? "practice" : "none", versions: {}, latestVersion: 0, publishedVersion: null, createdAt: nowIso(), createdBy: "import" };
      } else L = snap.data() as Doc;
      L.source = { pkg, entry: item.entry };
      if (L.status === "missing") L.status = "draft";
      if (!Object.values(L.versions as Doc).some((v: Doc) => v.sha === sha)) {
        L.latestVersion += 1; L.versions[String(L.latestVersion)] = ver;
        log.push({ level: "info", pkg, msg: `${lid}: bản ${L.latestVersion} mới – chờ giáo viên xem thử/xuất bản.` });
      }
      for (const w of warns) log.push({ level: "warn", pkg, msg: `${lid}: ${w}` });
      await ref.set(L); found.add(lid);
    }
  }
  const all = await db.collection("lessons").where("kind", "==", "html_game").get();
  for (const s of all.docs) {
    const L = s.data();
    if (L.source && !found.has(s.id) && L.status !== "missing") {
      await s.ref.update({ status: "missing" });
      log.push({ level: "warn", pkg: L.source.pkg, msg: `${s.id}: không còn trong nguồn – đánh dấu 'missing', giữ lịch sử.` });
    }
  }
  await db.collection("scanLog").add({ at: nowIso(), entries: log });
  return log;
}
