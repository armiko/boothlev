"use client";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, RotateCw, X } from "lucide-react";
import DrawLayer from "@/components/DrawLayer";
import StripCanvas from "@/components/StripCanvas";
import { loadImage, photoArea, photoBox } from "@/lib/render";
import { getSticker } from "@/lib/stickers";
import { useStore } from "@/store/useStore";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const RADIUS = { rounded: "4%", deco: "0 8% 0 8%" };

/** Kanvas + lapisan elemen transparan di atasnya untuk geser, cubit, putar, dan keyboard. */
export default function EditorCanvas({ t, doc, selected, onSelect, onFill, onDropShot, pen = null }) {
  const { mark, patch, edit } = useStore.getState();
  const boxRef = useRef(null);
  const [k, setK] = useState(0); // px layar per unit template
  const pointers = useRef(new Map());
  const gesture = useRef(null);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / t.width));
    ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, [t]);

  const setSticker = (i, p) => patch((d) => ({ stickers: d.stickers.map((s, n) => (n === i ? { ...s, ...p } : s)) }));

  // Simpan posisi yang sudah di-clamp supaya geser balik langsung terasa.
  const setPlacement = async (i, p) => {
    const cur = useStore.getState().doc;
    const shot = cur.shots.find((s) => s.id === cur.placements[i].shotId);
    if (!shot) return;
    const next = { ...cur.placements[i], ...p };
    const b = photoBox(photoArea(t, i), next, await loadImage(shot.src));
    patch((d) => ({ placements: d.placements.map((o, n) => (n === i ? { ...next, x: b.x, y: b.y } : o)) }));
  };

  const begin = (e, kind, i) => {
    if (e.button) return;
    e.stopPropagation();
    onSelect({ kind, i });
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    if (gesture.current?.el !== el) pointers.current.clear();
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const item = kind === "slot" ? doc.placements[i] : doc.stickers[i];
    gesture.current = { el, kind, i, item, from: [...pointers.current.values()].map((p) => ({ ...p })), moved: gesture.current?.el === el && gesture.current.moved };
  };

  const move = (e) => {
    const g = gesture.current;
    if (!g || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = [...pointers.current.values()];
    const mid = (a) => ({ x: a.reduce((s, p) => s + p.x, 0) / a.length, y: a.reduce((s, p) => s + p.y, 0) / a.length });
    const a = mid(g.from), b = mid(now);
    if (!g.moved) {
      if (now.length < 2 && Math.hypot(b.x - a.x, b.y - a.y) < 4) return;
      g.moved = true;
      mark();
    }
    let zoom = 1, turn = 0;
    if (now.length > 1) {
      const v = (p) => ({ d: Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y), r: Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x) });
      const f = v(g.from), n = v(now);
      zoom = n.d / (f.d || 1);
      turn = ((n.r - f.r) * 180) / Math.PI;
    }
    const x = g.item.x + (b.x - a.x) / k, y = g.item.y + (b.y - a.y) / k;
    if (g.kind === "slot") setPlacement(g.i, { x, y, zoom: clamp(g.item.zoom * zoom, 1, 4) });
    else setSticker(g.i, { x: clamp(x, 0, t.width), y: clamp(y, 0, t.height), size: clamp(g.item.size * zoom, 40, 900), rot: g.item.rot + turn });
  };

  const end = (e) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g) return;
    if (!pointers.current.size) gesture.current = null;
    else {
      const d = useStore.getState().doc;
      g.item = g.kind === "slot" ? d.placements[g.i] : d.stickers[g.i];
      g.from = [...pointers.current.values()].map((p) => ({ ...p }));
    }
  };

  // Satu titik undo untuk satu rangkaian scroll.
  const wheelAt = useRef(0);
  const onWheel = (e, i) => {
    if (selected?.kind !== "slot" || selected.i !== i) return;
    if (e.timeStamp - wheelAt.current > 500) mark();
    wheelAt.current = e.timeStamp;
    setPlacement(i, { zoom: clamp(useStore.getState().doc.placements[i].zoom * Math.exp(-e.deltaY * 0.002), 1, 4) });
  };

  const startHandle = (e, i) => {
    e.stopPropagation();
    const s = doc.stickers[i];
    const r = boxRef.current.getBoundingClientRect();
    const cx = r.left + s.x * k, cy = r.top + s.y * k;
    const polar = (ev) => ({ d: Math.hypot(ev.clientX - cx, ev.clientY - cy), a: Math.atan2(ev.clientY - cy, ev.clientX - cx) });
    const p0 = polar(e);
    mark();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    el.onpointermove = (ev) => {
      const p = polar(ev);
      setSticker(i, { size: clamp((s.size * p.d) / p0.d, 40, 900), rot: s.rot + ((p.a - p0.a) * 180) / Math.PI });
    };
    el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; };
  };

  const removeSticker = (i) => {
    edit((d) => ({ stickers: d.stickers.filter((_, n) => n !== i) }));
    onSelect(null);
  };

  const onKey = (e, kind, i) => {
    const step = e.shiftKey ? 40 : 8;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    const zoom = { "+": 1.08, "=": 1.08, "-": 1 / 1.08 }[e.key];
    const isSticker = kind === "sticker";
    const item = isSticker ? doc.stickers[i] : doc.placements[i];
    if (d || zoom) {
      e.preventDefault();
      mark();
      const pos = d ? { x: item.x + d[0], y: item.y + d[1] } : {};
      if (isSticker) setSticker(i, zoom ? { size: clamp(item.size * zoom, 40, 900) } : pos);
      else setPlacement(i, zoom ? { zoom: clamp(item.zoom * zoom, 1, 4) } : pos);
    } else if (isSticker && (e.key === "Delete" || e.key === "Backspace")) {
      e.preventDefault();
      removeSticker(i);
    } else if (isSticker && (e.key === "[" || e.key === "]")) {
      mark();
      setSticker(i, { rot: item.rot + (e.key === "[" ? -10 : 10) });
    }
  };

  const pct = (v, of) => `${(v / of) * 100}%`;
  const handlers = (kind, i) => ({
    onPointerDown: (e) => begin(e, kind, i),
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: end,
    onKeyDown: (e) => onKey(e, kind, i),
    onFocus: () => onSelect({ kind, i }),
  });

  return (
    <div className="w-full h-full [container-type:size] grid place-items-center" onPointerDown={() => onSelect(null)}>
      <div ref={boxRef} className="relative shadow-[0_12px_30px_rgb(0_0_0/0.25)]" style={{ aspectRatio: `${t.width} / ${t.height}`, width: `min(100cqw, 100cqh * ${t.width / t.height})` }}>
        <StripCanvas t={t} doc={doc} label={`Kanvas ${t.name}`} className="w-full" />
        {t.layout.map((s, i) => {
          const on = selected?.kind === "slot" && selected.i === i;
          const filled = !!doc.placements[i].shotId;
          const style = { left: pct(s.x, t.width), top: pct(s.y, t.height), width: pct(s.w, t.width), height: pct(s.h, t.height), borderRadius: RADIUS[t.slotShape] };
          return filled ? (
            <div key={i} role="button" tabIndex={0} aria-label={`Foto slot ${i + 1}. Panah untuk geser, plus dan minus untuk zoom.`} aria-pressed={on} {...handlers("slot", i)} onWheel={(e) => onWheel(e, i)}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onDropShot(i, e.dataTransfer.getData("text/plain")); }}
              className={`absolute touch-none cursor-grab active:cursor-grabbing outline-offset-0 ${on ? "outline-4 outline-accent" : "outline-0 hover:outline-4 outline-accent/50"}`} style={style} />
          ) : (
            <button key={i} onPointerDown={(e) => e.stopPropagation()} onClick={() => { onSelect({ kind: "slot", i }); onFill(i); }}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onDropShot(i, e.dataTransfer.getData("text/plain")); }}
              className="absolute grid place-content-center justify-items-center gap-1 text-ink text-sm font-bold hover:bg-primary/60" style={style}>
              <ImagePlus className="w-7 h-7" />Isi foto
            </button>
          );
        })}
        {doc.stickers.map((s, i) => {
          const on = selected?.kind === "sticker" && selected.i === i;
          return (
            <div key={i} role="button" tabIndex={0} aria-label={`Stiker ${getSticker(s.id)?.label || s.emoji || "gambar"}. Panah untuk geser, plus minus untuk ukuran, kurung siku untuk putar, Delete untuk hapus.`} aria-pressed={on} {...handlers("sticker", i)}
              className={`absolute touch-none cursor-grab active:cursor-grabbing outline-offset-0 ${on ? "outline-3 outline-dashed outline-accent z-10" : "outline-0"}`}
              style={{ left: pct(s.x, t.width), top: pct(s.y, t.height), width: s.size * k, height: s.size * k, transform: `translate(-50%,-50%) rotate(${s.rot}deg)` }}>
              {on && (
                <>
                  <button aria-label="Hapus stiker" onPointerDown={(e) => e.stopPropagation()} onClick={() => removeSticker(i)} className="absolute -top-7 -right-7 w-10 h-10 edge bg-danger grid place-items-center"><X className="w-5 h-5" style={{ rotate: `${-s.rot}deg` }} /></button>
                  <span aria-hidden="true" onPointerDown={(e) => startHandle(e, i)} className="absolute -bottom-7 -right-7 w-10 h-10 edge bg-primary grid place-items-center cursor-nwse-resize touch-none"><RotateCw className="w-5 h-5" /></span>
                </>
              )}
            </div>
          );
        })}
        {pen && <DrawLayer t={t} pen={pen} onStroke={(s) => edit((d) => ({ strokes: [...(d.strokes || []), s] }))} />}
      </div>
    </div>
  );
}
