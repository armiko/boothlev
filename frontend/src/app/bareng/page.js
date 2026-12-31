"use client";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, Check, Copy, Mic, MicOff, QrCode, RefreshCw, Share2, SwitchCamera } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import FitStrip from "@/components/FitStrip";
import { CAMERA_ERRORS, useSounds } from "@/components/booth/ShootStage";
import { useCamera } from "@/components/booth/useCamera";
import { Button } from "@/components/ui/Button";
import SoundToggle from "@/components/ui/SoundToggle";
import { useHydrated } from "@/lib/hooks";
import { useOnline } from "@/lib/offline";
import { MAX_PEOPLE, ROOMS_ENABLED, Room, newRoom, parseRoom, roomLink } from "@/lib/room";
import { getTemplate, groupId, groupTemplates } from "@/lib/templates";
import { blankDoc, placeShots, useStore } from "@/store/useStore";

const never = () => () => {};
const TIMERS = [3, 5, 10];
const GAP = 16;

/** Ukuran kotak terbesar supaya n orang muat berdampingan atau bersusun, tanpa memotong siapa pun. */
const boxWidth = (n, aspect) => {
  const fits = Array.from({ length: n }, (_, i) => {
    const cols = i + 1;
    const rows = Math.ceil(n / cols);
    return `min((100cqw - ${GAP * (cols - 1) + 2}px) / ${cols}, (100cqh - ${GAP * (rows - 1) + 2}px) / ${rows} * ${aspect})`;
  });
  return `max(${fits.join(", ")})`;
};

/** Potong bagian tengah sumber supaya memenuhi kotak tujuan. */
function cover(ctx, img, iw, ih, w, h) {
  const k = Math.max(w / iw, h / ih);
  ctx.drawImage(img, (iw - w / k) / 2, (ih - h / k) / 2, w / k, h / k, 0, 0, w, h);
}

/** Video dari MediaStream. Suara peserta lain ikut diputar di sini. */
function Live({ stream, mirror = true, muted = false, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    v.srcObject = stream;
    v.play().catch(() => {});
    // Trek suara bisa menyusul setelah gambar
    const again = () => v.play().catch(() => {});
    stream.addEventListener("addtrack", again);
    return () => stream.removeEventListener("addtrack", again);
  }, [stream]);
  return <video ref={ref} autoPlay playsInline muted={muted} className={`absolute inset-0 w-full h-full object-cover ${className}`} style={{ transform: mirror ? "scaleX(-1)" : undefined }} />;
}

