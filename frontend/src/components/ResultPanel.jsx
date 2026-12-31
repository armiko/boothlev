"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Download, Printer, QrCode, Share2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import StripCanvas from "@/components/StripCanvas";
import { Button } from "@/components/ui/Button";
import { saveToAlbum } from "@/lib/album";
import { canShareFiles, download, fileName, hasMotion, printSheet, renderGif, renderPng, shareFile } from "@/lib/output";
import { useOnline } from "@/lib/offline";
import { QR_ENABLED, uploadForQr } from "@/lib/share";

// Hasil render per dokumen; hilang sendiri saat dokumennya tidak dipakai lagi.
const rendered = new WeakMap();
const never = () => () => {};

/** Hasil akhir: foto keluar dari slot mesin, lalu bisa diunduh, dicetak, atau dikirim. */
export default function ResultPanel({ t, doc, allow = { download: true, print: true, qr: true }, title = "Fotomu jadi!", event = null, children }) {
  const motion = useMemo(() => hasMotion(doc), [doc]);
  const [moving, setMoving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [qrFor, setQrFor] = useState(null);
  const qr = qrFor?.doc === doc && qrFor.moving === moving ? qrFor.url : null;
  const [tapAgain, setTapAgain] = useState(null);
  const shareReady = tapAgain?.doc === doc && tapAgain.moving === moving;
  const [saved, setSaved] = useState(null);
  const shareable = useSyncExternalStore(never, canShareFiles, () => false);

  useEffect(() => {
    let dead = false;
    renderPng(t, doc, 2)
      .then((blob) => !dead && saveToAlbum(doc.sessionId, { blob, templateId: t.id, name: t.name, event }))
      .then(() => !dead && setSaved(true))
      .catch(() => !dead && setSaved(false));
    return () => { dead = true; };
  }, [t, doc, event]);

  const make = async (scale) => {
    const key = moving ? "gif" : `png${scale}`;
    if (!rendered.has(doc)) rendered.set(doc, new Map());
    const cache = rendered.get(doc);
    if (!cache.has(key)) cache.set(key, moving ? await renderGif(t, doc, setProgress) : await renderPng(t, doc, scale));
    return cache.get(key);
  };

  const act = (name, fn) => async () => {
    setError("");
    setProgress(0);
    setBusy(name);
    try {
      await fn();
    } catch (e) {
      if (e.name !== "AbortError") setError(e.message || "Gagal. Coba lagi.");
    } finally {
      setBusy(null);
    }
  };

  // Safari hanya membuka menu Bagikan sesaat setelah ketukan. Kalau render-nya
  // kelamaan, simpan hasilnya dan minta satu ketukan lagi.
  const share = async () => {
    const blob = await make(2);
    try {
      await shareFile(blob, fileName(t, ext));
      setTapAgain(null);
    } catch (e) {
      if (e.name !== "NotAllowedError" || shareReady) throw e;
      setTapAgain({ doc, moving });
    }
  };

  const online = useOnline();
  const canQr = allow.qr && QR_ENABLED;
  const ext = moving ? "gif" : "png";
  const label = (name, idle) => (busy === name ? (moving && progress < 1 && name !== "print" ? `Membuat GIF ${Math.round(progress * 100)}%` : "Sebentar…") : idle);
  const wide = t.width > t.height;

  return (
    <div className="flex-1 min-h-0 grid md:grid-cols-[1.1fr_1fr] items-stretch">
      <div className="min-w-0 bg-primary px-6 pt-8 pb-10 md:p-10 flex flex-col items-center min-h-0 md:h-full">
        <div className="relative z-10 bg-ink h-6 w-full max-w-[560px] shrink-0" aria-hidden="true" />
        <div className="overflow-hidden px-8 pb-9 w-full max-w-[640px]">
          <div className="feed flex justify-center">
            <StripCanvas t={t} doc={doc} animate={moving} label="Hasil akhir" className="shadow-[0_10px_24px_rgb(0_0_0/0.28)]" style={{ maxWidth: "100%", width: wide ? "min(560px, 86vw)" : `min(78vw, calc(min(76dvh, 860px) * ${t.width / t.height}))` }} />
          </div>
        </div>
      </div>
      <div className="p-6 md:p-12 flex flex-col justify-center gap-6 bg-white max-md:border-t-[3px] border-ink md:border-l-[3px]">
        <h1 className="display text-4xl md:text-6xl">{title}</h1>
        {motion && (
          <div className="flex self-start" role="group" aria-label="Jenis hasil">
            <button className="chip" aria-pressed={!moving} disabled={!!busy} onClick={() => { setMoving(false); }}>Foto</button>
            <button className="chip -ml-[3px]" aria-pressed={moving} disabled={!!busy} onClick={() => { setMoving(true); }}>GIF bergerak</button>
          </div>
        )}
        <div className="flex flex-wrap gap-4">
          {allow.download && (
            <Button size="lg" disabled={!!busy} onClick={act("dl", async () => download(await make(3), fileName(t, ext)))}><Download className="w-6 h-6" />{label("dl", `Download ${ext.toUpperCase()}`)}</Button>
          )}
          {allow.download && shareable && (
            <Button size="lg" variant="secondary" disabled={!!busy} onClick={act("share", share)}><Share2 className="w-6 h-6" />{label("share", shareReady ? "Siap, ketuk lagi" : "Bagikan")}</Button>
          )}
          {allow.print && !moving && (
            <Button size="lg" variant={allow.download ? "outline" : "primary"} disabled={!!busy} onClick={act("print", () => printSheet(t, doc))}><Printer className="w-6 h-6" />{label("print", "Cetak 4x6")}</Button>
          )}
          {canQr && !qr && (
            <Button size="lg" variant="outline" disabled={!!busy || !online} onClick={act("qr", async () => setQrFor({ doc, moving, url: await uploadForQr(await make(2)) }))}><QrCode className="w-6 h-6" />{label("qr", "Kirim ke HP")}</Button>
          )}
        </div>
        {error && <p role="alert" className="edge bg-danger p-4 font-bold">{error}</p>}
        {qr && (
          <div className="flex flex-wrap items-center gap-5">
            <div className="edge p-3 bg-white"><QRCodeSVG value={qr} size={176} /></div>
            <p className="font-medium max-w-[26ch]"><strong className="block text-xl font-extrabold mb-1">Scan pakai kamera HP</strong>Link hilang otomatis dalam 24 jam.</p>
          </div>
        )}
        {canQr && !qr && <p className="text-sm font-medium text-ink/75 max-w-[48ch]">{online ? "Kirim ke HP menitipkan foto terenkripsi maksimal 24 jam. Hanya yang punya QR-nya yang bisa membuka." : "Lagi offline. Kirim ke HP bisa dipakai lagi setelah internet nyambung."}</p>}
        {allow.download && saved !== null && <p className="text-sm font-medium text-ink/75">{saved ? "Tersimpan juga di Album pada perangkat ini." : "Album penuh atau diblokir browser, jadi download dulu fotonya."}</p>}
        {children}
      </div>
    </div>
  );
}
