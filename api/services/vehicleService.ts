import db from '../database.js';
import { VehicleRecord } from '../types.js';
import { calculateFee } from './feeService.js';
import { getMonthlyCardByPlate, isMonthlyCardValid } from './monthlyCardService.js';
import { openGate } from './gateService.js';
import { normalizePlate } from '../utils/plateUtils.js';

export function getVehicleRecords(limit: number = 50): Promise<VehicleRecord[]> {
  return new Promise((resolve, reject) => {
    db.all(
      "SELECT * FROM vehicle_records ORDER BY created_at DESC LIMIT ?",
      [limit],
      (err, rows: VehicleRecord[]) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
}

export function getActiveRecordByPlate(plateNumber: string): Promise<VehicleRecord | undefined> {
  const normalized = normalizePlate(plateNumber);
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT * FROM vehicle_records WHERE plate_number = ? AND status = 'entered' ORDER BY entry_time DESC LIMIT 1",
      [normalized],
      (err, row: VehicleRecord) => {
        if (err) reject(err);
        else resolve(row);
      }
    );
  });
}

export function createEntryRecord(plateNumber: string, type: 'monthly' | 'temporary'): Promise<number> {
  const normalized = normalizePlate(plateNumber);
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO vehicle_records (plate_number, type, entry_time, status)
       VALUES (?, ?, CURRENT_TIMESTAMP, 'entered')`,
      [normalized, type],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

export function updateExitRecord(recordId: number, fee: number): Promise<void> {
  const durationMs = 0;
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE vehicle_records 
       SET exit_time = CURRENT_TIMESTAMP, 
           duration_hours = ROUND((JULIANDAY(CURRENT_TIMESTAMP) - JULIANDAY(entry_time)) * 24, 2),
           fee = ?, 
           status = 'exited'
       WHERE id = ?`,
      [fee, recordId],
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

export async function handleEntranceRecognition(plateNumber: string): Promise<{
  success: boolean;
  type: 'monthly' | 'temporary';
  message: string;
  shouldOpenGate: boolean;
}> {
  const monthlyCard = await getMonthlyCardByPlate(plateNumber);
  
  if (monthlyCard && isMonthlyCardValid(monthlyCard)) {
    await createEntryRecord(plateNumber, 'monthly');
    await openGate('entrance');
    return {
      success: true,
      type: 'monthly',
      message: '月卡车，欢迎光临',
      shouldOpenGate: true
    };
  }
  
  const activeRecord = await getActiveRecordByPlate(plateNumber);
  if (activeRecord) {
    return {
      success: false,
      type: 'temporary',
      message: '车辆已在场内',
      shouldOpenGate: false
    };
  }
  
  await createEntryRecord(plateNumber, 'temporary');
  await openGate('entrance');
  return {
    success: true,
    type: 'temporary',
    message: '临时车，欢迎光临',
    shouldOpenGate: true
  };
}

export async function handleExitRecognition(plateNumber: string): Promise<{
  success: boolean;
  type: 'monthly' | 'temporary';
  fee?: number;
  entryTime?: string;
  duration?: number;
  recordId?: number;
  message: string;
  requirePayment: boolean;
}> {
  const activeRecord = await getActiveRecordByPlate(plateNumber);
  
  if (!activeRecord) {
    return {
      success: false,
      type: 'temporary',
      message: '未找到入场记录',
      requirePayment: false
    };
  }
  
  const monthlyCard = await getMonthlyCardByPlate(plateNumber);
  
  if (monthlyCard && isMonthlyCardValid(monthlyCard)) {
    await updateExitRecord(activeRecord.id, 0);
    await openGate('exit');
    return {
      success: true,
      type: 'monthly',
      fee: 0,
      recordId: activeRecord.id,
      message: '月卡车，一路顺风',
      requirePayment: false
    };
  }
  
  const entryTime = new Date(activeRecord.entry_time);
  const exitTime = new Date();
  const fee = await calculateFee(entryTime, exitTime);
  const duration = Math.ceil((exitTime.getTime() - entryTime.getTime()) / (1000 * 60));
  
  return {
    success: true,
    type: 'temporary',
    fee,
    entryTime: activeRecord.entry_time,
    duration,
    recordId: activeRecord.id,
    message: '请缴费后放行',
    requirePayment: fee > 0
  };
}

export async function confirmPaymentAndRelease(recordId: number): Promise<{
  success: boolean;
  message: string;
}> {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT * FROM vehicle_records WHERE id = ?",
      [recordId],
      async (err, record: VehicleRecord) => {
        if (err) {
          reject(err);
          return;
        }
        
        if (!record) {
          resolve({ success: false, message: '未找到记录' });
          return;
        }
        
        const entryTime = new Date(record.entry_time);
        const exitTime = new Date();
        const fee = await calculateFee(entryTime, exitTime);
        
        await updateExitRecord(recordId, fee);
        await openGate('exit');
        
        resolve({ success: true, message: '已放行' });
      }
    );
  });
}

export function createManualOverrideRecord(
  gate: 'entrance' | 'exit',
  operator: string,
  remark?: string
): Promise<number> {
  return new Promise((resolve, reject) => {
    const now = new Date().toISOString();
    const timeField = gate === 'entrance' ? 'entry_time' : 'exit_time';
    const status = gate === 'entrance' ? 'entered' : 'exited';

    db.run(
      `INSERT INTO vehicle_records (plate_number, type, ${timeField}, status, operator, remark)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [null, 'manual', now, status, operator, remark || '不认牌强抬放行'],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

export async function handleManualOverride(
  gate: 'entrance' | 'exit',
  operator: string,
  remark?: string
): Promise<{
  success: boolean;
  message: string;
  recordId: number;
}> {
  const recordId = await createManualOverrideRecord(gate, operator, remark);
  await openGate(gate);
  
  return {
    success: true,
    message: '手动强抬成功，已记录流水',
    recordId
  };
}
