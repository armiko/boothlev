// Kirim ke HP: file dienkripsi di browser, server hanya menitipkan data acak.
// Kuncinya ada setelah tanda # di link, dan bagian itu tidak pernah dikirim browser ke server.
export const DEV = process.env.NODE_ENV === "development";
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || (DEV ? "http://localhost:4000" : "")).replace(/\/+$/, "");
const TYPES = ["image/png", "image/gif"];
const AES = "AES-GCM";

/** Tanpa alamat server, tombol QR tidak ditampilkan dan sisanya tetap jalan. */
export const QR_ENABLED = API_URL !== "";

// Saat dites lewat wifi, HP harus memakai alamat komputer ini, bukan localhost.
export const apiBase = () => API_URL.replace("//localhost", `//${window.location.hostname}`);

export const toText = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const fromText = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export async function encrypt(blob) {
  const raw = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey("raw", raw, AES, false, ["encrypt"]);
  // Jenis file ikut dienkripsi, jadi server juga tidak tahu isinya foto atau GIF.
  const plain = await new Blob([new Uint8Array([TYPES.indexOf(blob.type)]), blob]).arrayBuffer();
  return { key: toText(raw), body: new Blob([iv, await crypto.subtle.encrypt({ name: AES, iv }, key, plain)]) };
}

export async function decrypt(buffer, keyText) {
  const key = await crypto.subtle.importKey("raw", fromText(keyText), AES, false, ["decrypt"]);
  const data = new Uint8Array(buffer);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: AES, iv: data.subarray(0, 12) }, key, data.subarray(12)));
  const type = TYPES[plain[0]];
  if (!type) throw new Error("type");
  return new Blob([plain.subarray(1)], { type });
}

export async function uploadForQr(blob) {
  if (!crypto.subtle) throw new Error("Kirim ke HP butuh alamat https:// atau localhost.");
  const { key, body } = await encrypt(blob);
  let res;
  try {
    res = await fetch(`${apiBase()}/api/share`, {
      method: "POST",
      headers: { "Content-Type": "application/octet-stream", "x-api-key": process.env.NEXT_PUBLIC_API_KEY || "" },
      body,
    });
  } catch {
    throw new Error("Server QR tidak bisa dihubungi. Download dulu, atau coba lagi nanti.");
  }
  if (res.status === 429) throw new Error("Terlalu banyak permintaan. Tunggu semenit lalu coba lagi.");
  if (res.status === 413) throw new Error("File ini terlalu besar untuk dikirim. Pakai Download.");
  if (!res.ok) throw new Error("Server QR menolak file ini. Coba lagi, atau pakai Download.");
  const { id } = await res.json();
  // .html supaya link tetap terbuka di hosting statis tanpa aturan rewrite
  return `${window.location.origin}/terima${DEV ? "" : ".html"}#${id}.${key}`;
}

export async function receive(hash) {
  const [, id, key] = /^#([0-9a-f]{16})\.([\w-]{22})$/.exec(hash) || [];
  if (!id || !QR_ENABLED) throw new Error("Link ini tidak lengkap. Scan ulang QR-nya.");
  if (!crypto.subtle) throw new Error("Foto ini hanya bisa dibuka lewat alamat https://.");
  let res;
  try {
    res = await fetch(`${apiBase()}/api/share/${id}`);
  } catch {
    throw new Error("Tidak bisa mengambil foto. Cek koneksi lalu muat ulang.");
  }
  if (res.status === 404) throw new Error("Foto ini sudah dihapus. Link hanya berlaku 24 jam.");
  if (!res.ok) throw new Error("Server sedang ramai. Tunggu semenit lalu muat ulang.");
  try {
    return await decrypt(await res.arrayBuffer(), key);
  } catch {
    throw new Error("Foto tidak bisa dibuka. Scan ulang QR-nya.");
  }
}
