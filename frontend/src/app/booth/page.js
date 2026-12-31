"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import ShootStage from "@/components/booth/ShootStage";
import FitStrip from "@/components/FitStrip";
import { Button } from "@/components/ui/Button";
import SoundToggle from "@/components/ui/SoundToggle";
import { fileToPhoto } from "@/lib/output";
import { useHydrated } from "@/lib/hooks";
import { getTemplate } from "@/lib/templates";
import { blankDoc, placeShots, useStore } from "@/store/useStore";

// Jepretan lama tidak dimunculkan lagi, apalagi di perangkat yang dipakai bergantian.
const PICK_TTL = 60 * 60 * 1000;
const resumePick = (t) => {
  const { pick } = useStore.getState();
  return pick && pick.templateId === t?.id && Date.now() - pick.at < PICK_TTL ? pick : null;
};

function Booth() {
  const router = useRouter();
  const t = getTemplate(useSearchParams().get("template"));
  const setPick = useStore((s) => s.setPick);
  const [resumed] = useState(() => resumePick(t));
  const extra = useStore((s) => s.booth.extra);
  const setBooth = useStore((s) => s.setBooth);
  const startDoc = useStore((s) => s.startDoc);
  const [shots, setShots] = useState(resumed?.shots ?? null);
  const [picked, setPicked] = useState(resumed?.picked ?? []);
  const [retake, setRetake] = useState(null);
  const [filter, setFilter] = useState(resumed?.filter ?? "normal");
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    if (!t) router.replace("/templates");
  }, [t, router]);

  useEffect(() => {
    setPick(shots && { templateId: t.id, shots, picked, filter });
  }, [setPick, t, shots, picked, filter]);

  const look = useMemo(() => t && blankDoc(t), [t]);
  const pickDoc = useMemo(() => shots && { ...look, filter, shots, placements: placeShots(t, picked) }, [look, shots, picked, filter, t]);

  if (!t) return <div className="h-dvh bg-accent" />;

  const finish = (list, ids) => {
    startDoc(t.id, { shots: list, placements: placeShots(t, ids), filter });
    setPick(null);
    router.push("/editor");
  };

  const upload = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    try {
      const list = await Promise.all(files.map((f) => fileToPhoto(f)));
      finish(list, list.map((s) => s.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const onDone = (taken) => {
    if (retake) {
      const fresh = taken[0];
      setShots(shots.map((s) => (s.id === retake ? fresh : s)));
      setPicked(picked.map((id) => (id === retake ? fresh.id : id)));
      setRetake(null);
    } else {
      setShots(taken);
      setPicked(taken.slice(0, t.slots).map((s) => s.id));
    }
  };

  const toggle = (id) => {
    if (picked.includes(id)) return setPicked(picked.map((p) => (p === id ? null : p)));
    const free = picked.indexOf(null);
    if (free >= 0) setPicked(picked.map((p, i) => (i === free ? id : p)));
  };

  if (!shots || retake) {
    const total = retake ? 1 : t.slots + extra;
    const slotIndex = retake ? Math.max(0, picked.indexOf(retake)) : null;
    return (
      <>
        <ShootStage
          key={retake || "all"}
          t={t}
          look={look}
          total={total}
          slotOf={retake ? () => slotIndex : undefined}
          filter={filter}
          onFilter={setFilter}
          onDone={onDone}
          onUpload={() => fileRef.current.click()}
          autoStart={!!retake}
          header={
            <header className="shrink-0 flex items-center gap-3 px-4 md:px-8 h-16 font-bold">
              {retake ? (
                <button onClick={() => setRetake(null)} className="inline-flex items-center gap-2 h-11"><ArrowLeft className="w-5 h-5" />Batal ulang</button>
              ) : (
                <Link href="/templates" className="inline-flex items-center gap-2 h-11"><ArrowLeft className="w-5 h-5" />Template</Link>
              )}
              <p className={`mx-auto truncate ${retake ? "" : "max-sm:invisible"}`}>{retake ? "Ulang satu foto" : t.name}</p>
              {!retake && (
                <label className="inline-flex items-center gap-1">
                  <span className="sr-only">Jumlah jepretan</span>
                  <select value={extra} onChange={(e) => setBooth({ extra: +e.target.value })} className="edge bg-white text-ink h-11 pl-3 pr-9 [--arrow-gap:12px] font-bold">
                    {[0, 2, 4].map((n) => <option key={n} value={n}>{t.slots + n} jepretan</option>)}
                  </select>
                </label>
              )}
              <SoundToggle />
            </header>
          }
        />
        {error && <p role="alert" className="fixed top-4 inset-x-4 mx-auto max-w-md bg-danger text-ink edge p-4 font-bold z-50">{error}</p>}
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={upload} />
      </>
    );
  }

  const left = picked.filter((p) => p === null).length;
  return (
    <div className="min-h-dvh bg-secondary flex flex-col md:flex-row">
      <section className="flex-1 p-4 md:p-10">
        <h1 className="display text-4xl md:text-6xl mt-4">Pilih {t.slots > 1 ? `${t.slots} foto` : "foto"} terbaik</h1>
        <p className="mt-3 mb-8 font-medium text-lg max-w-[52ch]">Ketuk foto untuk memasukkan atau mengeluarkannya. Angka menunjukkan urutan di frame.</p>
        <ul className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {shots.map((s, i) => {
            const n = picked.indexOf(s.id);
            return (
              <li key={s.id} className="relative">
                <button onClick={() => toggle(s.id)} disabled={n < 0 && !left} aria-pressed={n >= 0} aria-label={`Foto ${i + 1}${n >= 0 ? `, urutan ${n + 1}` : ""}`} className={`edge block w-full bg-white transition-[box-shadow,opacity] ${n >= 0 ? "shadow-hard" : "opacity-55 hover:opacity-90 disabled:hover:opacity-55"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt="" className="w-full aspect-[4/3] object-cover" />
                  {n >= 0 && <span className="absolute top-0 left-0 bg-primary border-r-[3px] border-b-[3px] border-t-[3px] border-l-[3px] border-ink w-12 h-12 grid place-items-center display text-2xl">{n + 1}</span>}
                </button>
                <button onClick={() => setRetake(s.id)} aria-label={`Ulang foto ${i + 1}`} className="chip absolute bottom-0 right-0 px-3"><RefreshCw className="w-4 h-4" />Ulang</button>
              </li>
            );
          })}
        </ul>
      </section>
      <aside className="md:w-[380px] md:h-dvh md:sticky md:top-0 bg-white border-t-[3px] md:border-t-0 md:border-l-[3px] border-ink p-6 flex flex-col gap-6">
        <div className="hidden md:block flex-1 min-h-0">
          <FitStrip t={t} doc={pickDoc} className="edge" />
        </div>
        <div className="flex md:flex-col gap-4">
          <Button variant="outline" onClick={() => { setShots(null); setPicked([]); }} className="max-md:px-4"><RefreshCw className="w-5 h-5" />Ulang semua</Button>
          <Button size="lg" className="flex-1 md:flex-none max-md:h-13 max-md:px-3" disabled={left > 0} onClick={() => finish(shots, picked)}>
            {left ? `Pilih ${left} lagi` : <>Hias foto<ArrowRight className="w-5 h-5" /></>}
          </Button>
        </div>
      </aside>
    </div>
  );
}

// Tunggu sesi tersimpan terbaca dulu, baru booth dibuka.
function Ready() {
  return useHydrated() ? <Booth /> : <div className="h-dvh bg-accent" />;
}

export default function BoothPage() {
  return (
    <Suspense fallback={<div className="h-dvh bg-accent" />}>
      <Ready />
    </Suspense>
  );
}
