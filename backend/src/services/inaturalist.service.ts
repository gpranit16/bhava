import { Db } from 'mongodb';
import {
  ObservationDoc,
  SpeciesDoc,
  getObservationsCollection,
  getSpeciesCollection,
  getSyncLogsCollection,
  ensureIndexes
} from '../models/observation.js';

export interface BoundingBox {
  swlat: number;
  swlng: number;
  nelat: number;
  nelng: number;
}

// Greater Bengaluru ecological perimeter
export const BENGALURU_BOUNDING_BOX: BoundingBox = {
  swlat: 12.75,
  swlng: 77.35,
  nelat: 13.25,
  nelng: 77.85
};

export const DEFAULT_TAXON_ID = 50333; // Lantana camara

export class INaturalistService {
  private apiBase: string;

  constructor() {
    this.apiBase = process.env.INATURALIST_API_URL || 'https://api.inaturalist.org/v1';
  }

  /**
   * Normalize a raw iNaturalist API result into our internal ObservationDoc schema.
   * Returns null if coordinates or required data are invalid/missing.
   */
  public normalizeObservation(raw: any): ObservationDoc | null {
    if (!raw || !raw.id) return null;

    // Validate coordinates
    const geo = raw.geojson;
    if (!geo || !geo.coordinates || geo.coordinates.length < 2) {
      return null;
    }

    const lng = Number(geo.coordinates[0]);
    const lat = Number(geo.coordinates[1]);

    if (isNaN(lng) || isNaN(lat)) return null;

    // Check if coordinates lie within sensible Greater Bengaluru zone
    if (lat < 12.65 || lat > 13.35 || lng < 77.25 || lng > 77.95) {
      return null;
    }

    let observedAt: Date | null = null;
    let year: number | null = null;
    const dateStr = raw.observed_on || raw.time_observed_at || '';
    if (dateStr) {
      const parsed = new Date(dateStr);
      if (!isNaN(parsed.getTime())) {
        observedAt = parsed;
        year = parsed.getFullYear();
      }
    }

    // High quality photo URL (medium resolution instead of square thumbnail)
    let photoUrl: string | null = null;
    let photoAttribution: string | null = null;
    if (raw.photos && raw.photos.length > 0) {
      const firstPhoto = raw.photos[0];
      if (firstPhoto.url) {
        photoUrl = firstPhoto.url.replace('/square.', '/medium.');
      }
      photoAttribution = firstPhoto.attribution || null;
    }

    return {
      externalId: Number(raw.id),
      source: 'iNaturalist',
      speciesName: raw.taxon?.preferred_common_name || 'Common Lantana',
      scientificName: raw.taxon?.name || 'Lantana camara',
      taxonId: Number(raw.taxon?.id || DEFAULT_TAXON_ID),
      latitude: lat,
      longitude: lng,
      location: {
        type: 'Point',
        coordinates: [lng, lat]
      },
      observedAt,
      observedAtStr: dateStr,
      year,
      photoUrl,
      photoAttribution,
      observationUrl: raw.uri || `https://www.inaturalist.org/observations/${raw.id}`,
      qualityGrade: raw.quality_grade || 'needs_id',
      observerName: raw.user?.login || null,
      placeGuess: raw.place_guess || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Fetch real Bengaluru observations for taxonId across pages and sync into MongoDB.
   */
  public async syncBengaluruObservations(
    db: Db,
    options: {
      taxonId?: number;
      bbox?: BoundingBox;
      maxPages?: number;
      perPage?: number;
    } = {}
  ) {
    const taxonId = options.taxonId || DEFAULT_TAXON_ID;
    const bbox = options.bbox || BENGALURU_BOUNDING_BOX;
    const maxPages = options.maxPages || 10;
    const perPage = options.perPage || 100;

    const startedAt = new Date();
    const obsCol = getObservationsCollection(db);
    const syncLogsCol = getSyncLogsCollection(db);
    const speciesCol = getSpeciesCollection(db);

    await ensureIndexes(db);

    console.log(`📡 [iNaturalist Sync] Starting sync for Taxon ${taxonId} in Bengaluru...`);

    let page = 1;
    let totalFetched = 0;
    let insertedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];

    let hasMore = true;
    let samplePhoto: string | null = null;
    let minDate: Date | null = null;
    let maxDate: Date | null = null;

    while (hasMore && page <= maxPages) {
      const url = `${this.apiBase}/observations?taxon_id=${taxonId}&nelat=${bbox.nelat}&nelng=${bbox.nelng}&swlat=${bbox.swlat}&swlng=${bbox.swlng}&page=${page}&per_page=${perPage}&order=desc&order_by=observed_on`;

      try {
        console.log(`  Fetching page ${page} from iNaturalist...`);
        const res = await fetch(url);

        if (!res.ok) {
          throw new Error(`iNaturalist API returned HTTP ${res.status}: ${res.statusText}`);
        }

        const data: any = await res.json();
        const results = data.results || [];
        totalFetched += results.length;

        if (results.length === 0) {
          hasMore = false;
          break;
        }

        for (const raw of results) {
          const normalized = this.normalizeObservation(raw);
          if (!normalized) {
            skippedCount++;
            continue;
          }

          if (!samplePhoto && normalized.photoUrl) {
            samplePhoto = normalized.photoUrl;
          }

          if (normalized.observedAt) {
            if (!minDate || normalized.observedAt < minDate) minDate = normalized.observedAt;
            if (!maxDate || normalized.observedAt > maxDate) maxDate = normalized.observedAt;
          }

          // Upsert using externalId + source
          const updateResult = await obsCol.updateOne(
            { externalId: normalized.externalId, source: normalized.source },
            {
              $set: {
                speciesName: normalized.speciesName,
                scientificName: normalized.scientificName,
                taxonId: normalized.taxonId,
                latitude: normalized.latitude,
                longitude: normalized.longitude,
                location: normalized.location,
                observedAt: normalized.observedAt,
                observedAtStr: normalized.observedAtStr,
                year: normalized.year,
                photoUrl: normalized.photoUrl,
                photoAttribution: normalized.photoAttribution,
                observationUrl: normalized.observationUrl,
                qualityGrade: normalized.qualityGrade,
                observerName: normalized.observerName,
                placeGuess: normalized.placeGuess,
                updatedAt: new Date()
              },
              $setOnInsert: {
                externalId: normalized.externalId,
                source: normalized.source,
                createdAt: normalized.createdAt
              }
            },
            { upsert: true }
          );

          if (updateResult.upsertedCount > 0) {
            insertedCount++;
          } else if (updateResult.modifiedCount > 0) {
            updatedCount++;
          }
        }

        if (results.length < perPage || totalFetched >= (data.total_results || 0)) {
          hasMore = false;
        } else {
          page++;
          // Rate limit pause: 300ms
          await new Promise(r => setTimeout(r, 300));
        }
      } catch (err: any) {
        console.error(`  Error on page ${page}:`, err.message);
        errors.push(`Page ${page}: ${err.message}`);
        hasMore = false;
      }
    }

    const completedAt = new Date();

    // Update species catalog summary in species collection
    const totalSpeciesObs = await obsCol.countDocuments(
      taxonId === DEFAULT_TAXON_ID
        ? { $or: [{ taxonId: DEFAULT_TAXON_ID }, { taxonId: 136410 }, { scientificName: { $regex: /^Lantana camara/i } }] }
        : { taxonId }
    );
    await speciesCol.updateOne(
      { taxonId },
      {
        $set: {
          scientificName: 'Lantana camara',
          commonName: 'Common Lantana',
          taxonId,
          invasiveStatus: 'Aggressive Invasive Flora',
          observationCount: totalSpeciesObs,
          firstObservedAt: minDate,
          latestObservedAt: maxDate,
          samplePhotoUrl: samplePhoto,
          updatedAt: completedAt
        }
      },
      { upsert: true }
    );

    // Save sync log
    const syncLogDoc = {
      source: 'iNaturalist',
      startedAt,
      completedAt,
      status: errors.length > 0 && insertedCount === 0 ? ('failed' as const) : ('success' as const),
      fetched: totalFetched,
      inserted: insertedCount,
      updated: updatedCount,
      skipped: skippedCount,
      errors
    };

    await syncLogsCol.insertOne(syncLogDoc);

    console.log(`🌿 [iNaturalist Sync Complete] Fetched: ${totalFetched}, Inserted: ${insertedCount}, Updated: ${updatedCount}, Skipped: ${skippedCount}, Total in DB: ${totalSpeciesObs}`);

    return syncLogDoc;
  }
}
