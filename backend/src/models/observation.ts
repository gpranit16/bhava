import { Collection, Db } from 'mongodb';

export interface ObservationDoc {
  externalId: number;
  source: string;
  speciesName: string;
  scientificName: string;
  taxonId: number;
  latitude: number;
  longitude: number;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  observedAt: Date | null;
  observedAtStr: string;
  year: number | null;
  photoUrl: string | null;
  photoAttribution?: string | null;
  observationUrl: string;
  qualityGrade: string;
  observerName: string | null;
  placeGuess: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SpeciesDoc {
  scientificName: string;
  commonName: string;
  taxonId: number;
  invasiveStatus: string;
  observationCount: number;
  firstObservedAt: Date | null;
  latestObservedAt: Date | null;
  samplePhotoUrl: string | null;
  updatedAt: Date;
}

export interface SyncLogDoc {
  source: string;
  startedAt: Date;
  completedAt: Date;
  status: 'success' | 'failed' | 'in_progress';
  fetched: number;
  inserted: number;
  updated: number;
  skipped: number;
  errors: string[];
}

export function getObservationsCollection(db: Db): Collection<ObservationDoc> {
  return db.collection<ObservationDoc>('observations');
}

export function getSpeciesCollection(db: Db): Collection<SpeciesDoc> {
  return db.collection<SpeciesDoc>('species');
}

export function getSyncLogsCollection(db: Db): Collection<SyncLogDoc> {
  return db.collection<SyncLogDoc>('sync_logs');
}

export async function ensureIndexes(db: Db): Promise<void> {
  const obsCol = getObservationsCollection(db);

  // 1. Unique index on externalId + source
  await obsCol.createIndex({ externalId: 1, source: 1 }, { unique: true });

  // 2. Index on scientificName
  await obsCol.createIndex({ scientificName: 1 });

  // 3. Index on taxonId
  await obsCol.createIndex({ taxonId: 1 });

  // 4. Index on observedAt
  await obsCol.createIndex({ observedAt: -1 });

  // 5. Index on year
  await obsCol.createIndex({ year: 1 });

  // 6. Index on qualityGrade
  await obsCol.createIndex({ qualityGrade: 1 });

  // 7. 2dsphere spatial index on GeoJSON location
  await obsCol.createIndex({ location: '2dsphere' });

  // Species indexes
  const speciesCol = getSpeciesCollection(db);
  await speciesCol.createIndex({ scientificName: 1 }, { unique: true });
  await speciesCol.createIndex({ taxonId: 1 });

  console.log('✅ [MongoDB] Indexes ensured on observations and species collections');
}
