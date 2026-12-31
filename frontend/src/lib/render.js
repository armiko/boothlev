// Satu renderer canvas untuk preview, PNG, GIF, dan cetak, supaya hasilnya selalu sama.
import { applyFilter, getFilter } from "./filters";
import { getSticker } from "./stickers";
import { drawStroke } from "./strokes";

export const PATTERNS = [
  { id: "none", label: "Polos" },
  { id: "check", label: "Catur" },
  { id: "gingham", label: "Gingham" },
  { id: "dots", label: "Polkadot" },
  { id: "stripe", label: "Garis" },
  { id: "grid", label: "Kotak" },
  { id: "heart", label: "Hati" },
];

export const CAPTION_FONTS = [
  { id: "archivo", label: "Tebal", css: "900 100px Archivo", spacing: -0.02 },
  { id: "marker", label: "Spidol", css: '400 100px "Permanent Marker"', spacing: 0 },
  { id: "pixel", label: "Pixel", css: "400 100px VT323", spacing: 0.02 },
];

export const newPlacement = (shotId = null) => ({ shotId, zoom: 1, x: 0, y: 0, rot: 0, flip: false });

export const contrastInk = (hex) => {
  const n = parseInt((hex || "#ffffff").slice(1), 16);
  return (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 >= 128 ? "#111111" : "#FFFFFF";
};

// --- Aset ---
const images = new Map();
export function loadImage(src) {
  if (!images.has(src)) {
    const p = new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => {
        images.delete(src);
        rej(new Error("Gambar gagal dimuat"));
      };
      img.src = src;
    });
    images.set(src, p);
    if (images.size > 160) images.delete(images.keys().next().value);
  }
  return images.get(src);
}

const MAX_SIDE = 2000;
const filtered = new Map();
async function filteredPhoto(src, filterId, maxSide = MAX_SIDE) {
  const img = await loadImage(src);
  if (!getFilter(filterId).ops.length) return img;
  const key = `${filterId}|${maxSide}|${src}`;
  if (filtered.has(key)) {
    const hit = filtered.get(key);
    filtered.delete(key);
    filtered.set(key, hit);
    return hit;
  }
  const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * k));
  c.height = Math.max(1, Math.round(img.naturalHeight * k));
  c.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0, c.width, c.height);
  applyFilter(c, filterId);
  filtered.set(key, c);
  while (filtered.size > 48) filtered.delete(filtered.keys().next().value);
  return c;
}

const size = (im) => ({ w: im.naturalWidth || im.width, h: im.naturalHeight || im.height });

let fontsReady;
const loadFonts = () =>
  (fontsReady ||= Promise.all([...CAPTION_FONTS.map((f) => f.css), "400 40px VT323"].map((f) => document.fonts.load(f))).catch(() => {}));

/** frame: index frame gerak, atau null untuk foto diam. */
export async function prepare(doc, { frame = null, maxSide } = {}) {
  await loadFonts();
  const byId = new Map(doc.shots.map((s) => [s.id, s]));
  const [photos, stickers, overlay] = await Promise.all([
    Promise.all(
      doc.placements.map((p) => {
        const shot = byId.get(p.shotId);
        if (!shot) return null;
        const src = frame != null && shot.frames?.length ? shot.frames[frame % shot.frames.length] : shot.src;
        return filteredPhoto(src, doc.filter, maxSide).catch(() => null);
      }),
    ),
    Promise.all((doc.stickers || []).map((s) => {
      const src = s.url || getSticker(s.id)?.src;
      return src ? loadImage(src).catch(() => null) : null;
    })),
    doc.frame ? loadImage(doc.frame).catch(() => null) : null,
  ]);
  return { photos, stickers, overlay };
}

// --- Geometri ---
/** Bidang yang harus tertutup foto. Tepi bergelombang menonjol keluar dari kotak slotnya. */
export const photoArea = (t, i) => {
  const s = t.layout[i];
  const r = t.slotShape === "wavy" ? 22 : 0;
  return { x: s.x - r, y: s.y - r, w: s.w + 2 * r, h: s.h + 2 * r };
};

