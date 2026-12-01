// Cho phép trình duyệt tải thẳng tệp lớn lên Firebase Storage từ trang của cô (chỉ cần chạy MỘT LẦN sau khi tạo Firebase thật).
// Cần các biến: FIREBASE_SERVICE_ACCOUNT_JSON, STORAGE_BUCKET, APP_ORIGIN (đặt trong .env.local rồi chạy: node --env-file=.env.local scripts/set-cors.mjs)
import { initializeApp, cert } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";
const { FIREBASE_SERVICE_ACCOUNT_JSON: sa, STORAGE_BUCKET: bucket, APP_ORIGIN: origin } = process.env;
if (!sa || !bucket || !origin) { console.error("Thiếu FIREBASE_SERVICE_ACCOUNT_JSON, STORAGE_BUCKET hoặc APP_ORIGIN."); process.exit(1); }
const app = initializeApp({ credential: cert(JSON.parse(sa)), storageBucket: bucket });
await getStorage(app).bucket().setCorsConfiguration([{ origin: [origin], method: ["PUT"], responseHeader: ["Content-Type"], maxAgeSeconds: 3600 }]);
console.log("Đã đặt CORS cho", bucket, "→ cho phép", origin);
