"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, FlipHorizontal2, ImagePlus, Redo2, RotateCw, Shuffle, Undo2, X } from "lucide-react";
import FramePicker from "@/components/FramePicker";
import EditorCanvas from "@/components/EditorCanvas";
import MaskEditorModal from "@/components/MaskEditorModal";
import ResultPanel from "@/components/ResultPanel";
import { Button } from "@/components/ui/Button";
import { FILTERS, cssFilter } from "@/lib/filters";
import { useHydrated, useKey } from "@/lib/hooks";
import { removeBackground } from "@/lib/cutout";
import { fileToPhoto } from "@/lib/output";
import { CAPTION_FONTS, PATTERNS, loadImage, newPlacement } from "@/lib/render";
import { PENS } from "@/lib/strokes";
import { STICKER_GROUPS, decorStickers } from "@/lib/stickers";
import { getTemplate } from "@/lib/templates";
import { useStore } from "@/store/useStore";

const COLORS = ["#111111", "#FFFFFF", "#F9A8D4", "#FDE047", "#86EFAC", "#7DD3FC", "#C4B5FD", "#4F46E5", "#EF4444"];
const THEMES = [
  { label: "Arcade", bg: "#4F46E5", pattern: "check", filter: "cerah", captionFont: "pixel" },
  { label: "Permen", bg: "#F9A8D4", pattern: "gingham", filter: "cerah", captionFont: "marker" },
  { label: "Koran", bg: "#FFFFFF", pattern: "none", filter: "bw", captionFont: "archivo" },
  { label: "Piknik", bg: "#EF4444", pattern: "gingham", filter: "hangat", captionFont: "marker" },
  { label: "Lemon", bg: "#FDE047", pattern: "dots", filter: "normal", captionFont: "archivo" },
  { label: "Kamar gelap", bg: "#111111", pattern: "grid", filter: "film", captionFont: "pixel" },
];
const TABS = [["foto", "Foto"], ["frame", "Frame"], ["teks", "Teks"], ["stiker", "Stiker"], ["coret", "Coret"]];

const Label = ({ children }) => <h2 className="font-extrabold text-lg mb-3">{children}</h2>;

function useStickerUpload(t, onError) {
  const edit = useStore((s) => s.edit);
  const [busy, setBusy] = useState("");
  const [mask, setMask] = useState(null);

  const add = (sticker) =>
    edit((d) => ({ stickers: [...d.stickers, { x: t.width / 2, y: t.height / 2, size: Math.min(t.width, t.height) * 0.3, rot: 0, ...sticker }] }));

  const addImage = async (src) => {
    const img = await loadImage(src);
    const k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    add({ url: c.toDataURL("image/png") });
  };

  const upload = async (file, cut) => {
    const url = URL.createObjectURL(file);
    if (!cut) {
      try {
        await addImage(url);
      } catch {
        onError(`"${file.name}" tidak bisa dibuka. Coba PNG atau JPG.`);
      }
      return URL.revokeObjectURL(url);
    }
    URL.revokeObjectURL(url);
    setBusy("Menghapus background…");
    try {
      const { original, cut: cutBlob } = await removeBackground(file, (p) => setBusy(p < 1 ? `Mengunduh AI ${Math.round(p * 100)}%` : "Menghapus background…"));
      setMask({ originalUrl: URL.createObjectURL(original), maskUrl: URL.createObjectURL(cutBlob) });
    } catch (e) {
      onError(e.message);
    } finally {
      setBusy("");
    }
  };

  const closeMask = () => {
    Object.values(mask).forEach((u) => URL.revokeObjectURL(u));
    setMask(null);
  };
  return { add, upload, busy, mask, closeMask, applyMask: async (src) => { await addImage(src); closeMask(); } };
}