function Person({ person, showName = true, small = false }) {
  const { stream, relay, frame, name, me, mirror } = person;
  const live = stream && !relay;
  return (
    <div className="absolute inset-0 bg-ink overflow-hidden">
      {stream && <Live stream={stream} muted={me} mirror={mirror} className={live ? "" : "opacity-0"} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {relay && frame && <img src={frame} alt="" className="absolute inset-0 w-full h-full object-cover" />}
      {!live && !(relay && frame) && <p className="absolute inset-0 grid place-items-center text-white font-bold text-center p-2">Menyambung…</p>}
      {showName && <p className={`absolute left-0 bottom-0 max-w-full truncate bg-white text-ink border-t-[3px] border-r-[3px] border-ink px-2 font-extrabold ${small ? "text-xs" : "py-0.5 text-sm"}`}>{me ? "Lo" : name || "Teman"}</p>}
    </div>
  );
}

function Notice({ title, text, children }) {
  return (
    <div className="min-h-dvh bg-secondary grid place-items-center p-5">
      <div className="max-w-xl grid gap-5 justify-items-start">
        <h1 className="display text-4xl md:text-6xl">{title}</h1>
        <p className="font-medium text-lg">{text}</p>
        <div className="flex flex-wrap gap-4">{children}</div>
      </div>
    </div>
  );
}

function CameraBox({ cam, stream, mirror }) {
  const err = CAMERA_ERRORS[cam.status];
  return (
    <div className="relative edge shadow-hard-lg bg-ink w-full aspect-[4/3] overflow-hidden">
      {stream && !err && <Live stream={stream} muted mirror={mirror} />}
      {cam.status === "loading" && <p className="absolute inset-0 grid place-items-center text-white text-xl font-bold">Membuka kamera…</p>}
      {err && (
        <div role="alert" className="absolute inset-0 bg-white p-5 flex flex-col justify-center items-start gap-3 overflow-y-auto">
          <h2 className="display text-2xl md:text-4xl">{err[0]}</h2>
          <p className="font-medium">{err[1]}</p>
          <Button onClick={cam.retry}>Coba lagi</Button>
        </div>
      )}
    </div>
  );
}

/** Sebelum masuk ruang: cek kamera, isi nama, dan (untuk pembuat) pilih frame. */
function Entry({ cam, stream, mirror, invited, start, busy }) {
  const saved = useStore((s) => s.booth.nick) || "";
  const setBooth = useStore((s) => s.setBooth);
  const asked = useSearchParams().get("template");
  const [name, setName] = useState(saved);
  const [templateId, setTemplateId] = useState(groupTemplates.find((t) => t.id === asked)?.id ?? "strip-4-slim");
  const online = useOnline();
  const ok = cam.status === "ready" && name.trim() && online && !busy;
  return (
    <div className="min-h-dvh grid lg:grid-cols-2">
      <div className="p-5 md:p-12 max-w-[720px] w-full justify-self-end flex flex-col justify-center">
        <Link href="/" className="inline-flex items-center gap-2 h-11 font-bold self-start"><ArrowLeft className="w-5 h-5" />Beranda</Link>
        <h1 className="display text-5xl md:text-6xl mt-4">{invited ? "Lo diajak foto bareng" : "Foto Bareng"}</h1>
        <p className="mt-4 text-lg font-medium max-w-[46ch]">
          {invited ? "Isi nama, lalu masuk. Lo bakal langsung ketemu yang lain di satu frame." : `Beda kota tetap bisa satu frame. Buat ruang, kirim link-nya, lalu jepret bareng. Maksimal ${MAX_PEOPLE} orang.`}
        </p>
        <form className="mt-8 grid gap-6" onSubmit={(e) => { e.preventDefault(); if (!ok) return; setBooth({ nick: name.trim() }); start(name.trim(), templateId); }}>
          <label className="grid gap-2 font-bold">Nama lo
            <input className="field" value={name} maxLength={20} autoComplete="nickname" placeholder="Rani" onChange={(e) => setName(e.target.value)} />
          </label>
          {!invited && (
            <label className="grid gap-2 font-bold">Frame
              <select className="field" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                {groupTemplates.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.slots} foto)</option>)}
              </select>
            </label>
          )}
          <Button type="submit" size="lg" variant="danger" disabled={!ok} className="justify-self-start">{busy ? "Izinkan mikrofon…" : invited ? "Masuk" : "Buat ruang"}<ArrowRight className="w-5 h-5" /></Button>
          {!online && <p role="alert" className="font-bold">Lagi offline. Foto Bareng butuh internet.</p>}
          <p className="text-sm font-medium text-ink/75 max-w-[56ch]">Video dan foto dienkripsi, server tidak bisa melihatnya. Sambungannya langsung antarperangkat, jadi alamat IP lo bisa terlihat oleh peserta lain. Masuk hanya dengan orang yang lo kenal.</p>
        </form>
      </div>
      <div className="bg-accent p-5 md:p-12 grid place-items-center max-lg:order-first max-lg:pb-8 lg:border-l-[3px] max-lg:border-b-[3px] border-ink">
        <div className="w-full max-w-[640px] max-lg:max-w-[340px]"><CameraBox cam={cam} stream={stream} mirror={mirror} /></div>
      </div>
    </div>
  );
}

