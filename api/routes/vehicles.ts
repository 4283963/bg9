import { Router } from 'express';
import { getVehicleRecords } from '../services/vehicleService.js';

const router = Router();

router.get('/records', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const records = await getVehicleRecords(limit);
    res.json({ success: true, data: records });
  } catch (error) {
    console.error('获取车辆记录错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
