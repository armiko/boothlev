"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, FlipHorizontal2, Lightbulb, SwitchCamera, Square, Upload } from "lucide-react";
import StripCanvas from "@/components/StripCanvas";
import { Button } from "@/components/ui/Button";
import { FILTERS, cssFilter } from "@/lib/filters";
import { POSES } from "@/lib/poses";
import { newPlacement } from "@/lib/render";
import { useKey } from "@/lib/hooks";
import { useStore } from "@/store/useStore";
import { grabFrame, useCamera } from "./useCamera";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = 10;

export const CAMERA_ERRORS = {
  denied: ["Kamera diblokir", "Klik ikon kamera atau gembok di address bar, izinkan kamera, lalu coba lagi."],
  busy: ["Kamera sedang dipakai", "Tutup Zoom, Meet, atau aplikasi lain yang memakai kamera, lalu coba lagi."],
  missing: ["Kamera tidak ditemukan", "Sambungkan webcam lalu coba lagi, atau pakai foto yang sudah ada."],
  insecure: ["Butuh koneksi HTTPS", "Browser hanya membuka kamera di alamat https:// atau localhost."],
};

export function useSounds() {
  const muted = useStore((s) => s.isMuted);
  const ctx = useRef(null);
  const shutter = useRef(null);
  useEffect(() => {
    shutter.current = new Audio("/shutter.wav");
    return () => ctx.current?.close();
  }, []);
  return {
    beep(high) {
      if (muted) return;
      const a = (ctx.current ||= new AudioContext());
      const o = a.createOscillator(), g = a.createGain();
      o.type = "square";
      o.frequency.value = high ? 880 : 523;
      g.gain.setValueAtTime(0.07, a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.14);
      o.connect(g).connect(a.destination);
      o.start();
      o.stop(a.currentTime + 0.15);
    },
    snap() {
      if (muted) return;
      shutter.current.currentTime = 0;
      shutter.current.play().catch(() => {});
    },
  };
}

/**
 * Kamera + hitung mundur + jepret.
 * total: jumlah jepretan. slotOf(i): slot yang menentukan rasio bingkai jepretan ke-i.
 */
