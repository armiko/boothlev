"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Maximize, RefreshCw } from "lucide-react";
import ShootStage from "@/components/booth/ShootStage";
import ResultPanel from "@/components/ResultPanel";
import FramePicker from "@/components/FramePicker";
import FitStrip from "@/components/FitStrip";
import { OfflineCard } from "@/components/Offline";
import { Button } from "@/components/ui/Button";
import { FILTERS } from "@/lib/filters";
import { useHydrated } from "@/lib/hooks";
import { poseShots } from "@/lib/poses";
import { QR_ENABLED } from "@/lib/share";
import { PATTERNS } from "@/lib/render";
import { getTemplate, templates } from "@/lib/templates";
import { blankDoc, placeShots, useStore } from "@/store/useStore";

const COLORS = ["#F9A8D4", "#FDE047", "#4F46E5", "#86EFAC", "#EF4444", "#FFFFFF", "#111111"];

const lookOf = (t, ev) => blankDoc(t, { bg: ev.bg, pattern: ev.pattern, caption: ev.name.trim() || "BOOTHLEV", frame: ev.frame?.templateId === t.id ? ev.frame.src : null });

/** Tahan 2 detik untuk keluar, supaya tamu tidak keluar tanpa sengaja. */
function HoldExit({ onExit }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(null);
  const start = () => {
    setHolding(true);
    timer.current = setTimeout(onExit, 2000);
  };
  const cancel = () => {
    setHolding(false);
    clearTimeout(timer.current);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (!e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); start(); } }}
      onKeyUp={cancel}
      className="relative overflow-hidden edge bg-white text-ink h-11 px-4 text-sm font-bold select-none touch-none"
    >
      <span className={`absolute inset-0 bg-danger origin-left ${holding ? "scale-x-100 transition-transform duration-[2000ms] ease-linear" : "scale-x-0"}`} />
      <span className="relative">Tahan untuk keluar</span>
    </button>
  );
}

/** Hitung mundur yang mulai lagi setiap layar disentuh. */
function Countdown({ seconds, label, onEnd }) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    let deadline = Date.now() + seconds * 1000;
    const id = setInterval(() => {
      const n = Math.ceil((deadline - Date.now()) / 1000);
      if (n <= 0) {
        clearInterval(id);
        end.current();
      } else setLeft(n);
    }, 500);
    const touch = () => { deadline = Date.now() + seconds * 1000; };
    window.addEventListener("pointerdown", touch);
    window.addEventListener("keydown", touch);
    return () => {
      clearInterval(id);
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("keydown", touch);
    };
  }, [seconds]);
  return <p className="font-medium tabular-nums">{label} {left} detik</p>;
}

