export const templates = [
  // --- PHOTOSTRIP CATEGORY ---
  {
    id: "strip-4-slim",
    category: "PHOTOSTRIP",
    name: "Slim 4 Strip",
    description: "4 photos, true 2x6 inch ratio",
    width: 600, height: 1800, slots: 4,
    frameColor: "#F9A8D4", textColor: "#111111", slotShape: "square",
    layout: [
      { x: 40, y: 40, w: 520, h: 365 },
      { x: 40, y: 430, w: 520, h: 365 },
      { x: 40, y: 820, w: 520, h: 365 },
      { x: 40, y: 1210, w: 520, h: 365 }
    ],
    decor: ["hati", "bintang", "lesgo", "kilau"]
  },
  {
    id: "strip-3",
    category: "PHOTOSTRIP",
    name: "Classic 3 Strip",
    description: "3 vertical photos",
    width: 600, height: 1500, slots: 3,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "square",
    layout: [
      { x: 50, y: 50, w: 500, h: 350 },
      { x: 50, y: 450, w: 500, h: 350 },
      { x: 50, y: 850, w: 500, h: 350 }
    ],
    decor: ["petir", "lesgo", "kilau", "maskot-cool", "kaset", "bintang"]
  },
  {
    id: "strip-4",
    category: "PHOTOSTRIP",
    name: "Classic 4 Strip",
    description: "4 vertical photos",
    width: 600, height: 1900, slots: 4,
    frameColor: "#FFFFFF", textColor: "#111111", slotShape: "square",
    layout: [
      { x: 50, y: 50, w: 500, h: 350 },
      { x: 50, y: 450, w: 500, h: 350 },
      { x: 50, y: 850, w: 500, h: 350 },
      { x: 50, y: 1250, w: 500, h: 350 }
    ],
    decor: ["api", "wkwk", "bintang", "petir"]
  },
  {
    id: "strip-3-spaced",
    category: "PHOTOSTRIP",
    name: "Spaced 3 Strip",
    description: "3 photos with wide gaps",
    width: 600, height: 1800, slots: 3,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "square",
    layout: [
      { x: 50, y: 50, w: 500, h: 400 },
      { x: 50, y: 550, w: 500, h: 400 },
      { x: 50, y: 1050, w: 500, h: 400 }
    ],
    decor: ["planet", "kilau", "bintang", "petir", "lesgo", "planet"]
  },
  {
    id: "strip-3-rounded",
    category: "PHOTOSTRIP",
    name: "Rounded 3 Strip",
    description: "3 rounded photos",
    width: 600, height: 1500, slots: 3,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "rounded",
    layout: [
      { x: 50, y: 50, w: 500, h: 350 },
      { x: 50, y: 450, w: 500, h: 350 },
      { x: 50, y: 850, w: 500, h: 350 }
    ],
    decor: ["balon", "pita", "bintang", "maskot-senyum", "hati", "pelangi"]
  },
  {
    id: "strip-3-wavy",
    category: "PHOTOSTRIP",
    name: "Wavy 3 Strip",
    description: "3 wavy vertical photos",
    width: 600, height: 1500, slots: 3,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "wavy",
    layout: [
      { x: 50, y: 50, w: 500, h: 350 },
      { x: 50, y: 450, w: 500, h: 350 },
      { x: 50, y: 850, w: 500, h: 350 }
    ],
    decor: ["bunga", "kupu", "ceri", "maskot-peace", "bunga", "kilau"]
  },
  {
    id: "strip-3-deco",
    category: "PHOTOSTRIP",
    name: "Deco 3 Strip",
    description: "3 decorative frames",
    width: 600, height: 1500, slots: 3,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "deco",
    layout: [
      { x: 50, y: 50, w: 500, h: 350 },
      { x: 50, y: 450, w: 500, h: 350 },
      { x: 50, y: 850, w: 500, h: 350 }
    ],
    decor: ["mahkota", "kilau", "pita", "hati", "bestie", "bintang"]
  },

  // --- 4X6 / 4R CATEGORY ---
  {
    id: "4r-single-h",
    category: "4X6 / 4R",
    name: "Landscape Single",
    description: "1 large horizontal",
    width: 1200, height: 800, slots: 1,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "square",
    layout: [{ x: 50, y: 50, w: 1100, h: 600 }],
    decor: ["pelangi", "maskot-kaget", "bintang", "boba"]
  },
  {
    id: "4r-grid-4",
    category: "4X6 / 4R",
    name: "Grid 2x2",
    description: "4 equal slots",
    width: 1200, height: 800, slots: 4,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "square",
    layout: [
      { x: 50, y: 50, w: 525, h: 275 },
      { x: 625, y: 50, w: 525, h: 275 },
      { x: 50, y: 375, w: 525, h: 275 },
      { x: 625, y: 375, w: 525, h: 275 }
    ],
    decor: ["pelangi", "bunga", "petir", "kilau"]
  },
  {
    id: "4r-left-large",
    category: "4X6 / 4R",
    name: "Left Focus",
    description: "1 large left, 2 right",
    width: 1200, height: 800, slots: 3,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "square",
    layout: [
      { x: 50, y: 50, w: 700, h: 600 },
      { x: 800, y: 50, w: 350, h: 275 },
      { x: 800, y: 375, w: 350, h: 275 }
    ],
    decor: ["petir", "kaset", "bintang", "maskot-cool", "wkwk", "api"]
  },
  {
    id: "4r-single-v",
    category: "4X6 / 4R",
    name: "Portrait Single",
    description: "1 large vertical",
    width: 800, height: 1200, slots: 1,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "square",
    layout: [{ x: 50, y: 50, w: 700, h: 900 }],
    decor: ["lesgo", "api", "kaset", "petir"]
  },
  {
    id: "4r-2-stacked",
    category: "4X6 / 4R",
    name: "Stacked Double",
    description: "2 horizontal slots",
    width: 800, height: 1200, slots: 2,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "square",
    layout: [
      { x: 50, y: 50, w: 700, h: 425 },
      { x: 50, y: 525, w: 700, h: 425 }
    ],
    decor: ["boba", "donat", "ceri", "gemes"]
  },

  // --- POLAROID CATEGORY ---
  {
    id: "polaroid-sq",
    category: "POLAROID",
    name: "Classic Polaroid",
    description: "1 square slot",
    width: 800, height: 1000, slots: 1,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "square",
    layout: [{ x: 50, y: 50, w: 700, h: 700 }],
    decor: ["kaset", "kamera", "kilau", "hati"]
  },
  {
    id: "polaroid-h",
    category: "POLAROID",
    name: "Wide Polaroid",
    description: "1 horizontal slot",
    width: 800, height: 1000, slots: 1,
    frameColor: "#FFFFFF", textColor: "#111111", slotShape: "square",
    layout: [{ x: 50, y: 50, w: 700, h: 500 }],
    decor: ["kamera", "bintang", "kaset", "maskot-cool"]
  },
  {
    id: "polaroid-wavy",
    category: "POLAROID",
    name: "Wavy Polaroid",
    description: "1 wavy slot",
    width: 800, height: 1000, slots: 1,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "wavy",
    layout: [{ x: 50, y: 50, w: 700, h: 700 }],
    decor: ["ceri", "donat", "bunga", "kupu"]
  },
  {
    id: "polaroid-deco",
    category: "POLAROID",
    name: "Deco Polaroid",
    description: "1 decorative slot",
    width: 800, height: 1000, slots: 1,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "deco",
    layout: [{ x: 50, y: 50, w: 700, h: 700 }],
    decor: ["pita", "hati", "kilau", "gemes"]
  },
  {
    id: "polaroid-2-stacked",
    category: "POLAROID",
    name: "Double Polaroid",
    description: "2 stacked slots",
    width: 800, height: 1200, slots: 2,
    frameColor: "#111111", textColor: "#FFFFFF", slotShape: "square",
    layout: [
      { x: 50, y: 50, w: 700, h: 450 },
      { x: 50, y: 550, w: 700, h: 450 }
    ],
    decor: ["planet", "kilau", "bintang", "maskot-cium"]
  },

  // --- V3: layout ala booth cetak ---
  {
    id: "4r-quad-portrait",
    category: "4X6 / 4R",
    name: "Quad Portrait",
    description: "4 portrait slots",
    width: 800, height: 1200, slots: 4,
    frameColor: "#FDE047", textColor: "#111111", slotShape: "square",
    layout: [
      { x: 40, y: 40, w: 350, h: 480 },
      { x: 410, y: 40, w: 350, h: 480 },
      { x: 40, y: 540, w: 350, h: 480 },
      { x: 410, y: 540, w: 350, h: 480 }
    ],
    decor: ["bestie", "hati", "bintang", "bunga"]
  },
  {
    id: "4r-grid-6",
    category: "4X6 / 4R",
    name: "Grid 2x3",
    description: "6 equal slots",
    width: 800, height: 1200, slots: 6,
    frameColor: "#4F46E5", textColor: "#FFFFFF", slotShape: "rounded",
    layout: [
      { x: 40, y: 40, w: 350, h: 310 },
      { x: 410, y: 40, w: 350, h: 310 },
      { x: 40, y: 370, w: 350, h: 310 },
      { x: 410, y: 370, w: 350, h: 310 },
      { x: 40, y: 700, w: 350, h: 310 },
      { x: 410, y: 700, w: 350, h: 310 }
    ],
    decor: ["bintang", "hati", "petir", "kilau", "bunga", "api"]
  }
];

export const CATEGORIES = [...new Set(templates.map((t) => t.category))];

/** Frame yang bisa dipakai Foto Bareng: tiap orang dapat satu photostrip penuh. */
export const groupTemplates = templates.filter((t) => t.category === "PHOTOSTRIP");
export const groupId = (id, people) => (people > 1 ? `${id}~${people}` : id);

const groups = new Map();
/** Photostrip dilebarkan: satu kolom per orang. Slotnya urut per orang, bukan per baris. */
function groupTemplate(base, people) {
  const id = groupId(base.id, people);
  if (!groups.has(id)) {
    groups.set(id, {
      ...base,
      id,
      base: base.id,
      name: `${base.name}, ${people} orang`,
      width: base.width * people,
      slots: base.slots * people,
      layout: Array.from({ length: people }, (_, p) => base.layout.map((s) => ({ ...s, x: s.x + p * base.width }))).flat(),
    });
  }
  return groups.get(id);
}

export const getTemplate = (id) => {
  const [base, people] = String(id ?? "").split("~");
  const t = templates.find((x) => x.id === base);
  return t && /^[2-4]$/.test(people) ? groupTemplate(t, +people) : t;
};
