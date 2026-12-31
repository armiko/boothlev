// Maskot hewan: ide pose di booth dan isi contoh pada preview frame. Digambar sendiri sebagai SVG.
const K = "#111111", W = "#FFFFFF";
const eye = (x, y, r = 15) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}" stroke="none"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="${W}" stroke="none"/>`;
const joy = (x, y, w = 24) => `<path d="M${x - w} ${y + 8}q${w}-30 ${2 * w} 0" fill="none"/>`;
const blush = (a, b, y, c = "#FB7185") => `<g fill="${c}" stroke="none"><ellipse cx="${a}" cy="${y}" rx="25" ry="15"/><ellipse cx="${b}" cy="${y}" rx="25" ry="15"/></g>`;
const body = (c, extra = "") => `<path d="M150 500c0-86 66-124 170-124s170 38 170 124Z" fill="${c}"/>${extra}`;
const stripes = (c) => `<path d="M184 430h272M161 466h318" stroke="${c}" stroke-width="16" stroke-linecap="butt"/>`;

const cat = (c, inner, face) => `
  <path d="M176 196 178 66q2-20 20-10l96 58ZM464 196 462 66q-2-20-20-10l-96 58Z" fill="${c}"/>
  <path d="M202 138v-42l42 26ZM438 138v-42l-42 26Z" fill="${inner}" stroke="none"/>
  <path d="M320 104c98 0 160 52 160 134s-62 142-160 142-160-60-160-142 62-134 160-134Z" fill="${c}"/>${face}`;
const whiskers = `<path d="M186 262l-54-10M186 288l-52 10M454 262l54-10M454 288l52 10" fill="none"/>`;

