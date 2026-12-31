// Stiker gambar sendiri: garis hitam tebal dan tepi putih seperti stiker potong, senada dengan maskot.
import { POSES, mascotArt } from "./poses.js";
import { WORDS } from "./sticker-words.js";

const K = "#111111", W = "#FFFFFF";
const Y = "#FDE047", P = "#F9A8D4", I = "#4F46E5", R = "#EF4444", G = "#4ADE80", B = "#7DD3FC", O = "#FB923C";

const heart = (x, y, s, fill, rest = "") =>
  `<path d="M${x} ${y + s * 0.85}C${x - s * 1.5} ${y - s * 0.1} ${x - s * 0.75} ${y - s * 1.15} ${x} ${y - s * 0.4}C${x + s * 0.75} ${y - s * 1.15} ${x + s * 1.5} ${y - s * 0.1} ${x} ${y + s * 0.85}Z" fill="${fill}" ${rest}/>`;
const spark = (x, y, r, fill) => `<path d="M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z" fill="${fill}"/>`;
const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2 - Math.PI / 2, i));
const poly = (cx, cy, n, r1, r2, fill) => `<path d="M${ring(n * 2, (a, i) => { const r = i % 2 ? r2 : r1; return `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`; }).join("L")}Z" fill="${fill}"/>`;
const flower = (x, y, r, fill, mid = Y) =>
  ring(5, (a) => `<circle cx="${(x + Math.cos(a) * r * 0.62).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.62).toFixed(1)}" r="${(r * 0.44).toFixed(1)}" fill="${fill}"/>`).join("") +
  ring(5, (a) => `<circle cx="${(x + Math.cos(a) * r * 0.5).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.5).toFixed(1)}" r="${(r * 0.36).toFixed(1)}" fill="${fill}" stroke="none"/>`).join("") +
  `<circle cx="${x}" cy="${y}" r="${(r * 0.34).toFixed(1)}" fill="${mid}"/>`;
const face = (x, y, s = 1) => `<g fill="${K}" stroke="none"><circle cx="${x - 26 * s}" cy="${y}" r="${9 * s}"/><circle cx="${x + 26 * s}" cy="${y}" r="${9 * s}"/></g><path d="M${x - 14 * s} ${y + 12 * s}q${14 * s} ${18 * s} ${28 * s} 0" fill="none" stroke-width="${8 * s}"/><g fill="#FB7185" stroke="none"><ellipse cx="${x - 46 * s}" cy="${y + 16 * s}" rx="${11 * s}" ry="${7 * s}"/><ellipse cx="${x + 46 * s}" cy="${y + 16 * s}" rx="${11 * s}" ry="${7 * s}"/></g>`;
const shine = (d) => `<path d="${d}" fill="none" stroke="${W}" stroke-width="12"/>`;
/** Kata di tengah (x, y), diperkecil sampai muat di kotak w x h. */
const word = (t, x, y, w, h, fill) => {
  const [tw, d] = WORDS[t];
  const k = Math.min(w / tw, h / 100);
  return `<path transform="translate(${(x - (tw * k) / 2).toFixed(1)} ${(y - 50 * k).toFixed(1)}) scale(${k.toFixed(3)})" d="${d}" fill="${fill}" stroke="none"/>`;
};
const tilt = (deg, s) => `<g transform="rotate(${deg} 160 160)">${s}</g>`;

