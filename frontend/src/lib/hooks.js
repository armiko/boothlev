"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useStore } from "@/store/useStore";

const subHydration = (cb) => useStore.persist.onFinishHydration(cb);
export const useHydrated = () => useSyncExternalStore(subHydration, () => useStore.persist.hasHydrated(), () => false);

export function useKey(handler) {
  useEffect(() => {
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });
}