function Invite({ url, open }) {
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState(false);
  const canShare = useSyncExternalStore(never, () => !!navigator.share, () => false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Salin link ini:", url);
    }
  };
  const share = () => navigator.share({ title: "Foto Bareng di Boothlev", text: "Yuk foto bareng di Boothlev!", url }).catch(() => {});
  return (
    <section>
      <h2 className="font-extrabold text-lg mb-3">{open ? `Ajak teman, sisa ${open} tempat` : "Ruang sudah penuh"}</h2>
      {open > 0 && (
        <>
          <div className="flex flex-wrap gap-2">
            <button className="chip" onClick={copy}>{copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}{copied ? "Tersalin" : "Salin link"}</button>
            {canShare && <button className="chip" onClick={share}><Share2 className="w-4 h-4" />Kirim link</button>}
            <button className="chip" aria-pressed={qr} onClick={() => setQr(!qr)}><QrCode className="w-4 h-4" />QR</button>
          </div>
          {qr && <div className="edge p-3 bg-white w-fit mt-4"><QRCodeSVG value={url} size={176} /></div>}
          <p className="mt-3 text-sm font-medium text-ink/75">Siapa pun yang punya link ini bisa masuk.</p>
        </>
      )}
    </section>
  );
}

function Inside({ room, cam, stream, mirror, audio, link, onLeave }) {
  const router = useRouter();
  const startDoc = useStore((s) => s.startDoc);
  const s = useSyncExternalStore(room.subscribe, room.getState, room.getState);
  const [mic, setMic] = useState(!!audio);
  const t = getTemplate(s.config.templateId);
  const host = s.me !== 0 && s.me === s.host;
  const shooting = s.phase === "shoot" || s.phase === "wait";

  const people = useMemo(
    () => [...s.peers, { id: s.me, me: true, stream, mirror }].sort((a, b) => a.id - b.id),
    [s.peers, s.me, stream, mirror],
  );
  const framed = shooting ? s.roster.map((id) => people.find((p) => p.id === id) || { id, name: "Keluar" }) : people;
  const slot = t.layout[shooting ? s.slot : 0];
  const aspect = slot.w / slot.h;
  // Satu kolom per orang, masing-masing berisi fotonya sendiri.
  const pack = useCallback((ids) => {
    const g = getTemplate(groupId(t.id, ids.length));
    const list = ids.flatMap((id) => t.layout.map((_, i) => s.shots[i]?.[id]));
    return { g, doc: blankDoc(g, { caption: "FOTO BARENG", shots: list.filter(Boolean), placements: placeShots(g, list.map((x) => x?.id)) }) };
  }, [t, s.shots]);
  const { g, doc } = useMemo(() => pack(s.cols), [pack, s.cols]);

  const toggleMic = () => {
    room.setMic(!mic);
    setMic(!mic);
  };
  const decorate = (ids) => {
    const own = pack(ids);
    startDoc(own.g.id, { shots: own.doc.shots, placements: own.doc.placements, caption: ids.length > 1 ? "FOTO BARENG" : "BOOTHLEV" });
    router.push("/editor");
  };

  if (s.link === "full") return <Notice title="Ruangnya penuh" text={`Satu ruang maksimal ${MAX_PEOPLE} orang. Minta temanmu buat ruang baru, atau tunggu ada yang keluar.`}><Button onClick={() => window.location.reload()}>Coba lagi</Button><Button variant="outline" onClick={onLeave}>Buat ruang sendiri</Button></Notice>;
  if (s.link === "badkey") return <Notice title="Link-nya tidak lengkap" text="Minta temanmu mengirim ulang link undangannya, lalu buka persis seperti yang dikirim."><Button onClick={onLeave}>Buat ruang sendiri</Button></Notice>;

  const hostName = host ? "Lo" : s.peers.find((p) => p.id === s.host)?.name || "Pemandu";
  const review = s.phase === "review";

  return (
    <div className="min-h-dvh lg:h-dvh flex flex-col lg:flex-row bg-accent">
      <div className="lg:flex-1 min-w-0 flex flex-col">
        <header className="on-dark text-white shrink-0 h-16 px-4 md:px-8 flex items-center gap-2">
          <button onClick={onLeave} className="inline-flex items-center gap-2 h-11 font-bold mr-auto"><ArrowLeft className="w-5 h-5" />Keluar</button>
          {audio ? (
            <button onClick={toggleMic} aria-pressed={mic} aria-label={mic ? "Matikan mikrofon" : "Nyalakan mikrofon"} className={`edge w-11 h-11 grid place-items-center text-ink ${mic ? "bg-white" : "bg-danger"}`}>{mic ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}</button>
          ) : <span className="font-bold text-sm">Tanpa mikrofon</span>}
          {cam.devices.length > 1 && !shooting && <button onClick={cam.next} aria-label="Ganti kamera" className="edge bg-white text-ink w-11 h-11 grid place-items-center"><SwitchCamera className="w-5 h-5" /></button>}
          <SoundToggle />
        </header>

        {review ? (
          <div className="flex-1 min-h-0 flex flex-col gap-4 px-4 md:px-8 pb-6">
            <div className="h-[56dvh] lg:h-auto lg:flex-1 min-h-0"><FitStrip t={g} doc={doc} className="edge shadow-hard-lg" /></div>
            <div className="shrink-0 flex justify-center gap-2" aria-label="Peserta">
              {people.map((p) => <div key={p.id} className="relative edge w-24 h-18 md:w-32 md:h-24"><Person person={p} small /></div>)}
            </div>
          </div>
        ) : (
          <div className="h-[52dvh] lg:h-auto lg:flex-1 min-h-0 px-4 md:px-8 pb-6 md:pb-10">
            <div className="w-full h-full grid place-items-center [container-type:size]">
              <div className="relative w-full h-full flex flex-wrap content-center justify-center" style={{ gap: GAP }}>
                {framed.map((p) => (
                  <div key={p.id} className="relative edge shrink-0" style={{ aspectRatio: aspect, width: boxWidth(framed.length, aspect) }}>
                    <Person person={p} showName={!shooting} />
                    {s.flash > 0 && <div key={`f${s.flash}`} className="flash absolute inset-0 bg-white pointer-events-none" />}
                  </div>
                ))}
                {s.count !== null && <span key={`${s.slot}-${s.count}`} aria-hidden="true" className="tick absolute inset-0 grid place-items-center display text-white text-[min(48cqh,42cqw)] [text-shadow:0_6px_24px_rgb(0_0_0/0.45)]">{s.count}</span>}
                {s.phase === "wait" && <p className="absolute inset-0 grid place-items-center bg-primary/90 text-ink display text-2xl md:text-4xl text-center p-4">Mengumpulkan foto…</p>}
              </div>
            </div>
          </div>
        )}
        <p className="sr-only" aria-live="assertive">{s.count ?? ""}</p>
      </div>

      <aside className="lg:w-[400px] shrink-0 bg-white border-t-[3px] lg:border-t-0 lg:border-l-[3px] border-ink p-5 md:p-7 flex flex-col gap-7 lg:overflow-y-auto max-lg:flex-1">
        {(s.link === "lost" || s.link === "connecting" || s.link === "idle") && <p role="status" className="edge bg-primary p-3 font-bold">{s.link === "lost" ? "Sambungan putus. Mencoba lagi…" : "Masuk ke ruang…"}</p>}
        {cam.status !== "ready" && cam.status !== "loading" && <p role="alert" className="edge bg-danger p-3 font-bold">{CAMERA_ERRORS[cam.status]?.[0]}. <button className="underline" onClick={cam.retry}>Coba lagi</button></p>}

        {review ? (
          <>
            <div>
              <h1 className="display text-4xl">Fotonya jadi!</h1>
              <p className="mt-3 font-medium">{host ? "Ketuk pose untuk mengulangnya bareng-bareng." : `Mau ada yang diulang? Minta ${hostName}.`} Kalau sudah oke, hias strip semua orang atau punya lo saja.</p>
              {s.missing && <p role="status" className="mt-3 edge bg-primary p-3 font-bold">Ada foto yang tidak sampai, jadi kotaknya kosong.</p>}
            </div>
            <ul className="grid grid-cols-2 gap-3">
              {t.layout.map((_, i) => s.shots[i] && (
                <li key={i} className={s.cols.length > 2 ? "col-span-2" : ""}>
                  <button disabled={!host} onClick={() => room.start([i])} aria-label={`Ulang pose ${i + 1}`} className="edge block w-full bg-white enabled:hover:bg-primary transition-colors">
                    <span className="flex gap-1 p-1">
                      {s.cols.map((id) => s.shots[i][id]
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img key={id} src={s.shots[i][id].src} alt="" className="block flex-1 min-w-0" style={{ aspectRatio: aspect }} />
                        : <span key={id} className="flex-1 bg-ink/20" style={{ aspectRatio: aspect }} />)}
                    </span>
                    {host && <span className="flex items-center justify-center gap-2 h-10 border-t-[3px] border-ink font-extrabold text-sm"><RefreshCw className="w-4 h-4" />Ulang</span>}
                  </button>
                </li>
              ))}
            </ul>
            <div className="grid gap-4">
              <Button size="lg" variant="danger" onClick={() => decorate(s.cols)}>{s.cols.length > 1 ? "Hias semua" : "Hias foto"}<ArrowRight className="w-5 h-5" /></Button>
              {s.cols.length > 1 && s.cols.includes(s.self) && <Button size="lg" onClick={() => decorate([s.self])}>Strip gue saja</Button>}
              {host && <Button size="lg" variant="outline" onClick={() => room.start()}>Ulang semua</Button>}
            </div>
            <p className="text-sm font-medium text-ink/75">Menghias foto berarti keluar dari ruang ini. Yang lain tetap di dalam dan punya fotonya masing-masing.</p>
          </>
        ) : shooting ? (
          <div className="grid gap-5 justify-items-start">
            <h1 className="display text-4xl">{s.phase === "wait" ? "Sip!" : `Pose ${s.slot + 1} dari ${t.slots}`}</h1>
            <p className="font-medium">Lihat ke kamera. Tiap orang dapat kotak fotonya sendiri.</p>
            {host && s.phase === "shoot" && <Button variant="outline" onClick={() => room.stop()}>Berhenti</Button>}
          </div>
        ) : (
          <>
            {s.watching && <p role="status" className="edge bg-primary p-3 font-bold">Yang lain sedang berfoto. Lo ikut di sesi berikutnya.</p>}
            <Invite url={link} open={MAX_PEOPLE - people.length} />
            <section>
              <h2 className="font-extrabold text-lg mb-2">Di ruang ini</h2>
              <ul className="font-medium">
                {people.map((p) => <li key={p.id} className="py-1.5">{p.me ? "Lo" : p.name || "Sedang masuk…"}{p.id === s.host && s.host ? ", pemandu" : ""}{p.relay ? ", video hemat tanpa suara" : ""}</li>)}
              </ul>
            </section>
            {host ? (
              <section className={`grid gap-4 ${people.length > 1 ? "max-lg:order-first" : ""}`}>
                <div className="grid grid-cols-[1fr_auto] gap-3">
                  <label className="grid gap-2 font-bold">Frame
                    <select className="field" value={t.id} onChange={(e) => room.setConfig({ templateId: e.target.value })}>
                      {groupTemplates.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.slots} foto)</option>)}
                    </select>
                  </label>
                  <label className="grid gap-2 font-bold">Timer
                    <select className="field" value={s.config.timer} onChange={(e) => room.setConfig({ timer: +e.target.value })}>{TIMERS.map((n) => <option key={n} value={n}>{n} detik</option>)}</select>
                  </label>
                </div>
                <Button size="lg" variant="danger" disabled={people.length < 2 || s.link !== "open" || cam.status !== "ready"} onClick={() => room.start()}><Camera className="w-6 h-6" />{people.length < 2 ? "Tunggu teman masuk" : "Mulai foto"}</Button>
              </section>
            ) : (
              <p className="font-medium text-lg"><strong className="font-extrabold">{t.name}</strong>, {t.slots} foto, {s.config.timer} detik per pose. {hostName} yang memulai, jadi siap-siap berpose.</p>
            )}
          </>
        )}
      </aside>
    </div>
  );
}

