import crypto from "node:crypto";
import { initializeApp, getApps, getApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { parseServiceAccount } from "./sa";

export type Doc = Record<string, any>;

export class ApiError extends Error {
  constructor(public code: number, public msg: string) { super(msg); }
}

const projectId = process.env.FIREBASE_PROJECT_ID || "demo-tienganh";
export const app = getApps().length ? getApp() : initializeApp(
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    ? { projectId, credential: cert(parseServiceAccount(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)) }
    : { projectId });
export const auth = getAuth(app);
export const db = getFirestore(app);
export const isEmulator = !!process.env.FIRESTORE_EMULATOR_HOST;
export const PROJECT_ID = projectId;

export const nowIso = (d: Date = new Date()) => d.toISOString().replace(/\.\d{3}Z$/, "Z");
export const uid = (p: string) => p + "_" + crypto.randomBytes(5).toString("hex");
export const clean = (s: unknown, n = 200) => String(s ?? "").trim().slice(0, n);

/** Giờ không có múi giờ được hiểu là giờ Việt Nam (+07:00). */
export function parseIso(s: string): Date {
  const hasTz = /(Z|[+-]\d\d:?\d\d)$/.test(s);
  const d = new Date(hasTz ? s : s + "+07:00");
  if (isNaN(d.getTime())) throw new Error("bad date");
  return d;
}
export const vn = (iso: string | null | undefined) => iso
  ? new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" }).format(new Date(iso)).replace(",", "")
  : "";

const SECRET = () => process.env.SERVER_SECRET || "dev-only-secret-change-me";
export function sign(payload: Doc): string {
  const raw = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return raw + "." + crypto.createHmac("sha256", SECRET()).update(raw).digest("hex").slice(0, 32);
}
export function unsign(tok: string): Doc | null {
  try {
    const [raw, sig] = tok.split(".");
    const good = crypto.createHmac("sha256", SECRET()).update(raw).digest("hex").slice(0, 32);
    if (!sig || sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
    const p = JSON.parse(Buffer.from(raw, "base64url").toString());
    return p.e < Date.now() / 1000 ? null : p;
  } catch { return null; }
}

export const emailFor = (username: string) => `${username}@hs.tienganh.local`;

/** Đăng nhập: mã tài khoản → email nội bộ → Firebase Auth (REST) → cookie phiên do máy chủ cấp. */
export async function signInWithPassword(username: string, password: string): Promise<string> {
  const emu = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const key = process.env.FIREBASE_WEB_API_KEY || "demo-key";
  const url = emu
    ? `http://${emu}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${key}`
    : `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${key}`;
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: emailFor(username), password, returnSecureToken: true }) });
  if (!r.ok) throw new ApiError(401, "Sai mã tài khoản hoặc mật khẩu.");
  return (await r.json()).idToken as string;
}
export const SESSION_MS = 7 * 24 * 3600 * 1000;
export const createSessionCookie = (idToken: string) => auth.createSessionCookie(idToken, { expiresIn: SESSION_MS });

export async function createAccount(username: string, password: string, displayName: string, role: string): Promise<Doc> {
  const rec = await auth.createUser({ email: emailFor(username), password, displayName });
  await auth.setCustomUserClaims(rec.uid, { role });
  const u = { id: rec.uid, username, role, displayName, createdAt: nowIso() };
  await db.collection("users").doc(rec.uid).set(u);
  return u;
}

export const publicUser = (u: Doc) => ({ id: u.id, username: u.username, role: u.role, displayName: u.displayName });
export async function audit(by: string, action: string, extra: Doc = {}) {
  await db.collection("audit").add({ at: nowIso(), by, action, ...extra });
}
export async function getDoc(col: string, id: string): Promise<Doc | null> {
  const s = await db.collection(col).doc(id).get();
  return s.exists ? { id: s.id, ...s.data() } : null;
}
export async function getMany(col: string, ids: string[]): Promise<Doc[]> {
  if (!ids.length) return [];
  const refs = ids.map(i => db.collection(col).doc(i));
  return (await db.getAll(...refs)).filter(s => s.exists).map(s => ({ id: s.id, ...s.data() }));
}
