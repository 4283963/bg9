import { Router } from 'express';
import { getFeeRules, updateFeeRules } from '../services/feeService.js';

const router = Router();

router.get('/fee-rules', async (req, res) => {
  try {
    const rules = await getFeeRules();
    res.json({ success: true, data: rules });
  } catch (error) {
    console.error('获取收费规则错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

router.put('/fee-rules', async (req, res) => {
  try {
    const { free_minutes, hourly_rate, max_daily_fee } = req.body;
    
    if (free_minutes === undefined || !hourly_rate || !max_daily_fee) {
      return res.status(400).json({ success: false, message: '缺少必填字段' });
    }
    
    await updateFeeRules({
      free_minutes: parseInt(free_minutes),
      hourly_rate: parseFloat(hourly_rate),
      max_daily_fee: parseFloat(max_daily_fee)
    });
    
    res.json({ success: true, message: '更新成功' });
  } catch (error) {
    console.error('更新收费规则错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
