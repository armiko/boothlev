# Architecture & Directory Structure

# Architecture & Directory Structure

## Core Architecture
This application is primarily designed as a **Frontend (Next.js)** that handles the UI and image editor on the client side for maximum privacy, coupled with a separate **AI Backend (Node.js)** to process image background removal using Machine Learning entirely on-premise/self-hosted.

## Technology Stack

- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS, neo-brutalism design language
- **State Management**: Zustand
- **Exporting**: `html-to-image` (Canvas-based rendering)
- **Deployment**: Static Export (`output: "export"`) optimized for Nginx/Vercel
- **AI Backend API**: Node.js + Express + `transformers.js` (Standalone at `backend`)

1. **Camera Feed:** Uses `navigator.mediaDevices.getUserMedia()` integrated directly into the `/booth` page.
2. **Editor & Preview:** Utilizes the DOM and dynamic CSS Scale for rapid previews. Native HTML5 Drag-and-Drop features are used for swapping photo positions between slots.
3. **Stickers & Decor:** SVG Text Overlays are used to ensure emojis remain sharp (vector) and scale perfectly, both in the editor view and the final printed result.
4. **Auto Save:** Saves Base64/DataURL images into `localStorage` via Zustand middleware, ensuring progress isn't lost upon page reload. Exports are handled entirely client-side via the `html-to-image` library and then automatically downloaded.