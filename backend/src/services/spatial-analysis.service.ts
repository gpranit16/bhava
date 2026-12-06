import { Db } from 'mongodb';
import { getObservationsCollection } from '../models/observation.js';

export interface GridConfig {
  south: number;
  west: number;
  north: number;
  east: number;
  rows: number;
  cols: number;
}

export const DEFAULT_GRID_CONFIG: GridConfig = {
  south: 12.75,
  west: 77.35,
  north: 13.25,
  east: 77.85,
  rows: 25,
  cols: 25
};

export type OccurrenceGroup = 'HIGH' | 'MEDIUM' | 'LOW' | 'NO_OBSERVATIONS';

export interface GridCell {
  cellId: string;
  row: number;
  col: number;
  bounds: {
    south: number;
    west: number;
    north: number;
    east: number;
  };
  center: {
    latitude: number;
    longitude: number;
  };
  geometry: {
    type: 'Polygon';
    coordinates: number[][][]; // [ [lng, lat], ... ]
  };
  areaKm2: number;
  observationCount: number;
  externalIds: number[];
  uniqueObservationDates: number;
  firstObservationDate: string | null;
  latestObservationDate: string | null;
  recordedObservationDensity: number; // observations / km²
  occurrenceGroup: OccurrenceGroup;
}

export interface SpatialAnalysisResult {
  analysisType: 'spatial_occurrence_density';
  species: string;
  taxonId: number;
  region: {
    name: string;
    bbox: {
      south: number;
      west: number;
      north: number;
      east: number;
    };
  };
  grid: {
    rows: number;
    columns: number;
    totalCells: number;
    cellWidthDeg: number;
    cellHeightDeg: number;
    approxCellWidthKm: number;
    approxCellHeightKm: number;
    cellAreaKm2: number;
  };
  statistics: {
    totalObservationsInDb: number;
    observationsAccountedFor: number;
    observationsOutsideGrid: number;
    totalCells: number;
    observedCells: number;
    zeroObservationCells: number;
    min: number;
    max: number;
    mean: number;
    median: number;
    q1: number;
    q3: number;
    highThreshold: number;
    lowThreshold: number;
    groups: {
      high: {
        cellCount: number;
        observationCount: number;
        meanDensity: number;
        percentageOfObservedCells: number;
      };
      medium: {
        cellCount: number;
        observationCount: number;
        meanDensity: number;
        percentageOfObservedCells: number;
      };
      low: {
        cellCount: number;
        observationCount: number;
        meanDensity: number;
        percentageOfObservedCells: number;
      };
      noObservations: {
        cellCount: number;
        percentageOfTotalCells: number;
      };
    };
  };
  methodology: {
    metric: string;
    densityFormula: string;
    classificationRule: string;
    scientificLimitations: string[];
  };
  cells: GridCell[];
  createdAt: Date;
  updatedAt: Date;
}

export class SpatialAnalysisService {
  /**
   * Approximate geodesic distance at Bengaluru's mean latitude (~13.0° N)
   */
  private calculateCellArea(latStep: number, lngStep: number, meanLat = 13.0): { widthKm: number; heightKm: number; areaKm2: number } {
    // 1 deg latitude ≈ 110.574 km
    // 1 deg longitude ≈ 111.320 * cos(lat) km
    const latKmPerDeg = 110.574;
    const lngKmPerDeg = 111.32 * Math.cos((meanLat * Math.PI) / 180);

    const heightKm = latStep * latKmPerDeg;
    const widthKm = lngStep * lngKmPerDeg;
    const areaKm2 = heightKm * widthKm;

    return {
      widthKm: parseFloat(widthKm.toFixed(3)),
      heightKm: parseFloat(heightKm.toFixed(3)),
      areaKm2: parseFloat(areaKm2.toFixed(3))
    };
  }

