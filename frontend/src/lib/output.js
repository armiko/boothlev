import { renderCanvas } from "./render";

const toBlob = (canvas, type, q) =>
  new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Render gagal"))), type, q));

// Safari di iPhone menolak canvas di atas ~16,7 juta piksel, jadi frame lebar dirender sedikit lebih kecil.
const MAX_PIXELS = 16_000_000;
export const renderPng = async (t, doc, scale = 3) =>
  toBlob(await renderCanvas(t, doc, { scale: Math.min(scale, Math.sqrt(MAX_PIXELS / (t.width * t.height))) }), "image/png");

export const hasMotion = (doc) => doc.placements.some((p) => doc.shots.find((s) => s.id === p.shotId)?.frames?.length > 1);

export async function renderGif(t, doc, onProgress) {
  const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
  const lens = doc.placements.map((p) => doc.shots.find((s) => s.id === p.shotId)?.frames?.length || 0);
  const n = Math.max(...lens);
  if (n < 2) throw new Error("Foto ini tidak punya rekaman gerak.");
  // Maju lalu mundur (boomerang) supaya loop-nya mulus.
  const order = [...Array(n).keys(), ...[...Array(n - 2).keys()].map((i) => n - 2 - i)];
  const scale = Math.min(1, Math.sqrt(450000 / (t.width * t.height)));
  const gif = GIFEncoder();
  for (const [i, frame] of order.entries()) {
    const c = await renderCanvas(t, doc, { scale, frame, maxSide: 640 });
    const { data } = c.getContext("2d").getImageData(0, 0, c.width, c.height);
    const palette = quantize(data, 256);
    gif.writeFrame(applyPalette(data, palette), c.width, c.height, { palette, delay: 120 });
    onProgress?.((i + 1) / order.length);
    await new Promise((r) => setTimeout(r));
  }
  gif.finish();
  return new Blob([gif.bytes()], { type: "image/gif" });
}

export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export const fileName = (t, ext) => `boothlev-${t.id}-${Date.now()}.${ext}`;

export const canShareFiles = () => {
  try {
    return !!navigator.canShare?.({ files: [new File([""], "a.png", { type: "image/png" })] });
  } catch {
    return false;
  }
};

export const shareFile = (blob, name) => navigator.share({ files: [new File([blob], name, { type: blob.type })] });

/** Cetak ke kertas 4x6 inci. Photostrip dicetak dua kali, tinggal digunting. */
export async function printSheet(t, doc) {
  const blob = await renderPng(t, doc, 2);
  const url = URL.createObjectURL(blob);
  const strip = t.width / t.height < 0.5;
  const landscape = t.width > t.height;
  const [w, h] = landscape ? [6, 4] : [4, 6];
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(frame);
  const d = frame.contentDocument;
  const img = `<img src="${url}" alt="">`;
  d.open();
  d.write(`<!doctype html><title>Boothlev</title><style>
    @page{size:${w}in ${h}in;margin:0}
    *{margin:0;box-sizing:border-box}
    body{width:${w}in;height:${h}in;display:flex;overflow:hidden;background:#fff}
    img{width:${strip ? "50%" : "100%"};height:100%;object-fit:contain}
    ${strip ? "img+img{border-left:1px dashed #999}" : ""}
  </style>${strip ? img + img : img}`);
  d.close();
  await Promise.all([...d.images].map((i) => i.decode().catch(() => {})));
  frame.contentWindow.focus();
  frame.contentWindow.print();
  setTimeout(() => {
    frame.remove();
    URL.revokeObjectURL(url);
  }, 60000);
}

/** File pilihan pengguna -> JPEG yang sudah dikecilkan. */
export async function fileToPhoto(file, max = 2000) {
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`"${file.name}" tidak bisa dibuka di browser ini. Coba JPG atau PNG.`);
  }
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return { id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, src: c.toDataURL("image/jpeg", 0.92) };
}
