// Ruang Foto Bareng: video langsung antarperangkat (WebRTC), sisanya lewat server sebagai data terenkripsi.
// Kunci ruang ada setelah tanda # di link undangan dan tidak pernah dikirim ke server.
import { API_URL, DEV, apiBase, fromText, toText } from "@/lib/share";
import { groupTemplates } from "@/lib/templates";

export const ROOMS_ENABLED = API_URL !== "";
export const MAX_PEOPLE = 4;

const STUN = process.env.NEXT_PUBLIC_STUN_URL || "stun:stun.cloudflare.com:3478";
const AES = "AES-GCM";
const P2P_WAIT = 9000; // sesudah ini pakai gambar cadangan lewat server
const PHOTO_WAIT = 15000;
const GAP = 1600; // jeda setelah tiap jepretan
const isFrame = (id) => groupTemplates.some((t) => t.id === id);
const frameOf = (id) => groupTemplates.find((t) => t.id === id);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");

export const newRoom = () => ({ id: hex(8), key: toText(crypto.getRandomValues(new Uint8Array(16))) });
export const parseRoom = (hash) => {
  const [, id, key] = /^#([0-9a-f]{16})\.([\w-]{22})$/.exec(hash) || [];
  return id ? { id, key } : null;
};
export const roomLink = ({ id, key }) => `${window.location.origin}/bareng${DEV ? "" : ".html"}#${id}.${key}`;

const blobUrl = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });

const INITIAL = {
  /** idle | connecting | open | full | lost | badkey */
  link: "idle",
  me: 0,
  host: 0,
  peers: [],
  config: { templateId: "strip-4-slim", timer: 5 },
  /** lobby | shoot | wait | review */
  phase: "lobby",
  roster: [],
  slot: 0,
  count: null,
  flash: 0,
  /** Per pose: { [id peserta]: jepretan }. Foto tiap orang tidak pernah digabung. */
  shots: [],
  /** Peserta yang mendapat kolom di hasil, urut dari kiri. */
  cols: [],
  /** Nomor sendiri saat sesi foto; bisa berbeda dari `me` setelah tersambung ulang. */
  self: 0,
  missing: false,
  /** Yang lain sedang berfoto, peserta ini belum ikut. */
  watching: false,
};

export class Room {
  state = INITIAL;
  subs = new Set();
  pcs = new Map();
  wantsFrames = new Set();
  photos = new Map();
  offset = 0;
  bestRtt = Infinity;
  outbox = Promise.resolve();
  inbox = Promise.resolve();
  runId = 0;
  tries = 0;
  dead = false;

  /** grab(aspect, maxWidth, quality) mengembalikan Blob JPEG dari kamera sendiri. */
  constructor({ id, key, name, mirror, config, grab, sound }) {
    Object.assign(this, { id, keyText: key, name, mirror, grab, sound });
    if (config) this.state = { ...INITIAL, config };
  }

