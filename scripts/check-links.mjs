// Fails if index.html points to a local file or #anchor that does not exist.
import { existsSync, readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const broken = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)]
  .map((m) => m[1])
  .filter((url) => !/^(https?:|mailto:)/.test(url))
  .filter((url) => (url.startsWith("#") ? !ids.has(url.slice(1)) : !existsSync(url.split(/[?#]/)[0])));

if (broken.length) {
  console.error("Broken links:", broken);
  process.exit(1);
}
console.log("All local links resolve");
