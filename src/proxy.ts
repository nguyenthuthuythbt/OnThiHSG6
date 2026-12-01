/** Tách origin: origin game chỉ phục vụ /g/..., origin trang chính không phục vụ /g/. */
import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const host = req.headers.get("host") || "";
  const gameHost = new URL(process.env.GAME_ORIGIN || "http://127.0.0.1:3000").host;
  const appHost = new URL(process.env.APP_ORIGIN || "http://localhost:3000").host;
  const p = req.nextUrl.pathname;
  if (host === gameHost && gameHost !== appHost && !p.startsWith("/g/")) return new NextResponse("Forbidden", { status: 403 });
  if (host !== gameHost && p.startsWith("/g/")) return new NextResponse("Not found", { status: 404 });
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
