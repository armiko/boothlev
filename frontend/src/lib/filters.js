// Tiap filter = urutan fungsi filter CSS. Preview kamera memakai string CSS-nya,
// hasil akhir memakai matriks warna yang sama (canvas ctx.filter tidak ada di Safari).
export const FILTERS = [
  { id: "normal", label: "Normal", ops: [] },
  { id: "cerah", label: "Cerah", ops: [["brightness", 1.1], ["saturate", 1.12], ["contrast", 0.96]] },
  { id: "hangat", label: "Hangat", ops: [["sepia", 0.28], ["saturate", 1.35], ["brightness", 1.05]] },
  { id: "dingin", label: "Dingin", ops: [["hue-rotate", 12], ["saturate", 0.82], ["brightness", 1.06]] },
  { id: "film", label: "Film", ops: [["contrast", 0.86], ["sepia", 0.16], ["saturate", 1.2], ["brightness", 1.06]], grain: 0.22, vignette: 0.3 },
  { id: "bw", label: "B & W", ops: [["grayscale", 1], ["contrast", 1.08]] },
  { id: "sepia", label: "Sepia", ops: [["sepia", 1]], vignette: 0.25 },
  { id: "brutal", label: "Brutal", ops: [["contrast", 1.5], ["saturate", 0], ["brightness", 1.2]], grain: 0.18 },
];

export const getFilter = (id) => FILTERS.find((f) => f.id === id) || FILTERS[0];

export const cssFilter = (id) =>
  getFilter(id).ops.map(([fn, v]) => `${fn}(${v}${fn === "hue-rotate" ? "deg" : ""})`).join(" ") || "none";

// Matriks 3x4 (rgb + offset 0..1), sesuai spesifikasi Filter Effects.
function opMatrix(fn, v) {
  switch (fn) {
    case "brightness":
      return [v, 0, 0, 0, 0, v, 0, 0, 0, 0, v, 0];
    case "contrast": {
      const o = 0.5 - 0.5 * v;
      return [v, 0, 0, o, 0, v, 0, o, 0, 0, v, o];
    }
    case "grayscale":
      return opMatrix("saturate", 1 - v);
    case "saturate":
      return [
        0.213 + 0.787 * v, 0.715 - 0.715 * v, 0.072 - 0.072 * v, 0,
        0.213 - 0.213 * v, 0.715 + 0.285 * v, 0.072 - 0.072 * v, 0,
        0.213 - 0.213 * v, 0.715 - 0.715 * v, 0.072 + 0.928 * v, 0,
      ];
    case "sepia": {
      const k = 1 - v;
      return [
        0.393 + 0.607 * k, 0.769 - 0.769 * k, 0.189 - 0.189 * k, 0,
        0.349 - 0.349 * k, 0.686 + 0.314 * k, 0.168 - 0.168 * k, 0,
        0.272 - 0.272 * k, 0.534 - 0.534 * k, 0.131 + 0.869 * k, 0,
      ];
    }
    case "hue-rotate": {
      const c = Math.cos((v * Math.PI) / 180);
      const s = Math.sin((v * Math.PI) / 180);
      return [
        0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0,
        0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283, 0,
        0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072, 0,
      ];
    }
    default:
      throw new Error(`Filter tidak dikenal: ${fn}`);
  }
}

export function applyFilter(canvas, id) {
  const { ops } = getFilter(id);
  if (!ops.length) return canvas;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  // Uint8ClampedArray meng-clamp hasil tiap langkah, sama seperti rantai filter CSS.
  const d = img.data;
  for (const [fn, v] of ops) {
    const m = opMatrix(fn, v);
    const o0 = m[3] * 255, o1 = m[7] * 255, o2 = m[11] * 255;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      d[i] = m[0] * r + m[1] * g + m[2] * b + o0;
      d[i + 1] = m[4] * r + m[5] * g + m[6] * b + o1;
      d[i + 2] = m[8] * r + m[9] * g + m[10] * b + o2;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