  subscribe = (fn) => {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  };
  getState = () => this.state;
  set(patch) {
    if (this.dead) return;
    this.state = { ...this.state, ...patch };
    this.subs.forEach((fn) => fn());
  }
  peer(id, patch) {
    this.set({ peers: this.state.peers.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  }
  get isHost() {
    return this.state.me !== 0 && this.state.me === this.state.host;
  }
  now = () => Date.now() + this.offset;

  // --- Sambungan ke server ---

  async open(tracks) {
    this.tracks = tracks;
    this.key = await crypto.subtle.importKey("raw", fromText(this.keyText), AES, false, ["encrypt", "decrypt"]);
    if (!this.dead) this.connect();
  }

  connect() {
    this.set({ link: this.tries ? "lost" : "connecting" });
    const ws = new WebSocket(`${apiBase().replace(/^http/, "ws")}/api/room/${this.id}`);
    ws.binaryType = "arraybuffer";
    this.ws = ws;
    ws.onmessage = ({ data }) => {
      if (typeof data === "string") this.control(JSON.parse(data));
      else this.inbox = this.inbox.then(() => ws === this.ws && this.receive(data)).catch((e) => console.warn("Pesan ruang dilewati:", e));
    };
    ws.onclose = (e) => {
      if (this.dead || ws !== this.ws) return;
      this.reset();
      if (e.code === 4001) return this.set({ link: "full" });
      this.tries++;
      this.set({ link: "lost" });
      this.retry = setTimeout(() => this.connect(), Math.min(10000, 800 * 2 ** this.tries));
    };
  }

  /** Semua peserta dianggap keluar; dipakai saat sambungan putus. */
  reset() {
    clearInterval(this.clock);
    clearInterval(this.frames);
    this.pcs.forEach((_, id) => this.drop(id));
    this.wantsFrames.clear();
    if (this.state.phase === "shoot" || this.state.phase === "wait") this.cancel();
    this.set({ peers: [], me: 0, host: 0 });
  }

  close() {
    this.dead = true;
    clearTimeout(this.retry);
    clearTimeout(this.waiting);
    clearInterval(this.clock);
    clearInterval(this.frames);
    this.runId++;
    this.pcs.forEach((_, id) => this.drop(id));
    this.ws?.close();
  }

  control(msg) {
    if (msg.t === "welcome") {
      this.tries = 0;
      this.bestRtt = Infinity;
      this.set({ link: "open", me: msg.id, peers: msg.peers.map((id) => ({ id })), host: Math.min(msg.id, ...msg.peers) });
      this.send({ k: "hello", name: this.name, mirror: this.mirror });
      msg.peers.forEach((id) => this.call(id, true));
      const ping = () => this.ws.readyState === 1 && this.ws.send(String(Date.now()));
      let n = 0;
      this.clock = setInterval(() => { if (n++ < 6 || n % 60 === 0) ping(); }, 500);
      this.frames = setInterval(() => this.sendFrame(), 250);
    } else if (msg.t === "join") {
      this.set({ peers: [...this.state.peers, { id: msg.id }] });
      this.send({ k: "hello", name: this.name, mirror: this.mirror }, { to: msg.id });
      if (this.isHost) this.send({ k: "config", ...this.state.config }, { to: msg.id });
      this.call(msg.id, false);
    } else if (msg.t === "leave") {
      this.drop(msg.id);
      this.wantsFrames.delete(msg.id);
      const peers = this.state.peers.filter((p) => p.id !== msg.id);
      this.set({ peers, host: Math.min(this.state.me, ...peers.map((p) => p.id)) });
      this.arrived?.();
    } else if (msg.t === "clock") {
      const rtt = Date.now() - msg.sent;
      if (rtt < this.bestRtt) {
        this.bestRtt = rtt;
        this.offset = msg.now - (msg.sent + rtt / 2);
      }
    }
  }

  send(head, { to = 0, body = null, optional = false } = {}) {
    const ws = this.ws;
    const text = new TextEncoder().encode(JSON.stringify({ ...head, from: this.state.me }));
    // Diantrekan supaya urutannya tidak tertukar oleh enkripsi yang asinkron.
    const job = this.outbox.then(async () => {
      if (ws.readyState !== 1) return;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const plain = await new Blob([new Uint8Array([text.length >> 8, text.length & 255]), text, body ?? ""]).arrayBuffer();
      const sealed = await crypto.subtle.encrypt({ name: AES, iv }, this.key, plain);
      const out = new Uint8Array(13 + sealed.byteLength);
      out[0] = to | (optional ? 128 : 0);
      out.set(iv, 1);
      out.set(new Uint8Array(sealed), 13);
      if (ws.readyState === 1) ws.send(out);
    });
    this.outbox = job.catch((e) => console.warn("Gagal mengirim ke ruang:", e));
    return this.outbox;
  }

  async receive(data) {
    const raw = new Uint8Array(data);
    let plain;
    try {
      plain = new Uint8Array(await crypto.subtle.decrypt({ name: AES, iv: raw.subarray(1, 13) }, this.key, raw.subarray(13)));
    } catch {
      // Peserta lama selalu punya kunci yang benar; yang salah adalah pendatang.
      if (raw[0] < this.state.me && !this.state.peers.some((p) => p.name)) {
        this.set({ link: "badkey" });
        this.close();
      }
      return;
    }
    const n = (plain[0] << 8) | plain[1];
    const head = JSON.parse(new TextDecoder().decode(plain.subarray(2, 2 + n)));
    const from = raw[0];
    if (head.from !== from || !this.state.peers.some((p) => p.id === from)) return;
    await this.handle(from, head, plain.subarray(2 + n));
  }

  async handle(from, m, body) {
    const boss = from === this.state.host;
    if (m.k === "hello") this.peer(from, { name: String(m.name || "").slice(0, 20) || "Teman", mirror: m.mirror !== false });
    else if (m.k === "sdp" || m.k === "ice") await this.signal(from, m);
    else if (m.k === "frames") this.wantsFrames[m.on ? "add" : "delete"](from);
    else if (m.k === "frame") this.showFrame(from, new Blob([body], { type: "image/jpeg" }));
    else if (m.k === "photo") {
      this.photos.set(`${m.run}/${m.slot}/${from}`, new Blob([body], { type: "image/jpeg" }));
      this.arrived?.();
    } else if (m.k === "config" && boss && isFrame(m.templateId)) this.applyConfig(m);
    else if (m.k === "start" && boss) this.run(m);
    else if (m.k === "cancel" && boss) this.cancel();
  }

  // --- Video ---

  call(id, offer) {
    if (typeof RTCPeerConnection === "undefined") return this.askFrames(id, true);
    const pc = new RTCPeerConnection({ iceServers: [{ urls: STUN }] });
    const link = { pc, offer, stream: new MediaStream(), ice: [], restarted: false };
    this.pcs.set(id, link);
    const { video, audio } = this.tracks;
    if (offer) {
      // Jalur suara selalu dibuka, walau peserta ini tidak memakai mikrofon.
      link.video = pc.addTransceiver(video || "video", { direction: "sendrecv" }).sender;
      link.audio = pc.addTransceiver(audio || "audio", { direction: "sendrecv" }).sender;
    } else {
      if (video) link.video = pc.addTrack(video);
      if (audio) link.audio = pc.addTrack(audio);
    }
    pc.ontrack = (e) => {
      link.stream.addTrack(e.track);
      this.peer(id, { stream: link.stream });
    };
    pc.onicecandidate = (e) => e.candidate && this.send({ k: "ice", c: e.candidate.toJSON() }, { to: id });
    pc.onconnectionstatechange = () => {
      if (this.pcs.get(id) !== link) return;
      if (pc.connectionState === "connected") {
        clearTimeout(link.timer);
        this.askFrames(id, false);
        this.limit(link);
      } else if (pc.connectionState === "failed") {
        this.askFrames(id, true);
        if (offer && !link.restarted) {
          link.restarted = true;
          this.offer(id, link, true);
        }
      } else if (pc.connectionState === "disconnected") {
        clearTimeout(link.timer);
        link.timer = setTimeout(() => pc.connectionState !== "connected" && this.askFrames(id, true), 3000);
      }
    };
    link.timer = setTimeout(() => pc.connectionState !== "connected" && this.askFrames(id, true), P2P_WAIT);
    if (offer) this.offer(id, link);
  }

  async offer(id, link, iceRestart = false) {
    try {
      await link.pc.setLocalDescription(await link.pc.createOffer({ iceRestart }));
      this.send({ k: "sdp", d: { type: "offer", sdp: link.pc.localDescription.sdp } }, { to: id });
    } catch (e) {
      console.warn("Panggilan gagal:", e);
      this.askFrames(id, true);
    }
  }

  async signal(id, m) {
    const link = this.pcs.get(id);
    if (!link) return;
    const { pc } = link;
    if (m.k === "ice") {
      if (!pc.remoteDescription) link.ice.push(m.c);
      else await pc.addIceCandidate(m.c).catch(() => {});
      return;
    }
    await pc.setRemoteDescription(m.d);
    for (const c of link.ice.splice(0)) await pc.addIceCandidate(c).catch(() => {});
    if (m.d.type === "offer") {
      await pc.setLocalDescription(await pc.createAnswer());
      this.send({ k: "sdp", d: { type: "answer", sdp: pc.localDescription.sdp } }, { to: id });
    }
  }

  /** Pratinjau cukup 480p; foto aslinya dikirim terpisah dalam resolusi penuh. */
  limit({ video }) {
    if (!video?.track) return;
    const p = video.getParameters();
    if (!p.encodings?.length) return;
    const h = Math.min(video.track.getSettings().height || 480, video.track.getSettings().width || 480);
    p.encodings[0].maxBitrate = 700_000;
    p.encodings[0].scaleResolutionDownBy = Math.max(1, h / 480);
    video.setParameters(p).catch(() => {});
  }

  setVideo(track, mirror) {
    if (mirror !== this.mirror) {
      this.mirror = mirror;
      if (this.state.link === "open") this.send({ k: "hello", name: this.name, mirror });
    }
    if (!this.tracks || track === this.tracks.video) return;
    this.tracks = { ...this.tracks, video: track };
    this.pcs.forEach((link) => link.video?.replaceTrack(track).then(() => this.limit(link), () => {}));
  }

  setMic(on) {
    if (this.tracks?.audio) this.tracks.audio.enabled = on;
  }

  drop(id) {
    const link = this.pcs.get(id);
    this.pcs.delete(id);
    clearTimeout(link?.timer);
    link?.pc.close();
    const url = this.state.peers.find((p) => p.id === id)?.frame;
    if (url) URL.revokeObjectURL(url);
  }

  askFrames(id, on) {
    const p = this.state.peers.find((x) => x.id === id);
    if (!p || !!p.relay === on) return;
    this.peer(id, { relay: on });
    this.send({ k: "frames", on }, { to: id });
  }

  async sendFrame() {
    if (!this.wantsFrames.size || this.framing || this.ws.bufferedAmount > 200_000) return;
    this.framing = true;
    try {
      const blob = await this.grab(null, 320, 0.55);
      for (const id of this.wantsFrames) if (blob) this.send({ k: "frame" }, { to: id, body: blob, optional: true });
      await this.outbox;
    } finally {
      this.framing = false;
    }
  }

  showFrame(id, blob) {
    const p = this.state.peers.find((x) => x.id === id);
    if (!p?.relay) return;
    const old = p.frame;
    this.peer(id, { frame: URL.createObjectURL(blob) });
    if (old) setTimeout(() => URL.revokeObjectURL(old), 1000);
  }

  // --- Sesi foto ---

  setConfig(patch) {
    if (!this.isHost) return;
    this.applyConfig({ ...this.state.config, ...patch });
    this.send({ k: "config", ...this.state.config });
  }

  applyConfig({ templateId, timer }) {
    const changed = templateId !== this.state.config.templateId;
    this.set({ config: { templateId, timer: [3, 5, 10].includes(timer) ? timer : 5 }, ...(changed && this.state.phase === "review" ? { phase: "lobby", shots: [], cols: [] } : {}) });
  }

  /** Pemandu memulai sesi. slots: slot mana saja yang difoto, misalnya satu saja saat mengulang. */
  start(slots) {
    if (!this.isHost || this.state.phase === "shoot" || this.state.phase === "wait") return;
    const { templateId, timer } = this.state.config;
    const everyone = [this.state.me, ...this.state.peers.map((p) => p.id)].sort((a, b) => a - b);
    // Mengulang satu foto hanya untuk yang ikut sesi itu; pendatang baru menunggu sesi berikutnya.
    const same = everyone.filter((id) => this.state.roster.includes(id));
    const roster = slots && same.includes(this.state.me) ? same : everyone;
    const msg = { k: "start", run: hex(4), slots: slots ?? frameOf(templateId).layout.map((_, i) => i), roster, at: this.now() + 1200, templateId, timer };
    this.send(msg);
    this.run(msg);
  }

  stop() {
    if (!this.isHost) return;
    this.send({ k: "cancel" });
    this.cancel();
  }

  cancel() {
    this.runId++;
    this.arrived = null;
    clearTimeout(this.waiting);
    this.set({ phase: this.state.cols.length && this.state.shots.length ? "review" : "lobby", count: null, watching: false });
  }

  async run({ run, slots, roster, at, templateId, timer }) {
    const t = frameOf(templateId);
    if (!t || !Array.isArray(slots) || !Array.isArray(roster)) return;
    if (!roster.includes(this.state.me)) {
      clearTimeout(this.waiting);
      this.set({ watching: true });
      this.waiting = setTimeout(() => this.set({ watching: false }), at - this.now() + slots.length * (timer * 1000 + GAP));
      return;
    }
    const mine = ++this.runId;
    const alive = () => !this.dead && this.runId === mine;
    const retake = slots.length < t.slots;
    this.photos.clear();
    this.set({ config: { templateId, timer }, roster, phase: "shoot", slot: slots[0], count: null, missing: false, ...(retake ? {} : { shots: [], cols: [] }) });

    let due = at;
    for (const i of slots) {
      const slot = t.layout[i];
      if (!slot) continue;
      this.set({ slot: i });
      due += timer * 1000;
      for (let shown = null; ; ) {
        const left = due - this.now();
        if (left <= 0) break;
        const n = Math.ceil(left / 1000);
        if (n !== shown && n <= timer) {
          shown = n;
          this.set({ count: n });
          this.sound.beep(n === 1);
        }
        await sleep(Math.min(left, n > timer ? left - timer * 1000 + 5 : left - (n - 1) * 1000 + 5, 200));
        if (!alive()) return;
      }
      this.sound.snap();
      this.set({ count: null, flash: this.state.flash + 1 });
      const aspect = slot.w / slot.h;
      const blob = await this.grab(aspect, 1600, 0.9).catch(() => null);
      if (!alive()) return;
      if (blob) {
        this.photos.set(`${run}/${i}/${this.state.me}`, blob);
        this.send({ k: "photo", run, slot: i }, { body: blob });
      }
      due += GAP;
      await sleep(Math.max(0, due - this.now() - 200));
      if (!alive()) return;
    }

    this.set({ phase: "wait" });
    const here = () => roster.filter((id) => id === this.state.me || this.state.peers.some((p) => p.id === id));
    const complete = () => slots.every((i) => here().every((id) => this.photos.has(`${run}/${i}/${id}`)));
    if (!complete()) {
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, PHOTO_WAIT);
        this.arrived = () => { if (complete()) { clearTimeout(timer); resolve(); } };
      });
      this.arrived = null;
      if (!alive()) return;
    }
    const shots = [...this.state.shots];
    let missing = false;
    for (const i of slots) {
      shots[i] = { ...shots[i] };
      for (const id of roster) {
        const blob = this.photos.get(`${run}/${i}/${id}`);
        if (blob) shots[i][id] = { id: `shot-${crypto.randomUUID()}`, src: await blobUrl(blob), frames: [] };
        else missing = true;
      }
    }
    if (!alive()) return;
    this.photos.clear();
    const cols = retake ? this.state.cols : roster.filter((id) => shots.some((s) => s?.[id]));
    this.set({ shots, cols, missing, self: this.state.me, phase: cols.length ? "review" : "lobby" });
  }
}
