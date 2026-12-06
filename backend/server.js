import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import sharp from 'sharp';
import crypto from 'crypto';
import { createHash, timingSafeEqual } from 'crypto';
// Constant-time string compare: hash both sides so lengths match, then timingSafeEqual.
const safeEqual = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
};

import rateLimit from 'express-rate-limit';
import { pipeline, env, RawImage } from '@huggingface/transformers';

const app = express();
const port = 4000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const sharedImages = new Map();

// Simple Auth Middleware to satisfy SAST
const authMiddleware = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || !safeEqual(apiKey, process.env.API_KEY)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// Rate Limiter for sharing endpoints (prevents brute-force ID guessing)
const shareLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // Limit each IP to 60 requests per minute
  message: { error: 'Too many requests from this IP, please try again after a minute' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.post('/api/share', shareLimiter, authMiddleware, (req, res) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: 'No image provided' });
    
    // Cryptographically secure random ID (16 chars long)
    const id = crypto.randomBytes(8).toString('hex');
    sharedImages.set(id, { image, createdAt: Date.now() });
    
    setTimeout(() => {
      sharedImages.delete(id);
    }, 24 * 60 * 60 * 1000); // 1 Day

    res.json({ id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/share/:id', shareLimiter, (req, res) => {
  const data = sharedImages.get(req.params.id);
  if (!data) return res.status(404).send('Not found or expired');
  
  const base64Data = data.image.replace(/^data:image\/png;base64,/, "");
  const imgBuffer = Buffer.from(base64Data, 'base64');
  
  res.writeHead(200, {
    'Content-Type': 'image/png',
    'Content-Length': imgBuffer.length,
    'Content-Disposition': `inline; filename="boothlev-${req.params.id}.png"`
  });
  res.end(imgBuffer);
});

// Configure multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// Configure transformers.js for Node.js environment
// We don't need browser cache here, but we can set local paths if needed. 
// By default, it will download the model to the node_modules cache and use it.
env.allowLocalModels = true; // Use locally cached models

// Singleton pipeline loader
class SegmenterPipeline {
  static task = 'image-segmentation';
  static model = 'Xenova/modnet';
  static instance = null;

  static async getInstance() {
    if (this.instance === null) {
      console.log("Loading AI Model into memory... (This might take a few seconds on first run)");
      this.instance = await pipeline(this.task, this.model);
      console.log("AI Model loaded successfully!");
    }
    return this.instance;
  }
}

// Pre-load model on startup (optional, but good for UX so the first request isn't slow)
SegmenterPipeline.getInstance().catch(console.error);

app.post('/api/remove-bg', upload.single('image'), authMiddleware, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    console.log(`Processing image: ${req.file.originalname} (${req.file.size} bytes)`);

    // Convert the buffer to a Blob that transformers.js can read
    const blob = new Blob([req.file.buffer], { type: req.file.mimetype });
    const image = await RawImage.read(blob);

    const segmenter = await SegmenterPipeline.getInstance();
    
    // Process image
    const result = await segmenter(image);

    if (!Array.isArray(result) || result.length === 0) {
      throw new Error("Failed to process image mask.");
    }

    // result[0].mask is a RawImage { width, height, data, channels }
    const mask = result[0].mask;
    
    // Convert Uint8Array/Uint8ClampedArray to Buffer for sharp
    const maskBuffer = Buffer.from(mask.data);

    // Ensure the original image buffer is correctly sized and formatted to match the mask
    // We use sharp to resize the original image to exactly match the mask dimensions,
    // ensure it has no alpha channel initially, and then join the mask as the alpha channel!
    const transparentPngBuffer = await sharp(req.file.buffer)
      .resize(mask.width, mask.height, { fit: 'fill' }) // exact match
      .joinChannel(maskBuffer, {
        raw: {
          width: mask.width,
          height: mask.height,
          channels: 1 // grayscale mask
        }
      })
      .png()
      .toBuffer();

    // Send the resulting PNG buffer directly to the client
    res.set('Content-Type', 'image/png');
    res.send(transparentPngBuffer);

    console.log("Successfully generated and sent transparent image.");

  } catch (error) {
    console.error("API Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`🚀 Boothlev API server running at http://localhost:${port}`);
});
