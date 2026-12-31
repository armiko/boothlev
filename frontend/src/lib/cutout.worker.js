// Hapus background di perangkat. Berjalan di worker supaya halaman tidak macet.
import * as ort from "onnxruntime-web/wasm";

const MODEL_URL = "/ai/modnet.onnx";
const CACHE = "boothlev-ai-v1";
const MAX_SIDE = 1600;
const SHORT_EDGE = 512;

// Lebih dari satu thread butuh header COOP/COEP, yang tidak ada di hosting statis biasa.
ort.env.wasm.numThreads = 1;

async function fetchModel(onProgress) {
  const cache = await self.caches?.open(CACHE).catch(() => null);
  const hit = await cache?.match(MODEL_URL).catch(() => null);
  if (hit) return hit.arrayBuffer();
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error("model");
  const total = Number(res.headers.get("content-length"));
  const chunks = [];
  let got = 0;
  for (const reader = res.body.getReader(); ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    if (total) onProgress(Math.min(1, got / total));
  }
  const blob = new Blob(chunks);
  await cache?.put(MODEL_URL, new Response(blob)).catch(() => {});
  return blob.arrayBuffer();
}

let session;
const getSession = (onProgress) =>
  (session ||= fetchModel(onProgress)
    .then((buf) => ort.InferenceSession.create(buf, { executionProviders: ["wasm"] }))
    .catch((e) => {
      session = null;
      throw e;
    }));

const canvas = (w, h) => {
  const c = new OffscreenCanvas(w, h);
  return [c, c.getContext("2d", { willReadFrequently: true })];
};
const step32 = (n) => Math.max(32, Math.round(n / 32) * 32);

async function cutout(file, onProgress) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * k));
  const h = Math.max(1, Math.round(bmp.height * k));
  const [original, octx] = canvas(w, h);
  octx.drawImage(bmp, 0, 0, w, h);
  bmp.close();

  const model = await getSession(onProgress);
  // Sisi panjang dibatasi supaya gambar panorama tidak menghabiskan memori
  const s = Math.min(SHORT_EDGE / Math.min(w, h), 1024 / Math.max(w, h));
  const mw = step32(w * s);
  const mh = step32(h * s);
  const [, ictx] = canvas(mw, mh);
  ictx.fillStyle = "#fff";
  ictx.fillRect(0, 0, mw, mh);
  ictx.drawImage(original, 0, 0, mw, mh);
  const { data } = ictx.getImageData(0, 0, mw, mh);
  const n = mw * mh;
  const input = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) input[c * n + i] = data[i * 4 + c] / 127.5 - 1;
  const out = await model.run({ [model.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, mh, mw]) });
  const alpha = out[model.outputNames[0]].data;

  const [mask, mctx] = canvas(mw, mh);
  const px = mctx.createImageData(mw, mh);
  for (let i = 0; i < n; i++) px.data[i * 4 + 3] = alpha[i] * 255;
  mctx.putImageData(px, 0, 0);

  const [cut, cctx] = canvas(w, h);
  cctx.imageSmoothingQuality = "high";
  cctx.drawImage(mask, 0, 0, w, h);
  cctx.globalCompositeOperation = "source-in";
  cctx.drawImage(original, 0, 0);
  return { original: await original.convertToBlob({ type: "image/png" }), cut: await cut.convertToBlob({ type: "image/png" }) };
}

self.onmessage = async ({ data: { id, file } }) => {
  try {
    const result = await cutout(file, (progress) => self.postMessage({ id, progress }));
    self.postMessage({ id, result });
  } catch (e) {
    self.postMessage({ id, error: e?.message === "model" ? "model" : e?.name === "InvalidStateError" ? "image" : String(e?.message || e) });
  }
};
