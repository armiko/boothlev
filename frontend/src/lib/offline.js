// Status mode offline: service worker, tombol pasang, dan unduhan AI.
import { useSyncExternalStore } from "react";

const AI_CACHE = "boothlev-ai-v1";
const INITIAL = { status: "loading", ai: "unknown", progress: 0, update: false, installed: false, prompt: null };
let state = INITIAL;
const subs = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  subs.forEach((fn) => fn());
};
const subscribe = (fn) => {
  subs.add(fn);
  return () => subs.delete(fn);
};
export const useOffline = () => useSyncExternalStore(subscribe, () => state, () => INITIAL);

const subOnline = (fn) => {
  window.addEventListener("online", fn);
  window.addEventListener("offline", fn);
  return () => {
    window.removeEventListener("online", fn);
    window.removeEventListener("offline", fn);
  };
};
export const useOnline = () => useSyncExternalStore(subOnline, () => navigator.onLine, () => true);

const aiFiles = async () => (await (await fetch("/offline.json")).json()).ai;

async function checkAi() {
  const cache = await caches.open(AI_CACHE);
  const hits = await Promise.all((await aiFiles()).map((f) => cache.match(f.url)));
  set({ ai: hits.every(Boolean) ? "ready" : "none" });
}

let registration;
let started = false;
export async function startOffline() {
  if (started) return;
  started = true;
  const standalone = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone === true;
  set({ installed: standalone });
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    set({ prompt: e });
  });
  window.addEventListener("appinstalled", () => set({ installed: true, prompt: null }));

  if (process.env.NODE_ENV !== "production") return set({ status: "dev" });
  if (!("serviceWorker" in navigator) || !("caches" in window)) return set({ status: "unsupported" });
  try {
    registration = await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
    const watch = (w) => w?.addEventListener("statechange", () => {
      if (w.state === "installed" && registration.active) set({ update: true });
      if (w.state === "redundant" && !registration.active) set({ status: "failed" });
    });
    if (registration.waiting && registration.active) set({ update: true });
    watch(registration.installing);
    registration.addEventListener("updatefound", () => watch(registration.installing));
    await navigator.serviceWorker.ready;
    set({ status: "ready" });
    await checkAi();
  } catch (e) {
    console.warn("Mode offline gagal disiapkan:", e);
    if (state.status !== "ready") set({ status: "failed" });
  }
}

/** Pindah ke versi baru, lalu muat ulang tab ini saja. */
export function applyUpdate() {
  navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
  registration?.waiting?.postMessage("update");
}

export async function install() {
  const { prompt } = state;
  if (!prompt) return;
  set({ prompt: null });
  await prompt.prompt();
}

/** Unduh model dan mesin AI supaya hapus background jalan tanpa internet. */
export async function prepareAi() {
  set({ ai: "loading", progress: 0 });
  try {
    navigator.storage?.persist?.().catch(() => {});
    const cache = await caches.open(AI_CACHE);
    const files = await aiFiles();
    const total = files.reduce((n, f) => n + f.size, 0);
    let got = 0;
    for (const f of files) {
      if (await cache.match(f.url)) {
        got += f.size;
        continue;
      }
      const res = await fetch(f.url, { cache: "no-store" });
      if (!res.ok) throw new Error(`${res.status} ${f.url}`);
      const chunks = [];
      for (const reader = res.body.getReader(); ; ) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        set({ progress: Math.min(1, got / total) });
      }
      await cache.put(f.url, new Response(new Blob(chunks), { headers: { "Content-Type": f.url.endsWith(".wasm") ? "application/wasm" : "application/octet-stream" } }));
    }
    set({ ai: "ready" });
  } catch (e) {
    console.warn("Unduh AI gagal:", e);
    set({ ai: "failed" });
  }
}
