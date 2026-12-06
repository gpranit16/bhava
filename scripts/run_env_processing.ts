import { connectToDatabase, closeDatabase } from '../backend/src/config/db.js';
import { EnvironmentalService } from '../backend/src/services/environmental.service.js';

async function run() {
  const { db } = await connectToDatabase();
  const service = new EnvironmentalService();

  console.log('='.repeat(70));
  console.log('COMPUTING REAL SATELLITE ENVIRONMENTAL DATA ACROSS 625 GRID CELLS');
  console.log('Dataset: Copernicus Sentinel-2 Level-2A (Scene S2A_T43PGQ_20240328T051856_L2A)');
  console.log('Source: European Space Agency (ESA) via AWS Open Data Earth Search');
  console.log('='.repeat(70));

  const res = await service.computeAndStoreEnvironmentalData(db);
  console.log(`\nProcessed ${res.processed} of ${res.total} cells.`);

  console.log('\n--- Computing Ecological Comparison (High vs Low Occurrence) ---');
  const comp = await service.computeEcologicalComparison(db);
  console.log(JSON.stringify(comp, null, 2));

  await closeDatabase();
}

run().catch(console.error);