function Together() {
  const [invited] = useState(() => parseRoom(window.location.hash));
  // Dicek sekali saja: setelah ruang dibuat, alamatnya ikut berisi link undangan.
  const [broken] = useState(() => !invited && window.location.hash.length > 1);
  const cam = useCamera();
  const { videoRef, track, rear } = cam;
  const mirror = useStore((s) => s.booth.mirror) && !rear;
  const sound = useSounds();
  const [room, setRoom] = useState(null);
  const [audio, setAudio] = useState(null);
  const [busy, setBusy] = useState(false);
  const stream = useMemo(() => track && new MediaStream([track]), [track]);

  // Kamera sendiri dipotong sesuai kotaknya, lalu dikirim sebagai foto beresolusi penuh.
  const grab = useCallback(async (aspect, maxWidth, quality) => {
    const v = videoRef.current;
    if (!v?.videoWidth) return null;
    const a = aspect ?? v.videoWidth / v.videoHeight;
    const w = Math.min(maxWidth, v.videoWidth, v.videoHeight * a);
    const c = document.createElement("canvas");
    c.width = Math.round(w);
    c.height = Math.round(w / a);
    const ctx = c.getContext("2d");
    if (mirror) {
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    cover(ctx, v, v.videoWidth, v.videoHeight, c.width, c.height);
    return new Promise((r) => c.toBlob(r, "image/jpeg", quality));
  }, [videoRef, mirror]);

  const latest = useRef({ grab, sound });
  useEffect(() => { latest.current = { grab, sound }; });
  useEffect(() => { if (track) room?.setVideo(track, mirror); }, [room, track, mirror]);
  useEffect(() => () => { room?.close(); }, [room]);
  useEffect(() => () => { audio?.stop(); }, [audio]);
  useEffect(() => {
    const reload = () => window.location.reload();
    window.addEventListener("hashchange", reload);
    return () => window.removeEventListener("hashchange", reload);
  }, []);
  useEffect(() => {
    if (!room) return;
    let lock;
    navigator.wakeLock?.request("screen").then((l) => { lock = l; }, () => {});
    return () => { lock?.release().catch(() => {}); };
  }, [room]);

  const start = async (name, templateId) => {
    setBusy(true);
    const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then((m) => m.getAudioTracks()[0], () => null);
    const id = invited || newRoom();
    if (!invited) window.history.replaceState(null, "", `${window.location.pathname}#${id.id}.${id.key}`);
    const r = new Room({
      ...id,
      name,
      mirror,
      config: invited ? undefined : { templateId, timer: 5 },
      grab: (...a) => latest.current.grab(...a),
      sound: { beep: (x) => latest.current.sound.beep(x), snap: () => latest.current.sound.snap() },
    });
    setAudio(mic);
    setRoom(r);
    setBusy(false);
    r.open({ video: track, audio: mic }).catch((e) => console.warn("Ruang gagal dibuka:", e));
  };
  const leave = () => window.location.assign(window.location.pathname);

  if (broken) return <Notice title="Link-nya tidak lengkap" text="Minta temanmu mengirim ulang link undangannya."><Button onClick={leave}>Buat ruang sendiri</Button></Notice>;
  return (
    <>
      {/* Sumber jepretan. Dipisah dari pratinjau supaya tetap hidup saat tampilan berganti. */}
      <video ref={videoRef} autoPlay playsInline muted aria-hidden="true" className="fixed top-0 left-0 w-px h-px opacity-0 pointer-events-none" />
      {room
        ? <Inside room={room} cam={cam} stream={stream} mirror={mirror} audio={audio} link={roomLink({ id: room.id, key: room.keyText })} onLeave={leave} />
        : <Entry cam={cam} stream={stream} mirror={mirror} invited={!!invited} start={start} busy={busy} />}
    </>
  );
}

function Ready() {
  const hydrated = useHydrated();
  const supported = useSyncExternalStore(never, () => !!window.crypto?.subtle && "WebSocket" in window, () => true);
  if (!hydrated) return <div className="h-dvh bg-accent" />;
  if (!ROOMS_ENABLED) return <Notice title="Belum tersedia" text="Foto Bareng butuh server, dan situs ini belum memasangnya."><Button href="/templates">Foto sendiri</Button></Notice>;
  if (!supported) return <Notice title="Butuh koneksi HTTPS" text="Foto Bareng hanya jalan di alamat https:// atau localhost."><Button href="/templates">Foto sendiri</Button></Notice>;
  return <Together />;
}

export default function TogetherPage() {
  return (
    <Suspense fallback={<div className="h-dvh bg-accent" />}>
      <Ready />
    </Suspense>
  );
}
