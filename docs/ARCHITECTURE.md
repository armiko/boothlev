# Architecture & Directory Structure

## Core Architecture
The **Frontend (Next.js)** is a static site that does everything on the device: camera, editing, rendering, and AI background removal. An optional **QR Backend (Node.js)** temporarily holds encrypted files so guests can fetch a result on their phone. It cannot read them.

## Technology Stack

- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS, neo-brutalism design language
- **State Management**: Zustand, persisted to IndexedDB (`idb-keyval`)
- **Rendering**: Canvas 2D (`src/lib/render.js`), shared by preview, PNG, GIF, and print
- **Deployment**: Static Export (`output: "export"`) optimized for Nginx/Vercel
- **On-device AI**: `onnxruntime-web` (WASM) in a worker, MODNet model at `frontend/public/ai`
- **QR Backend (optional)**: Node.js + Express (Standalone at `backend`)

1. **Camera Feed:** Uses `navigator.mediaDevices.getUserMedia()` integrated directly into the `/booth` page.
2. **Document:** One plain object (`doc` in `src/store/useStore.js`) describes a result: shots, slot placements, filter, frame, caption, and stickers. Undo and redo keep snapshots of it.
3. **Editor:** `EditorCanvas.jsx` draws `doc` on a canvas and places transparent, focusable elements on top for drag, pinch, rotate, and keyboard control.
4. **Filters:** `src/lib/filters.js` defines each filter once. The camera preview uses the CSS form, the canvas uses the equivalent color matrices, because `ctx.filter` is not available in every Safari version.
5. **Motion:** The booth keeps the last 10 low-res frames before each shot. `src/lib/output.js` renders them through the same renderer into a GIF.
6. **Auto Save:** The session and the album live in IndexedDB, because photos exceed the localStorage quota.
7. **Event mode:** `/acara` reuses the booth stage and result panel, and never writes guest photos to the editor session.
8. **Background removal:** `src/lib/cutout.worker.js` runs MODNet in a worker. The model is cached with the Cache API after the first use.
9. **Encrypted sharing:** `src/lib/share.js` encrypts the file with a random AES-GCM key and uploads only the ciphertext. The QR points to `/terima.html#<id>.<key>`, which downloads and decrypts on the phone. Browsers do not send the part after `#` to servers.
10. **Drawing and custom frames:** strokes are stored as points in template units (`src/lib/strokes.js`). A custom frame is a transparent PNG drawn above the photos and below stickers and strokes (`src/lib/frame.js`).
11. **Online rooms:** `/bareng#<id>.<key>` joins a room of up to 4 people.
    - `backend/rooms.js` relays binary messages under `/api/room/<id>`. Everything is AES-GCM encrypted in the browser, so the server only sees sender, target, and size. Only the clock sync is plain text.
    - `src/lib/room.js` runs a WebRTC mesh. If a pair cannot connect within 9 seconds, it falls back to small encrypted JPEG frames through the server, without audio.
    - The member with the lowest number is the host. The host sends one start time in server time, and every device takes its own full-resolution photo at that moment, then sends it to the others.
    - Photos are never merged. `getTemplate("strip-3~3")` returns the photostrip widened to one column per person, so the editor, album, and print work unchanged.

## Offline Mode
- `frontend/scripts/build-sw.mjs` runs after `next build`. It lists the files in `out`, hashes them into a version, and writes `out/sw.js` from `scripts/sw.template.js`.
- The app shell is served cache-first, so pages always match their own chunks. A new version waits until the user accepts it or closes all tabs. One previous version is kept for tabs that still use it.
- The AI model and WASM runtime live in a separate cache (`boothlev-ai-v1`). `src/lib/offline.js` downloads them on request.
- Cached responses are re-wrapped before they are returned. Turbopack workers read their config from the URL fragment, which is lost otherwise.
- Cross-origin requests (the QR server) are never intercepted.