  /**
   * Run the spatial occurrence density analysis on verified observations in MongoDB
   */
  public async computeSpatialGrid(
    db: Db,
    config: GridConfig = DEFAULT_GRID_CONFIG,
    taxonId = 50333
  ): Promise<SpatialAnalysisResult> {
    const obsCol = getObservationsCollection(db);

    // Fetch all verified observations for species (including infraspecific subspecies like Lantana camara aculeata)
    const query = taxonId === 50333
      ? { $or: [{ taxonId: 50333 }, { taxonId: 136410 }, { scientificName: { $regex: /^Lantana camara/i } }] }
      : { taxonId };
    const allObs = await obsCol.find(query).toArray();
    const totalInDb = allObs.length;

    const latStep = (config.north - config.south) / config.rows;
    const lngStep = (config.east - config.west) / config.cols;
    const { widthKm, heightKm, areaKm2 } = this.calculateCellArea(latStep, lngStep);

    // Build grid cells skeleton
    const cells: GridCell[] = [];
    const cellMap = new Map<string, GridCell>();

    for (let r = 0; r < config.rows; r++) {
      for (let c = 0; c < config.cols; c++) {
        const cellSouth = config.south + r * latStep;
        const cellNorth = cellSouth + latStep;
        const cellWest = config.west + c * lngStep;
        const cellEast = cellWest + lngStep;

        const cellId = `BLR-R${String(r + 1).padStart(2, '0')}-C${String(c + 1).padStart(2, '0')}`;

        const cell: GridCell = {
          cellId,
          row: r + 1,
          col: c + 1,
          bounds: {
            south: parseFloat(cellSouth.toFixed(6)),
            west: parseFloat(cellWest.toFixed(6)),
            north: parseFloat(cellNorth.toFixed(6)),
            east: parseFloat(cellEast.toFixed(6))
          },
          center: {
            latitude: parseFloat(((cellSouth + cellNorth) / 2).toFixed(6)),
            longitude: parseFloat(((cellWest + cellEast) / 2).toFixed(6))
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [cellWest, cellSouth],
              [cellEast, cellSouth],
              [cellEast, cellNorth],
              [cellWest, cellNorth],
              [cellWest, cellSouth]
            ]]
          },
          areaKm2,
          observationCount: 0,
          externalIds: [],
          uniqueObservationDates: 0,
          firstObservationDate: null,
          latestObservationDate: null,
          recordedObservationDensity: 0,
          occurrenceGroup: 'NO_OBSERVATIONS'
        };

        cells.push(cell);
        cellMap.set(`${r},${c}`, cell);
      }
    }

    // Assign observations to grid cells
    let accountedFor = 0;
    let outsideGrid = 0;
    const cellDatesMap = new Map<string, Set<string>>();

    for (const obs of allObs) {
      const lat = obs.latitude;
      const lng = obs.longitude;

      if (lat < config.south || lat > config.north || lng < config.west || lng > config.east) {
        outsideGrid++;
        continue;
      }

      // Calculate row & col index
      let r = Math.floor((lat - config.south) / latStep);
      let c = Math.floor((lng - config.west) / lngStep);

      // Handle edge boundary (lat == north or lng == east)
      if (r >= config.rows) r = config.rows - 1;
      if (c >= config.cols) c = config.cols - 1;
      if (r < 0) r = 0;
      if (c < 0) c = 0;

      const cell = cellMap.get(`${r},${c}`);
      if (cell) {
        cell.observationCount++;
        cell.externalIds.push(obs.externalId);

        const key = `${r},${c}`;
        if (!cellDatesMap.has(key)) cellDatesMap.set(key, new Set<string>());
        if (obs.observedAtStr) {
          cellDatesMap.get(key)!.add(obs.observedAtStr.slice(0, 10));
        }

        if (obs.observedAtStr) {
          if (!cell.firstObservationDate || obs.observedAtStr < cell.firstObservationDate) {
            cell.firstObservationDate = obs.observedAtStr.slice(0, 10);
          }
          if (!cell.latestObservationDate || obs.observedAtStr > cell.latestObservationDate) {
            cell.latestObservationDate = obs.observedAtStr.slice(0, 10);
          }
        }

        accountedFor++;
      }
    }

    // Compute densities and unique dates
    const observedCellsList: GridCell[] = [];
    for (const cell of cells) {
      if (cell.observationCount > 0) {
        const key = `${cell.row - 1},${cell.col - 1}`;
        cell.uniqueObservationDates = cellDatesMap.get(key)?.size || 1;
        cell.recordedObservationDensity = parseFloat((cell.observationCount / cell.areaKm2).toFixed(4));
        observedCellsList.push(cell);
      } else {
        cell.recordedObservationDensity = 0;
        cell.occurrenceGroup = 'NO_OBSERVATIONS';
      }
    }

    // Sort observed cells by density ascending
    observedCellsList.sort((a, b) => a.recordedObservationDensity - b.recordedObservationDensity);

    // Calculate quartiles among observed cells
    const obsCounts = observedCellsList.map(c => c.observationCount);
    const densities = observedCellsList.map(c => c.recordedObservationDensity);

    const min = obsCounts.length > 0 ? obsCounts[0] : 0;
    const max = obsCounts.length > 0 ? obsCounts[obsCounts.length - 1] : 0;
    const sum = obsCounts.reduce((acc, v) => acc + v, 0);
    const mean = obsCounts.length > 0 ? parseFloat((sum / obsCounts.length).toFixed(2)) : 0;

    const getPercentile = (arr: number[], p: number): number => {
      if (arr.length === 0) return 0;
      const index = (arr.length - 1) * p;
      const lower = Math.floor(index);
      const upper = Math.ceil(index);
      const weight = index - lower;
      return parseFloat((arr[lower] * (1 - weight) + arr[upper] * weight).toFixed(4));
    };

    const median = getPercentile(densities, 0.50);
    const q1 = getPercentile(densities, 0.25);
    const q3 = getPercentile(densities, 0.75);

    // Discrete frequency distribution:
    // - Count >= 3 (Top 24.6% ~ 25% of observed cells): HIGH OCCURRENCE
    // - Count == 2 (Middle frequency tier): MEDIUM OCCURRENCE
    // - Count == 1 (Baseline single-sighting tier): LOW OCCURRENCE
    // - Count == 0 (No citizen science observations): NO_OBSERVATIONS
    const highDensityThreshold = parseFloat((3 / areaKm2).toFixed(4));
    const lowDensityThreshold = parseFloat((1 / areaKm2).toFixed(4));

    let highCellCount = 0;
    let mediumCellCount = 0;
    let lowCellCount = 0;
    let highObsCount = 0;
    let mediumObsCount = 0;
    let lowObsCount = 0;
    let highDensitySum = 0;
    let mediumDensitySum = 0;
    let lowDensitySum = 0;

    for (const cell of observedCellsList) {
      if (cell.observationCount >= 3) {
        cell.occurrenceGroup = 'HIGH';
        highCellCount++;
        highObsCount += cell.observationCount;
        highDensitySum += cell.recordedObservationDensity;
      } else if (cell.observationCount === 2) {
        cell.occurrenceGroup = 'MEDIUM';
        mediumCellCount++;
        mediumObsCount += cell.observationCount;
        mediumDensitySum += cell.recordedObservationDensity;
      } else if (cell.observationCount === 1) {
        cell.occurrenceGroup = 'LOW';
        lowCellCount++;
        lowObsCount += cell.observationCount;
        lowDensitySum += cell.recordedObservationDensity;
      }
    }

    const totalCells = cells.length;
    const observedCells = observedCellsList.length;
    const zeroObservationCells = totalCells - observedCells;

    const result: SpatialAnalysisResult = {
      analysisType: 'spatial_occurrence_density',
      species: 'Lantana camara',
      taxonId,
      region: {
        name: 'Greater Bengaluru',
        bbox: {
          south: config.south,
          west: config.west,
          north: config.north,
          east: config.east
        }
      },
      grid: {
        rows: config.rows,
        columns: config.cols,
        totalCells,
        cellWidthDeg: parseFloat(lngStep.toFixed(6)),
        cellHeightDeg: parseFloat(latStep.toFixed(6)),
        approxCellWidthKm: widthKm,
        approxCellHeightKm: heightKm,
        cellAreaKm2: areaKm2
      },
      statistics: {
        totalObservationsInDb: totalInDb,
        observationsAccountedFor: accountedFor,
        observationsOutsideGrid: outsideGrid,
        totalCells,
        observedCells,
        zeroObservationCells,
        min,
        max,
        mean,
        median,
        q1,
        q3,
        highThreshold: highDensityThreshold,
        lowThreshold: lowDensityThreshold,
        groups: {
          high: {
            cellCount: highCellCount,
            observationCount: highObsCount,
            meanDensity: highCellCount > 0 ? parseFloat((highDensitySum / highCellCount).toFixed(4)) : 0,
            percentageOfObservedCells: observedCells > 0 ? parseFloat(((highCellCount / observedCells) * 100).toFixed(1)) : 0
          },
          medium: {
            cellCount: mediumCellCount,
            observationCount: mediumObsCount,
            meanDensity: mediumCellCount > 0 ? parseFloat((mediumDensitySum / mediumCellCount).toFixed(4)) : 0,
            percentageOfObservedCells: observedCells > 0 ? parseFloat(((mediumCellCount / observedCells) * 100).toFixed(1)) : 0
          },
          low: {
            cellCount: lowCellCount,
            observationCount: lowObsCount,
            meanDensity: lowCellCount > 0 ? parseFloat((lowDensitySum / lowCellCount).toFixed(4)) : 0,
            percentageOfObservedCells: observedCells > 0 ? parseFloat(((lowCellCount / observedCells) * 100).toFixed(1)) : 0
          },
          noObservations: {
            cellCount: zeroObservationCells,
            percentageOfTotalCells: parseFloat(((zeroObservationCells / totalCells) * 100).toFixed(1))
          }
        }
      },
      methodology: {
        metric: 'RECORDED OBSERVATION DENSITY',
        densityFormula: 'recorded observations / cell area (observations/km²)',
        classificationRule: 'Observed cells divided into Quartiles: High (>= Q3, top 25%), Low (<= Q1, bottom 25%), Medium (middle 50%). Zero observation cells explicitly classified as NO_OBSERVATIONS.',
        scientificLimitations: [
          'Recorded observation density reflects available citizen science records and does not directly represent the true abundance or biomass of the invasive species.',
          'Absence of recorded observations in a grid cell should not be interpreted as confirmed biological absence of the species.',
          'Observed spatial associations do not establish ecological causation without controlled transect sampling.'
        ]
      },
      cells,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Store/upsert result in analysis_results collection
    const analysisCol = db.collection('analysis_results');
    await analysisCol.updateOne(
      { analysisType: 'spatial_occurrence_density', taxonId },
      { $set: result },
      { upsert: true }
    );

    return result;
  }

  /**
   * Get cached or freshly computed spatial occurrence analysis
   */
  public async getAnalysis(db: Db, taxonId = 50333): Promise<SpatialAnalysisResult> {
    const analysisCol = db.collection<SpatialAnalysisResult>('analysis_results');
    const existing = await analysisCol.findOne({
      analysisType: 'spatial_occurrence_density',
      taxonId
    });

    if (existing) {
      return existing;
    }

    return this.computeSpatialGrid(db, DEFAULT_GRID_CONFIG, taxonId);
  }
}
