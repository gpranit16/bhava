import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { getDb } from '../config/db.js';
import {
  getObservationsCollection,
  getSpeciesCollection,
  getSyncLogsCollection
} from '../models/observation.js';
import { INaturalistService } from '../services/inaturalist.service.js';

const inatService = new INaturalistService();

export async function getSpeciesList(req: Request, res: Response) {
  try {
    const db = getDb();
    const speciesCol = getSpeciesCollection(db);
    const obsCol = getObservationsCollection(db);

    let speciesList: any[] = await speciesCol.find().toArray();

    // If species collection is empty, aggregate on the fly from observations
    if (speciesList.length === 0) {
      const distinctSpecies = await obsCol.distinct('scientificName');
      for (const sciName of distinctSpecies) {
        const count = await obsCol.countDocuments({ scientificName: sciName });
        const sample = await obsCol.findOne({ scientificName: sciName, photoUrl: { $ne: null } });
        speciesList.push({
          scientificName: sciName,
          commonName: sample?.speciesName || 'Common Lantana',
          taxonId: sample?.taxonId || 50333,
          invasiveStatus: 'Aggressive Invasive Flora',
          observationCount: count,
          firstObservedAt: null,
          latestObservedAt: null,
          samplePhotoUrl: sample?.photoUrl || null,
          updatedAt: new Date()
        });
      }
    }

    res.json({
      success: true,
      data: speciesList
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function getSpeciesDetail(req: Request, res: Response) {
  try {
    const db = getDb();
    const { scientificName } = req.params;
    const obsCol = getObservationsCollection(db);
    const speciesCol = getSpeciesCollection(db);

    const decoded = decodeURIComponent(scientificName);
    const speciesMeta = await speciesCol.findOne({
      scientificName: { $regex: new RegExp(`^${decoded}$`, 'i') }
    });

    const totalCount = await obsCol.countDocuments({
      scientificName: { $regex: new RegExp(`^${decoded}$`, 'i') }
    });

    if (totalCount === 0 && !speciesMeta) {
      return res.status(404).json({ success: false, error: `Species "${decoded}" not found in database.` });
    }

    // Year breakdown
    const yearStats = await obsCol.aggregate([
      { $match: { scientificName: { $regex: new RegExp(`^${decoded}$`, 'i') }, year: { $ne: null } } },
      { $group: { _id: '$year', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]).toArray();

    // Quality breakdown
    const qualityStats = await obsCol.aggregate([
      { $match: { scientificName: { $regex: new RegExp(`^${decoded}$`, 'i') } } },
      { $group: { _id: '$qualityGrade', count: { $sum: 1 } } }
    ]).toArray();

    // Earliest and latest
    const earliest = await obsCol.find({ scientificName: { $regex: new RegExp(`^${decoded}$`, 'i') } })
      .sort({ observedAt: 1 }).limit(1).toArray();
    const latest = await obsCol.find({ scientificName: { $regex: new RegExp(`^${decoded}$`, 'i') } })
      .sort({ observedAt: -1 }).limit(1).toArray();

    res.json({
      success: true,
      data: {
        scientificName: speciesMeta?.scientificName || decoded,
        commonName: speciesMeta?.commonName || earliest[0]?.speciesName || 'Common Lantana',
        taxonId: speciesMeta?.taxonId || 50333,
        invasiveStatus: 'Aggressive Invasive Flora (IUCN 100 Worst Invasives)',
        observationCount: totalCount,
        firstObservedAt: earliest[0]?.observedAt || null,
        latestObservedAt: latest[0]?.observedAt || null,
        samplePhotoUrl: speciesMeta?.samplePhotoUrl || latest[0]?.photoUrl,
        yearBreakdown: Object.fromEntries(yearStats.map(y => [y._id, y.count])),
        qualityBreakdown: Object.fromEntries(qualityStats.map(q => [q._id, q.count]))
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function getObservations(req: Request, res: Response) {
  try {
    const db = getDb();
    const obsCol = getObservationsCollection(db);

    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const query: any = {};

    if (req.query.species) {
      query.scientificName = { $regex: new RegExp(req.query.species as string, 'i') };
    }

    if (req.query.year) {
      query.year = parseInt(req.query.year as string);
    }

    if (req.query.qualityGrade) {
      query.qualityGrade = req.query.qualityGrade as string;
    }

    // Spatial bounding box filter if provided
    if (req.query.swlat && req.query.swlng && req.query.nelat && req.query.nelng) {
      const swlat = parseFloat(req.query.swlat as string);
      const swlng = parseFloat(req.query.swlng as string);
      const nelat = parseFloat(req.query.nelat as string);
      const nelng = parseFloat(req.query.nelng as string);

      query.location = {
        $geoWithin: {
          $box: [
            [swlng, swlat],
            [nelng, nelat]
          ]
        }
      };
    }

    const total = await obsCol.countDocuments(query);
    const observations = await obsCol.find(query)
      .sort({ observedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    res.json({
      success: true,
      data: observations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function getObservationById(req: Request, res: Response) {
  try {
    const db = getDb();
    const obsCol = getObservationsCollection(db);
    const { id } = req.params;

    let observation: any = null;

    // Check by ObjectId
    if (ObjectId.isValid(id)) {
      observation = await obsCol.findOne({ _id: new ObjectId(id) });
    }

    // If not found, try externalId (number)
    if (!observation && !isNaN(Number(id))) {
      observation = await obsCol.findOne({ externalId: Number(id) });
    }

    if (!observation) {
      return res.status(404).json({ success: false, error: `Observation #${id} not found.` });
    }

    res.json({
      success: true,
      data: observation
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function getMapObservations(req: Request, res: Response) {
  try {
    const db = getDb();
    const obsCol = getObservationsCollection(db);

    const query: any = {};

    if (req.query.species) {
      query.scientificName = { $regex: new RegExp(req.query.species as string, 'i') };
    }

    if (req.query.year) {
      query.year = parseInt(req.query.year as string);
    }

    if (req.query.qualityGrade) {
      query.qualityGrade = req.query.qualityGrade as string;
    }

    // Bounding box filter if supplied
    if (req.query.swlat && req.query.swlng && req.query.nelat && req.query.nelng) {
      const swlat = parseFloat(req.query.swlat as string);
      const swlng = parseFloat(req.query.swlng as string);
      const nelat = parseFloat(req.query.nelat as string);
      const nelng = parseFloat(req.query.nelng as string);

      query.location = {
        $geoWithin: {
          $box: [
            [swlng, swlat],
            [nelng, nelat]
          ]
        }
      };
    }

    // Lightweight projection for GIS map performance
    const records = await obsCol.find(query, {
      projection: {
        externalId: 1,
        speciesName: 1,
        scientificName: 1,
        latitude: 1,
        longitude: 1,
        observedAt: 1,
        observedAtStr: 1,
        year: 1,
        photoUrl: 1,
        qualityGrade: 1,
        placeGuess: 1,
        observationUrl: 1,
        observerName: 1
      }
    }).sort({ observedAt: -1 }).toArray();

    res.json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function getStats(req: Request, res: Response) {
  try {
    const db = getDb();
    const obsCol = getObservationsCollection(db);
    const syncLogsCol = getSyncLogsCollection(db);
    const speciesCol = getSpeciesCollection(db);

    const totalObs = await obsCol.countDocuments();
    const speciesCount = (await obsCol.distinct('scientificName')).length;

    const earliest = await obsCol.find().sort({ observedAt: 1 }).limit(1).toArray();
    const latest = await obsCol.find().sort({ observedAt: -1 }).limit(1).toArray();

    const qualityGrades = await obsCol.aggregate([
      { $group: { _id: '$qualityGrade', count: { $sum: 1 } } }
    ]).toArray();

    const years = await obsCol.aggregate([
      { $match: { year: { $ne: null } } },
      { $group: { _id: '$year', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]).toArray();

    const lastSync = await syncLogsCol.find().sort({ completedAt: -1 }).limit(1).toArray();

    const earliestDate = earliest[0]?.observedAt ? new Date(earliest[0].observedAt).toISOString().split('T')[0] : 'N/A';
    const latestDate = latest[0]?.observedAt ? new Date(latest[0].observedAt).toISOString().split('T')[0] : 'N/A';

    res.json({
      success: true,
      data: {
        totalObservations: totalObs,
        speciesCount,
        selectedSpecies: 'Lantana camara',
        geographicRegion: 'Greater Bengaluru Metropolitan Area',
        coordinateExtent: {
          southWest: [12.75, 77.35],
          northEast: [13.25, 77.85]
        },
        dateRange: `${earliestDate} — ${latestDate}`,
        firstObserved: earliestDate,
        latestObserved: latestDate,
        qualityGradeBreakdown: Object.fromEntries(qualityGrades.map(q => [q._id, q.count])),
        yearBreakdown: Object.fromEntries(years.map(y => [y._id, y.count])),
        lastSync: lastSync[0] || null
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function triggerSync(req: Request, res: Response) {
  try {
    const db = getDb();
    console.log('⚡ Admin sync triggered for iNaturalist...');
    const result = await inatService.syncBengaluruObservations(db, {
      taxonId: req.body?.taxonId || 50333,
      maxPages: req.body?.maxPages || 10,
      perPage: req.body?.perPage || 100
    });

    res.json({
      success: true,
      message: 'iNaturalist sync completed successfully',
      syncResult: result
    });
  } catch (err: any) {
    console.error('Sync failed:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}
