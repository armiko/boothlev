let worker;
let nextId = 0;

/** Foto diproses di perangkat ini, tidak dikirim ke mana pun. Hasil: { original, cut } berukuran sama. */
export function removeBackground(file, onProgress) {
  worker ||= new Worker(new URL("./cutout.worker.js", import.meta.url), { type: "module" });
  const w = worker;
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    const finish = (fn, value) => {
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      fn(value);
    };
    const onMessage = ({ data }) => {
      if (data.id !== id) return;
      if (data.progress !== undefined) onProgress?.(data.progress);
      else if (data.result) finish(resolve, data.result);
      else {
        console.warn("Hapus background gagal:", data.error);
        finish(reject, new Error(
          data.error === "image" ? `"${file.name}" tidak bisa dibuka. Coba PNG atau JPG.`
            : data.error === "model" ? "Model AI gagal diunduh. Cek koneksi lalu coba lagi."
              : "Perangkat ini tidak sanggup menghapus background. Matikan \"Hapus background\" untuk memakai gambar apa adanya.",
        ));
      }
    };
    const onError = () => {
      worker = null;
      finish(reject, new Error("Browser ini belum mendukung hapus background. Matikan pilihannya untuk memakai gambar apa adanya."));
    };
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError);
    w.postMessage({ id, file });
  });
}
