"use client";
import { useEffect, useSyncExternalStore } from "react";
import { Check, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { QR_ENABLED } from "@/lib/share";
import { applyUpdate, install, prepareAi, startOffline, useOffline } from "@/lib/offline";

const never = () => () => {};
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** Menyiapkan mode offline. Tawaran versi baru tidak muncul di tengah sesi foto. */
export function OfflineManager({ quiet }) {
  const { update } = useOffline();
  useEffect(() => { startOffline(); }, []);
  if (!update || quiet) return null;
  return (
    <div role="status" className="fixed z-50 bottom-4 inset-x-4 sm:left-auto sm:max-w-sm edge bg-white shadow-hard-lg p-4 flex items-center justify-between gap-4">
      <p className="font-bold">Versi baru Boothlev siap.</p>
      <Button onClick={applyUpdate}><RefreshCw className="w-5 h-5" />Muat ulang</Button>
    </div>
  );
}

const STATUS = {
  loading: "Menyiapkan Boothlev untuk dipakai tanpa internet…",
  ready: "Siap dipakai tanpa internet",
  dev: "Mode offline hanya aktif di hasil build, bukan di npm run dev.",
  unsupported: "Browser ini belum mendukung mode offline. Pakai Chrome atau Safari terbaru lewat https://.",
  failed: "Mode offline gagal disiapkan. Cek koneksi, lalu muat ulang halaman ini.",
};

export function OfflineCard() {
  const { status, ai, progress, installed, prompt } = useOffline();
  const ios = useSyncExternalStore(never, isIos, () => false);
  const ready = status === "ready";
  return (
    <div className="grid gap-4 justify-items-start">
      <p role="status" className="flex items-start gap-3 text-lg font-extrabold">
        {ready && <span className="edge bg-[#86EFAC] w-8 h-8 shrink-0 grid place-items-center"><Check className="w-5 h-5" strokeWidth={3} /></span>}
        {STATUS[status]}
      </p>
      {ready && (
        <>
          <p className="font-medium max-w-[52ch]">Foto, hias, GIF, cetak, dan Album tetap jalan saat wifi mati.{QR_ENABLED && " Yang butuh internet cuma Kirim ke HP."}</p>
          <div className="flex flex-wrap gap-3">
            {prompt && !installed && <Button onClick={install}><Download className="w-5 h-5" />Pasang aplikasi</Button>}
            {ai !== "ready" && ai !== "unknown" && (
              <Button variant="outline" disabled={ai === "loading"} onClick={prepareAi}>
                {ai === "loading" ? `Mengunduh AI ${Math.round(progress * 100)}%` : ai === "failed" ? "Gagal, coba unduh lagi" : "Unduh AI hapus background"}
              </Button>
            )}
          </div>
          {ai === "ready" && <p className="font-medium">Hapus background juga sudah bisa offline.</p>}
          {ai === "none" && <p className="text-sm font-medium max-w-[52ch] text-ink/75">Sekitar 21 MB. Cuma perlu kalau mau menghapus background stiker saat offline.</p>}
        </>
      )}
      {ios && !installed && <p className="text-sm font-medium max-w-[52ch] text-ink/75">Di iPhone dan iPad: ketuk Bagikan, lalu Tambah ke Layar Utama. Setelah itu buka sekali dari ikonnya selagi ada internet, karena Album dan data offline-nya terpisah dari Safari.</p>}
    </div>
  );
}
