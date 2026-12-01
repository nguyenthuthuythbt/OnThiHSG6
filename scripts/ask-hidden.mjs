// Hỏi mật khẩu trên Terminal, KHÔNG hiện ký tự gõ vào (dùng stty -echo của hệ thống).
import { spawnSync } from "node:child_process";
import readline from "node:readline";
export function askHidden(q) {
  return new Promise(res => {
    process.stdout.write(q);
    spawnSync("stty", ["-echo"], { stdio: ["inherit", "ignore", "ignore"] });
    const rl = readline.createInterface({ input: process.stdin, terminal: false });
    rl.once("line", a => { spawnSync("stty", ["echo"], { stdio: ["inherit", "ignore", "ignore"] }); process.stdout.write("\n"); rl.close(); res(a); });
  });
}