export function photoBox(slot, placement, im) {
  const { w, h } = size(im);
  const turned = placement.rot % 180 !== 0;
  const [rw, rh] = turned ? [h, w] : [w, h];
  const k = Math.max(slot.w / rw, slot.h / rh) * placement.zoom;
  const maxX = Math.max(0, (rw * k - slot.w) / 2);
  const maxY = Math.max(0, (rh * k - slot.h) / 2);
  return {
    w: w * k,
    h: h * k,
    maxX,
    maxY,
    x: Math.max(-maxX, Math.min(maxX, placement.x)),
    y: Math.max(-maxY, Math.min(maxY, placement.y)),
  };
}

export function slotPath(ctx, slot, shape) {
  const { x, y, w, h } = slot;
  ctx.beginPath();
  if (shape === "rounded") ctx.roundRect(x, y, w, h, 24);
  else if (shape === "deco") ctx.roundRect(x, y, w, h, [0, 40, 0, 40]);
  else if (shape === "wavy") {
    // Tepi bergelombang seperti prangko.
    const nx = Math.round(w / 40), ny = Math.round(h / 40);
    const rx = w / nx / 2, ry = h / ny / 2;
    for (let i = 0; i < nx; i++) ctx.arc(x + rx * (2 * i + 1), y, rx, Math.PI, 0);
    for (let i = 0; i < ny; i++) ctx.arc(x + w, y + ry * (2 * i + 1), ry, -Math.PI / 2, Math.PI / 2);
    for (let i = nx - 1; i >= 0; i--) ctx.arc(x + rx * (2 * i + 1), y + h, rx, 0, Math.PI);
    for (let i = ny - 1; i >= 0; i--) ctx.arc(x, y + ry * (2 * i + 1), ry, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
  } else ctx.rect(x, y, w, h);
}

function drawPattern(ctx, t, id, ink) {
  if (!id || id === "none") return;
  ctx.save();
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.globalAlpha = id === "gingham" ? 0.11 : 0.17;
  const s = 50;
  const cols = Math.ceil(t.width / s), rows = Math.ceil(t.height / s);
  if (id === "gingham") {
    for (let i = 0; i < cols; i += 2) ctx.fillRect(i * s, 0, s, t.height);
    for (let j = 0; j < rows; j += 2) ctx.fillRect(0, j * s, t.width, s);
  } else if (id === "stripe") {
    ctx.lineWidth = 20;
    ctx.beginPath();
    for (let x = -t.height; x < t.width; x += 56) {
      ctx.moveTo(x, t.height);
      ctx.lineTo(x + t.height, 0);
    }
    ctx.stroke();
  } else if (id === "grid") {
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= cols; i++) { ctx.moveTo(i * s, 0); ctx.lineTo(i * s, t.height); }
    for (let j = 0; j <= rows; j++) { ctx.moveTo(0, j * s); ctx.lineTo(t.width, j * s); }
    ctx.stroke();
  } else {
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        if ((i + j) % 2) continue;
        const cx = i * s, cy = j * s;
        if (id === "check") { ctx.fillRect(cx, cy, s, s); continue; }
        ctx.beginPath();
        if (id === "dots") ctx.arc(cx, cy, 13, 0, Math.PI * 2);
        else {
          ctx.moveTo(cx, cy + 15);
          ctx.bezierCurveTo(cx - 34, cy - 8, cx - 12, cy - 28, cx, cy - 8);
          ctx.bezierCurveTo(cx + 12, cy - 28, cx + 34, cy - 8, cx, cy + 15);
        }
        ctx.fill();
      }
  }
  ctx.restore();
}

let grainTile;
function grain() {
  if (grainTile) return grainTile;
  grainTile = document.createElement("canvas");
  grainTile.width = grainTile.height = 256;
  const g = grainTile.getContext("2d");
  const d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255;
    d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return grainTile;
}

