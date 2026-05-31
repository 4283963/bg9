import { Router } from 'express';
import {
  getAllMonthlyCards,
  createMonthlyCard,
  updateMonthlyCard,
  deleteMonthlyCard,
  getMonthlyCardByPlate
} from '../services/monthlyCardService.js';
import { normalizePlate, validateAndNormalizePlate } from '../utils/plateUtils.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const cards = await getAllMonthlyCards();
    res.json({ success: true, data: cards });
  } catch (error) {
    console.error('获取月卡列表错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

router.get('/:plateNumber', async (req, res) => {
  try {
    const plate = normalizePlate(req.params.plateNumber);
    const card = await getMonthlyCardByPlate(plate);
    
    if (!card) {
      return res.status(404).json({ success: false, message: '未找到月卡' });
    }
    
    res.json({ success: true, data: card });
  } catch (error) {
    console.error('获取月卡信息错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { plate_number, owner_name, phone, start_date, end_date } = req.body;
    
    if (!plate_number || !owner_name || !start_date || !end_date) {
      return res.status(400).json({ success: false, message: '缺少必填字段' });
    }

    const { plate, valid, error: plateError } = validateAndNormalizePlate(plate_number);
    if (!valid) {
      return res.status(400).json({ success: false, message: plateError });
    }
    
    const id = await createMonthlyCard({
      plate_number: plate,
      owner_name,
      phone: phone || '',
      start_date,
      end_date
    });
    
    res.json({ success: true, data: { id, plate_number: plate } });
  } catch (error: any) {
    if (error.message && error.message.includes('UNIQUE constraint')) {
      return res.status(400).json({ success: false, message: '该车牌号已存在' });
    }
    console.error('创建月卡错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { plate_number, owner_name, phone, start_date, end_date } = req.body;

    const updateData: Record<string, any> = { owner_name, phone, start_date, end_date };
    if (plate_number) {
      const { plate, valid, error: plateError } = validateAndNormalizePlate(plate_number);
      if (!valid) {
        return res.status(400).json({ success: false, message: plateError });
      }
      updateData.plate_number = plate;
    }
    
    await updateMonthlyCard(parseInt(id), updateData);
    
    res.json({ success: true, message: '更新成功' });
  } catch (error: any) {
    if (error.message && error.message.includes('UNIQUE constraint')) {
      return res.status(400).json({ success: false, message: '该车牌号已存在' });
    }
    console.error('更新月卡错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await deleteMonthlyCard(parseInt(id));
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除月卡错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