const ART = {
  // --- Properti ---
  mahkota: ["Mahkota", `<path d="M52 232 38 112l64 46 58-88 58 88 64-46-14 120Z" fill="${Y}"/><path d="M50 226h220v42H50Z" fill="${P}"/><circle cx="38" cy="104" r="17" fill="${R}"/><circle cx="160" cy="62" r="19" fill="${B}"/><circle cx="282" cy="104" r="17" fill="${R}"/><path d="M160 228l20 19-20 19-20-19Z" fill="${W}"/><g fill="${K}" stroke="none"><circle cx="94" cy="247" r="8"/><circle cx="226" cy="247" r="8"/></g>`],
  kacamata: ["Kacamata pixel", `<path d="M18 112H302V140H286V172H270V190H252V208H204V190H188V172H172V140H148V172H132V190H116V208H68V190H52V172H36V140H18Z" fill="${K}"/><g fill="${W}" stroke="none"><path d="M64 140h18v18H64zM82 158h18v18H82zM100 140h18v18h-18zM200 140h18v18h-18zM218 158h18v18h-18zM236 140h18v18h-18z"/></g>`],
  kacahati: ["Kacamata hati", `<path d="M138 144q22-20 44 0" fill="none" stroke-width="16"/><path d="M26 124 8 112M294 124l18-12" fill="none" stroke-width="16"/>${heart(84, 158, 66, R)}${heart(236, 158, 66, R)}${shine("M48 140q2-20 20-24M200 140q2-20 20-24")}`],
  topipesta: ["Topi pesta", `<path d="M160 60 258 262q-98 44-196 0Z" fill="${I}"/><path d="M129 124q38 16 72 16l20 42q-62 2-116-18ZM88 208q70 30 158 28l12 26q-98 44-196 0Z" fill="${P}"/>${ring(9, (a) => `<circle cx="${(160 + Math.cos(a) * 24).toFixed(1)}" cy="${(52 + Math.sin(a) * 24).toFixed(1)}" r="13" fill="${Y}"/>`).join("")}<circle cx="160" cy="52" r="26" fill="${Y}" stroke="none"/>`],
  pita: ["Pita", `<path d="M146 176 92 270l42-10 18 36 22-104ZM174 176l54 94-42-10-18 36-22-104Z" fill="#F472B6"/><path d="M160 146C112 76 44 50 34 86c-8 40-8 80 0 120 10 36 78 10 126-60ZM160 146c48-70 116-96 126-60 8 40 8 80 0 120-10 36-78 10-126-60Z" fill="${P}"/><path d="M124 140q-34-14-54-12M124 158q-34 10-50 22M196 140q34-14 54-12M196 158q34 10 50 22" fill="none"/><rect x="128" y="112" width="64" height="70" rx="22" fill="#F472B6"/>`],
  kumis: ["Kumis", `<path d="M160 150C134 104 76 112 60 156c-10 28-34 24-44 6 0 62 82 84 144 26 62 58 144 36 144-26-10 18-34 22-44-6-16-44-74-52-100-6Z" fill="${K}"/><path d="M84 150q14-20 38-12M236 150q-14-20-38-12" fill="none" stroke="${W}" stroke-width="8"/>`],
  telinga: ["Telinga kucing", `<path d="M22 244Q160 44 298 244l-34 12Q160 100 56 256Z" fill="${K}"/><path d="M42 196 46 66q2-18 18-8l82 66q-60 14-104 72ZM278 196 274 66q-2-18-18-8l-82 66q60 14 104 72Z" fill="${K}"/><path d="M66 154V98l40 34q-22 8-40 22ZM254 154V98l-40 34q22 8 40 22Z" fill="${P}" stroke="none"/>`],
  mahkotabunga: ["Mahkota bunga", `<path d="M20 214q18-46 56-34-10 40-56 34ZM300 214q-18-46-56-34 10 40 56 34ZM118 104q10-44 42-46 32 2 42 46Z" fill="${G}"/>${flower(66, 184, 44, W)}${flower(254, 184, 44, W)}${flower(110, 142, 46, B, W)}${flower(210, 142, 46, B, W)}${flower(160, 128, 60, P)}`],
  kelinci: ["Telinga kelinci", `<path d="M22 262Q160 120 298 262l-32 16Q160 172 54 278Z" fill="${P}"/><path d="M104 212C62 150 48 34 88 22s68 92 62 172ZM216 212c42-62 56-178 16-190s-68 92-62 172Z" fill="${W}"/><path d="M108 182C84 130 78 58 94 52s32 68 32 122ZM212 182c24-52 30-124 14-130s-32 68-32 122Z" fill="${P}" stroke="none"/>`],
  toga: ["Toga wisuda", `<path d="M84 148v74q76 50 152 0v-74Z" fill="#3730A3"/><path d="M160 60 308 130 160 200 12 130Z" fill="${I}"/><path d="M160 130 270 150v66" fill="none" stroke="${Y}"/><path d="M256 212h28l8 56h-44Z" fill="${Y}"/><circle cx="160" cy="130" r="10" fill="${Y}"/>`],
  koboi: ["Topi koboi", `<path d="M86 194C84 116 100 64 128 62q20 0 32 14 12-14 32-14c28 2 44 54 42 132Z" fill="#B45309"/><path d="M86 166q74 26 148 0v34q-74 26-148 0Z" fill="${R}"/><path d="M12 158c40 50 256 50 296 0 14 50-60 96-148 96S-2 208 12 158Z" fill="#D97706"/><path d="M160 172l7 13 14 2-10 10 2 14-13-6-13 6 2-14-10-10 14-2Z" fill="${Y}" stroke-width="6"/>`],
  headphone: ["Headphone", `<path d="M34 196C28 90 90 32 160 32s132 58 126 164h-32C258 112 214 66 160 66S62 112 66 196Z" fill="${I}"/><rect x="24" y="162" width="66" height="112" rx="28" fill="${P}"/><rect x="230" y="162" width="66" height="112" rx="28" fill="${P}"/><path d="M48 190v52M272 190v52" fill="none" stroke="${W}"/>`],
  kacabulat: ["Kacamata bulat", `<path d="M132 152q28-24 56 0M20 148 6 128M300 148l14-20" fill="none" stroke-width="14"/><circle cx="78" cy="166" r="60" fill="${O}"/><circle cx="242" cy="166" r="60" fill="${O}"/><circle cx="78" cy="166" r="42" fill="${K}"/><circle cx="242" cy="166" r="42" fill="${K}"/>${shine("M56 158q4-16 18-20M220 158q4-16 18-20")}`],
  peci: ["Peci", `<path d="M58 114q102-56 204 0l14 118q-116 46-232 0Z" fill="${K}"/><path d="M58 114q102 44 204 0" fill="none" stroke="#52525B"/><path d="M50 196q110 44 220 0l4 36q-114 44-228 0Z" fill="${Y}"/><path d="M84 224l14-14 14 14M130 234l14-14 14 14M176 234l14-14 14 14M218 226l12-14 12 10" fill="none" stroke-width="6"/>`],
  halo: ["Halo malaikat", `<path fill-rule="evenodd" d="M160 92c80 0 140 28 140 68s-60 68-140 68S20 200 20 160s60-68 140-68Zm0 38c-58 0-98 14-98 30s40 30 98 30 98-14 98-30-40-30-98-30Z" fill="${Y}"/><path d="M54 146q24-24 64-30" fill="none" stroke="${W}"/>${spark(66, 62, 32, W)}${spark(262, 262, 28, W)}`],
  dasi: ["Dasi kupu-kupu", `<path d="M146 146 48 84q-24-6-24 20v112q0 26 24 20l98-62ZM174 146l98-62q24-6 24 20v112q0 26-24 20l-98-62Z" fill="${R}"/><g fill="${W}" stroke="none"><circle cx="58" cy="124" r="10"/><circle cx="92" cy="160" r="10"/><circle cx="58" cy="196" r="10"/><circle cx="262" cy="124" r="10"/><circle cx="228" cy="160" r="10"/><circle cx="262" cy="196" r="10"/></g><rect x="130" y="126" width="60" height="68" rx="16" fill="#B91C1C"/>`],
  // --- Kata ---
  lesgo: ["Lesgo", tilt(-8, poly(160, 160, 14, 146, 112, Y) + word("LESGO", 160, 160, 204, 72, K))],
  wkwk: ["Wkwk", tilt(5, `<path d="M58 62h204q36 0 36 36v88q0 36-36 36H150l-58 56 8-56H58q-36 0-36-36V98q0-36 36-36Z" fill="${W}"/>${word("WKWK", 160, 142, 220, 76, K)}`)],
  gemes: ["Gemes", tilt(-7, `<rect x="16" y="98" width="288" height="124" rx="62" fill="${P}"/>${word("GEMES", 160, 160, 214, 62, K)}${heart(278, 92, 32, R)}${heart(44, 234, 24, R)}`)],
  bestie: ["Bestie", tilt(-5, `<path d="M8 130h70v104H8l28-52ZM312 130h-70v104h70l-28-52Z" fill="#3730A3"/><path d="M40 100h240v104H40Z" fill="${I}"/>${word("BESTIE", 160, 152, 204, 58, W)}`)],
  bucin: ["Bucin", `${heart(160, 160, 142, R)}${word("BUCIN", 160, 142, 172, 54, W)}${shine("M56 128q0-26 20-38")}`],
  hbd: ["HBD", tilt(6, poly(160, 160, 10, 146, 104, P) + word("HBD!", 160, 160, 180, 74, K))],
  sah: ["Sah", tilt(-10, `${ring(16, (a) => `<circle cx="${(160 + Math.cos(a) * 116).toFixed(1)}" cy="${(160 + Math.sin(a) * 116).toFixed(1)}" r="26" fill="${G}"/>`).join("")}<circle cx="160" cy="160" r="116" fill="${G}" stroke="none"/><circle cx="160" cy="160" r="98" fill="${W}"/>${word("SAH!", 160, 160, 158, 66, K)}`)],
  ciee: ["Ciee", tilt(-4, `<path d="M160 40c84 0 142 40 142 98s-58 98-142 98q-18 0-34-2l-56 46 4-66C38 196 18 170 18 138c0-58 58-98 142-98Z" fill="${B}"/>${word("CIEE", 160, 138, 188, 74, K)}`)],
  gaskeun: ["Gaskeun", tilt(-6, `<path d="M42 92h262l-26 136H16Z" fill="${R}"/>${word("GASKEUN", 160, 160, 220, 64, W)}<path d="M36 64h90M194 256h96" fill="none"/>`)],
  mantap: ["Mantap", tilt(5, `${poly(160, 160, 18, 150, 124, G)}<rect x="22" y="116" width="276" height="88" fill="${W}"/>${word("MANTAP", 160, 160, 236, 56, K)}`)],
  slay: ["Slay", tilt(-8, `<rect x="30" y="92" width="260" height="136" rx="24" fill="${K}"/>${word("SLAY", 160, 160, 206, 78, P)}${spark(282, 88, 40, Y)}${spark(42, 236, 30, Y)}`)],
  cakep: ["Cakep", tilt(6, `${ring(12, (a) => `<circle cx="${(160 + Math.cos(a) * 112).toFixed(1)}" cy="${(160 + Math.sin(a) * 92).toFixed(1)}" r="36" fill="${P}"/>`).join("")}<ellipse cx="160" cy="160" rx="122" ry="102" fill="${P}" stroke="none"/>${word("CAKEP", 160, 160, 214, 66, R)}`)],
  santuy: ["Santuy", tilt(-4, `<path d="M74 236q-54-2-56-50 2-44 46-50 6-54 60-60 40-2 58 26 50-20 78 22 10 18 4 34 38 8 38 40-2 38-48 38Z" fill="${B}"/>${word("SANTUY", 160, 182, 208, 54, K)}`)],
  kangen: ["Kangen", tilt(5, `<rect x="24" y="76" width="272" height="176" rx="14" fill="${W}"/><path d="M24 90l136 84L296 90" fill="none"/><path d="M24 172h272v66q0 14-14 14H38q-14 0-14-14Z" fill="${P}"/>${word("KANGEN", 160, 214, 226, 48, K)}${heart(160, 112, 38, R)}`)],
  gokil: ["Gokil", tilt(8, poly(160, 160, 11, 150, 100, O) + word("GOKIL", 160, 160, 180, 66, K))],
  lulus: ["Lulus", tilt(-6, `<path d="M52 92h216v136H52Z" fill="${W}"/><path d="M46 78c-38 0-38 164 0 164s30-164 0-164ZM274 78c38 0 38 164 0 164s-30-164 0-164Z" fill="${Y}"/>${word("LULUS!", 160, 150, 122, 54, I)}<path d="M118 196h84" fill="none" stroke="${R}"/>`)],
  omg: ["OMG", tilt(-7, `<path d="M36 60 288 44l16 160-122 8-28 66-26-58-102 8Z" fill="${Y}"/>${word("OMG", 164, 134, 190, 88, K)}`)],
  yeay: ["Yeay", tilt(-5, `<path d="M24 118q136-70 272 0v112q-136-70-272 0Z" fill="${I}"/>${word("YEAY", 160, 144, 196, 74, Y)}<path d="M66 60l12 22M160 34v26M254 60l-12 22" fill="none"/>`)],
  gabut: ["Gabut", tilt(4, `<rect x="22" y="84" width="276" height="152" rx="20" fill="#C4B5FD"/><path d="M22 118h276" fill="none"/><g fill="${W}" stroke-width="6"><circle cx="50" cy="101" r="7"/><circle cx="74" cy="101" r="7"/></g>${word("GABUT", 160, 178, 214, 68, K)}`)],
  tahun: ["2027", tilt(-6, `${poly(160, 160, 16, 150, 126, K)}${word("2027", 160, 160, 206, 80, Y)}${spark(268, 74, 34, P)}${spark(56, 250, 28, B)}`)],
  // --- Makanan ---
  eskrim: ["Es krim", `<path d="M88 158h144l-72 144Z" fill="#FDBA74"/><path d="M116 164l66 92M206 164l-66 92" fill="none" stroke-width="6"/><path d="M160 34c62 0 98 40 98 90 0 20-10 36-28 36-14 0-16-10-28-10s-14 22-32 22-20-18-34-18-14 8-30 8c-28 0-44-14-44-38 0-50 36-90 98-90Z" fill="${P}"/><circle cx="184" cy="32" r="18" fill="${R}"/>${face(160, 104, 0.9)}`],
  pizza: ["Pizza", `<path d="M40 84Q160 60 280 84L160 296Z" fill="${Y}"/><path d="M34 98q-12-42 26-50 100-34 200 0 38 8 26 50-126-44-252 0Z" fill="#D97706"/><circle cx="124" cy="132" r="22" fill="${R}"/><circle cx="204" cy="140" r="22" fill="${R}"/><circle cx="158" cy="206" r="20" fill="${R}"/><path d="M160 108v14M168 168l14 6" fill="none" stroke="#15803D"/>`],
  semangka: ["Semangka", `<path d="M18 112h284c0 84-62 146-142 146S18 196 18 112Z" fill="#16A34A"/><path d="M42 112h236c0 68-52 118-118 118S42 180 42 112Z" fill="${W}" stroke="none"/><path d="M58 112h204c0 58-44 100-102 100S58 170 58 112Z" fill="${R}" stroke="none"/><path d="M18 112h284c0 84-62 146-142 146S18 196 18 112Z" fill="none"/><path d="M90 136v12M230 136v12M118 178l4 10M202 178l-4 10" fill="none"/>${face(160, 146, 0.8)}`],
  stroberi: ["Stroberi", `<path d="M160 298C90 270 38 190 50 128c10-46 62-56 110-34 48-22 100-12 110 34 12 62-40 142-110 170Z" fill="${R}"/><path d="M160 104c-34 26-62 18-82 0 20-10 34-18 44-22-14-8-20-18-24-30 26 0 44 6 54 16l8-36 8 36c10-10 28-16 54-16-4 12-10 22-24 30 10 4 24 12 44 22-20 18-48 26-82 0Z" fill="${G}"/><path d="M84 160v10M236 160v10M112 230v10M208 230v10M160 256v10M160 138v8" fill="none" stroke="${Y}"/>${face(160, 184, 0.9)}`],
  burger: ["Burger", `<path d="M34 142C34 78 90 44 160 44s126 34 126 98Z" fill="#F59E0B"/><rect x="28" y="196" width="264" height="36" rx="18" fill="#78350F"/><path d="M26 178h268l-42 30-34-18-40 24-36-24-38 20-34-20Z" fill="${Y}"/><path d="M24 142h272q12 20-8 34-24 12-44-4-22 18-44 2-20 16-42 0-22 14-42-2-22 16-46 2-24 14-44 0-16-14-2-32Z" fill="${G}"/><path d="M38 232h244q2 44-40 44H78q-42 0-40-44Z" fill="#F59E0B"/><path d="M110 84l10 6M160 70v10M208 84l-10 6M138 108l8 4M184 108l-8 4" fill="none" stroke="${W}"/>`],
  mie: ["Mie kuah", `<path d="M190 128 268 18M214 134l84-96" fill="none" stroke="#B45309" stroke-width="13"/><path d="M42 152q0-54 118-54t118 54Z" fill="${Y}"/><path d="M76 146q14-30 34 0M114 144q18-34 38 0M156 144q18-34 38 0" fill="none" stroke="#D97706"/><circle cx="222" cy="134" r="28" fill="${W}"/><circle cx="222" cy="134" r="11" fill="${O}"/><path d="M22 152h276c0 60-34 104-76 124v18H98v-18c-42-20-76-64-76-124Z" fill="${R}"/><path d="M26 180h268" fill="none" stroke="${W}"/>${face(160, 218, 0.95)}`],
  kopi: ["Kopi", `<path d="M238 146h24q38 0 38 40t-38 40h-34" fill="none" stroke-width="16"/><path d="M40 126h204v88q0 66-66 66h-72q-66 0-66-66Z" fill="${W}"/><path d="M40 126h204v26H40Z" fill="#92400E"/><path d="M98 96q-20-22 0-40 16-16 2-34M160 96q-20-22 0-40 16-16 2-34" fill="none"/>${face(142, 202)}`],
  onigiri: ["Onigiri", `<path d="M160 36c30 0 44 18 58 42l70 124c22 42 4 78-40 78H72c-44 0-62-36-40-78l70-124c14-24 28-42 58-42Z" fill="${W}"/><path d="M108 206h104v74H108Z" fill="${K}"/>${face(160, 158)}`],
  telur: ["Telur ceplok", `<path d="M150 42c54-14 72 34 104 58 40 28 48 72 22 106-24 30-52 20-80 50-34 34-90 34-118-6-20-30-54-40-56-90-2-46 34-50 56-76 18-20 36-34 72-42Z" fill="${W}"/><circle cx="154" cy="156" r="66" fill="${Y}"/>${face(154, 156, 0.95)}`],
  popcorn: ["Popcorn", `<path d="M66 132q-34-18-12-48 18-20 42-8 4-42 46-42 28 0 38 24 34-18 56 10 10 16 4 28 30 6 24 32-4 12-14 12Z" fill="#FEF08A"/><path d="M106 104q10-18 28-8M182 96q16-10 26 6" fill="none"/><path d="M46 130h228l-28 166H74Z" fill="${W}"/><path d="M92 130h46l4 166h-32ZM182 130h46l-18 166h-32Z" fill="${R}" stroke="none"/><path d="M46 130h228l-28 166H74Z" fill="none"/>`],
  // --- Hiasan ---
  hati: ["Hati", `${heart(160, 164, 134, R)}${shine("M62 136q0-28 22-40")}`],
  bintang: ["Bintang", `<path d="M160 34q12 0 18 14l28 62 68 8q30 6 10 28l-50 48 14 68q2 28-24 16l-64-34-64 34q-26 12-24-16l14-68-50-48q-20-22 10-28l68-8 28-62q6-14 18-14Z" fill="${Y}"/>${face(160, 158, 1.05)}`],
  kilau: ["Kilau", `${spark(136, 176, 118, Y)}${spark(250, 78, 58, P)}${spark(258, 244, 40, B)}`],
  bunga: ["Bunga", `${flower(160, 162, 140, P)}${face(160, 156, 0.72)}`],
  petir: ["Petir", `<path d="M196 24 66 182h72l-26 114 142-168h-78l42-104Z" fill="${Y}"/>`],
  api: ["Api", `<path d="M168 22c4 66 92 96 92 176 0 60-44 98-100 98S60 258 60 198c0-44 22-68 42-92 2 28 12 40 26 44-4-52 10-96 40-128Z" fill="${O}"/><path d="M164 142c6 34 50 46 50 90 0 36-24 54-54 54s-54-18-54-52c0-24 12-38 24-50 4 16 12 20 18 22-2-26 4-46 16-64Z" fill="${Y}"/>${face(160, 236, 0.7)}`],
  awan: ["Awan", `<path d="M76 246q-58-2-58-54 2-44 46-52 8-60 68-64 44-2 62 30 52-18 80 24 8 16 6 32 24 10 24 40-2 44-52 44Z" fill="${W}"/>${face(156, 184, 1.1)}`],
  matahari: ["Matahari", `${poly(160, 160, 12, 148, 106, O)}<circle cx="160" cy="160" r="88" fill="${Y}"/>${face(160, 154, 1.2)}`],
  bulan: ["Bulan", `<path d="M204 34A132 132 0 1 0 286 214 112 112 0 0 1 204 34Z" fill="${Y}"/><path d="M84 170q10 12 22 0M136 180q10 12 22 0M112 206q8 8 16 2" fill="none" stroke-width="8"/>${spark(252, 112, 34, W)}`],
  disko: ["Bola disko", `<path d="M160 58V8" fill="none"/><circle cx="160" cy="176" r="118" fill="#C4B5FD"/><path d="M62 112h196M44 152h232M44 200h232M64 244h192" fill="none" stroke-width="7"/><path d="M160 58v236M118 64q-44 112 0 224M202 64q44 112 0 224" fill="none" stroke-width="7"/><g fill="${W}" stroke="none"><path d="M106 118h48v28h-52zM210 158h36v36h-34z"/></g><g fill="${P}" stroke="none"><path d="M166 206h42l-6 32h-36zM58 158h36v36H54z"/></g>${spark(262, 72, 40, Y)}`],
  roket: ["Roket", tilt(35, `<path d="M132 232h56l-28 74Z" fill="${Y}"/><path d="M104 158 58 212v46l58-30ZM216 158l46 54v46l-58-30Z" fill="${I}"/><path d="M160 14c48 40 62 96 58 146l-14 76h-88l-14-76c-4-50 10-106 58-146Z" fill="${W}"/><path d="M160 14c24 20 40 44 48 70h-96c8-26 24-50 48-70Z" fill="${R}"/><circle cx="160" cy="136" r="28" fill="${B}"/>`)],
  hantu: ["Hantu", `<path d="M160 28c68 0 108 48 108 116v142l-36-26-36 28-36-28-36 28-36-28-36 26V144C52 76 92 28 160 28Z" fill="${W}"/>${face(160, 130, 1.25)}<path d="M52 186q-34-8-30-44M268 186q34-8 30-44" fill="none" stroke-width="12"/>`],
  jamur: ["Jamur", `<path d="M108 164h104l12 104q2 28-26 28h-76q-28 0-26-28Z" fill="#FEF3C7"/><path d="M160 30c84 0 136 54 136 116 0 30-20 38-46 38H70c-26 0-46-8-46-38C24 84 76 30 160 30Z" fill="${R}"/><circle cx="160" cy="84" r="28" fill="${W}"/><circle cx="78" cy="134" r="22" fill="${W}"/><circle cx="242" cy="134" r="22" fill="${W}"/>${face(160, 232, 0.8)}`],
  kado: ["Kado", `<rect x="48" y="144" width="224" height="148" fill="${P}"/><rect x="30" y="98" width="260" height="56" rx="8" fill="${P}"/><path d="M138 98h44v194h-44Z" fill="${I}"/><path d="M160 98C136 26 66 20 68 62c2 30 48 38 92 36ZM160 98c24-72 94-78 92-36-2 30-48 38-92 36Z" fill="${I}"/>`],
  kue: ["Kue ulang tahun", `<path d="M160 76v44M104 88v36M216 88v36" stroke="${B}" stroke-width="16"/><path d="M160 26q24 26 0 44-24-18 0-44ZM104 40q22 24 0 42-22-18 0-42ZM216 40q22 24 0 42-22-18 0-42Z" fill="${Y}" stroke-width="7"/><path d="M42 146q0-28 28-28h180q28 0 28 28v128H42Z" fill="#FED7AA"/><path d="M42 146q0-28 28-28h180q28 0 28 28v34q-20 24-40 0-20 30-40 0-18 24-38 0-20 30-40 0-20 24-40 0-18 24-38 0Z" fill="${P}"/><path d="M20 274h280v22H20Z" fill="${W}"/>${face(160, 232, 0.85)}`],
  cincin: ["Cincin", `<path fill-rule="evenodd" d="M160 116a92 92 0 1 1 0 184 92 92 0 0 1 0-184Zm0 32a60 60 0 1 0 0 120 60 60 0 0 0 0-120Z" fill="${Y}"/><path d="M112 34h96l34 40-82 74-82-74Z" fill="${B}"/><path d="M78 74h164M132 74l28 74 28-74-28-40Z" fill="none" stroke-width="7"/>${spark(262, 128, 30, W)}`],
  permata: ["Permata", `<path d="M84 58h152l62 76-138 152L22 134Z" fill="${B}"/><path d="M84 58l24 76 52-76 52 76 24-76" fill="${W}" stroke-width="7"/><path d="M22 134h276M108 134l52 152 52-152" fill="none" stroke-width="7"/>`],
  kecup: ["Kecup", tilt(-12, `<path d="M20 152c44-20 72-70 106-70 16 0 26 12 34 12s18-12 34-12c34 0 62 50 106 70-32 60-82 96-140 96S52 212 20 152Z" fill="${R}"/><path d="M52 154q58-16 108-4 50-12 108 4-50 26-108 26T52 154Z" fill="${K}"/><path d="M100 212q24 14 48 14" fill="none" stroke="${W}"/>`)],
  ceri: ["Ceri", `<path d="M96 204Q112 96 214 46 210 130 226 192" fill="none" stroke-width="12"/><path d="M212 48q50-34 88 10-46 40-88-10Z" fill="${G}"/><circle cx="92" cy="232" r="58" fill="${R}"/><circle cx="224" cy="224" r="58" fill="${R}"/>${shine("M58 224q2-22 20-30M190 216q2-22 20-30")}`],
  pelangi: ["Pelangi", `<path d="M22 226a138 138 0 0 1 276 0Z" fill="${R}"/><path d="M54 226a106 106 0 0 1 212 0Z" fill="${Y}"/><path d="M86 226a74 74 0 0 1 148 0Z" fill="${B}"/><path d="M118 226a42 42 0 0 1 84 0Z" fill="${W}"/><path d="M34 262q-28-4-24-30 6-24 32-20 8-28 38-24 28 4 28 32 26 0 26 22 0 20-24 20ZM286 262q28-4 24-30-6-24-32-20-8-28-38-24-28 4-28 32-26 0-26 22 0 20 24 20Z" fill="${W}"/>`],
  kamera: ["Kamera", tilt(-7, `<path d="M108 96l18-34h68l18 34Z" fill="${W}"/><rect x="24" y="92" width="272" height="172" rx="26" fill="${P}"/><path d="M24 132h272" fill="none"/><circle cx="160" cy="184" r="62" fill="${W}"/><circle cx="160" cy="184" r="38" fill="${I}"/><circle cx="258" cy="112" r="6" fill="${R}"/>${shine("M142 180q2-14 14-18")}`)],
  kaset: ["Kaset", tilt(6, `<rect x="20" y="72" width="280" height="180" rx="20" fill="${I}"/><rect x="46" y="96" width="228" height="100" rx="10" fill="${W}"/><path d="M46 122h228" stroke="${R}" fill="none"/><rect x="84" y="138" width="152" height="44" rx="22" fill="${Y}"/><circle cx="108" cy="160" r="12" fill="${W}"/><circle cx="212" cy="160" r="12" fill="${W}"/><path d="M84 252l16-34h120l16 34Z" fill="${P}"/>`)],
  balon: ["Balon", `<path d="M160 232q-26 30 0 48 20 14 4 30" fill="none"/><path d="M146 238l14-20 14 20Z" fill="${R}"/><path d="M160 20c58 0 94 42 94 96 0 58-50 104-94 104S66 174 66 116c0-54 36-96 94-96Z" fill="${R}"/>${shine("M98 108q4-36 38-48")}`],
  kupu: ["Kupu-kupu", `<path d="M160 150C130 60 40 24 24 74c-10 50 22 98 70 102-46 10-48 60-22 80 34 22 76-28 88-86ZM160 150c30-90 120-126 136-76 10 50-22 98-70 102 46 10 48 60 22 80-34 22-76-28-88-86Z" fill="${B}"/><circle cx="82" cy="102" r="20" fill="${W}"/><circle cx="238" cy="102" r="20" fill="${W}"/><circle cx="98" cy="222" r="14" fill="${P}"/><circle cx="222" cy="222" r="14" fill="${P}"/><path d="M152 108q-8-44-34-56M168 108q8-44 34-56" fill="none"/><rect x="146" y="104" width="28" height="140" rx="14" fill="${K}"/>`],
  planet: ["Planet", `<circle cx="160" cy="160" r="96" fill="${O}"/><path d="M76 122q80 24 166-14M70 194q80 24 176 8" fill="none" stroke="#FDBA74" stroke-width="14"/><circle cx="160" cy="160" r="96" fill="none"/><path d="M72 184c-46 32-66 58-54 70 24 24 124-22 196-94s118-144 94-168c-6-6-34 2-68 24 22 0 34 2 36 8 6 18-34 66-92 114S58 242 46 228c-4-6 4-22 26-44Z" transform="translate(0 38)" fill="${P}"/>`],
  boba: ["Boba", `<path d="M176 92 200 14h24l-22 78Z" fill="${R}"/><path d="M74 104h172l-22 176q-2 16-18 16h-92q-16 0-18-16Z" fill="#FDBA74"/><path d="M80 150h160l-6 48q-74 22-148 0Z" fill="#FED7AA" stroke="none"/><path d="M74 104h172l-22 176q-2 16-18 16h-92q-16 0-18-16Z" fill="none"/><rect x="56" y="82" width="208" height="34" rx="14" fill="${W}"/><g fill="${K}" stroke="none"><circle cx="122" cy="272" r="13"/><circle cx="154" cy="276" r="13"/><circle cx="186" cy="272" r="13"/><circle cx="138" cy="248" r="13"/><circle cx="172" cy="250" r="13"/></g>${face(160, 182, 0.8)}`],
  donat: ["Donat", `<circle cx="160" cy="160" r="132" fill="#FDBA74"/><path d="M160 40c74 0 118 48 118 116 0 22-18 30-32 18-14 34-30 14-42 40-18 34-42 8-58 34-20 20-38-6-50-22-26 6-54-28-54-70C42 88 86 40 160 40Z" fill="${P}"/><circle cx="160" cy="154" r="40" fill="${W}"/><path d="M96 96l16 14M150 70l20-2M218 92l-10 18M76 154l18-6M232 146l14 10M108 200l12-14" fill="none" stroke-width="12" stroke="${I}"/><path d="M128 78l-4 16M194 68l10 10M72 122l14 6M240 122l-14 4M196 212l-12-10" fill="none" stroke-width="12" stroke="${Y}"/>`],
};

