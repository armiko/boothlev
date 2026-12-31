"use client";
import { useRef } from "react";
import { drawStroke } from "@/lib/strokes";

/** Lapisan coret di atas kanvas. Garis yang sedang digambar tampil di sini, lalu diserahkan ke dokumen. */
export default function DrawLayer({ t, pen, onStroke }) {
  const ref = useRef(null);
  const live = useRef(null);
  const wipe = useRef(0);

  const clear = () => {
    clearTimeout(wipe.current);
    const c = ref.current;
    const ctx = c?.getContext("2d");
    ctx?.setTransform(1, 0, 0, 1, 0, 0);
    ctx?.clearRect(0, 0, c.width, c.height);
  };
  const point = (e) => {
    const r = ref.current.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * t.width), Math.round(((e.clientY - r.top) / r.height) * t.height)];
  };
  const paint = () => {
    const c = ref.current;
    const ctx = c.getContext("2d");
    const scale = c.width / t.width;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawStroke(ctx, live.current, scale);
  };

  const down = (e) => {
    e.stopPropagation();
    if (e.button || live.current) return;
    e.preventDefault();
    const c = ref.current;
    c.setPointerCapture(e.pointerId);
    const k = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(c.clientWidth * k);
    c.height = Math.round(c.clientHeight * k);
    clear();
    live.current = { ...pen, id: e.pointerId, pts: point(e) };
    paint();
  };
  const move = (e) => {
    const s = live.current;
    if (s?.id !== e.pointerId) return;
    const steps = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const ev of steps.length ? steps : [e]) {
      const [x, y] = point(ev);
      if (Math.hypot(x - s.pts.at(-2), y - s.pts.at(-1)) >= 3) s.pts.push(x, y);
    }
    paint();
  };
  const up = (e) => {
    if (live.current?.id !== e.pointerId) return;
    const { id: _, ...stroke } = live.current;
    live.current = null;
    onStroke(stroke);
    // Kanvas utama digambar ulang sesaat lagi; jangan sampai garisnya berkedip.
    wipe.current = setTimeout(clear, 120);
  };

  return <canvas ref={ref} aria-label="Bidang coret" className="absolute inset-0 w-full h-full touch-none cursor-crosshair z-20" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />;
}
