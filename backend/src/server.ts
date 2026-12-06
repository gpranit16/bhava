import express from 'express';
import cors from 'cors';
import path from 'path';
import { connectToDatabase } from './config/db.js';
import { ensureIndexes } from './models/observation.js';
import apiRoutes from './routes/api.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' }));
app.use(express.json());

// API Routes
app.use('/api', apiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'BHĀVA Bengaluru Ecological Intelligence Backend'
  });
});

// Serve stitch-source static assets for live preview
const stitchDir = path.resolve(process.cwd(), '../stitch-source');
app.use('/assets', express.static(stitchDir));

// Route handlers for the visual screens
app.get('/gis', (req, res) => {
  res.sendFile(path.join(stitchDir, 'gis-map/code.html'));
});

app.get('/explore', (req, res) => {
  res.sendFile(path.join(stitchDir, 'gis-map/code.html'));
});

app.get('/insights', (req, res) => {
  res.sendFile(path.join(stitchDir, 'insights/code.html'));
});

app.get('/ai-field-notes', (req, res) => {
  res.sendFile(path.join(stitchDir, 'ai-field-notes/code.html'));
});

app.get('/data-sources', (req, res) => {
  res.sendFile(path.join(stitchDir, 'data-sources/code.html'));
});

app.get('/methodology', (req, res) => {
  res.sendFile(path.join(stitchDir, 'methodology/code.html'));
});

app.get('/data-transparency', (req, res) => {
  res.sendFile(path.join(stitchDir, 'data-transparency/code.html'));
});

app.get('/about', (req, res) => {
  res.sendFile(path.join(stitchDir, 'about/code.html'));
});

app.get('/species', (req, res) => {
  res.sendFile(path.join(stitchDir, 'species/code.html'));
});

app.get('/observation/:id', (req, res) => {
  res.sendFile(path.join(stitchDir, 'observation/code.html'));
});

app.get('/observations/:id', (req, res) => {
  res.sendFile(path.join(stitchDir, 'observation/code.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(stitchDir, 'editorial/code.html'));
});

async function startServer() {
  try {
    const { db } = await connectToDatabase();
    await ensureIndexes(db);

    app.listen(PORT, () => {
      console.log(`🌿 BHĀVA Backend Server running on http://localhost:${PORT}`);
      console.log(`📡 API Endpoints available at http://localhost:${PORT}/api/...`);
      console.log(`🗺️ Dark GIS Cartographic Screen at http://localhost:${PORT}/explore`);
      console.log(`📖 Light Botanical Editorial Screen at http://localhost:${PORT}/`);
    });
  } catch (err: any) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