export default function ShootStage({ t, look, total, slotOf = (i) => i, filter, onFilter, onDone, onUpload, autoStart = false, kiosk = false, timer, header }) {
  const booth = useStore((s) => s.booth);
  const setBooth = useStore((s) => s.setBooth);
  const seconds = timer ?? booth.timer;
  const auto = kiosk || booth.auto;
  const { videoRef, status, devices, rear, retry, next } = useCamera();
  // Kamera belakang tidak pernah dicerminkan, supaya tulisan tidak terbalik.
  const mirror = booth.mirror && !rear;
  const sound = useSounds();

  const [shots, setShots] = useState([]);
  const [count, setCount] = useState(null);
  const [running, setRunning] = useState(false);
  const [flash, setFlash] = useState(0);
  const run = useRef(0);
  const started = useRef(false);

  useEffect(() => () => { run.current++; }, []);

  const index = Math.min(shots.length, total - 1);
  const slot = t.layout[slotOf(index) % t.slots] || t.layout[0];
  const pose = POSES[index % POSES.length];
  const finished = shots.length >= total;

  const shoot = async () => {
    const video = videoRef.current;
    if (running || status !== "ready" || finished || !video.videoWidth) return;
    const id = ++run.current;
    const alive = () => run.current === id;
    setRunning(true);
    const taken = [...shots];
    do {
      const frames = [];
      const rec = setInterval(() => {
        frames.push(grabFrame(video, { mirror, maxWidth: 480, quality: 0.75 }));
        if (frames.length > FRAMES) frames.shift();
      }, 120);
      for (let n = seconds; n > 0 && alive(); n--) {
        setCount(n);
        sound.beep(n === 1);
        await sleep(1000);
      }
      clearInterval(rec);
      if (!alive()) return;
      setCount(null);
      if (!video.videoWidth) break; // kamera dicabut di tengah sesi
      sound.snap();
      taken.push({ id: `shot-${Date.now()}`, src: grabFrame(video, { mirror }), frames });
      setShots([...taken]);
      setFlash((n) => n + 1);
      await sleep(1100);
      if (!alive()) return;
    } while (auto && taken.length < total);
    setRunning(false);
    if (taken.length >= total) onDone(taken);
  };

  const stop = () => {
    run.current++;
    setRunning(false);
    setCount(null);
  };

  useEffect(() => {
    if (!autoStart || status !== "ready" || started.current) return;
    const id = setTimeout(() => {
      started.current = true;
      shoot();
    }, 900);
    return () => clearTimeout(id);
  });

  useKey((e) => {
    if (e.target.closest?.("button, input, select, a")) return;
    if (e.code === "Space" || e.code === "Enter" || e.code === "PageDown") {
      e.preventDefault();
      shoot();
    } else if (e.code === "Escape" && running && !kiosk) stop();
  });

  const doc = useMemo(
    () => ({
      ...look,
      filter,
      shots,
      placements: t.layout.map((_, i) => newPlacement(shots.find((_, k) => slotOf(k) === i)?.id ?? null)),
    }),
    // slotOf hanya berubah saat template/total berubah
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [look, filter, shots, t],
  );

  const light = booth.light;
  const err = CAMERA_ERRORS[status];

  return (
    <div className={`h-dvh flex flex-col overflow-hidden transition-colors duration-300 ${light ? "bg-white text-ink" : "on-dark bg-accent text-white"}`}>
      {header}
      <div className="flex-1 min-h-0 flex portrait:flex-col gap-4 md:gap-10 px-4 md:px-8 pt-1 pb-3">
        <div className="flex-1 min-w-0 min-h-0 grid place-items-center [container-type:size]">
          <div className="relative bg-ink edge shadow-hard-lg overflow-hidden" style={err ? { width: "calc(100cqw - 10px)", height: "min(100cqh - 10px, 560px)" } : { aspectRatio: `${slot.w} / ${slot.h}`, width: `min(100cqw - 10px, (100cqh - 10px) * ${slot.w / slot.h})` }}>
            <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" style={{ transform: mirror ? "scaleX(-1)" : undefined, filter: cssFilter(filter), visibility: err ? "hidden" : undefined }} />
            {status === "loading" && <p className="absolute inset-0 grid place-items-center text-white text-xl font-bold">Membuka kamera…</p>}
            {err && (
              <div role="alert" className="absolute inset-0 bg-secondary text-ink p-5 md:p-10 flex flex-col justify-center gap-4 overflow-y-auto">
                <h2 className="display text-2xl md:text-5xl">{err[0]}</h2>
                <p className="font-medium md:text-lg max-w-[42ch]">{err[1]}</p>
                <div className="flex flex-wrap gap-4">
                  <Button onClick={retry}>Coba lagi</Button>
                  {onUpload && <Button variant="outline" onClick={onUpload}><Upload className="w-5 h-5" />Pakai foto dari galeri</Button>}
                </div>
              </div>
            )}
            {count !== null && (
              <>
                <span key={count} aria-hidden="true" className="tick absolute inset-0 grid place-items-center display text-white text-[min(48cqh,42cqw)] [text-shadow:0_6px_24px_rgb(0_0_0/0.45)]">{count}</span>
                {booth.prompts && (
                  <p className="absolute left-0 bottom-0 flex items-center gap-3 bg-primary text-ink border-t-[3px] border-r-[3px] border-ink pr-4 font-extrabold md:text-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pose.src} alt="" className="w-16 h-12 md:w-24 md:h-18 object-cover border-r-[3px] border-ink" />
                    {pose.label}
                  </p>
                )}
              </>
            )}
            {flash > 0 && <div key={flash} className="flash absolute inset-0 bg-white pointer-events-none" />}
          </div>
        </div>
        <ol aria-label="Hasil sementara" className="landscape:hidden flex justify-center gap-2 h-14 shrink-0">
          {Array.from({ length: total }, (_, i) => (
            <li key={i} className={`edge flex-1 max-w-16 grid place-items-center font-extrabold overflow-hidden ${i === shots.length && running ? "bg-primary text-ink" : "bg-white/25"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {shots[i] ? <img src={shots[i].src} alt={`Jepretan ${i + 1}`} className="w-full h-full object-cover" style={{ filter: cssFilter(filter) }} /> : i + 1}
            </li>
          ))}
        </ol>
        <StripCanvas t={t} doc={doc} label="Hasil sementara" className="edge self-center shrink-0 w-auto h-auto max-h-[70%] md:max-h-[92%] max-w-[22%] md:max-w-[26%] portrait:hidden" style={{ height: t.width > t.height ? undefined : "92%", width: t.width > t.height ? "26%" : undefined }} />
      </div>

      <p className="sr-only" aria-live="assertive">{count !== null ? count : ""}</p>

      <div className="shrink-0 px-4 md:px-8 pb-[max(1rem,env(safe-area-inset-bottom))] flex flex-col gap-3 text-ink">
        {!kiosk && (
          <div className="flex gap-2 overflow-x-auto no-bar p-1 -m-1 md:justify-center" role="group" aria-label="Filter">
            {FILTERS.map((f) => (
              <button key={f.id} disabled={running} aria-pressed={filter === f.id} onClick={() => onFilter(f.id)} className="chip shrink-0 disabled:opacity-60">{f.label}</button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {!kiosk && !running && (
              <>
                <label className="chip pr-3">
                  <span className="hidden sm:inline">Timer</span>
                  <select value={booth.timer} onChange={(e) => setBooth({ timer: +e.target.value })} aria-label="Timer" className="bg-transparent font-extrabold h-full pr-6 [--arrow-gap:2px]">
                    {[3, 5, 10].map((n) => <option key={n} value={n}>{n} detik</option>)}
                  </select>
                </label>
                <button className="chip hidden md:inline-flex" aria-pressed={booth.auto} onClick={() => setBooth({ auto: !booth.auto })}>Jepret beruntun</button>
                <button className="chip hidden md:inline-flex" aria-pressed={booth.prompts} onClick={() => setBooth({ prompts: !booth.prompts })}>Ide pose</button>
              </>
            )}
          </div>
          {running && !kiosk ? (
            <button onClick={stop} aria-label="Berhenti" className="edge bg-white w-20 h-20 rounded-full grid place-items-center shadow-hard press"><Square className="w-7 h-7 fill-current" /></button>
          ) : (
            <button onClick={shoot} disabled={status !== "ready" || finished || running} aria-label={shots.length ? "Lanjut jepret" : "Mulai jepret"} className="edge bg-danger w-20 h-20 rounded-full grid place-items-center shadow-hard press disabled:opacity-50"><Camera className="w-9 h-9" /></button>
          )}
          <div className="flex flex-wrap gap-2 justify-end">
            {!running && (
              <>
                <button className="chip px-3" aria-pressed={light} aria-label="Lampu layar" title="Lampu layar: latar jadi putih supaya wajah lebih terang" onClick={() => setBooth({ light: !light })}><Lightbulb className="w-5 h-5" /></button>
                {!kiosk && !rear && <button className="chip px-3" aria-pressed={booth.mirror} aria-label="Cermin" title="Cermin" onClick={() => setBooth({ mirror: !booth.mirror })}><FlipHorizontal2 className="w-5 h-5" /></button>}
                {devices.length > 1 && <button className="chip px-3" aria-label="Ganti kamera" title="Ganti kamera" onClick={next}><SwitchCamera className="w-5 h-5" /></button>}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
