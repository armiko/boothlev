"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const reason = (err) => {
  if (!window.isSecureContext) return "insecure";
  if (err?.name === "NotAllowedError" || err?.name === "SecurityError") return "denied";
  if (err?.name === "NotReadableError" || err?.name === "AbortError") return "busy";
  return "missing";
};

export function useCamera() {
  const videoRef = useRef(null);
  const [choice, setChoice] = useState({ facingMode: "user" });
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState("loading");
  const [devices, setDevices] = useState([]);
  const [rear, setRear] = useState(false);
  const [track, setTrack] = useState(null);

  useEffect(() => {
    let dead = false;
    let stream;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("no-api");
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { ...choice, width: { ideal: 1920 }, height: { ideal: 1080 } },
        });
        if (dead) return stream.getTracks().forEach((t) => t.stop());
        stream.getVideoTracks()[0].addEventListener("ended", () => !dead && setStatus("missing"));
        const v = videoRef.current;
        v.srcObject = stream;
        await v.play().catch(() => {});
        if (dead) return;
        const track = stream.getVideoTracks()[0];
        setTrack(track);
        const facing = track.getSettings().facingMode;
        setRear(facing ? facing === "environment" : /\b(back|rear|belakang|environment)\b/i.test(track.label));
        setStatus("ready");
        const list = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (!dead) setDevices(list.filter((d) => d.kind === "videoinput"));
      } catch (err) {
        if (!dead) setStatus(reason(err));
      }
    })();
    return () => {
      dead = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [choice, attempt]);

  const retry = useCallback(() => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  const next = useCallback(() => {
    const current = videoRef.current?.srcObject?.getVideoTracks()[0]?.getSettings().deviceId;
    const i = devices.findIndex((d) => d.deviceId === current);
    const d = devices[(i + 1) % devices.length];
    if (!d) return;
    setStatus("loading");
    setChoice({ deviceId: { exact: d.deviceId } });
  }, [devices]);

  return { videoRef, status, devices, rear, track, retry, next };
}

export function grabFrame(video, { mirror, maxWidth = Infinity, quality = 0.92 }) {
  const k = Math.min(1, maxWidth / video.videoWidth);
  const c = document.createElement("canvas");
  c.width = Math.round(video.videoWidth * k);
  c.height = Math.round(video.videoHeight * k);
  const ctx = c.getContext("2d");
  if (mirror) {
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", quality);
}
