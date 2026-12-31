// Coretan tangan, disimpan sebagai titik dalam satuan template supaya tajam di semua ukuran.
export const PENS = [
  { id: "spidol", label: "Spidol" },
  { id: "neon", label: "Neon" },
  { id: "tepi", label: "Tepi putih" },
  { id: "bintang", label: "Bintang" },
];

/** pts: [x0, y0, x1, y1, ...]. Titik tengah dipakai sebagai simpul supaya garisnya halus. */
function trace(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  if (pts.length === 2) ctx.lineTo(pts[0] + 0.01, pts[1]);
  for (let i = 2; i < pts.length - 2; i += 2) ctx.quadraticCurveTo(pts[i], pts[i + 1], (pts[i] + pts[i + 2]) / 2, (pts[i + 1] + pts[i + 3]) / 2);
  if (pts.length > 2) ctx.lineTo(pts.at(-2), pts.at(-1));
}

function star(ctx, x, y, r, turn) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = turn + (i * Math.PI) / 4, d = i % 2 ? r * 0.36 : r;
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fill();
}

function stars(ctx, { pts, size }) {
  const gap = size * 2;
  let left = 0, n = 0;
  const put = (x, y) => {
    // Variasi tetap per bintang, supaya preview dan hasil akhirnya sama
    const v = Math.abs(Math.sin(++n * 12.9898) * 43758.5453) % 1;
    star(ctx, x + (v - 0.5) * size, y + (((v * 7) % 1) - 0.5) * size, size * (0.8 + v), v * 0.8);
  };
  put(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) {
    const [x0, y0, x1, y1] = [pts[i - 2], pts[i - 1], pts[i], pts[i + 1]];
    const d = Math.hypot(x1 - x0, y1 - y0);
    for (left += d; left >= gap; left -= gap) {
      const k = 1 - (left - gap) / d;
      put(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k);
    }
  }
}

/** scale: px kanvas per satuan template. shadowBlur tidak ikut transform, jadi dikalikan sendiri. */
export function drawStroke(ctx, s, scale) {
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = ctx.fillStyle = s.color;
  ctx.lineWidth = s.size;
  if (s.pen === "bintang") stars(ctx, s);
  else {
    trace(ctx, s.pts);
    if (s.pen === "neon") {
      ctx.shadowColor = s.color;
      ctx.shadowBlur = s.size * 1.6 * scale;
      ctx.stroke();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = s.size * 0.45;
    } else if (s.pen === "tepi") {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = s.size * 1.8;
      ctx.stroke();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
    }
    ctx.stroke();
  }
  ctx.restore();
}
