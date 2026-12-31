"use client";
import { useEffect, useRef } from "react";
import { draw, prepare } from "@/lib/render";

/** Preview foto memakai renderer yang sama dengan hasil download. Ukuran diatur lewat className. */
export default function StripCanvas({ t, doc, animate = false, className = "", style, label }) {
  const ref = useRef(null);
  const paint = useRef(null);

  useEffect(() => {
    let dead = false;
    let timer;
    const canvas = ref.current;
    const paintWith = (assets) => {
      const scale = Math.min(2, (canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1)) / t.width) || 0.3;
      const w = Math.round(t.width * scale), h = Math.round(t.height * scale);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      draw(canvas.getContext("2d"), t, doc, assets, scale);
    };
    (async () => {
      const n = animate ? Math.max(0, ...doc.shots.map((s) => s.frames?.length || 0)) : 0;
      if (n > 1) {
        const all = await Promise.all(Array.from({ length: n }, (_, i) => prepare(doc, { frame: i, maxSide: 640 })));
        if (dead) return;
        let i = 0, dir = 1;
        const step = () => {
          paint.current = () => paintWith(all[i]);
          paint.current();
          if (i + dir < 0 || i + dir >= n) dir = -dir;
          i += dir;
        };
        step();
        timer = setInterval(step, 120);
      } else {
        const assets = await prepare(doc);
        if (dead) return;
        paint.current = () => paintWith(assets);
        paint.current();
      }
    })();
    return () => {
      dead = true;
      clearInterval(timer);
    };
  }, [t, doc, animate]);

  useEffect(() => {
    const ro = new ResizeObserver(() => paint.current?.());
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return <canvas ref={ref} role="img" aria-label={label || `Preview ${t.name}`} className={`block ${className}`} style={{ aspectRatio: `${t.width} / ${t.height}`, ...style }} />;
}
