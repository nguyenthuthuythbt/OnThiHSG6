// Lập danh sách video Ohmin có trong public/ohmin/ → src/data/ohmin-files.json (chạy tự động trước dev/build).
// Lý do: trên Vercel, máy chủ không đọc được thư mục public/ lúc chạy, nên cần danh sách lập sẵn.
import fs from "node:fs";
const dir = "public/ohmin";
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^(day-\d\d|Ohmin_Day_\d\d)\.mp4$/.test(f)).sort() : [];
fs.mkdirSync("src/data", { recursive: true });
fs.writeFileSync("src/data/ohmin-files.json", JSON.stringify(files, null, 2) + "\n");
console.log(`Ohmin: ${files.length} video`);
