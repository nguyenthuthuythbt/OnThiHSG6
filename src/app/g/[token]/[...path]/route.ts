/** Phục vụ HTML game ở ORIGIN RIÊNG (GAME_ORIGIN). Không đọc cookie, cần token ký còn hạn gắn với lượt làm bài. */
import path from "node:path";
import { db, unsign } from "@/lib/core";
import { releaseKey, TYPES } from "@/lib/imports";
import { readObject } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const deny = (code = 403) => new Response(code === 404 ? "Not found" : "Forbidden", { status: code, headers: { "Content-Type": "text/plain" } });

export async function GET(req: Request, ctx: { params: Promise<{ token: string; path: string[] }> }) {
  const { token, path: parts } = await ctx.params;
  const host = req.headers.get("host") || "";
  const gameHost = new URL(process.env.GAME_ORIGIN || "http://127.0.0.1:3000").host, appHost = new URL(process.env.APP_ORIGIN || "http://localhost:3000").host;
  if (host !== gameHost || gameHost === appHost) return deny(404);   // chỉ chạy ở origin game, khác origin trang chính
  const p = unsign(token);
  if (!p) return deny();
  const a = await db.collection("attempts").doc(String(p.a)).get();
  if (!a.exists || a.data()!.lessonId !== p.l) return deny();
  // Chống "../": chuẩn hóa đường dẫn rồi từ chối nếu thoát khỏi thư mục bản phát hành.
  const rel = path.posix.normalize(parts.map(decodeURIComponent).join("/"));
  if (rel === "." || rel.startsWith("..") || rel.startsWith("/") || rel.includes("\0") || /^[a-z0-9-]+$/i.test(String(p.l)) === false || /^[a-f0-9]+$/.test(String(p.s)) === false) return deny(404);
  const data = await readObject(`${releaseKey(String(p.l), String(p.s))}/${rel}`);
  if (!data) return deny(404);
  const appOrigin = process.env.APP_ORIGIN || "http://localhost:3000";
  const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; media-src 'self' data: blob:; " +
    `font-src 'self' data: https://fonts.gstatic.com; connect-src 'none'; frame-ancestors ${appOrigin}; base-uri 'none'; form-action 'none'`;
  return new Response(new Uint8Array(data), { status: 200, headers: { "Content-Type": TYPES[path.extname(rel).toLowerCase()] || "application/octet-stream", "Content-Security-Policy": csp,
    "Cache-Control": "private, max-age=3600", "Permissions-Policy": "microphone=(self), fullscreen=(self)", "X-Content-Type-Options": "nosniff" } });
}
