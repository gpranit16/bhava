// Test script for querying iNaturalist API for Bengaluru & Lantana camara
const fs = require('fs');

// Read .env without logging secrets
const envContent = fs.readFileSync('.env', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let val = match[2] || '';
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[match[1]] = val.trim();
  }
});

const API_BASE = env.INATURALIST_API_URL || 'https://api.inaturalist.org/v1';

async function testDiscovery() {
  console.log(`[iNaturalist Discovery] Using base URL: ${API_BASE}`);

  // 1. Search for Place: Bengaluru / Bangalore
  console.log('\n--- Step 1: Discovering Place ID for Bengaluru ---');
  const placeRes = await fetch(`${API_BASE}/places/autocomplete?q=Bengaluru`);
  const placeData = await placeRes.json();
  console.log(`Found ${placeData.results.length} places for 'Bengaluru':`);
  let blrPlace = null;
  for (const p of placeData.results.slice(0, 5)) {
    console.log(`  - ID: ${p.id}, Name: "${p.name}", Display: "${p.display_name}", Admin Level: ${p.admin_level}`);
    if (!blrPlace && (p.display_name.includes('Karnataka') || p.name === 'Bangalore' || p.name === 'Bengaluru')) {
      blrPlace = p;
    }
  }

  // Also check "Bangalore Urban"
  const placeResUrban = await fetch(`${API_BASE}/places/autocomplete?q=Bangalore%20Urban`);
  const placeDataUrban = await placeResUrban.json();
  for (const p of placeDataUrban.results.slice(0, 3)) {
    console.log(`  [Urban query] ID: ${p.id}, Name: "${p.name}", Display: "${p.display_name}"`);
    if (!blrPlace || p.display_name.includes('Bangalore Urban')) {
      blrPlace = p; // Prefer Bangalore Urban district (admin_level or boundary)
    }
  }

  // Bengaluru coordinates bounding box as verified standard:
  // SW: 12.75, 77.40; NE: 13.20, 77.80
  console.log(`Selected reference place: ID ${blrPlace?.id} (${blrPlace?.display_name})`);

  // 2. Discover Taxon: Lantana camara
  console.log('\n--- Step 2: Discovering Taxon ID for Lantana camara ---');
  const taxonRes = await fetch(`${API_BASE}/taxa?q=Lantana%20camara`);
  const taxonData = await taxonRes.json();
  const lantana = taxonData.results.find(t => t.name === 'Lantana camara') || taxonData.results[0];
  console.log(`Selected Taxon: ID: ${lantana.id}, Name: "${lantana.name}", Common: "${lantana.preferred_common_name}", Rank: "${lantana.rank}"`);

  // 3. Query observations using place_id and also using bounding box
  console.log('\n--- Step 3: Fetching Observations for Lantana camara in Bengaluru ---');
  // First try with place_id
  const obsUrlPlace = `${API_BASE}/observations?taxon_id=${lantana.id}&place_id=${blrPlace.id}&per_page=30&order=desc&order_by=observed_on`;
  console.log(`Fetching from: ${obsUrlPlace}`);
  const obsRes = await fetch(obsUrlPlace);
  const obsData = await obsRes.json();
  console.log(`Total results found via place_id (${blrPlace.id}): ${obsData.total_results}`);

  // Also check bounding box (nelat, nelng, swlat, swlng for Greater Bengaluru)
  const bBoxUrl = `${API_BASE}/observations?taxon_id=${lantana.id}&nelat=13.25&nelng=77.85&swlat=12.75&swlng=77.35&per_page=30`;
  const bBoxRes = await fetch(bBoxUrl);
  const bBoxData = await bBoxRes.json();
  console.log(`Total results found via Bengaluru Bounding Box: ${bBoxData.total_results}`);

  // Analyze the dataset
  const activeData = bBoxData.total_results >= obsData.total_results ? bBoxData : obsData;
  const observations = activeData.results;

  console.log(`\n--- Step 4: Analyzing Sample of ${observations.length} Observations ---`);
  let hasCoords = 0;
  let hasPhotos = 0;
  let dates = [];
  let qualityGrades = {};

  observations.forEach((obs, idx) => {
    if (obs.geojson && obs.geojson.coordinates) hasCoords++;
    if (obs.photos && obs.photos.length > 0) hasPhotos++;
    if (obs.observed_on) dates.push(obs.observed_on);
    qualityGrades[obs.quality_grade] = (qualityGrades[obs.quality_grade] || 0) + 1;

    if (idx < 5) {
      console.log(`\nSample Observation #${idx + 1}:`);
      console.log(`  ID: ${obs.id}`);
      console.log(`  Date: ${obs.observed_on || 'N/A'}`);
      console.log(`  Coordinates: [${obs.geojson?.coordinates ? obs.geojson.coordinates.join(', ') : 'MISSING'}]`);
      console.log(`  Quality Grade: ${obs.quality_grade}`);
      console.log(`  Photo: ${obs.photos?.[0]?.url || 'NONE'}`);
      console.log(`  Place Guess: "${obs.place_guess || 'N/A'}"`);
      console.log(`  URI: ${obs.uri}`);
    }
  });

  dates.sort();
  console.log('\n--- Summary Report ---');
  console.log(`Total Observations in Bengaluru region: ${activeData.total_results}`);
  console.log(`Sample Size: ${observations.length}`);
  console.log(`With Coordinates: ${hasCoords} / ${observations.length} (${((hasCoords/observations.length)*100).toFixed(1)}%)`);
  console.log(`With Photos: ${hasPhotos} / ${observations.length} (${((hasPhotos/observations.length)*100).toFixed(1)}%)`);
  console.log(`Date Range: ${dates[0] || 'N/A'} to ${dates[dates.length - 1] || 'N/A'}`);
  console.log(`Quality Grades:`, qualityGrades);
  
  // Check other candidate invasive species in Bengaluru to compare
  console.log('\n--- Step 5: Checking Other Candidate Invasive Species in Bengaluru ---');
  const candidates = [
    { name: 'Parthenium hysterophorus', common: 'Congress Grass' },
    { name: 'Prosopis juliflora', common: 'Mesquite / Bellary Jali' },
    { name: 'Eichhornia crassipes', common: 'Water Hyacinth' },
    { name: 'Senna spectabilis', common: 'Yellow Shower' },
    { name: 'Alternanthera philoxeroides', common: 'Alligator Weed' }
  ];

  for (const cand of candidates) {
    try {
      const tRes = await fetch(`${API_BASE}/taxa?q=${encodeURIComponent(cand.name)}`);
      const tData = await tRes.json();
      const tax = tData.results?.[0];
      if (tax) {
        const countRes = await fetch(`${API_BASE}/observations?taxon_id=${tax.id}&nelat=13.25&nelng=77.85&swlat=12.75&swlng=77.35&per_page=0`);
        const countData = await countRes.json();
        console.log(`  - ${cand.name} (${cand.common}): ${countData.total_results} observations in Bengaluru`);
      }
    } catch (e) {
      console.error(`Error checking ${cand.name}:`, e.message);
    }
  }
}

testDiscovery().catch(err => {
  console.error('Discovery failed:', err);
});
