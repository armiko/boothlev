"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Upload, Users } from "lucide-react";
import FitStrip from "@/components/FitStrip";
import { Button } from "@/components/ui/Button";
import { fileToPhoto } from "@/lib/output";
import { poseShots } from "@/lib/poses";
import { ROOMS_ENABLED } from "@/lib/room";
import { CATEGORIES, getTemplate, groupTemplates, templates } from "@/lib/templates";
import { blankDoc, placeShots, useStore } from "@/store/useStore";

const samples = new Map();
const sampleDoc = (t, i) => {
  if (!samples.has(t.id)) {
    const shots = poseShots(t.slots, i * 3);
    samples.set(t.id, blankDoc(t, { shots, placements: placeShots(t, shots.map((s) => s.id)) }));
  }
  return samples.get(t.id);
};

export default function TemplatesPage() {
  const router = useRouter();
  const startDoc = useStore((s) => s.startDoc);
  const [cat, setCat] = useState("ALL");
  const [selected, setSelected] = useState("strip-4-slim");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const list = useMemo(() => templates.map((t, i) => [t, i]).filter(([t]) => cat === "ALL" || t.category === cat), [cat]);
  const t = getTemplate(selected);

  const filterBy = (c) => {
    setCat(c);
    if (c !== "ALL" && t.category !== c) setSelected(templates.find((x) => x.category === c).id);
  };

  const upload = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      const shots = await Promise.all(files.map((f) => fileToPhoto(f)));
      startDoc(t.id, { shots, placements: placeShots(t, shots.map((s) => s.id)) });
      router.push("/editor");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 px-4 md:px-8 pt-8 md:pt-12 pb-12 w-full max-w-[1440px] mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-8 md:mb-12">
          <h1 className="display text-5xl md:text-7xl">Pilih frame</h1>
          <div className="flex overflow-x-auto no-bar max-w-full" role="group" aria-label="Jenis frame">
            {["ALL", ...CATEGORIES].map((c) => (
              <button key={c} onClick={() => filterBy(c)} aria-pressed={cat === c} className="chip shrink-0 not-first:-ml-[3px]">
                {{ ALL: "Semua", PHOTOSTRIP: "Photostrip", "4X6 / 4R": "4x6", POLAROID: "Polaroid" }[c]}
              </button>
            ))}
          </div>
        </div>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-10 items-end">
          {list.map(([x, i]) => (
            <li key={x.id}>
              <button onClick={() => setSelected(x.id)} aria-pressed={selected === x.id} className="group w-full text-left">
                <span className={`block h-[240px] md:h-[330px] p-4 edge transition-colors ${selected === x.id ? "bg-primary" : "bg-white group-hover:bg-primary/35"}`}>
                  <FitStrip t={x} doc={sampleDoc(x, i)} />
                </span>
                <span className="block mt-3 font-extrabold text-lg leading-tight">{x.name}</span>
                <span className="block font-medium text-ink/75">{x.slots} foto</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="sticky bottom-0 z-40 bg-secondary border-y-[3px] border-ink px-4 md:px-8 py-4">
        <div className="max-w-[1376px] mx-auto flex flex-wrap items-center gap-x-4 gap-y-3">
          <p className="mr-auto font-extrabold text-xl max-sm:w-full" aria-live="polite">{t.name} <span className="font-medium">{t.slots} foto</span></p>
          {error && <p role="alert" className="font-bold bg-white edge px-3 py-2">{error}</p>}
          <Button variant="outline" disabled={busy} onClick={() => fileRef.current.click()} className="max-sm:px-3"><Upload className="w-5 h-5" />{busy ? "Memuat…" : "Upload"}</Button>
          {ROOMS_ENABLED && groupTemplates.includes(t) && <Button variant="outline" href={`/bareng?template=${t.id}`} className="max-sm:px-3"><Users className="w-5 h-5" />Bareng teman</Button>}
          <Button href={`/booth?template=${t.id}`} className="max-sm:flex-1"><Camera className="w-5 h-5" />Pakai kamera</Button>
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={upload} />
    </div>
  );
}
