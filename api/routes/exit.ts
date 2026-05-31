import { Router } from 'express';
import { handleExitRecognition, confirmPaymentAndRelease } from '../services/vehicleService.js';
import { validateAndNormalizePlate } from '../utils/plateUtils.js';

const router = Router();

router.post('/recognize', async (req, res) => {
  try {
    const { plateNumber } = req.body;
    
    const { plate, valid, error } = validateAndNormalizePlate(plateNumber);
    if (!valid) {
      return res.status(400).json({ success: false, message: error });
    }
    
    const result = await handleExitRecognition(plate);
    
    const io = req.app.get('io');
    if (io) {
      io.emit('exit:vehicle-detected', {
        plateNumber: plate,
        type: result.type,
        entryTime: result.entryTime,
        duration: result.duration,
        fee: result.fee,
        recordId: result.recordId,
        requirePayment: result.requirePayment
      });
    }
    
    res.json({ ...result, plateNumber: plate });
  } catch (error) {
    console.error('出口识别错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

router.post('/confirm-payment', async (req, res) => {
  try {
    const { recordId } = req.body;
    
    if (!recordId) {
      return res.status(400).json({ success: false, message: '缺少记录ID' });
    }
    
    const result = await confirmPaymentAndRelease(recordId);
    
    const io = req.app.get('io');
    if (io && result.success) {
      io.emit('exit:payment-confirmed', {
        recordId,
        gateStatus: 'opening'
      });
    }
    
    res.json(result);
  } catch (error) {
    console.error('确认收费错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
