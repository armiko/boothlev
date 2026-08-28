# Application Flow

```mermaid
graph TD
    A[Landing Page] --> B[Choose Template]
    B --> C[Choose Photo Source]
    
    C -->|Upload from Gallery| E[Simple Editor]
    C -->|Use Camera| D[Photobooth Mode]
    
    D --> D1[Capture Photo 1: 3..2..1.. Flash!]
    D1 --> D2[Capture Photo 2: 3..2..1.. Flash!]
    D2 --> D3[Review Photos]
    
    D3 -->|Retake| D
    D3 -->|Continue| E
    
    E --> F[Real-time Preview & CSS Filters]
    F --> G[Download High-Res PNG]
    F --> I[QR Code Sharing]
    
    G --> J((END))
```

## Detailed Steps

1. **Choose Template:** User views the list of templates along with the number of photo slots.
2. **Choose Photo Source:**
   - **Upload:** User selects a file from their device.
   - **Camera:** Requests camera access permission via WebRTC.
3. **Photobooth Mode (Camera):**
   - An authentic photobooth experience accompanied by 8-bit arcade music.
   - Automatic timer (3s) for each frame.
   - Flash animation and shutter sound for every capture.
4. **Custom Waifu Upload & AI Background Removal (Standalone Backend)**
   - User can click the "Upload Photo to AI" button on the Editor page.
   - Frontend sends the photo via a `FormData` POST request with an `x-api-key` authentication header to the external `backend` API (e.g., `http://localhost:4000/api/remove-bg`).
   - The `backend` server uses the *transformers.js* ML model (`briaai/RMBG-1.4`) and `sharp` to remove the background without overloading the user's device.
   - The server returns a transparent PNG image.
   - Frontend renders the image as a sticker (Type: `image`) on the canvas. This sticker can be rotated, resized, and moved.
5. **Review Photos:**
   - User views the captured photos.
   - Options available to retake a specific photo or retake all.
6. **Editor:**
   - User can drag, zoom, rotate, and flip each photo to fit perfectly into the template slots.
   - User can apply custom visual filters (B&W, Sepia, Brutal) to all photos.
7. **Preview:**
   - The final result is displayed with the template frame/overlay in real-time.
8. **Download Result:**
   - Renders the combined HTML (photos + template + stickers) into a high-resolution PNG image.
   - Displays a QR Code Modal to temporarily upload the image to the backend so it can be downloaded via a mobile phone.
