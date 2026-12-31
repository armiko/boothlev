"use client";
import { Volume2, VolumeX } from "lucide-react";
import { useStore } from "@/store/useStore";

/** Suara shutter dan bip hitung mundur. */
export default function SoundToggle({ className = "" }) {
  const isMuted = useStore((s) => s.isMuted);
  const toggle = useStore((s) => s.toggleMuted);
  const Icon = isMuted ? VolumeX : Volume2;
  const label = isMuted ? "Nyalakan suara jepret" : "Matikan suara jepret";
  return (
    <button onClick={toggle} aria-label={label} title={label} className={`edge bg-white text-ink w-11 h-11 grid place-items-center shrink-0 hover:bg-primary transition-colors ${className}`}>
      <Icon className="w-5 h-5" />
    </button>
  );
}
