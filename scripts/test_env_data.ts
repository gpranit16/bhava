async function testEnvData() {
  console.log('='.repeat(70));
  console.log('TESTING FREE PUBLIC ENVIRONMENTAL DATASETS FOR BENGALURU');
  console.log('='.repeat(70));

  // 1. NASA POWER API (NASA Langley Research Center)
  console.log('\n--- 1. Testing NASA POWER Satellite Agro-Climatology API ---');
  const nasaUrl = 'https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=T2M,RH2M,PRECTOTCORR,GWETTOP&community=AG&longitude=77.5946&latitude=12.9716&format=JSON';
  try {
    const res = await fetch(nasaUrl);
    const data = await res.json();
    console.log('NASA POWER Status:', res.status, res.statusText);
    console.log('Parameters returned:', Object.keys(data.properties?.parameter || {}));
    console.log('Annual Soil Moisture Index (GWETTOP):', data.properties?.parameter?.GWETTOP?.ANN);
    console.log('Annual Precipitation (mm/day):', data.properties?.parameter?.PRECTOTCORR?.ANN);
    console.log('Annual Temperature (°C):', data.properties?.parameter?.T2M?.ANN);
  } catch (err) {
    console.error('NASA POWER Error:', err.message);
  }

  // 2. OpenStreetMap Overpass API for Bengaluru Water Bodies
  console.log('\n--- 2. Testing OpenStreetMap Overpass API (Bengaluru Water Bodies) ---');
  const overpassUrl = 'https://overpass-api.de/api/interpreter';
  const overpassQuery = `[out:json][timeout:30];
    (
      way["natural"="water"](12.75,77.35,13.25,77.85);
      relation["natural"="water"](12.75,77.35,13.25,77.85);
    );
    out count;`;

  try {
    const res = await fetch(overpassUrl, {
      method: 'POST',
      headers: {
        'User-Agent': 'BHAVA-Ecological-Intelligence/1.0',
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'data=' + encodeURIComponent(overpassQuery)
    });

    const data = await res.json();
    console.log('Overpass Water Bodies Query Status:', res.status);
    console.log('Water bodies count summary in Greater Bengaluru:', data.elements?.[0]?.tags);
  } catch (err) {
    console.error('Overpass Error:', err.message);
  }

  // 3. OpenStreetMap Overpass API for Parks & Green Spaces
  console.log('\n--- 3. Testing OpenStreetMap Overpass API (Urban Green Cover / Parks) ---');
  const greenQuery = `[out:json][timeout:30];
    (
      way["leisure"="park"](12.75,77.35,13.25,77.85);
      way["landuse"="forest"](12.75,77.35,13.25,77.85);
      way["natural"="wood"](12.75,77.35,13.25,77.85);
    );
    out count;`;

  try {
    const res = await fetch(overpassUrl, {
      method: 'POST',
      headers: {
        'User-Agent': 'BHAVA-Ecological-Intelligence/1.0',
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'data=' + encodeURIComponent(greenQuery)
    });

    const data = await res.json();
    console.log('Overpass Green Cover Query Status:', res.status);
    console.log('Green cover count summary in Greater Bengaluru:', data.elements?.[0]?.tags);
  } catch (err) {
    console.error('Overpass Green Cover Error:', err.message);
  }
}

testEnvData().catch(console.error);
