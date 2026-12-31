import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import rateLimit from 'express-rate-limit';
import { attachRooms } from './rooms.js';

const app = express();
const port = 4000;
// Isi 127.0.0.1 kalau ada reverse proxy, supaya server tidak bisa dihubungi langsung dari luar.
const host = process.env.HOST || undefined;

// Di belakang reverse proxy, isi jumlah hop-nya (biasanya 1) supaya rate limit
// menghitung IP pengunjung, bukan IP proxy. Biarkan kosong kalau tanpa proxy.
const trustProxy = Number(process.env.TRUST_PROXY || 0);
if (trustProxy > 0) app.set('trust proxy', trustProxy);

const MB = 1024 * 1024;
const MAX_FILE = 20 * MB;
const MAX_TOTAL = Number(process.env.SHARE_MEMORY_MB || 512) * MB;
const DAY = 24 * 60 * 60 * 1000;

app.use(cors());

// Server ini hanya menitipkan file yang sudah dienkripsi browser. Kuncinya ada di
// link QR setelah tanda #, jadi isi file tidak bisa dibaca di sini.
// File disimpan di memori. Kalau totalnya penuh, yang paling lama dibuang.
const files = new Map();
let totalBytes = 0;

const dropShared = (id) => {
  const item = files.get(id);
  if (!item) return;
  clearTimeout(item.timer);
  totalBytes -= item.buffer.length;
  files.delete(id);
};

// Simple Auth Middleware to satisfy SAST
const authMiddleware = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== process.env.API_KEY) {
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

app.post('/api/share', shareLimiter, authMiddleware, express.raw({ type: 'application/octet-stream', limit: MAX_FILE }), (req, res) => {
  const buffer = req.body;
  // IV 12 byte + tag 16 byte + minimal 1 byte isi
  if (!Buffer.isBuffer(buffer) || buffer.length < 29) return res.status(400).json({ error: 'No file provided' });

  // Cryptographically secure random ID (16 chars long)
  const id = crypto.randomBytes(8).toString('hex');
  while (files.size && totalBytes + buffer.length > MAX_TOTAL) {
    dropShared(files.keys().next().value);
  }
  files.set(id, { buffer, timer: setTimeout(() => dropShared(id), DAY) });
  totalBytes += buffer.length;
  res.json({ id });
});

app.get('/api/share/:id', shareLimiter, (req, res) => {
  const item = files.get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found or expired' });
  res.set({
    'Content-Type': 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  });
  res.end(item.buffer);
});

// Error dari body parser, misalnya file terlalu besar
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const tooBig = err.type === 'entity.too.large';
  const status = tooBig ? 413 : err.status || 500;
  if (status >= 500) console.error('API Error:', err);
  res.status(status).json({ error: tooBig ? 'File is too large' : 'Invalid request' });
});

const server = app.listen(port, host, () => {
  console.log(`🚀 Boothlev API server running at http://localhost:${port}`);
});

attachRooms(server, { trustProxy });
