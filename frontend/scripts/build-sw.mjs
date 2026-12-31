// Menulis out/sw.js dan out/offline.json berdasarkan isi folder hasil build.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = new URL("../out", import.meta.url).pathname;
const MINE = ["/sw.js", "/offline.json"];

const all = readdirSync(OUT, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile() && !d.name.startsWith("."))
  .map((d) => "/" + relative(OUT, join(d.parentPath, d.name)).split(sep).join("/"))
  .filter((f) => !MINE.includes(f))
  .sort();

// AI-nya besar, jadi baru diunduh saat dipakai atau saat diminta.
const ai = all.filter((f) => f.endsWith(".onnx") || f.endsWith(".wasm"));
const files = all.filter((f) => !ai.includes(f) && !f.startsWith("/_not-found") && !f.startsWith("/ai/"));
if (ai.length !== 2 || !files.includes("/index.html")) throw new Error(`Isi folder out tidak sesuai dugaan: ${ai}`);

const template = readFileSync(new URL("./sw.template.js", import.meta.url), "utf8");
const size = (f) => statSync(join(OUT, f)).size;
const info = JSON.stringify({ ai: ai.map((url) => ({ url, size: size(url) })) });
const hash = createHash("sha256").update(template).update(info);
for (const f of files) hash.update(f).update(readFileSync(join(OUT, f)));

writeFileSync(join(OUT, "offline.json"), info);
writeFileSync(join(OUT, "sw.js"), template
  .replace("__VERSION__", () => hash.digest("hex").slice(0, 12))
  .replace("__FILES__", () => JSON.stringify([...files, "/offline.json"]))
  .replace("__AI__", () => JSON.stringify(ai)));

const mb = (list) => (list.reduce((n, f) => n + size(f), 0) / 1e6).toFixed(1);
console.log(`Mode offline: ${files.length} file (${mb(files)} MB), AI terpisah ${mb(ai)} MB`);
