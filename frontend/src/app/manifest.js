export const dynamic = "force-static";

export default function manifest() {
  return {
    id: "/",
    name: "Boothlev",
    short_name: "Boothlev",
    description: "Photobooth di browser: jepret, hias, cetak. Bisa dipakai tanpa internet.",
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FDE047",
    theme_color: "#FDE047",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Mulai foto", url: "/templates" },
      { name: "Mode Acara", url: "/acara" },
    ],
  };
}
