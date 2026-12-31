# Product Requirements Document (PRD): Boothlev V3.0

## Overview
Boothlev is a web application that brings the authentic photobooth experience to users' devices. The core editor and image rendering run fully client-side for maximum privacy and performance, including AI background removal. An optional self-hosted backend holds encrypted files for QR sharing.

## Security & Privacy
- **Privacy-First Processing:** 
  - All standard photo editing happens on the client via Canvas API.
  - AI background removal runs in the browser with ONNX Runtime Web.
  - Files for QR Code Sharing are encrypted in the browser, and the server never receives the key. The ciphertext is temporarily stored in-memory (`Map()`), preventing file-system path traversal exploits.
- **Enterprise Grade Security:**
  - Share ID links are generated using `crypto.randomBytes(8)` to prevent ID guessing.
  - Global API Key authentication via `x-api-key` header to filter casual abuse. The key ships in the public frontend, so it is not a secret.
  - Rate Limiting implemented (max 60 req/min per IP for sharing) to prevent brute force and DOS attacks. Behind a reverse proxy, set `TRUST_PROXY` so the limit applies per visitor.
  - Uploads are capped (20 MB per file) and shared images use at most `SHARE_MEMORY_MB` (default 512); the oldest are dropped first.

## Target Audience
Users who want a quick, easy, and privacy-friendly way to create photobooth-style collages without installing an app. Photos stay on the device unless the user sends them, and QR sharing is end-to-end encrypted.

## Features (V3.0)
1. **Template Selection**
   - 19 Presets categorized into:
     - **PHOTOSTRIP:** Classic 3, Classic 4, Spaced 3, Rounded 3, Wavy 3, Deco 3
     - **4X6 / 4R:** Landscape Single, Grid 2x2, Left Focus, Triple Columns, Portrait Single, Stacked Double, Top Focus
     - **POLAROID:** Classic Square, Wide, Wavy, Deco, Double Stacked
   - Information displayed: Preview with actual shape styles (wavy, rounded, deco) and layout categories.

2. **Photo Source Selection**
   - **Upload:** Support multi-select, drag & drop, JPG, PNG, HEIC (converted on client).
   - **Camera:** Use WebRTC (`getUserMedia`) for live camera preview.

3. **Photobooth Mode (Camera)**
   - Sequential capture based on template slots.
   - Timer countdown (e.g., 3s / 5s / 10s).
   - Flash animation & shutter sound.
   - Spare shots: take more than the slot count, then pick the best.
   - Mirror toggle. Results are saved the way the preview looks.
   - Retake any single shot.

4. **Review Mode**
   - Review all captured photos.
   - Retake specific photo or retake all.

3. **Advanced Simple Editor**
   - **Upload & Crop:** Upload new photos for empty slots. Zoom, pan, rotate, and flip each photo.
   - **Drag & Drop Reordering:** Tap or drag a shot from the tray onto a slot. Placed photos swap.
   - **Delete Photo:** Remove photos from individual slots to replace them.
   - **Custom Frame Colors:** Change frame background dynamically (Neo-Brutalism palette).
   - **Themed Stickers:** Original SVG sticker set (`src/lib/stickers.js`). Each template has a matching selection, placed at slot corners with one tap.
   - **Visual Effects (Filters):** Apply Neo-brutalism inspired CSS filters (B&W, Sepia, High Contrast) dynamically to the photos.
   - **Drawing:** Four pens on top of photos, with undo.
   - **Custom Frame:** Transparent PNG in the template ratio, with a downloadable guide.
   - Real-time scaling preview matching print proportions.

6. **Export & Download / Share**
   - PNG and animated GIF export from the shared canvas renderer.
   - 4x6 inch printing, two copies per sheet for photostrips.
   - Local album in IndexedDB, grouped by event, with per-event and full ZIP download.
   - Resolution choices: 3x scaled rendering for print-ready quality.
   - **QR Code Local Sharing:** Encrypt the result, hand the ciphertext to the backend, and display a QR code so users can scan and decrypt on their phones. Hidden when no backend is configured. Gambar di server akan otomatis terhapus dalam waktu 1 Hari. URL yang dihasilkan menggunakan *Cryptographically Secure ID* dan diamankan dari eksploitasi dengan sistem pembatasan *Rate Limiting*.

7. **Event Mode**
   - Fullscreen kiosk with event name, frame, color, timer, and reset interval.
   - Guests review their shots and can retake one before the result.
   - Guests can print or send to phone, if the host allows it.
   - Returns to the start screen when idle. Exit requires a 2 second hold.

8. **Foto Bareng (online rooms)**
   - 2 to 4 people join through a link or QR, without an account.
   - Live video and audio, with an encrypted image fallback when a direct connection is blocked.
   - Synchronized countdown. Each person gets their own column, never a shared photo slot.
   - The host can retake one pose. If the host leaves, the next person becomes host.
   - Hidden when no backend is configured.

## Non-Functional Requirements
- **Responsive:** Must be comfortable to use on mobile phones.
- **Offline:** Installable. Everything except QR sharing and online rooms works without a connection after the first visit.
- **Auto Save:** Uses IndexedDB so state is preserved if the page is accidentally refreshed.
- **High-Quality Rendering:** Preview is low-res for performance, final export is high-res (e.g., 300 DPI).
- **Design Aesthetic:** Neo-Brutalism (Inspired by Poketo.id). Features thick borders, stark contrasts, heavy use of Archivo Black font, sharp shadows, and classic photobooth styling for templates.
