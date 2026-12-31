import { WebSocketServer } from 'ws';

// Ruang Foto Bareng. Server hanya meneruskan data yang sudah dienkripsi browser:
// kuncinya ada di link undangan setelah tanda #, jadi isinya tidak bisa dibaca di sini.
//
// Pesan biner dari peserta: [tujuan][isi acak]. Tujuan 0 = semua orang. Bit tertinggi
// menandai pesan yang boleh dilewati kalau penerimanya lambat (gambar video cadangan).
// Server mengganti byte pertama dengan nomor pengirim.

const MB = 1024 * 1024;
const MAX_PEERS = 4;
const MAX_ROOMS = 200;
const MAX_PER_IP = 16;
const MAX_MESSAGE = 4 * MB;
const RATE = 2 * MB; // rata-rata byte per detik tiap peserta
const BURST = 24 * MB;
const MAX_JOINS = 40; // percobaan masuk per IP per menit
const HEARTBEAT = 25 * 1000;
const PATH = /^\/api\/room\/([0-9a-f]{16})$/;

export function attachRooms(server, { trustProxy = 0 } = {}) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE, perMessageDeflate: false });
  const rooms = new Map();
  const online = new Map();
  let joins = new Map();
  setInterval(() => { joins = new Map(); }, 60 * 1000).unref();

  const ipOf = (req) => {
    const list = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
    return (trustProxy > 0 && list.at(-trustProxy)) || req.socket.remoteAddress;
  };

  server.on('upgrade', (req, socket, head) => {
    socket.on('error', () => {});
    const refuse = (status) => socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
    const id = PATH.exec(req.url.split('?')[0])?.[1];
    if (!id) return refuse('404 Not Found');
    const ip = ipOf(req);
    const tries = (joins.get(ip) || 0) + 1;
    joins.set(ip, tries);
    if (tries > MAX_JOINS || (online.get(ip) || 0) >= MAX_PER_IP) return refuse('429 Too Many Requests');
    if (!rooms.has(id) && rooms.size >= MAX_ROOMS) return refuse('503 Service Unavailable');
    wss.handleUpgrade(req, socket, head, (ws) => join(ws, id, ip));
  });

  function join(ws, roomId, ip) {
    ws.on('error', () => ws.terminate());
    const room = rooms.get(roomId) || { peers: new Map(), next: 1 };
    // Nomor tidak dipakai ulang, supaya pesan tidak salah alamat setelah ada yang keluar.
    if (room.peers.size >= MAX_PEERS || room.next > 127) return ws.close(4001, 'full');
    rooms.set(roomId, room);
    online.set(ip, (online.get(ip) || 0) + 1);
    const me = room.next++;
    const tell = (to, msg) => to.readyState === to.OPEN && to.send(JSON.stringify(msg));
    const others = () => [...room.peers].filter(([id]) => id !== me);

    tell(ws, { t: 'welcome', id: me, peers: [...room.peers.keys()] });
    for (const [, peer] of room.peers) tell(peer, { t: 'join', id: me });
    room.peers.set(me, ws);
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });

    let budget = BURST;
    let last = Date.now();
    ws.on('message', (data, binary) => {
      const now = Date.now();
      budget = Math.min(BURST, budget + ((now - last) / 1000) * RATE) - data.length - 200;
      last = now;
      if (budget < 0) return ws.close(4008, 'too fast');
      if (!binary) {
        // Satu-satunya pesan teks: penyamaan jam, supaya semua kamera menjepret bersamaan.
        const sent = Number(data.toString().slice(0, 20));
        return Number.isFinite(sent) ? tell(ws, { t: 'clock', sent, now }) : undefined;
      }
      if (data.length < 30) return;
      const to = data[0] & 127;
      const optional = data[0] > 127;
      data[0] = me;
      for (const [id, peer] of others()) {
        if ((to && id !== to) || peer.readyState !== peer.OPEN) continue;
        if (optional && peer.bufferedAmount > MB / 2) continue;
        if (peer.bufferedAmount > BURST) peer.terminate();
        else peer.send(data, { binary: true });
      }
    });

    ws.on('close', () => {
      room.peers.delete(me);
      const left = online.get(ip) - 1;
      if (left > 0) online.set(ip, left);
      else online.delete(ip);
      for (const [, peer] of room.peers) tell(peer, { t: 'leave', id: me });
      if (!room.peers.size) rooms.delete(roomId);
    });
  }

  setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) ws.terminate();
      else {
        ws.alive = false;
        ws.ping();
      }
    }
  }, HEARTBEAT).unref();
}
