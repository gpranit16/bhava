import { Router } from 'express';
import {
  getSpeciesList,
  getSpeciesDetail,
  getObservations,
  getObservationById,
  getMapObservations,
  getStats,
  triggerSync
} from '../controllers/observation.controller.js';

import {
  getSpatialOccurrenceAnalysis,
  getSpatialOccurrenceSummary,
  getAiFieldNotes
} from '../controllers/analysis.controller.js';

import {
  getEnvironmentList,
  getEnvironmentByCellId,
  getEcologicalComparison
} from '../controllers/environmental.controller.js';

const router = Router();

// 1. Species metadata
router.get('/species', getSpeciesList);
router.get('/species/:scientificName', getSpeciesDetail);

// 2. Observations
router.get('/observations', getObservations);
router.get('/observations/:id', getObservationById);

// 3. Optimized cartographic map observations
router.get('/map/observations', getMapObservations);

// 4. Platform telemetry and statistics
router.get('/stats', getStats);

// 5. Spatial occurrence grid and density analysis (PS 82 Core)
router.get('/analysis/spatial-occurrence', getSpatialOccurrenceAnalysis);
router.get('/analysis/spatial-occurrence/summary', getSpatialOccurrenceSummary);

// 6. Real satellite environmental data & ecological comparison (PS 82 Phase 15-16)
router.get('/environment', getEnvironmentList);
router.get('/environment/:cellId', getEnvironmentByCellId);
router.get('/insights/ecological-comparison', getEcologicalComparison);
router.get('/insights/ai-field-notes', getAiFieldNotes);

// 7. Admin sync pipeline
router.post('/admin/sync/inaturalist', triggerSync);

export default router;
