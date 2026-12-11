import express from 'express';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './db.js';
import createHotelsRouter from './routes/hotels.js';

const app = express();
const PORT = process.env.PORT || 3000;
const db = openDatabase();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/hotels', createHotelsRouter(db));

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// After `npm run build`, serve the Vue app from client/dist.
const clientDist = join(dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(join(clientDist, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
