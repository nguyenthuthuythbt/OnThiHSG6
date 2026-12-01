/** @type {import('next').NextConfig} */
export default {
  serverExternalPackages: ["firebase-admin"],
  poweredByHeader: false,
  distDir: process.env.NEXT_DIST_DIR || ".next",   // chỉ để chạy bản thử thứ hai song song mà không đụng bản đang chạy
  // Trên Vercel: gói kèm thư mục imports/ (bài game nguồn) và bridge.js.txt để nút "Quét imports/" chạy được.
  outputFileTracingIncludes: { "/api/[...route]": ["./imports/**/*", "./src/lib/bridge.js.txt"] },
  // Cho phép tải tệp tới 100 MB vào "Kho riêng của cô" (mặc định Next chỉ giữ 10 MB khi có proxy.ts).
  experimental: { proxyClientMaxBodySize: "110mb" },
  async redirects() { return [{ source: "/", destination: "/web/index.html", permanent: false }]; },
  async rewrites() { return { beforeFiles: [{ source: "/app", destination: "/index.html" }], afterFiles: [], fallback: [] }; },
};
