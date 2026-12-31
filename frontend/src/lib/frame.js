import { photoArea, slotPath } from "./render";

const SCALE = 3;
export const frameSize = (t) => `${t.width * SCALE} x ${t.height * SCALE} px`;

const toBlob = (c) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Panduan gagal dibuat."))), "image/png"));

/** PNG dengan lubang transparan tepat di posisi foto, buat ditumpuk desain di Canva atau Figma. */
export function frameGuide(t, color) {
  const c = document.createElement("canvas");
  c.width = t.width * SCALE;
  c.height = t.height * SCALE;
  const ctx = c.getContext("2d");
  ctx.scale(SCALE, SCALE);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, t.width, t.height);
  ctx.globalCompositeOperation = "destination-out";
  for (const slot of t.layout) {
    slotPath(ctx, slot, t.slotShape);
    ctx.fill();
  }
  return toBlob(c);
}

/** File frame -> data URL PNG seukuran template. Frame ditaruh di atas foto, jadi harus punya bagian transparan. */
export async function readFrame(file, t) {
  let bmp;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    throw new Error(`"${file.name}" tidak bisa dibuka. Pakai PNG atau WebP transparan.`);
  }
  if (Math.abs(bmp.width / bmp.height / (t.width / t.height) - 1) > 0.02) {
    const got = `${bmp.width} x ${bmp.height} px`;
    bmp.close();
    throw new Error(`Bentuk frame tidak pas: gambarnya ${got}, sedangkan template ini ${frameSize(t)}.`);
  }
  const k = Math.min(SCALE, Math.max(1, bmp.width / t.width));
  const c = document.createElement("canvas");
  c.width = Math.round(t.width * k);
  c.height = Math.round(t.height * k);
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  for (let i = 0; i < t.slots; i++) {
    const a = photoArea(t, i);
    const x = Math.max(0, Math.round(a.x * k)), y = Math.max(0, Math.round(a.y * k));
    const { data } = ctx.getImageData(x, y, Math.min(c.width - x, Math.round(a.w * k)), Math.min(c.height - y, Math.round(a.h * k)));
    let seen = 0, clear = 0;
    for (let p = 3; p < data.length; p += 4 * 7) {
      seen++;
      if (data[p] < 128) clear++;
    }
    if (clear / seen < 0.1) throw new Error(`Foto ${i + 1} akan tertutup frame. Buat bagian fotonya transparan, lalu simpan sebagai PNG.`);
  }
  return c.toDataURL("image/png");
}
