/** Đọc khóa dịch vụ từ biến môi trường, chịu được các cách dán hay gặp trên Vercel:
 *  JSON thường; JSON bị bao dấu nháy; JSON bị đổi "\n" thành xuống dòng thật; hoặc mã base64 của JSON. */
export function parseServiceAccount(raw: string): Record<string, any> {
  let s = raw.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) s = s.slice(1, -1).trim();
  if (!s.startsWith("{")) { try { s = Buffer.from(s, "base64").toString("utf8").trim(); } catch { /* giữ nguyên */ } }
  const tries = [s, s.replace(/\r?\n/g, "\\n"), s.replace(/\\"/g, '"')];
  for (const t of tries) { try { const j = JSON.parse(t); if (j && j.private_key) { j.private_key = String(j.private_key).replace(/\\n/g, "\n"); return j; } } catch { /* thử cách tiếp theo */ } }
  throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON không đọc được (kiểm tra lại cách dán).");
}

