"use client";
import StripCanvas from "@/components/StripCanvas";

/** StripCanvas yang mengisi induknya tanpa pernah keluar batas, apa pun rasionya. */
export default function FitStrip({ t, className = "", box = "", ...props }) {
  return (
    <span className={`grid w-full h-full place-items-center [container-type:size] ${box}`}>
      <StripCanvas t={t} className={className} style={{ width: `min(100cqw, 100cqh * ${t.width / t.height})` }} {...props} />
    </span>
  );
}
