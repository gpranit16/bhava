import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { MongoClient } = require('../backend/node_modules/mongodb');

if (fs.existsSync('.env')) {
  process.loadEnvFile('.env');
}

async function updateSclTerminology() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME || 'bloomguard';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db(dbName);
    const col = db.collection('environmental_data');
    const docs = await col.find().toArray();
    let updated = 0;

    for (const d of docs) {
      if (d.landCoverClasses) {
        await col.updateOne(
          { _id: d._id },
          {
            $set: {
              dataset: 'Copernicus Sentinel-2 Level-2A',
              dataPeriod: '2024-03-28',
              sceneClassificationComposition: {
                vegetationPct: d.landCoverClasses.vegetationPct,
                bareSoilBuiltupPct: d.landCoverClasses.bareSoilBuiltupPct,
                waterPct: d.landCoverClasses.waterPct,
                otherPct: d.landCoverClasses.otherPct,
                classificationSource: 'Copernicus Sentinel-2 Level-2A Scene Classification Layer (SCL)',
                note: 'Derived from Sentinel-2 L2A SCL band (Class 4 Vegetation, Class 5 Bare Soil/Non-vegetated, Class 6 Water). Not a dedicated land-cover product. Bare soil and built-up surfaces are aggregated together.'
              }
            }
          }
        );
        updated++;
      }
    }

    console.log(`Successfully updated ${updated} / ${docs.length} documents in environmental_data.`);
  } finally {
    await client.close();
  }
}

updateSclTerminology();
