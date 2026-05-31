import db from '../database.js';
import { FeeRule } from '../types.js';

export function getFeeRules(): Promise<FeeRule> {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM fee_rules ORDER BY id DESC LIMIT 1", (err, row: FeeRule) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export async function calculateFee(entryTime: Date, exitTime: Date): Promise<number> {
  const rules = await getFeeRules();
  const diffMs = exitTime.getTime() - entryTime.getTime();
  const diffMinutes = Math.ceil(diffMs / (1000 * 60));

  if (diffMinutes <= rules.free_minutes) {
    return 0;
  }

  const billableMinutes = diffMinutes - rules.free_minutes;
  const billableHours = Math.ceil(billableMinutes / 60);
  const fee = billableHours * rules.hourly_rate;

  return Math.min(fee, rules.max_daily_fee);
}

export function updateFeeRules(rules: Omit<FeeRule, 'id' | 'updated_at'>): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE fee_rules SET free_minutes = ?, hourly_rate = ?, max_daily_fee = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1`,
      [rules.free_minutes, rules.hourly_rate, rules.max_daily_fee],
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}
