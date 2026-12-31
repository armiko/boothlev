"use client";
import { useEffect, useMemo, useState } from "react";
import { Download, FolderDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { groupAlbum, listAlbum, removeAllFromAlbum, removeFromAlbum, safeName, zipAlbum } from "@/lib/album";
import { download } from "@/lib/output";

export default function AlbumPage() {
  const [items, setItems] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [zip, setZip] = useState(null);
  const [error, setError] = useState("");
  const groups = useMemo(() => groupAlbum(items ?? []), [items]);

  useEffect(() => {
    let dead = false;
    let urls = [];
    listAlbum()
      .catch(() => [])
      .then((list) => {
        if (dead) return;
        const withUrl = list.map((x) => ({ ...x, url: URL.createObjectURL(x.blob) }));
        urls = withUrl.map((x) => x.url);
        setItems(withUrl);
      });
    return () => {
      dead = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const remove = async (id) => {
    await removeFromAlbum(id);
    setItems(items.filter((x) => x.id !== id));
    setConfirm(null);
  };

  const removeGroup = async (list) => {
    const ids = list.map((x) => x.id);
    await removeAllFromAlbum(ids);
    setItems(items.filter((x) => !ids.includes(x.id)));
    setConfirm(null);
  };

  const saveZip = async (name, list) => {
    setError("");
    setZip({ name, progress: 0 });
    try {
      const blob = await zipAlbum(list, (progress) => setZip({ name, progress }));
      download(blob, `boothlev-${safeName(name)}.zip`);
    } catch (e) {
      setError(e.message || "ZIP gagal dibuat. Coba lagi.");
    } finally {
      setZip(null);
    }
  };
  const zipLabel = (name, idle) => (zip?.name === name ? `Menyiapkan ${Math.round(zip.progress * 100)}%` : idle);

  return (
    <div className="flex-1 bg-secondary px-4 md:px-8 py-8 md:py-12">
      <div className="max-w-[1376px] mx-auto">
        <h1 className="display text-5xl md:text-7xl">Album</h1>
        <p className="mt-4 mb-10 text-lg font-medium max-w-[56ch]">Semua hasil tersimpan di browser ini saja. Kalau data browser dihapus, isinya ikut hilang.</p>
        {groups.length > 1 && <Button size="lg" className="mb-10" disabled={!!zip} onClick={() => saveZip("semua", items)}><FolderDown className="w-6 h-6" />{zipLabel("semua", "Download semua (ZIP)")}</Button>}
        {error && <p role="alert" className="edge bg-danger p-4 mb-8 font-bold max-w-xl">{error}</p>}
        {items?.length === 0 && (
          <div className="flex flex-col items-start gap-6">
            <p className="text-2xl font-extrabold">Belum ada foto di sini.</p>
            <Button size="lg" href="/templates">Mulai foto</Button>
          </div>
        )}
        {groups.map(({ name, list }) => (
          <section key={name} className="mb-10">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mb-6 border-t-[3px] border-ink pt-5">
              <h2 className="text-2xl md:text-3xl font-extrabold [overflow-wrap:anywhere]">{name} <span className="font-medium text-lg whitespace-nowrap">{list.length} foto</span></h2>
              {confirm === `group:${name}` ? (
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-bold">Hapus {list.length} foto selamanya?</p>
                  <Button size="sm" variant="outline" onClick={() => setConfirm(null)}>Batal</Button>
                  <Button size="sm" variant="danger" onClick={() => removeGroup(list)}>Hapus</Button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <Button size="sm" variant="outline" disabled={!!zip} onClick={() => saveZip(name, list)}><FolderDown className="w-5 h-5" />{zipLabel(name, "Download ZIP")}</Button>
                  <Button size="sm" variant="outline" disabled={!!zip} onClick={() => setConfirm(`group:${name}`)}><Trash2 className="w-5 h-5" />Hapus semua</Button>
                </div>
              )}
            </div>
            <ul className="columns-2 md:columns-3 lg:columns-5 gap-5">
              {list.map((x) => (
                <li key={x.id} className="break-inside-avoid mb-8">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.url} loading="lazy" decoding="async" alt={`${x.name}, ${new Date(x.savedAt).toLocaleDateString("id-ID")}`} className="w-full edge bg-white" />
                  <div className="flex -mt-[3px]">
                    {confirm === x.id ? (
                      <>
                        <button className="chip flex-1 px-2" onClick={() => setConfirm(null)}>Batal</button>
                        <button className="chip flex-1 px-2 -ml-[3px] !bg-danger" onClick={() => remove(x.id)}>Hapus</button>
                      </>
                    ) : (
                      <>
                        <button className="chip flex-1 px-2" onClick={() => download(x.blob, `boothlev-${x.templateId}-${x.savedAt}.png`)}><Download className="w-4 h-4" />PNG</button>
                        <button className="chip px-3 -ml-[3px]" aria-label="Hapus dari album" onClick={() => setConfirm(x.id)}><Trash2 className="w-4 h-4" /></button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
