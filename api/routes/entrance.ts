import { Router } from 'express';
import { handleEntranceRecognition } from '../services/vehicleService.js';
import { validateAndNormalizePlate } from '../utils/plateUtils.js';

const router = Router();

router.post('/recognize', async (req, res) => {
  try {
    const { plateNumber } = req.body;
    
    const { plate, valid, error } = validateAndNormalizePlate(plateNumber);
    if (!valid) {
      return res.status(400).json({ success: false, message: error });
    }
    
    const result = await handleEntranceRecognition(plate);
    
    const io = req.app.get('io');
    if (io) {
      io.emit('entrance:vehicle-detected', {
        plateNumber: plate,
        type: result.type,
        timestamp: new Date().toISOString()
      });
      
      if (result.shouldOpenGate) {
        io.emit('entrance:pass-allowed', {
          plateNumber: plate,
          message: result.message,
          gateStatus: 'opening'
        });
      }
    }
    
    res.json({ ...result, plateNumber: plate });
  } catch (error) {
    console.error('入口识别错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