function Guest({ t, ev, onExit }) {
  const [phase, setPhase] = useState("idle");
  const [doc, setDoc] = useState(null);
  const [redo, setRedo] = useState(null);
  const look = useMemo(() => lookOf(t, ev), [t, ev]);
  const sample = useMemo(() => {
    const shots = poseShots(t.slots);
    return { ...look, shots, placements: placeShots(t, shots.map((s) => s.id)) };
  }, [t, look]);

  // Layar jangan mati selama acara.
  useEffect(() => {
    let lock;
    const ask = () => document.visibilityState === "visible" && navigator.wakeLock?.request("screen").then((l) => { lock = l; }, () => {});
    ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      document.removeEventListener("visibilitychange", ask);
      lock?.release().catch(() => {});
    };
  }, []);

  const again = useCallback(() => {
    setPhase("idle");
    setDoc(null);
    setRedo(null);
  }, []);

  if (phase === "shoot")
    return (
      <ShootStage
        t={t}
        look={look}
        key={redo ?? "all"}
        total={redo === null ? t.slots : 1}
        slotOf={redo === null ? undefined : () => redo}
        filter="normal"
        kiosk
        autoStart
        timer={ev.timer}
        onDone={(taken) => {
          const shots = redo === null ? taken : doc.shots.map((s, i) => (i === redo ? taken[0] : s));
          setDoc({ ...lookOf(t, ev), shots, placements: placeShots(t, shots.map((s) => s.id)) });
          setRedo(null);
          setPhase("review");
        }}
        header={<header className="shrink-0 h-16 px-4 md:px-8 flex items-center justify-between gap-4"><p className="font-extrabold text-xl truncate">{ev.name || "Boothlev"}</p><HoldExit onExit={onExit} /></header>}
      />
    );

  if (phase === "review")
    return (
      <div className="h-dvh bg-secondary flex max-md:flex-col gap-6 md:gap-12 p-5 md:p-12 overflow-y-auto">
        <div className="flex-1 min-h-0 max-md:hidden"><FitStrip t={t} doc={doc} className="edge shadow-hard-lg" /></div>
        <div className="flex-1 flex flex-col justify-center gap-6">
          <h1 className="display text-4xl md:text-6xl">Ada yang mau diulang?</h1>
          <ul className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {doc.shots.map((s, i) => (
              <li key={s.id}>
                <button onClick={() => { setRedo(i); setPhase("shoot"); }} aria-label={`Ulang foto ${i + 1}`} className="edge relative block w-full bg-white press">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt="" className="w-full aspect-[4/3] object-cover" />
                  <span className="flex items-center justify-center gap-2 h-11 border-t-[3px] border-ink font-extrabold"><RefreshCw className="w-4 h-4" />Ulang</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-4">
            <Button size="lg" variant="danger" onClick={() => setPhase("result")}>Sudah oke</Button>
            <Countdown key="review" seconds={20} label="Lanjut sendiri dalam" onEnd={() => setPhase("result")} />
          </div>
        </div>
      </div>
    );

  if (phase === "result")
    return (
      <div className="min-h-dvh md:h-dvh flex flex-col">
        <ResultPanel t={t} doc={doc} allow={{ download: false, print: ev.print, qr: ev.qr }} title="Fotomu jadi!" event={ev.name.trim() || "Acara tanpa nama"}>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
            {FILTERS.map((f) => (
              <button key={f.id} className="chip" aria-pressed={doc.filter === f.id} onClick={() => setDoc({ ...doc, filter: f.id })}>{f.label}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button variant="dark" size="lg" onClick={again}>Selesai</Button>
            <Countdown key="result" seconds={ev.reset} label="Kembali ke awal dalam" onEnd={again} />
          </div>
        </ResultPanel>
      </div>
    );

  return (
    <div className="relative h-dvh bg-primary overflow-hidden">
      <button onClick={() => setPhase("shoot")} className="absolute inset-0 w-full h-full text-left flex max-md:flex-col items-center gap-8 md:gap-16 p-6 pt-20 md:p-16">
        <span className="flex-1 min-w-0 flex flex-col justify-center gap-8">
          <span className="display text-[clamp(2.75rem,8vw,6rem)] [overflow-wrap:anywhere]">{ev.name || "Boothlev"}</span>
          <span className="self-start edge bg-danger shadow-hard-lg px-8 py-5 font-extrabold text-2xl md:text-4xl">Sentuh untuk mulai</span>
          <span className="text-xl font-medium">{t.slots} foto, {ev.timer} detik per pose</span>
        </span>
        <FitStrip t={t} doc={sample} className="edge" box="flex-1 max-md:h-auto" />
      </button>
      <div className="absolute top-4 right-4"><HoldExit onExit={onExit} /></div>
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 h-11 font-bold cursor-pointer">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="w-6 h-6 accent-ink" />
      {label}
    </label>
  );
}

export default function EventPage() {
  const hydrated = useHydrated();
  const ev = useStore((s) => s.event);
  const set = useStore((s) => s.setEvent);
  const [live, setLive] = useState(false);
  const t = getTemplate(ev.templateId) || templates[0];
  const doc = useMemo(() => {
    const shots = poseShots(t.slots);
    return { ...lookOf(t, ev), shots, placements: placeShots(t, shots.map((s) => s.id)) };
  }, [t, ev]);

  if (!hydrated) return <div className="h-dvh bg-primary" />;
  if (live)
    return (
      <Guest
        t={t}
        ev={ev}
        onExit={() => {
          setLive(false);
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        }}
      />
    );

  const start = () => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    setLive(true);
  };

  return (
    <div className="min-h-dvh grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="p-5 md:p-12 max-w-[720px] w-full justify-self-end">
        <Link href="/" className="inline-flex items-center gap-2 h-11 font-bold"><ArrowLeft className="w-5 h-5" />Beranda</Link>
        <h1 className="display text-5xl md:text-6xl mt-4">Mode Acara</h1>
        <p className="mt-4 text-lg font-medium max-w-[48ch]">Buat nikahan, ultah, atau pensi. Satu layar dipakai bergantian: tamu sentuh, foto, ambil hasil, lalu booth siap lagi sendiri.</p>
        <form className="mt-10 grid gap-7" onSubmit={(e) => { e.preventDefault(); start(); }}>
          <label className="grid gap-2 font-bold">Nama acara
            <input className="field" value={ev.name} maxLength={32} placeholder="Rani & Dimas" onChange={(e) => set({ name: e.target.value })} />
          </label>
          <label className="grid gap-2 font-bold">Frame
            <select className="field" value={t.id} onChange={(e) => set({ templateId: e.target.value })}>
              {templates.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.slots} foto)</option>)}
            </select>
          </label>
          <fieldset>
            <legend className="font-bold mb-2">Warna</legend>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button key={c} type="button" aria-label={`Warna ${c}`} aria-pressed={ev.bg === c} onClick={() => set({ bg: c })} className="edge w-11 h-11 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-ink" style={{ background: c }} />
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="font-bold mb-2">Pola</legend>
            <div className="flex flex-wrap gap-2">
              {PATTERNS.map((p) => <button key={p.id} type="button" className="chip" aria-pressed={ev.pattern === p.id} onClick={() => set({ pattern: p.id })}>{p.label}</button>)}
            </div>
          </fieldset>
          <fieldset>
            <legend className="font-bold mb-2">Frame sendiri</legend>
            <FramePicker key={t.id} t={t} color={ev.bg} value={ev.frame?.templateId === t.id ? ev.frame.src : null} onChange={(src) => set({ frame: src && { templateId: t.id, src } })} />
          </fieldset>
          <div className="grid grid-cols-2 gap-4">
            <label className="grid gap-2 font-bold">Hitung mundur
              <select className="field" value={ev.timer} onChange={(e) => set({ timer: +e.target.value })}>{[3, 5, 10].map((n) => <option key={n} value={n}>{n} detik</option>)}</select>
            </label>
            <label className="grid gap-2 font-bold">Kembali ke awal
              <select className="field" value={ev.reset} onChange={(e) => set({ reset: +e.target.value })}>{[30, 45, 60, 120].map((n) => <option key={n} value={n}>{n} detik</option>)}</select>
            </label>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-1">
            <Toggle label="Tamu bisa cetak" checked={ev.print} onChange={(v) => set({ print: v })} />
            {QR_ENABLED && <Toggle label="Tamu bisa kirim ke HP" checked={ev.qr} onChange={(v) => set({ qr: v })} />}
          </div>
          <fieldset className="border-t-[3px] border-ink pt-6">
            <legend className="sr-only">Pakai tanpa internet</legend>
            <OfflineCard />
          </fieldset>
          <Button type="submit" size="lg" variant="danger" className="justify-self-start"><Maximize className="w-6 h-6" />Buka booth</Button>
          <p className="font-medium text-ink/75 max-w-[52ch]">Semua hasil masuk ke Album di perangkat ini, bisa dihapus sekaligus setelah acara, dan bisa diunduh sekaligus sebagai ZIP. Untuk keluar, tahan tombol di pojok kanan atas selama 2 detik.</p>
        </form>
      </div>
      <div className="bg-accent max-lg:hidden p-12 lg:sticky lg:top-0 lg:h-dvh border-l-[3px] border-ink">
        <FitStrip t={t} doc={doc} className="edge shadow-hard-lg" />
      </div>
    </div>
  );
}
