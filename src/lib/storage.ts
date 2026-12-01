/** Lưu tệp (Kho riêng, bản phát hành game).
 *  - Có STORAGE_BUCKET  → Firebase Storage (dùng khi chạy thật trên Vercel, vì Vercel không ghi được ổ đĩa).
 *  - Không có            → thư mục data/ trên ổ đĩa (chạy trên máy cô, như trước).
 *  Khóa (key) là đường dẫn tương đối, ví dụ "vault/vlt_ab12.pdf" hoặc "releases/<bài>/<mã>/index.html". */
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { getStorage } from "firebase-admin/storage";
import { app, ApiError } from "./core";

const BUCKET = process.env.STORAGE_BUCKET || "";
export const useBucket = !!BUCKET;
// Trên Emulator không tạo được "link tải trực tiếp" có chữ ký, nên chỉ dùng đường tải qua máy chủ.
export const canDirectUpload = useBucket && !process.env.FIREBASE_STORAGE_EMULATOR_HOST;

/** Chạy trên Vercel mà chưa đặt STORAGE_BUCKET (chưa bật Firebase Storage): không có chỗ ghi tệp.
 *  Khi đó các tính năng GHI (tải tệp lên Kho riêng, tạo bản phát hành game) báo rõ "chưa bật"; phần còn lại vẫn chạy. */
export const storageReady = useBucket || !process.env.VERCEL;
export const STORAGE_OFF_MSG = "Tính năng lưu tệp chưa được bật trên bản web này (chưa có Firebase Storage). Kho riêng vẫn dùng được với link; tải tệp và game HTML sẽ có sau.";
const needWrite = () => { if (!storageReady) throw new ApiError(503, STORAGE_OFF_MSG); };

const DATA = path.join(process.cwd(), "data");
const bucket = () => getStorage(app).bucket(BUCKET);

function safeKey(key: string): string {
  const k = key.replace(/\\/g, "/");
  if (!k || k.startsWith("/") || k.split("/").some(p => p === ".." || p === "")) throw new Error("Khóa tệp không hợp lệ.");
  return k;
}
const diskPath = (key: string) => path.join(DATA, safeKey(key));

export async function putObject(key: string, data: Buffer, contentType = "application/octet-stream"): Promise<void> {
  needWrite(); key = safeKey(key);
  if (useBucket) { await bucket().file(key).save(data, { contentType, resumable: false }); return; }
  const f = diskPath(key); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data);
}
export async function hasObject(key: string): Promise<boolean> {
  key = safeKey(key);
  if (useBucket) return (await bucket().file(key).exists())[0];
  return fs.existsSync(diskPath(key)) && fs.statSync(diskPath(key)).isFile();
}
export async function sizeOf(key: string): Promise<number | null> {
  key = safeKey(key);
  if (useBucket) { const f = bucket().file(key); if (!(await f.exists())[0]) return null; return Number((await f.getMetadata())[0].size); }
  return fs.existsSync(diskPath(key)) ? fs.statSync(diskPath(key)).size : null;
}
export async function readObject(key: string): Promise<Buffer | null> {
  key = safeKey(key);
  if (useBucket) { const f = bucket().file(key); return (await f.exists())[0] ? (await f.download())[0] : null; }
  return fs.existsSync(diskPath(key)) ? fs.readFileSync(diskPath(key)) : null;
}
/** Đọc dạng luồng (tệp lớn, video): không nạp cả tệp vào bộ nhớ. */
export async function streamObject(key: string): Promise<ReadableStream | null> {
  key = safeKey(key);
  if (useBucket) { const f = bucket().file(key); return (await f.exists())[0] ? (Readable.toWeb(f.createReadStream()) as ReadableStream) : null; }
  return fs.existsSync(diskPath(key)) ? (Readable.toWeb(fs.createReadStream(diskPath(key))) as ReadableStream) : null;
}
export async function deleteObject(key: string): Promise<void> {
  key = safeKey(key);
  if (useBucket) { await bucket().file(key).delete({ ignoreNotFound: true }); return; }
  try { fs.unlinkSync(diskPath(key)); } catch { /* đã mất cũng không sao */ }
}
/** Link PUT có chữ ký (15 phút) để trình duyệt tải thẳng tệp lớn lên Storage, không qua máy chủ (Vercel giới hạn ~4,5 MB mỗi yêu cầu). */
export async function signedUploadUrl(key: string, contentType: string): Promise<string> {
  needWrite();
  const [url] = await bucket().file(safeKey(key)).getSignedUrl({ version: "v4", action: "write", expires: Date.now() + 15 * 60 * 1000, contentType });
  return url;
}
