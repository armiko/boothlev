import { create } from "zustand";
import { persist } from "zustand/middleware";
import { get as idbGet, set as idbSet, del as idbDel } from "idb-keyval";
import { newPlacement } from "@/lib/render";
import { getTemplate } from "@/lib/templates";

// Foto terlalu besar untuk localStorage (kuota ~5 MB), jadi sesi disimpan di IndexedDB.
let timer;
let queued;
const flush = () => {
  clearTimeout(timer);
  if (!queued) return;
  const { name, value } = queued;
  queued = null;
  idbSet(name, value).catch((e) => console.warn("Autosave gagal", e));
};
const storage = {
  getItem: async (name) => {
    if (typeof indexedDB === "undefined") return null;
    return (await idbGet(name).catch(() => null)) ?? null;
  },
  setItem: (name, value) => {
    queued = { name, value };
    clearTimeout(timer);
    timer = setTimeout(flush, 300);
  },
  removeItem: (name) => idbDel(name),
};
if (typeof window !== "undefined") window.addEventListener("pagehide", flush);

export const blankDoc = (t, extra = {}) => ({
  sessionId: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
  templateId: t.id,
  shots: [],
  placements: t.layout.map(() => newPlacement()),
  filter: "normal",
  bg: t.frameColor,
  pattern: "none",
  caption: "BOOTHLEV",
  captionFont: "archivo",
  showDate: true,
  showLogo: true,
  date: Date.now(),
  stickers: [],
  /** Coretan tangan, lihat lib/strokes.js */
  strokes: [],
  /** Frame buatan sendiri (data URL PNG transparan), ditaruh di atas foto */
  frame: null,
  ...extra,
});

export const placeShots = (t, ids) => t.layout.map((_, i) => newPlacement(ids[i] ?? null));

export const useStore = create(
  persist(
    (set, get) => ({
      doc: null,
      /** Jepretan yang belum masuk editor, supaya refresh tidak menghilangkannya. */
      pick: null,
      past: [],
      future: [],
      isMuted: false,
      booth: { timer: 3, extra: 2, mirror: true, auto: true, light: false, prompts: true },
      event: { name: "", templateId: "strip-4-slim", bg: "#F9A8D4", pattern: "none", timer: 5, reset: 45, print: true, qr: true, frame: null },

      toggleMuted: () => set((s) => ({ isMuted: !s.isMuted })),
      setPick: (pick) => set({ pick: pick && { ...pick, at: Date.now() } }),
      setBooth: (patch) => set((s) => ({ booth: { ...s.booth, ...patch } })),
      setEvent: (patch) => set((s) => ({ event: { ...s.event, ...patch } })),

      startDoc: (templateId, extra) => set({ doc: blankDoc(getTemplate(templateId), extra), past: [], future: [] }),
      /** Simpan titik undo. Panggil sekali di awal gestur. */
      mark: () => set((s) => ({ past: [...s.past.slice(-49), s.doc], future: [] })),
      /** Ubah tanpa titik undo (dipakai selama gestur berlangsung). */
      patch: (p) => set((s) => ({ doc: { ...s.doc, ...(typeof p === "function" ? p(s.doc) : p) } })),
      edit: (p) => {
        get().mark();
        get().patch(p);
      },
      undo: () =>
        set((s) => (s.past.length ? { doc: s.past.at(-1), past: s.past.slice(0, -1), future: [s.doc, ...s.future] } : {})),
      redo: () =>
        set((s) => (s.future.length ? { doc: s.future[0], future: s.future.slice(1), past: [...s.past, s.doc] } : {})),
    }),
    {
      name: "boothlev-session-v3",
      storage,
      partialize: ({ doc, pick, isMuted, booth, event }) => ({ doc, pick, isMuted, booth, event }),
    },
  ),
);

// Versi 2 menyimpan foto di localStorage; bersihkan sisanya.
if (typeof window !== "undefined") {
  try {
    localStorage.removeItem("boothlev-storage");
  } catch {}
}
