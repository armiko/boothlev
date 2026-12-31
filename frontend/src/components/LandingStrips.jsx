"use client";
import { useMemo } from "react";
import StripCanvas from "@/components/StripCanvas";
import { poseShots } from "@/lib/poses";
import { getTemplate } from "@/lib/templates";
import { blankDoc, placeShots } from "@/store/useStore";

const make = (id, offset, look) => {
  const t = getTemplate(id);
  const shots = poseShots(t.slots, offset);
  return { t, doc: blankDoc(t, { shots, placements: placeShots(t, shots.map((s) => s.id)), ...look }) };
};

/** Strip keluar dari slot mesin saat halaman dibuka. */
export function HeroStrip() {
  const { t, doc } = useMemo(() => make("strip-4-slim", 0, { bg: "#FFFFFF", caption: "Hari ini!", captionFont: "marker" }), []);
  return (
    // Di layar lebar strip tidak ikut menentukan tinggi hero, supaya teks dan tombol tidak terpotong.
    <div className="relative max-md:h-[420px]">
      <div className="h-full md:absolute md:inset-0 flex flex-col items-center">
        <div aria-hidden="true" className="relative z-10 bg-ink w-[118%] max-w-[560px] h-9 md:h-12 shrink-0" />
        <div className="flex-1 min-h-0 overflow-hidden px-8">
          <div className="feed">
            <StripCanvas t={t} doc={doc} label="Contoh photostrip empat pose" className="w-[270px] md:w-[clamp(250px,24vw,330px)] shadow-[0_10px_28px_rgb(0_0_0/0.3)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function Showcase() {
  const items = useMemo(
    () => [
      make("strip-3-rounded", 4, { bg: "#4F46E5", pattern: "check", caption: "LEVEL UP", captionFont: "pixel" }),
      make("4r-quad-portrait", 1, { bg: "#EF4444", pattern: "gingham", caption: "Piknik kantor", captionFont: "marker" }),
      make("4r-left-large", 5, { bg: "#F9A8D4", pattern: "dots", caption: "Sahabat" }),
      make("polaroid-sq", 7, { bg: "#FFFFFF", filter: "bw", caption: "Bandung", captionFont: "marker" }),
    ],
    [],
  );
  // Lebar mengikuti rasio masing-masing supaya semua hasil sama tinggi.
  return (
    <div className="mt-10 md:mt-14 flex max-md:overflow-x-auto no-bar max-md:-mx-4 max-md:px-4 gap-5 md:gap-8 items-stretch pb-2">
      {items.map(({ t, doc }) => (
        <StripCanvas key={t.id} t={t} doc={doc} label={`Contoh ${t.name}`} className="edge shrink-0 md:shrink h-[340px] md:h-auto md:min-w-0" style={{ flexGrow: t.width / t.height, flexBasis: 0 }} />
      ))}
    </div>
  );
}
