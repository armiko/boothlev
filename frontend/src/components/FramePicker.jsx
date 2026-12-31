"use client";
import { useRef, useState } from "react";
import { Download, ImagePlus, X } from "lucide-react";
import { frameGuide, frameSize, readFrame } from "@/lib/frame";
import { download } from "@/lib/output";

/** Pakai desain frame sendiri: undangan, logo sponsor, atau foto idola. */
export default function FramePicker({ t, color, value, onChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (fn) => {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="mb-3 font-medium">PNG transparan ukuran {frameSize(t)}. Unduh panduannya, tumpuk desain lo di atasnya, lalu pasang di sini.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="chip" disabled={busy} onClick={() => input.current.click()}><ImagePlus className="w-5 h-5" />{value ? "Ganti frame" : "Pasang frame"}</button>
        {value && <button type="button" className="chip" onClick={() => onChange(null)}><X className="w-5 h-5" />Lepas</button>}
        <button type="button" className="chip" disabled={busy} onClick={() => run(async () => download(await frameGuide(t, color), `panduan-frame-${t.id}.png`))}><Download className="w-5 h-5" />Panduan</button>
      </div>
      {error && <p role="alert" className="edge bg-danger p-3 mt-3 font-bold">{error}</p>}
      <input ref={input} type="file" accept="image/png,image/webp" hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) run(async () => onChange(await readFrame(f, t))); }} />
    </div>
  );
}