const ART = {
  senyum: ["#F9A8D4", "#FBCFE8", body("#4F46E5", stripes("#FDE047")) + cat("#FB923C", "#FED7AA", `
    <path d="M320 108v44M282 112v28M358 112v28" fill="none"/>${blush(208, 432, 276)}${joy(248, 232)}${joy(392, 232)}${whiskers}
    <path d="M254 278h132q-4 62-66 62t-66-62Z" fill="${K}"/><path d="M284 322q36-22 72 0-14 18-36 18t-36-18Z" fill="#FB7185" stroke="none"/><path d="M306 254h28l-14 14Z" fill="${K}"/>`)],
  peace: ["#FDE047", "#FEF08A", `
    <path d="M246 176C206 120 196 14 232 8s60 80 62 144ZM394 176c40-56 50-162 14-168s-60 80-62 144Z" fill="${W}"/>
    <path d="M250 134c-18-40-22-90-10-94s28 46 32 92ZM390 134c18-40 22-90 10-94s-28 46-32 92Z" fill="#F9A8D4" stroke="none"/>
    ${body("#EF4444")}<ellipse cx="320" cy="258" rx="150" ry="122" fill="${W}"/>
    ${blush(214, 426, 286, "#F9A8D4")}${eye(256, 248, 17)}<path d="M364 250h50" fill="none"/>
    <path d="M308 272h24l-12 12Z" fill="#FB7185"/><path d="M284 300q18 20 36 0 18 20 36 0" fill="none"/>
    <path d="M462 330 434 236q-6-26 16-30t30 20l12 56 24-54q12-22 32-12t10 34l-30 70q26 24 10 62-14 32-50 32t-52-28q-14-30 26-56Z" fill="${W}"/><path d="M466 336q26-10 48 8" fill="none"/>`],
  kaget: ["#7DD3FC", "#BAE6FD", `
    ${body("#F9A8D4", `<path d="M286 384q34 34 68 0" fill="${W}"/>`)}
    <path d="M320 142c106 0 170 46 170 122S422 388 320 388 150 340 150 264s64-122 170-122Z" fill="#4ADE80"/>
    <circle cx="224" cy="138" r="62" fill="#4ADE80"/><circle cx="416" cy="138" r="62" fill="#4ADE80"/>
    <circle cx="224" cy="136" r="42" fill="${W}"/><circle cx="416" cy="136" r="42" fill="${W}"/>
    <circle cx="224" cy="136" r="12" fill="${K}"/><circle cx="416" cy="136" r="12" fill="${K}"/>
    ${blush(202, 438, 262)}<path d="M306 214v2M334 214v2" fill="none"/><ellipse cx="320" cy="300" rx="42" ry="52" fill="${K}"/><path d="M292 330q28-22 56 0-10 20-28 20t-28-20Z" fill="#FB7185" stroke="none"/>`],
  melet: ["#4F46E5", "#6366F1", `
    ${body("#FDE047")}<path d="M320 96c94 0 146 54 146 138s-52 148-146 148-146-64-146-148S226 96 320 96Z" fill="${W}"/>
    <path d="M330 98c86 2 136 56 136 136 0 24-4 44-12 62-66-6-116-66-124-198Z" fill="#B45309" stroke="none"/>
    <path d="M320 96c94 0 146 54 146 138s-52 148-146 148-146-64-146-148S226 96 320 96Z" fill="none"/>
    <path d="M216 122c-60-14-96 34-92 98 4 50 30 74 54 60 22-14 16-96 38-158Z" fill="#B45309"/><path d="M424 122c60-14 96 34 92 98-4 50-30 74-54 60-22-14-16-96-38-158Z" fill="#78350F"/>
    ${eye(260, 222, 17)}<path d="M360 224h48" fill="none" stroke="${K}"/>
    <path d="M292 312v24q0 40 28 40t28-40v-24Z" fill="#FB7185"/><path d="M320 316v28" fill="none"/>
    <path d="M320 268v26M262 292q22 26 58 2 36 24 58-2" fill="none"/><path d="M290 252q30-16 60 0 0 26-30 28-30-2-30-28Z" fill="${K}"/>`],
  saranghae: ["#EF4444", "#F87171", `
    <circle cx="202" cy="138" r="54" fill="#92400E"/><circle cx="438" cy="138" r="54" fill="#92400E"/><circle cx="202" cy="138" r="26" fill="#FDBA74" stroke="none"/><circle cx="438" cy="138" r="26" fill="#FDBA74" stroke="none"/>
    ${body(W, stripes("#4F46E5"))}<ellipse cx="320" cy="244" rx="158" ry="138" fill="#92400E"/>
    ${blush(212, 428, 266)}${joy(254, 220)}${joy(386, 220)}<ellipse cx="320" cy="292" rx="62" ry="48" fill="#FDBA74"/>
    <path d="M298 268h44q-4 20-22 20t-22-20Z" fill="${K}"/><path d="M296 302q24 22 48 0" fill="none"/>
    <path d="M320 470c-92-52-92-106-52-114 26-6 44 10 52 28 8-18 26-34 52-28 40 8 40 62-52 114Z" fill="#F9A8D4"/>
    <circle cx="246" cy="434" r="32" fill="#92400E"/><circle cx="394" cy="434" r="32" fill="#92400E"/>`],
  cool: ["#86EFAC", "#BBF7D0", `${body(K, `<path d="M270 384l50 70 50-70" fill="${W}"/>`)}` + cat("#52525B", "#F9A8D4", `
    ${whiskers}<path d="M160 208h320" fill="none"/><path d="M192 204h116v22q0 46-56 46t-60-46ZM332 204h116v22q0 46-60 46t-56-46Z" fill="${K}"/>
    <path d="M218 220l-10 26M244 220l-14 34M358 220l-10 26M384 220l-14 34" stroke="${W}" stroke-width="7" fill="none"/>
    <path d="M306 286h28l-14 14Z" fill="#F9A8D4"/><path d="M300 326q34 14 58-12" fill="none" stroke="${W}"/>`)],
  hore: ["#F9A8D4", "#F472B6", `
    <path d="M176 420C120 380 84 300 92 214q6-28 32-20 18 6 20 34 10 78 72 124ZM464 420c56-40 92-120 84-206q-6-28-32-20-18 6-20 34-10 78-72 124Z" fill="#FDE047"/>
    ${body("#FDE047")}<path d="M320 104c84 0 134 54 134 138s-50 142-134 142-134-58-134-142 50-138 134-138Z" fill="#FDE047"/>
    <path d="M320 106 258 100 320 6l62 94Z" fill="#4F46E5"/><circle cx="320" cy="14" r="18" fill="${W}"/><path d="M291 64h58" stroke="${W}" stroke-width="12" stroke-linecap="butt"/>
    ${blush(222, 418, 270)}${joy(262, 218)}${joy(378, 218)}
    <path d="M244 262q76-44 152 0-6 26-34 30-6 44-42 44t-42-44q-28-4-34-30Z" fill="#FB923C"/><path d="M280 290q40 12 80 0-6 34-40 34t-40-34Z" fill="${K}"/>`],
  cium: ["#FDE047", "#FDBA74", `
    <path d="M196 184q-52-26-46-92 2-22 24-16 58 12 92 62ZM444 184q52-26 46-92-2-22-24-16-58 12-92 62Z" fill="#F9A8D4"/>
    ${body("#7DD3FC")}<ellipse cx="320" cy="246" rx="162" ry="138" fill="#F9A8D4"/>
    ${blush(204, 436, 278)}${joy(248, 224)}${eye(392, 224, 17)}
    <ellipse cx="320" cy="270" rx="52" ry="36" fill="#FB7185"/><path d="M302 262v14M338 262v14" stroke-width="14"/>
    <path d="M312 320q28 2 6 16 24 6-6 18" fill="none"/>
    <path d="M512 214c-50-30-50-60-26-66 14-2 24 6 26 16 4-10 14-18 28-14 24 6 20 36-28 64Z" fill="#EF4444"/>`],
};

const BACK = (c) => `<g fill="${c}" stroke="none"><circle cx="320" cy="250" r="226"/></g>`;
const svg = ([bg, tint, art]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="960" viewBox="0 0 640 480"><rect width="640" height="480" fill="${bg}"/>${BACK(tint)}<g stroke="${K}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;

/** Gambar maskot tanpa latar, dipakai juga sebagai stiker. */
export const mascotArt = (id) => ART[id][2];

const LABELS = {
  senyum: "Senyum lebar",
  peace: "Dua jari",
  kaget: "Pura-pura kaget",
  melet: "Melet",
  saranghae: "Bentuk hati",
  cool: "Sok cool",
  hore: "Tangan ke atas",
  cium: "Kiss bye",
};

export const POSES = Object.entries(LABELS).map(([id, label]) => ({
  id,
  label,
  src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg(ART[id]))}`,
}));

export const poseShots = (n, offset = 0) =>
  Array.from({ length: n }, (_, i) => {
    const p = POSES[(i + offset) % POSES.length];
    return { id: `pose-${i}-${p.id}`, src: p.src };
  });