const wrap = (art, box, size, edge) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" viewBox="${box}"><style>.o *{fill:#fff!important;stroke:#fff!important;stroke-width:${edge}px!important}.o [fill=none]{fill:none!important}</style><g stroke-linecap="round" stroke-linejoin="round" stroke="${K}" stroke-width="${size}"><g class="o">${art}</g>${art}</g></svg>`;
const uri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const make = (ids) => ids.map((id) => ({ id, label: ART[id][0], src: uri(wrap(ART[id][1], "-16 -16 352 352", 9, 32)) }));
const maskot = POSES.map((p) => ({ id: `maskot-${p.id}`, label: `Maskot ${p.label.toLowerCase()}`, src: uri(wrap(mascotArt(p.id), "10 -60 620 620", 10, 50)) }));

export const STICKER_GROUPS = [
  { label: "Properti", items: make(["mahkota", "kacamata", "kacahati", "topipesta", "pita", "kumis", "telinga", "mahkotabunga", "kelinci", "toga", "koboi", "headphone", "kacabulat", "peci", "halo", "dasi"]) },
  { label: "Kata", items: make(["lesgo", "wkwk", "gemes", "bestie", "bucin", "hbd", "sah", "ciee", "gaskeun", "mantap", "slay", "cakep", "santuy", "kangen", "gokil", "lulus", "omg", "yeay", "gabut", "tahun"]) },
  { label: "Maskot", items: maskot },
  { label: "Makanan", items: make(["boba", "donat", "ceri", "eskrim", "pizza", "semangka", "stroberi", "burger", "mie", "kopi", "onigiri", "telur", "popcorn"]) },
  { label: "Hiasan", items: make(["hati", "bintang", "kilau", "bunga", "petir", "api", "pelangi", "kamera", "kaset", "balon", "kupu", "planet", "awan", "matahari", "bulan", "disko", "roket", "hantu", "jamur", "kado", "kue", "cincin", "permata", "kecup"]) },
];

const byId = new Map(STICKER_GROUPS.flatMap((g) => g.items).map((s) => [s.id, s]));
export const getSticker = (id) => byId.get(id);

/** Hiasan template: di sudut slot supaya tidak menutupi wajah. */
export function decorStickers(t) {
  const size = Math.min(t.width, t.height) * 0.25;
  const inset = size * 0.45;
  const fit = (v, max) => Math.max(inset, Math.min(max - inset, v));
  const spots = t.layout.flatMap((s, i) => {
    const l = s.x + size * 0.15, r = s.x + s.w - size * 0.15, top = s.y + size * 0.15, low = s.y + s.h - size * 0.15;
    if (t.slots === 1) return [[l, top], [r, low], [r, top], [l, low]];
    const pair = i % 2 ? [[l, low], [r, top]] : [[r, low], [l, top]];
    return t.slots < 4 ? pair : pair.slice(0, 1);
  });
  return spots.map(([x, y], i) => ({ id: t.decor[i % t.decor.length], x: fit(x, t.width), y: fit(y, t.height), size, rot: [10, -12, 8, -8][i % 4] }));
}
