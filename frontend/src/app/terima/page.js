"use client";
import { useEffect, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { canShareFiles, download, shareFile } from "@/lib/output";
import { receive } from "@/lib/share";

export default function ReceivePage() {
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let dead = false;
    let url;
    // Link lain di tab yang sama hanya mengganti bagian #, jadi halaman perlu dimuat ulang
    const reload = () => window.location.reload();
    window.addEventListener("hashchange", reload);
    receive(window.location.hash)
      .then((blob) => {
        if (dead) return;
        url = URL.createObjectURL(blob);
        const ext = blob.type === "image/gif" ? "gif" : "png";
        setPhoto({ blob, url, ext, name: `boothlev-${Date.now()}.${ext}`, shareable: canShareFiles() });
      })
      .catch((e) => !dead && setError(e.message));
    return () => {
      dead = true;
      window.removeEventListener("hashchange", reload);
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  const share = () => shareFile(photo.blob, photo.name).catch((e) => e.name !== "AbortError" && setError("Menu Bagikan tidak bisa dibuka. Pakai Download."));

  return (
    <div className="flex-1 bg-primary px-4 py-8 md:py-12 flex flex-col items-center gap-7">
      <h1 className="display text-4xl md:text-6xl text-center">{photo ? "Ini foto lo!" : error ? "Fotonya tidak ada" : "Membuka foto…"}</h1>
      {error && <p role="alert" className="edge bg-white p-4 font-bold max-w-md">{error}</p>}
      {photo && (
        <>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" variant="danger" onClick={() => download(photo.blob, photo.name)}><Download className="w-6 h-6" />Download {photo.ext.toUpperCase()}</Button>
            {photo.shareable && <Button size="lg" variant="outline" onClick={share}><Share2 className="w-6 h-6" />Bagikan</Button>}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.url} alt="Hasil photobooth" className="max-w-full max-h-[80dvh] shadow-[0_10px_24px_rgb(0_0_0/0.28)]" />
          <p className="font-medium max-w-[44ch] text-center">Simpan sekarang, link ini hilang dalam 24 jam. Foto dibuka langsung di HP lo, dan server tidak bisa melihat isinya.</p>
        </>
      )}
      {error && !photo && <Button size="lg" href="/">Ke Boothlev</Button>}
    </div>
  );
}
