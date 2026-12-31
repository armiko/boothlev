import { createStore, entries, set, del, delMany } from "idb-keyval";
import { makeZip } from "./zip";

let store;
const db = () => (store ||= createStore("boothlev-album", "photos"));

export const saveToAlbum = (id, item) => set(id, { ...item, savedAt: Date.now() }, db());
export const removeFromAlbum = (id) => del(id, db());
export const removeAllFromAlbum = (ids) => delMany(ids, db());
export const listAlbum = async () =>
  (await entries(db())).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.savedAt - a.savedAt);

export const PERSONAL = "Foto pribadi";

/** Kelompok per acara, yang terbaru di atas. */
export function groupAlbum(items) {
  const groups = new Map();
  for (const x of items) {
    const key = x.event || PERSONAL;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(x);
  }
  return [...groups].map(([name, list]) => ({ name, list }));
}

export const safeName = (s) => s.replace(/[\\/:*?"<>|\p{Cc}]/gu, "-").replace(/^[.\s]+|[.\s]+$/g, "") || "Acara";

const pad = (n, len = 2) => String(n).padStart(len, "0");
const stamp = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
};

/** Satu folder per acara, foto diurutkan dari yang paling awal. */
export function zipAlbum(items, onProgress) {
  const counts = new Map();
  const files = [...items].reverse().map((x) => {
    const folder = safeName(x.event || PERSONAL);
    // Windows dan macOS menganggap huruf besar/kecil sama
    const key = folder.toLowerCase();
    const n = (counts.get(key) || 0) + 1;
    counts.set(key, n);
    return { path: `${folder}/${pad(n, 3)}_${stamp(x.savedAt)}.png`, blob: x.blob, date: x.savedAt };
  });
  return makeZip(files, onProgress);
}
