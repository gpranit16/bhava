import { connectToDatabase, closeDatabase } from '../backend/src/config/db.js';

async function audit() {
  const { db } = await connectToDatabase();
  const obsCol = db.collection('observations');
  const syncLogsCol = db.collection('sync_logs');

  console.log('='.repeat(70));
  console.log('DATA RECONCILIATION AUDIT: 275 vs 273 RECORDS');
  console.log('='.repeat(70));

  // 1. Total records in MongoDB observations collection
  const totalInDb = await obsCol.countDocuments();
  console.log(`1. Total documents in MongoDB "observations": ${totalInDb}`);

  // 2. Count by taxonId
  const taxonBreakdown = await obsCol.aggregate([
    { $group: { _id: '$taxonId', count: { $sum: 1 }, species: { $first: '$scientificName' } } }
  ]).toArray();
  console.log('2. Taxon ID breakdown in MongoDB:', taxonBreakdown);

  // 3. Count by scientificName
  const sciBreakdown = await obsCol.aggregate([
    { $group: { _id: '$scientificName', count: { $sum: 1 } } }
  ]).toArray();
  console.log('3. Scientific Name breakdown in MongoDB:', sciBreakdown);

  // 4. Check sync logs
  const syncLogs = await syncLogsCol.find().sort({ completedAt: -1 }).toArray();
  console.log('4. Latest Sync Log:', syncLogs[0]);

  // 5. Check if any records in MongoDB are outside Greater Bengaluru bbox
  // South: 12.75, West: 77.35, North: 13.25, East: 77.85
  const outsideBbox = await obsCol.find({
    $or: [
      { latitude: { $lt: 12.75 } },
      { latitude: { $gt: 13.25 } },
      { longitude: { $lt: 77.35 } },
      { longitude: { $gt: 77.85 } }
    ]
  }).toArray();
  console.log(`5. Observations in MongoDB strictly outside BBOX [12.75-13.25, 77.35-77.85]: ${outsideBbox.length}`);
  if (outsideBbox.length > 0) {
    outsideBbox.forEach(o => {
      console.log(`   - ID: ${o.externalId}, TaxonId: ${o.taxonId}, Coords: [${o.latitude}, ${o.longitude}], Place: "${o.placeGuess}"`);
    });
  }

  // 6. Check if any records have missing/null coordinates
  const missingCoords = await obsCol.find({
    $or: [
      { latitude: null },
      { longitude: null },
      { 'location.coordinates': { $size: 0 } }
    ]
  }).toArray();
  console.log(`6. Observations in MongoDB with missing coordinates: ${missingCoords.length}`);

  // 7. Query live iNaturalist API again for the 275 raw records to see exact raw IDs
  console.log('\n7. Fetching raw iNaturalist page results to compare external IDs...');
  const API_BASE = process.env.INATURALIST_API_URL || 'https://api.inaturalist.org/v1';
  let rawIds: number[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore && page <= 4) {
    const url = `${API_BASE}/observations?taxon_id=50333&nelat=13.25&nelng=77.85&swlat=12.75&swlng=77.35&page=${page}&per_page=100&order=desc&order_by=observed_on`;
    const res = await fetch(url);
    const data = await res.json();
    const results = data.results || [];
    if (results.length === 0) break;
    results.forEach((r: any) => rawIds.push(Number(r.id)));
    if (results.length < 100) hasMore = false;
    else page++;
  }

  console.log(`   Total raw observations returned by iNaturalist API: ${rawIds.length}`);
  
  // Check duplicates in rawIds
  const rawIdSet = new Set(rawIds);
  console.log(`   Unique IDs returned by iNaturalist API: ${rawIdSet.size}`);
  if (rawIds.length !== rawIdSet.size) {
    console.log(`   ⚠️ Duplicates present in raw API pagination: ${rawIds.length - rawIdSet.size}`);
  }

  // Check which raw IDs are in MongoDB
  const allDbRecords = await obsCol.find({}, { projection: { externalId: 1, taxonId: 1, latitude: 1, longitude: 1, scientificName: 1 } }).toArray();
  const dbIdSet = new Set(allDbRecords.map(r => r.externalId));
  console.log(`   Total unique externalIds in MongoDB: ${dbIdSet.size}`);

  // Difference: In raw but not in DB
  const inRawNotInDb = rawIds.filter(id => !dbIdSet.has(id));
  console.log(`   In Raw API but NOT in MongoDB: ${inRawNotInDb.length}`, inRawNotInDb);

  // In DB but not in raw
  const inDbNotInRaw = [...dbIdSet].filter(id => !rawIdSet.has(id));
  console.log(`   In MongoDB but NOT in Raw API: ${inDbNotInRaw.length}`, inDbNotInRaw);

  await closeDatabase();
}

audit().catch(console.error);
