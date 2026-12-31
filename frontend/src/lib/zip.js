// ZIP tanpa kompresi: PNG sudah terkompresi. Blob dipakai langsung sebagai potongan,
// jadi ratusan foto acara tidak perlu dimuat ke memori sekaligus.
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
const crc32 = (bytes) => {
  let c = -1;
  for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};

const LIMIT = 0xffffffff;
const UTF8 = 0x0800;

const record = (size, fields) => {
  const v = new DataView(new ArrayBuffer(size));
  let at = 0;
  for (const [bytes, value] of fields) {
    if (bytes === 4) v.setUint32(at, value, true);
    else v.setUint16(at, value, true);
    at += bytes;
  }
  return v.buffer;
};

/** files: [{ path, blob, date }] */
export async function makeZip(files, onProgress) {
  const parts = [];
  const central = [];
  let offset = 0;
  let centralSize = 0;
  if (files.length > 65535) throw new Error("Terlalu banyak foto untuk satu ZIP.");
  for (const [i, { path, blob, date }] of files.entries()) {
    const name = new TextEncoder().encode(path);
    const d = new Date(date);
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const day = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const crc = crc32(new Uint8Array(await blob.arrayBuffer()));
    const shared = [[2, 20], [2, UTF8], [2, 0], [2, time], [2, day], [4, crc], [4, blob.size], [4, blob.size], [2, name.length], [2, 0]];
    parts.push(record(30, [[4, 0x04034b50], ...shared]), name, blob);
    central.push(record(46, [[4, 0x02014b50], [2, 20], ...shared, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), name);
    offset += 30 + name.length + blob.size;
    centralSize += 46 + name.length;
    if (offset + centralSize > LIMIT) throw new Error("Album lebih dari 4 GB. Download per acara, atau hapus sebagian dulu.");
    onProgress?.((i + 1) / files.length);
  }
  const end = record(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, centralSize], [4, offset], [2, 0]]);
  return new Blob([...parts, ...central, end], { type: "application/zip" });
}
