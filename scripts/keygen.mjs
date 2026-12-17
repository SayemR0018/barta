import { createHmac, randomBytes } from "node:crypto";

function arg(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1 || !process.argv[index + 1]) return null;
  return process.argv[index + 1];
}

const secret = process.env.PRO_KEY_SECRET;
if (!secret) {
  console.error("Set PRO_KEY_SECRET in the environment. The script will not run without it.");
  process.exit(1);
}

const days = Number(arg("--days") ?? "30");
const count = Number(arg("--count") ?? "1");
const label = arg("--label") ?? "";

if (!Number.isInteger(days) || days < 1 || days > 3650) {
  console.error("--days must be a whole number from 1 to 3650.");
  process.exit(1);
}
if (!Number.isInteger(count) || count < 1 || count > 100) {
  console.error("--count must be a whole number from 1 to 100.");
  process.exit(1);
}

const exp = Math.floor(Date.now() / 1000) + days * 24 * 60 * 60;
console.log(`# label: ${label || "(none)"}`);
console.log(`# expires: ${new Date(exp * 1000).toISOString()}`);
console.log("");

for (let index = 0; index < count; index += 1) {
  const id = randomBytes(6).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ id, plan: "pro", exp })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  console.log(`id: ${id}`);
  console.log(`BARTA-${payload}.${signature}`);
  console.log("");
}
