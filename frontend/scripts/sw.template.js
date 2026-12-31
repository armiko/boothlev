// Dibuat otomatis oleh scripts/build-sw.mjs. Jangan edit file di folder out.
const VERSION = "__VERSION__";
const FILES = __FILES__;
const AI = __AI__;
const PREFIX = "boothlev-app-";
const CACHE = PREFIX + VERSION;
const AI_CACHE = "boothlev-ai-v1";
const known = new Set(FILES);
const wasm = AI.filter((f) => f.endsWith(".wasm"));

/** Sebagian hosting mengalihkan /acara.html ke /acara, dan browser menolak halaman hasil pengalihan dari cache. */
const clean = async (res) => (res.redirected ? new Response(await res.blob(), { status: res.status, headers: res.headers }) : res);

async function save(cache, url) {
  const res = await fetch(url, { cache: url.startsWith("/_next/static/") ? "default" : "reload" });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  await cache.put(url, await clean(res));
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(FILES.map((url) => save(cache, url)));
    // Mesin AI yang sudah disiapkan ikut diperbarui, supaya tetap bisa offline setelah update.
    const ai = await caches.open(AI_CACHE);
    const had = (await ai.keys()).some((r) => r.url.endsWith(".wasm"));
    if (had) for (const url of wasm) if (!(await ai.match(url))) await save(ai, url);
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    // Satu versi lama disimpan untuk tab yang masih memakainya.
    const old = (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== CACHE);
    await Promise.all(old.slice(0, -1).map((k) => caches.delete(k)));
    const ai = await caches.open(AI_CACHE);
    for (const r of await ai.keys()) if (!AI.includes(new URL(r.url).pathname)) await ai.delete(r);
    await self.clients.claim();
  })());
});

self.addEventListener("message", (e) => {
  if (e.data === "update") self.skipWaiting();
});

/** Safari meminta audio per potongan dan butuh jawaban 206. */
async function ranged(req, res) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") || "");
  if (!m) return res;
  const blob = await res.blob();
  const start = +m[1];
  const end = Math.min(m[2] ? +m[2] : Infinity, blob.size - 1);
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${blob.size}` } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: { "Content-Type": res.headers.get("content-type") || "", "Content-Range": `bytes ${start}-${end}/${blob.size}`, "Accept-Ranges": "bytes" },
  });
}

async function fromApp(req, path) {
  const hit = (await (await caches.open(CACHE)).match(path)) || (await caches.match(path));
  if (!hit) return fetch(req);
  // Dibungkus ulang supaya alamatnya ikut permintaan asli: worker Turbopack membaca konfigurasi dari bagian # alamatnya.
  return ranged(req, new Response(hit.body, { status: hit.status, headers: hit.headers }));
}

async function fromAi(req, path) {
  const cache = await caches.open(AI_CACHE);
  const hit = await cache.match(path);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) {
    const copy = res.clone();
    cache.put(path, copy).catch(() => {});
  }
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Server QR dan alamat lain tidak disentuh.
  if (!["GET", "HEAD"].includes(req.method) || url.origin !== self.location.origin) return;
  const path = decodeURI(url.pathname);

  const base = path.replace(/\/+$/, "");
  const page = [base ? `${base}.html` : "/index.html", path].find((p) => known.has(p));

  // Next.js memeriksa alamat halaman dengan HEAD sebelum pindah.
  if (req.method === "HEAD") {
    if (page) e.respondWith(fromApp(req, page).then((r) => new Response(null, { status: r.status, headers: r.headers })));
  } else if (req.mode === "navigate") {
    e.respondWith(page ? fromApp(req, page) : fetch(req).catch(() => fromApp(req, "/404.html")));
  } else if (known.has(path) || path.startsWith("/_next/static/chunks/")) e.respondWith(fromApp(req, path));
  // "no-store" dipakai tombol unduh AI, yang menyimpan sendiri hasilnya.
  else if (wasm.includes(path) && req.cache !== "no-store") e.respondWith(fromAi(req, path));
});
