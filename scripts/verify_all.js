/**
 * BHĀVA — Bengaluru Habitat & Vegetation Analysis
 * Comprehensive End-to-End Verification Audit Suite
 * Verifies all Pages, APIs, Exact Core Values & Scientific Metrics
 */

async function runVerification() {
  const base = 'http://localhost:5000';
  let passed = 0;
  let total = 0;
  const failures = [];

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failures.push(message);
    }
  }

  console.log('='.repeat(80));
  console.log('BHĀVA — COMPREHENSIVE END-TO-END VERIFICATION SUITE');
  console.log('Problem Statement 82: Invasive Species Impact Study in a Local Ecosystem');
  console.log('='.repeat(80));

  // 1. PAGE ROUTES VERIFICATION
  console.log('\n--- 1. WEB PAGES & EDITORIAL INTERFACES (HTTP 200 & Content) ---');
  const pages = [
    { path: '/', name: 'Home Landing Ledger', needle: 'BHĀVA' },
    { path: '/explore', name: 'GIS Cartographic Observatory', needle: 'OBSERVATORY TELEMETRY CANVAS' },
    { path: '/species', name: 'Species Monograph (Lantana camara)', needle: 'Lantana camara' },
    { path: '/insights', name: 'Ecological Comparison Insights', needle: 'Ecological Insights' },
    { path: '/ai-field-notes', name: 'AI Field Notes & Synthesis', needle: 'AI FIELD NOTES' },
    { path: '/data-sources', name: 'Data Sources & Provenance', needle: 'Copernicus Sentinel-2' },
    { path: '/methodology', name: 'Research Methodology & Pipeline', needle: 'SCIENTIFIC METHODOLOGY' },
    { path: '/data-transparency', name: 'Data Transparency & Audit Reconciliation', needle: 'DATA TRANSPARENCY' },
    { path: '/about', name: 'About & Program Outcomes / SDGs', needle: 'ABOUT BHĀVA' },
    { path: '/observation/405721207', name: 'Observation Detail Ledger', needle: 'Observation Record Voucher' }
  ];

  for (const page of pages) {
    try {
      const res = await fetch(`${base}${page.path}`);
      const text = await res.text();
      assert(res.status === 200 && text.includes(page.needle), `${page.name.padEnd(36)} -> HTTP ${res.status} [Verified Content Anchor]`);
    } catch (e) {
      assert(false, `${page.name.padEnd(36)} -> Error: ${e.message}`);
    }
  }

  // 2. CORE REST APIS VERIFICATION
  console.log('\n--- 2. REST API ENDPOINTS & DATA STRUCTURE ---');
  let statsJson, spatialSummaryJson, spatialGridJson, envJson, comparisonJson, aiNotesJson, speciesJson;

  try {
    const resStats = await fetch(`${base}/api/stats`);
    statsJson = await resStats.json();
    assert(resStats.status === 200 && statsJson.success, 'GET /api/stats -> HTTP 200 & success: true');
  } catch (e) {
    assert(false, `GET /api/stats -> Error: ${e.message}`);
  }

  try {
    const resSpecies = await fetch(`${base}/api/species`);
    speciesJson = await resSpecies.json();
    assert(resSpecies.status === 200 && speciesJson.data?.length > 0, `GET /api/species -> HTTP 200 & ${speciesJson.data?.length} species`);
  } catch (e) {
    assert(false, `GET /api/species -> Error: ${e.message}`);
  }

  try {
    const resSpeciesDetail = await fetch(`${base}/api/species/Lantana%20camara`);
    const spDetail = await resSpeciesDetail.json();
    assert(resSpeciesDetail.status === 200 && spDetail.data?.taxonId === 50333, 'GET /api/species/Lantana%20camara -> Taxon ID 50333 verified');
  } catch (e) {
    assert(false, `GET /api/species/Lantana%20camara -> Error: ${e.message}`);
  }

  try {
    const resObs = await fetch(`${base}/api/observations?page=1&limit=5`);
    const obsJson = await resObs.json();
    assert(resObs.status === 200 && obsJson.data?.length === 5, 'GET /api/observations -> Paginated observation records retrieved');
  } catch (e) {
    assert(false, `GET /api/observations -> Error: ${e.message}`);
  }

  try {
    const resMapObs = await fetch(`${base}/api/map/observations`);
    const mapJson = await resMapObs.json();
    assert(resMapObs.status === 200 && mapJson.data?.length === 275, `GET /api/map/observations -> ${mapJson.data?.length} / 275 map coordinate points`);
  } catch (e) {
    assert(false, `GET /api/map/observations -> Error: ${e.message}`);
  }

  try {
    const resSpatialGrid = await fetch(`${base}/api/analysis/spatial-occurrence`);
    spatialGridJson = await resSpatialGrid.json();
    assert(resSpatialGrid.status === 200 && spatialGridJson.data?.cells?.length === 625, 'GET /api/analysis/spatial-occurrence -> Full 625 grid cells');
  } catch (e) {
    assert(false, `GET /api/analysis/spatial-occurrence -> Error: ${e.message}`);
  }

  try {
    const resSpatialSummary = await fetch(`${base}/api/analysis/spatial-occurrence/summary`);
    spatialSummaryJson = await resSpatialSummary.json();
    assert(resSpatialSummary.status === 200 && spatialSummaryJson.success, 'GET /api/analysis/spatial-occurrence/summary -> HTTP 200 & success: true');
  } catch (e) {
    assert(false, `GET /api/analysis/spatial-occurrence/summary -> Error: ${e.message}`);
  }

  try {
    const resEnv = await fetch(`${base}/api/environment`);
    envJson = await resEnv.json();
    assert(resEnv.status === 200 && envJson.data?.length === 625, `GET /api/environment -> ${envJson.data?.length} / 625 Sentinel-2 analytical cell records`);
  } catch (e) {
    assert(false, `GET /api/environment -> Error: ${e.message}`);
  }

  try {
    const resComp = await fetch(`${base}/api/insights/ecological-comparison`);
    comparisonJson = await resComp.json();
    assert(resComp.status === 200 && comparisonJson.success, 'GET /api/insights/ecological-comparison -> High vs Low comparison computed');
  } catch (e) {
    assert(false, `GET /api/insights/ecological-comparison -> Error: ${e.message}`);
  }

  try {
    const resAi = await fetch(`${base}/api/insights/ai-field-notes`);
    aiNotesJson = await resAi.json();
    assert(resAi.status === 200 && aiNotesJson.data?.evidenceSnapshot, 'GET /api/insights/ai-field-notes -> Grounded interpretation dossier generated');
  } catch (e) {
    assert(false, `GET /api/insights/ai-field-notes -> Error: ${e.message}`);
  }

  // 3. SCIENTIFIC & QUANTITATIVE RECONCILIATION AUDIT
  console.log('\n--- 3. SCIENTIFIC RECONCILIATION & QUANTITATIVE AUDIT ---');

  // Observations total
  const totalObs = statsJson?.data?.totalObservations;
  assert(totalObs === 275, `Total Verified Observations = 275 (actual: ${totalObs})`);

  // Analytical grid cells
  const totalCells = spatialSummaryJson?.data?.grid?.totalCells || spatialGridJson?.data?.grid?.totalCells;
  assert(totalCells === 625, `Spatial Analytical Grid Cells = 625 [25x25] (actual: ${totalCells})`);

  // Cells with observations vs without
  const observedCells = spatialSummaryJson?.data?.statistics?.observedCells;
  assert(observedCells === 114, `Cells with recorded observations = 114 (actual: ${observedCells})`);

  const zeroObservationCells = spatialSummaryJson?.data?.statistics?.zeroObservationCells;
  assert(zeroObservationCells === 511, `Cells with NO recorded observations = 511 (actual: ${zeroObservationCells})`);

  const sumCells = (observedCells || 0) + (zeroObservationCells || 0);
  assert(sumCells === 625, `Grid Completeness: 114 observed + 511 no-records = ${sumCells} / 625`);

  // Occurrence classification counts
  const highGroup = spatialSummaryJson?.data?.statistics?.groups?.high;
  assert(highGroup?.cellCount === 28, `HIGH Occurrence Cells (>= 3 obs) = 28 (actual: ${highGroup?.cellCount})`);
  assert(highGroup?.observationCount === 172, `HIGH Occurrence Total Observations = 172 (actual: ${highGroup?.observationCount})`);

  const medGroup = spatialSummaryJson?.data?.statistics?.groups?.medium;
  assert(medGroup?.cellCount === 17, `MEDIUM Occurrence Cells (2 obs) = 17 (actual: ${medGroup?.cellCount})`);
  assert(medGroup?.observationCount === 34, `MEDIUM Occurrence Total Observations = 34 (actual: ${medGroup?.observationCount})`);

  const lowGroup = spatialSummaryJson?.data?.statistics?.groups?.low;
  assert(lowGroup?.cellCount === 69, `LOW Occurrence Cells (1 obs) = 69 (actual: ${lowGroup?.cellCount})`);
  assert(lowGroup?.observationCount === 69, `LOW Occurrence Total Observations = 69 (actual: ${lowGroup?.observationCount})`);

  const noObsGroup = spatialSummaryJson?.data?.statistics?.groups?.noObservations;
  assert(noObsGroup?.cellCount === 511, `NO_OBSERVATIONS Cells = 511 (actual: ${noObsGroup?.cellCount})`);

  const sumClassifiedObs = (highGroup?.observationCount || 0) + (medGroup?.observationCount || 0) + (lowGroup?.observationCount || 0);
  assert(sumClassifiedObs === 275, `Observation Conservation: 172 (High) + 34 (Med) + 69 (Low) = ${sumClassifiedObs} / 275`);

  // Environmental dataset records
  const envCount = envJson?.data?.length;
  assert(envCount === 625, `Environmental Data Records = 625 Sentinel-2 L2A cells (actual: ${envCount})`);

  // Ecological Comparison & NDVI Statistics
  const highNdviMean = comparisonJson?.data?.highOccurrence?.mean;
  assert(Math.abs((highNdviMean || 0) - 0.1814) < 0.001, `HIGH Mean NDVI ≈ 0.1814 (actual: ${highNdviMean?.toFixed(4)})`);

  const lowNdviMean = comparisonJson?.data?.lowOccurrence?.mean;
  assert(Math.abs((lowNdviMean || 0) - 0.1796) < 0.001, `LOW Mean NDVI ≈ 0.1796 (actual: ${lowNdviMean?.toFixed(4)})`);

  const observedDiff = comparisonJson?.data?.observedDifference;
  assert(Math.abs((observedDiff || 0) - 0.0018) < 0.0005, `Observed NDVI Difference ≈ +0.0018 (+1.0%) (actual: ${observedDiff > 0 ? '+' : ''}${observedDiff?.toFixed(4)})`);

  // Scene Classification Composition (SCL)
  const highVeg = comparisonJson?.data?.sceneClassificationComparison?.highOccurrence?.vegetationPct;
  assert(highVeg !== undefined && Math.abs(highVeg - 2.5) < 0.5, `HIGH Scene Classification Vegetation % ≈ 2.5% (actual: ${highVeg?.toFixed(1)}%)`);

  const lowVeg = comparisonJson?.data?.sceneClassificationComparison?.lowOccurrence?.vegetationPct;
  assert(lowVeg !== undefined && Math.abs(lowVeg - 2.2) < 0.5, `LOW Scene Classification Vegetation % ≈ 2.2% (actual: ${lowVeg?.toFixed(1)}%)`);

  // Non-causal scientific language in AI notes
  const notesText = JSON.stringify(aiNotesJson?.data || {});
  const hasAbsenceClaim = notesText.toLowerCase().includes('proved absence') || notesText.toLowerCase().includes('confirmed absence');
  assert(!hasAbsenceClaim, 'AI Field Notes strictly avoids claiming true biological absence in unrecorded cells');

  const hasCausalClaim = notesText.toLowerCase().includes('lantana caused') || notesText.toLowerCase().includes('causes ecological degradation');
  assert(!hasCausalClaim, 'AI Field Notes strictly avoids causal overreach');

  console.log('\n' + '='.repeat(80));
  if (failures.length === 0) {
    console.log(`ALL ${passed} / ${total} VERIFICATION CHECKS PASSED PERFECTLY! 🌿✨`);
    console.log('BHĀVA platform is complete, scientifically auditable, and ready for academic presentation.');
  } else {
    console.error(`VERIFICATION FAILED: ${failures.length} issue(s) detected out of ${total} checks.`);
    process.exitCode = 1;
  }
  console.log('='.repeat(80));
}

runVerification();
