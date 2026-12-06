import { Request, Response } from 'express';
import { getDb } from '../config/db.js';
import { EnvironmentalService } from '../services/environmental.service.js';

const envService = new EnvironmentalService();

export async function getEnvironmentList(req: Request, res: Response) {
  try {
    const db = getDb();
    const data = await envService.getEnvironmentalDataList(db);

    res.json({
      success: true,
      count: data.length,
      data
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function getEnvironmentByCellId(req: Request, res: Response) {
  try {
    const db = getDb();
    const { cellId } = req.params;
    const doc = await envService.getEnvironmentalDataByCellId(db, cellId);

    if (!doc) {
      return res.status(404).json({ success: false, error: `Environmental data for cell ${cellId} not found.` });
    }

    res.json({
      success: true,
      data: doc
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function getEcologicalComparison(req: Request, res: Response) {
  try {
    const db = getDb();
    const comparison = await envService.computeEcologicalComparison(db);

    res.json({
      success: true,
      data: comparison
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
}
