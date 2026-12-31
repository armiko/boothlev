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
    F --> G[Download PNG or GIF]
    F --> I[QR Code Sharing]
    F --> K[Print 4x6]
    F --> L[Saved to Album]
    
    G --> J((END))
```

## Detailed Steps

1. **Choose Template:** User views the list of templates along with the number of photo slots.
2. **Choose Photo Source:**
   - **Upload:** User selects a file from their device.
   - **Camera:** Requests camera access permission via WebRTC.
   - **Bareng teman:** Creates an online room and an invite link. Up to 4 people see each other, the host starts, and all cameras shoot together. Each person gets a strip, then decorates all strips or only their own.
3. **Photobooth Mode (Camera):**
   - Takes the slot count plus 0, 2, or 4 spare shots.
   - Timer of 3, 5, or 10 seconds for each shot.
   - Flash animation and shutter sound for every capture.
4. **Custom Waifu Upload & AI Background Removal (on device)**
   - User picks an image in the Stiker tab with "Hapus background" on.
   - A worker loads the MODNet model from `/ai/modnet.onnx` and computes the alpha mask. The image never leaves the device.
   - User touches up the mask, then the cutout becomes a sticker that can be rotated, resized, and moved.
5. **Review Photos:**
   - User picks which shots go into the frame and in what order.
   - Options available to retake a specific photo or retake all.
6. **Editor:**
   - User can drag, zoom, rotate, and flip each photo to fit perfectly into the template slots.
   - User can apply custom visual filters (B&W, Sepia, Brutal) to all photos.
7. **Preview:**
   - The final result is displayed with the template frame/overlay in real-time.
8. **Download Result:**
   - Renders the combined HTML (photos + template + stickers) into a high-resolution PNG image.
   - "Kirim ke HP" encrypts the result, uploads the ciphertext, and shows a QR. The phone opens `/terima`, downloads the file, and decrypts it locally.