export function formatDate(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

function drawFooter(ctx, t, doc) {
  const top = Math.max(...t.layout.map((s) => s.y + s.h));
  const h = t.height - top;
  ctx.save();
  ctx.fillStyle = contrastInk(doc.bg);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const text = (doc.caption || "").trim();
  const small = [doc.showDate && formatDate(doc.date), doc.showLogo && "booth.ktik.me"].filter(Boolean).join("   ");
  const smallSize = Math.min(44, h * 0.2);
  if (text) {
    const f = CAPTION_FONTS.find((c) => c.id === doc.captionFont) || CAPTION_FONTS[0];
    let px = Math.min(h * 0.46, 120);
    const set = () => {
      ctx.font = f.css.replace("100px", `${px}px`);
      if ("letterSpacing" in ctx) ctx.letterSpacing = `${px * f.spacing}px`;
    };
    set();
    const w = ctx.measureText(text).width;
    if (w > t.width * 0.86) { px *= (t.width * 0.86) / w; set(); }
    ctx.fillText(text, t.width / 2, top + h * (small ? 0.42 : 0.52));
  }
  if (small) {
    ctx.font = `400 ${smallSize}px VT323`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "1px";
    ctx.fillText(small, t.width / 2, top + h * (text ? 0.78 : 0.52));
  }
  ctx.restore();
}

export function draw(ctx, t, doc, assets, scale) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = doc.bg;
  ctx.fillRect(0, 0, t.width, t.height);
  drawPattern(ctx, t, doc.pattern, contrastInk(doc.bg));
  const f = getFilter(doc.filter);

  t.layout.forEach((slot, i) => {
    const im = assets.photos[i];
    ctx.save();
    slotPath(ctx, slot, t.slotShape);
    ctx.fillStyle = "#D4D4D4";
    ctx.fill();
    if (im) {
      ctx.clip();
      const p = doc.placements[i];
      const b = photoBox(photoArea(t, i), p, im);
      const cx = slot.x + slot.w / 2, cy = slot.y + slot.h / 2;
      ctx.save();
      ctx.translate(cx + b.x, cy + b.y);
      if (p.flip) ctx.scale(-1, 1);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.drawImage(im, -b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
      if (f.vignette) {
        const g = ctx.createRadialGradient(cx, cy, Math.min(slot.w, slot.h) * 0.4, cx, cy, Math.hypot(slot.w, slot.h) / 2);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, `rgba(0,0,0,${f.vignette})`);
        ctx.fillStyle = g;
        ctx.fillRect(slot.x - 30, slot.y - 30, slot.w + 60, slot.h + 60);
      }
      if (f.grain) {
        ctx.globalCompositeOperation = "overlay";
        ctx.globalAlpha = f.grain;
        ctx.fillStyle = ctx.createPattern(grain(), "repeat");
        ctx.fillRect(slot.x - 30, slot.y - 30, slot.w + 60, slot.h + 60);
      }
    }
    ctx.restore();
  });

  drawFooter(ctx, t, doc);
  if (assets.overlay) ctx.drawImage(assets.overlay, 0, 0, t.width, t.height);

  (doc.stickers || []).forEach((s, i) => {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate((s.rot * Math.PI) / 180);
    if (s.url || s.id) {
      const im = assets.stickers[i];
      if (im) {
        const { w, h } = size(im);
        const k = s.size / Math.max(w, h);
        ctx.drawImage(im, (-w * k) / 2, (-h * k) / 2, w * k, h * k);
      }
    } else {
      // Sesi lama yang masih menyimpan stiker emoji
      ctx.font = `${s.size * 0.86}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#111111";
      ctx.fillText(s.emoji, 0, s.size * 0.05);
    }
    ctx.restore();
  });

  (doc.strokes || []).forEach((s) => drawStroke(ctx, s, scale));
}

export async function renderCanvas(t, doc, { scale = 1, frame = null, maxSide } = {}) {
  const assets = await prepare(doc, { frame, maxSide });
  const c = document.createElement("canvas");
  c.width = Math.round(t.width * scale);
  c.height = Math.round(t.height * scale);
  draw(c.getContext("2d", { willReadFrequently: frame != null }), t, doc, assets, scale);
  return c;
}