export default function EditorPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { doc, edit, patch, mark, undo, redo } = useStore();
  const canUndo = useStore((s) => s.past.length > 0);
  const canRedo = useStore((s) => s.future.length > 0);
  const t = doc && getTemplate(doc.templateId);

  const [tab, setTab] = useState("foto");
  const [selected, setSelected] = useState(null);
  const [done, setDone] = useState(false);
  const [notice, setNotice] = useState("");
  const [group, setGroup] = useState(STICKER_GROUPS[0].label);
  const [pen, setPen] = useState({ pen: "neon", color: "#F9A8D4", size: 12 });
  const [cut, setCut] = useState(true);
  const photoInput = useRef(null);
  const stickerInput = useRef(null);
  const fillSlot = useRef(null);
  const sticker = useStickerUpload(t, setNotice);

  useEffect(() => {
    if (hydrated && !t) router.replace("/templates");
  }, [hydrated, t, router]);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(id);
  }, [notice]);

  useKey((e) => {
    if (done || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z" || e.target.matches?.("input[type=text]")) return;
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  });

  if (!hydrated || !t) return <div className="h-dvh bg-paper" />;

  if (done)
    return (
      <div className="min-h-dvh md:h-dvh flex flex-col">
        <ResultPanel t={t} doc={doc}>
          <div className="flex flex-wrap gap-x-6 gap-y-2 font-bold">
            <button onClick={() => setDone(false)} className="h-11 inline-flex items-center gap-2 underline decoration-2 underline-offset-4"><ArrowLeft className="w-5 h-5" />Edit lagi</button>
            <button onClick={() => router.push(t.base ? `/bareng?template=${t.base}` : `/booth?template=${t.id}`)} className="h-11 underline decoration-2 underline-offset-4">Foto baru</button>
          </div>
        </ResultPanel>
      </div>
    );

  const slotIdx = selected?.kind === "slot" ? selected.i : null;
  const place = slotIdx !== null ? doc.placements[slotIdx] : null;
  const active = place?.shotId ? place : null;
  const setPlace = (p) => ({ placements: doc.placements.map((o, i) => (i === slotIdx ? { ...o, ...p } : o)) });
  const empty = doc.placements.filter((p) => !p.shotId).length;

  // Pasang foto ke slot; kalau foto itu sudah ada di slot lain, keduanya bertukar.
  const assign = (slot, shotId) => {
    if (!doc.shots.some((s) => s.id === shotId)) return;
    const from = doc.placements.findIndex((p) => p.shotId === shotId);
    if (from === slot) return;
    edit((d) => ({
      placements: d.placements.map((p, i) => (i === slot ? newPlacement(shotId) : i === from ? newPlacement(d.placements[slot].shotId) : p)),
    }));
    setSelected({ kind: "slot", i: slot });
  };

  const tapShot = (id) => {
    const free = doc.placements.findIndex((p) => !p.shotId);
    const target = slotIdx ?? (free >= 0 ? free : null);
    if (target === null) setNotice("Pilih dulu slot di frame, lalu ketuk fotonya.");
    else assign(target, id);
  };

  const pickPhoto = (slot) => {
    fillSlot.current = slot;
    photoInput.current.click();
  };

  const onPhotos = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    try {
      const shots = await Promise.all(files.map((f) => fileToPhoto(f)));
      if (!shots.length) return;
      edit((d) => {
        const queue = shots.map((s) => s.id);
        const placements = [...d.placements];
        if (fillSlot.current !== null) placements[fillSlot.current] = newPlacement(queue.shift());
        placements.forEach((p, i) => { if (!p.shotId && queue.length) placements[i] = newPlacement(queue.shift()); });
        return { shots: [...d.shots, ...shots], placements };
      });
    } catch (err) {
      setNotice(err.message);
    }
  };

  const decorate = () => edit((d) => ({ stickers: [...d.stickers, ...decorStickers(t)] }));

  return (
    <div className="h-dvh flex flex-col overflow-hidden">
      <header className="shrink-0 h-16 px-3 md:px-5 flex items-center gap-2 bg-white border-b-[3px] border-ink">
        <button onClick={() => router.push("/templates")} className="h-11 px-2 inline-flex items-center gap-2 font-bold"><ArrowLeft className="w-5 h-5" /><span className="max-sm:sr-only">Template</span></button>
        <p className="font-extrabold truncate max-md:hidden ml-2">{t.name}</p>
        <div className="ml-auto flex">
          <button className="chip px-3 disabled:opacity-40" onClick={undo} disabled={!canUndo} aria-label="Undo" title="Undo"><Undo2 className="w-5 h-5" /></button>
          <button className="chip px-3 -ml-[3px] disabled:opacity-40" onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo"><Redo2 className="w-5 h-5" /></button>
        </div>
        <button onClick={() => setDone(true)} disabled={empty > 0} className="edge bg-primary h-11 px-4 font-extrabold inline-flex items-center gap-2 hover:bg-ink hover:text-white transition-colors disabled:bg-white disabled:text-ink/70 disabled:cursor-not-allowed">
          {empty ? `${empty} slot kosong` : <>Selesai<ArrowRight className="w-5 h-5" /></>}
        </button>
      </header>

      <div className="flex-1 min-h-0 flex max-md:flex-col">
        <div className="flex-1 min-h-0 min-w-0 p-6 md:p-10 bg-[#d9d6fe]">
          <EditorCanvas t={t} doc={doc} selected={selected} onSelect={(s) => { setSelected(s); if (s) setTab(s.kind === "slot" ? "foto" : "stiker"); }} onFill={pickPhoto} onDropShot={assign} pen={tab === "coret" ? pen : null} />
        </div>

        <aside className="shrink-0 md:w-[380px] max-md:h-[42dvh] bg-white border-ink max-md:border-t-[3px] md:border-l-[3px] flex flex-col min-h-0">
          <div role="tablist" aria-label="Alat" className="grid grid-cols-5 shrink-0 border-b-[3px] border-ink">
            {TABS.map(([id, label]) => (
              <button key={id} role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls="panel" onClick={() => { setTab(id); if (id === "coret") setSelected(null); }} className="h-12 md:h-14 font-extrabold not-first:border-l-[3px] border-ink hover:bg-primary/40 aria-selected:bg-ink aria-selected:text-white -outline-offset-4">{label}</button>
            ))}
          </div>
          <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="flex-1 overflow-y-auto p-5 md:p-6 space-y-8">
            {tab === "foto" && (
              <>
                {active ? (
                  <section>
                    <Label>Slot {slotIdx + 1}</Label>
                    <label className="flex items-center gap-4 font-semibold">Zoom
                      <input type="range" className="range" min="1" max="4" step="0.01" value={active.zoom} onPointerDown={mark} onKeyDown={mark} onChange={(e) => patch(setPlace({ zoom: +e.target.value }))} />
                    </label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <button className="chip px-3" onClick={() => edit(setPlace({ rot: (active.rot + 90) % 360 }))}><RotateCw className="w-4 h-4" />Putar</button>
                      <button className="chip px-3" onClick={() => edit(setPlace({ flip: !active.flip }))}><FlipHorizontal2 className="w-4 h-4" />Balik</button>
                      <button className="chip px-3" onClick={() => pickPhoto(slotIdx)}><ImagePlus className="w-4 h-4" />Ganti</button>
                      <button className="chip px-3" onClick={() => edit({ placements: doc.placements.map((p, i) => (i === slotIdx ? newPlacement() : p)) })}><X className="w-4 h-4" />Keluarkan</button>
                    </div>
                  </section>
                ) : (
                  <p className="font-medium">Ketuk foto di frame untuk geser, zoom, atau menggantinya.</p>
                )}
                <section>
                  <Label>Semua jepretan</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {doc.shots.map((s, i) => {
                      const n = doc.placements.findIndex((p) => p.shotId === s.id);
                      return (
                        <button key={s.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", s.id)} onClick={() => tapShot(s.id)} aria-label={`Jepretan ${i + 1}${n >= 0 ? `, di slot ${n + 1}` : ", belum dipakai"}`} className="relative edge aspect-[4/3] overflow-hidden hover:opacity-80">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={s.src} alt="" className="w-full h-full object-cover pointer-events-none" />
                          {n >= 0 && <span className="absolute top-0 left-0 bg-primary border-r-[3px] border-b-[3px] border-ink w-8 h-8 grid place-items-center font-extrabold">{n + 1}</span>}
                        </button>
                      );
                    })}
                    <button onClick={() => pickPhoto(null)} className="edge border-dashed aspect-[4/3] grid place-content-center justify-items-center text-sm font-bold hover:bg-primary/50"><ImagePlus className="w-6 h-6" />Tambah</button>
                  </div>
                </section>
                <section>
                  <Label>Filter</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {FILTERS.map((f) => (
                      <button key={f.id} aria-pressed={doc.filter === f.id} onClick={() => edit({ filter: f.id })} className="edge text-sm font-bold aria-pressed:bg-ink aria-pressed:text-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {doc.shots[0] ? <img src={doc.shots[0].src} alt="" className="w-full aspect-square object-cover border-b-[3px] border-ink" style={{ filter: cssFilter(f.id) }} /> : null}
                        <span className="block py-1.5">{f.label}</span>
                      </button>
                    ))}
                  </div>
                </section>
              </>
            )}

            {tab === "frame" && (
              <>
                <section>
                  <Label>Tema jadi</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {THEMES.map(({ label, ...look }) => (
                      <button key={label} onClick={() => edit(look)} className="edge h-14 text-sm font-extrabold px-1 hover:underline decoration-2 underline-offset-4" style={{ background: look.bg, color: ["#4F46E5", "#111111"].includes(look.bg) ? "#fff" : "#111" }}>{label}</button>
                    ))}
                    <button onClick={() => { const { label: _, ...look } = THEMES[Math.floor(Math.random() * THEMES.length)]; edit({ ...look, bg: COLORS[Math.floor(Math.random() * COLORS.length)], pattern: PATTERNS[Math.floor(Math.random() * PATTERNS.length)].id }); }} className="chip h-14 col-span-3"><Shuffle className="w-5 h-5" />Acak</button>
                  </div>
                </section>
                <section>
                  <Label>Warna</Label>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((c) => <button key={c} aria-label={`Warna ${c}`} aria-pressed={doc.bg === c} onClick={() => edit({ bg: c })} className="edge w-11 h-11 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-ink" style={{ background: c }} />)}
                    <label className="edge h-11 px-2 inline-flex items-center gap-2 text-sm font-bold cursor-pointer">Lainnya
                      <input type="color" value={doc.bg} onFocus={mark} onChange={(e) => patch({ bg: e.target.value })} className="w-7 h-7 cursor-pointer" />
                    </label>
                  </div>
                </section>
                <section>
                  <Label>Pola</Label>
                  <div className="flex flex-wrap gap-2">
                    {PATTERNS.map((p) => <button key={p.id} className="chip" aria-pressed={doc.pattern === p.id} onClick={() => edit({ pattern: p.id })}>{p.label}</button>)}
                  </div>
                </section>
                <section>
                  <Label>Frame sendiri</Label>
                  <FramePicker t={t} color={doc.bg} value={doc.frame} onChange={(frame) => edit({ frame })} />
                </section>
              </>
            )}

            {tab === "teks" && (
              <>
                <label className="block"><span className="block font-extrabold text-lg mb-3">Tulisan</span>
                  <input type="text" className="field" maxLength={40} value={doc.caption} placeholder="Tulis nama, tempat, atau momen" onFocus={mark} onChange={(e) => patch({ caption: e.target.value })} />
                </label>
                <section>
                  <Label>Gaya huruf</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {CAPTION_FONTS.map((f) => <button key={f.id} className="chip h-14 text-lg" aria-pressed={doc.captionFont === f.id} onClick={() => edit({ captionFont: f.id })} style={{ font: f.css.replace("100px", f.id === "pixel" ? "26px" : "18px") }}>{f.label}</button>)}
                  </div>
                </section>
                <section className="font-semibold">
                  <label className="flex items-center gap-3 h-11 cursor-pointer"><input type="checkbox" className="w-6 h-6 accent-ink" checked={doc.showDate} onChange={(e) => edit({ showDate: e.target.checked })} />Tampilkan tanggal</label>
                  <label className="flex items-center gap-3 h-11 cursor-pointer"><input type="checkbox" className="w-6 h-6 accent-ink" checked={doc.showLogo} onChange={(e) => edit({ showLogo: e.target.checked })} />Tampilkan booth.ktik.me</label>
                </section>
              </>
            )}

            {tab === "coret" && (
              <>
                <section>
                  <Label>Spidol</Label>
                  <div className="flex flex-wrap gap-2">
                    {PENS.map((p) => <button key={p.id} className="chip" aria-pressed={pen.pen === p.id} onClick={() => setPen({ ...pen, pen: p.id })}>{p.label}</button>)}
                  </div>
                </section>
                <section>
                  <Label>Warna</Label>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((c) => <button key={c} aria-label={`Warna ${c}`} aria-pressed={pen.color === c} onClick={() => setPen({ ...pen, color: c })} className="edge w-11 h-11 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-ink" style={{ background: c }} />)}
                  </div>
                </section>
                <label className="flex items-center gap-4 font-semibold">Tebal
                  <input type="range" className="range" min="4" max="40" value={pen.size} onChange={(e) => setPen({ ...pen, size: +e.target.value })} />
                </label>
                <section className="space-y-3">
                  <p className="font-medium">Coret langsung di foto. Salah garis? Pakai Undo di atas.</p>
                  {doc.strokes?.length > 0 && <button className="chip" onClick={() => edit({ strokes: [] })}><X className="w-4 h-4" />Hapus semua coretan</button>}
                </section>
              </>
            )}

            {tab === "stiker" && (
              <>
                <div className="flex flex-wrap gap-2">
                  <button className="chip" onClick={decorate}>Hias otomatis</button>
                  {doc.stickers.length > 0 && <button className="chip" onClick={() => { edit({ stickers: [] }); setSelected(null); }}>Hapus semua</button>}
                </div>
                <section>
                  <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Jenis stiker">
                    {STICKER_GROUPS.map((g) => <button key={g.label} className="chip px-3" aria-pressed={group === g.label} onClick={() => setGroup(g.label)}>{g.label}</button>)}
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {STICKER_GROUPS.find((g) => g.label === group).items.map((s) => (
                      <button key={s.id} aria-label={`Tambah stiker ${s.label}`} title={s.label} onClick={() => { sticker.add({ id: s.id }); setSelected({ kind: "sticker", i: doc.stickers.length }); }} className="aspect-square p-1 bg-[#d9d6fe] hover:bg-primary transition-colors">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={s.src} alt="" decoding="async" className="w-full h-full transition-transform hover:scale-110 hover:-rotate-6" />
                      </button>
                    ))}
                  </div>
                </section>
                <section>
                  <Label>Stiker dari gambar</Label>
                  <label className="flex items-center gap-3 mb-3 font-semibold cursor-pointer min-h-11"><input type="checkbox" className="w-6 h-6 accent-ink shrink-0" checked={cut} onChange={(e) => setCut(e.target.checked)} />Hapus background</label>
                  <Button variant="secondary" className="w-full" disabled={!!sticker.busy} onClick={() => stickerInput.current.click()}><ImagePlus className="w-5 h-5" />{sticker.busy || "Pilih gambar"}</Button>
                  <p className="mt-3 text-sm font-medium text-ink/75">Paling rapi untuk foto orang. Gambar diproses di perangkat ini. Pemakaian pertama mengunduh AI sekitar 10 MB.</p>
                </section>
              </>
            )}
          </div>
        </aside>
      </div>

      {notice && <p role="alert" className="fixed top-20 inset-x-4 mx-auto max-w-lg edge bg-danger p-4 font-bold z-50">{notice}</p>}
      <input ref={photoInput} type="file" accept="image/*" multiple hidden onChange={onPhotos} />
      <input ref={stickerInput} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) sticker.upload(f, cut); }} />
      {sticker.mask && <MaskEditorModal isOpen onClose={sticker.closeMask} onApply={sticker.applyMask} originalImageUrl={sticker.mask.originalUrl} maskImageUrl={sticker.mask.maskUrl} />}
    </div>
  );
}
