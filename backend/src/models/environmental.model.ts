import { Collection, Db } from 'mongodb';

export interface EnvironmentalDataDoc {
  cellId: string;
  indicator: string;
  value: number; // Mean NDVI
  validPixelCount: number;
  period: string;
  dataset: string;
  sourceUrl: string;
  resolution: string;
  /**
   * Sentinel-2 Scene Classification Layer (SCL) composition percentages.
   * Derived from Sentinel-2 L2A SCL (Class 4 = Vegetation, Class 5 = Bare Soil / Non-vegetated, Class 6 = Water).
   * Note: This is derived from satellite scene classification, NOT a dedicated land-cover product.
   * Bare soil and built-up surfaces are aggregated together, not independently separated.
   */
  sceneClassificationComposition?: {
    vegetationPct: number;
    bareSoilBuiltupPct: number;
    waterPct: number;
    otherPct: number;
    note: string;
  };
  landCoverClasses: {
    vegetationPct: number;
    bareSoilBuiltupPct: number;
    waterPct: number;
    otherPct: number;
  };
  additionalMetrics: {
    minNdvi: number;
    maxNdvi: number;
    surfaceSoilWetnessIndex: number; // NASA POWER GWETTOP (0 to 1)
    annualPrecipitationMmDay: number; // NASA POWER PRECTOTCORR
    annualTemperatureC: number; // NASA POWER T2M
  };
  createdAt: Date;
  updatedAt: Date;
}

export function getEnvironmentalCollection(db: Db): Collection<EnvironmentalDataDoc> {
  return db.collection<EnvironmentalDataDoc>('environmental_data');
}

export async function ensureEnvironmentalIndexes(db: Db): Promise<void> {
  const col = getEnvironmentalCollection(db);
  await col.createIndex({ cellId: 1 }, { unique: true });
  await col.createIndex({ indicator: 1 });
}
