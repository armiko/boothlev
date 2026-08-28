"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useStore } from "@/store/useStore";

export default function GlobalAudio() {
  const isMuted = useStore((state) => state.isMuted);
  const toggleMuted = useStore((state) => state.toggleMuted);
  const bgmRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    bgmRef.current = new Audio("/arcade-bgm.wav");
    bgmRef.current.loop = true;
    bgmRef.current.volume = 0.5;

    const tryPlay = () => {
      if (!isMuted && bgmRef.current) {
        bgmRef.current.play()
          .then(() => setIsPlaying(true))
          .catch(err => {
            console.log("Global audio autoplay prevented. Waiting for interaction.", err);
          });
      }
    };

    tryPlay();

    const handleInteraction = () => {
      if (!isPlaying && !isMuted && bgmRef.current) {
        bgmRef.current.play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    };

    window.addEventListener("click", handleInteraction);
    window.addEventListener("keydown", handleInteraction);
    window.addEventListener("scroll", handleInteraction);

    return () => {
      window.removeEventListener("click", handleInteraction);
      window.removeEventListener("keydown", handleInteraction);
      window.removeEventListener("scroll", handleInteraction);
      if (bgmRef.current) {
        bgmRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.muted = isMuted;
    }
    if (!isMuted && !isPlaying && bgmRef.current) {
        bgmRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [isMuted, isPlaying]);

  return (
    <button
      onClick={toggleMuted}
      className="fixed bottom-6 right-6 z-[9999] bg-white border-4 border-black p-4 hover:bg-[#FCD34D] hover:scale-110 active:scale-95 transition-all rounded-full shadow-[4px_4px_0_#111111] flex items-center justify-center"
      title={isMuted ? "Unmute Music" : "Mute Music"}
    >
      {isMuted ? <VolumeX className="w-8 h-8" /> : <Volume2 className="w-8 h-8" />}
    </button>
  );
}
