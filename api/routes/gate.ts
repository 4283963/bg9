import { Router } from 'express';
import { openGate, getAllGateStatus } from '../services/gateService.js';
import { handleManualOverride } from '../services/vehicleService.js';

const router = Router();

router.get('/status', (req, res) => {
  try {
    const status = getAllGateStatus();
    res.json({ success: true, data: status });
  } catch (error) {
    console.error('获取道闸状态错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

router.post('/open', async (req, res) => {
  try {
    const { gate } = req.body;
    
    if (!gate || (gate !== 'entrance' && gate !== 'exit')) {
      return res.status(400).json({ success: false, message: '无效的道闸标识' });
    }
    
    const result = await openGate(gate);
    
    const io = req.app.get('io');
    if (io) {
      io.emit('gate:status-changed', {
        gate,
        status: 'opening'
      });
    }
    
    res.json({ success: result, message: '开闸指令已发送' });
  } catch (error) {
    console.error('手动开闸错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

router.post('/manual-override', async (req, res) => {
  try {
    const { gate, operator, remark } = req.body;
    
    if (!gate || (gate !== 'entrance' && gate !== 'exit')) {
      return res.status(400).json({ success: false, message: '无效的道闸标识' });
    }
    
    if (!operator) {
      return res.status(400).json({ success: false, message: '缺少操作人信息' });
    }
    
    const result = await handleManualOverride(gate, operator, remark);
    
    const io = req.app.get('io');
    if (io) {
      io.emit('gate:manual-override', {
        gate,
        operator,
        remark: remark || '不认牌强抬放行',
        recordId: result.recordId,
        timestamp: new Date().toISOString()
      });
      
      io.emit('gate:status-changed', {
        gate,
        status: 'opening'
      });
    }
    
    res.json(result);
  } catch (error) {
    console.error('不认牌强抬错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
