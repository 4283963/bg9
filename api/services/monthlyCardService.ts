import db from '../database.js';
import { MonthlyCard } from '../types.js';
import { normalizePlate } from '../utils/plateUtils.js';

export function getMonthlyCardByPlate(plateNumber: string): Promise<MonthlyCard | undefined> {
  const normalized = normalizePlate(plateNumber);
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT * FROM monthly_cards WHERE plate_number = ?",
      [normalized],
      (err, row: MonthlyCard) => {
        if (err) reject(err);
        else resolve(row);
      }
    );
  });
}

export function getAllMonthlyCards(): Promise<MonthlyCard[]> {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM monthly_cards ORDER BY created_at DESC", (err, rows: MonthlyCard[]) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function isMonthlyCardValid(card: MonthlyCard): boolean {
  const today = new Date();
  const endDate = new Date(card.end_date);
  return endDate >= today;
}

export function createMonthlyCard(card: Omit<MonthlyCard, 'id' | 'created_at' | 'updated_at' | 'balance'>): Promise<number> {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO monthly_cards (plate_number, owner_name, phone, start_date, end_date)
       VALUES (?, ?, ?, ?, ?)`,
      [card.plate_number, card.owner_name, card.phone, card.start_date, card.end_date],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

export function updateMonthlyCard(id: number, card: Partial<Omit<MonthlyCard, 'id' | 'created_at'>>): Promise<void> {
  return new Promise((resolve, reject) => {
    const fields: string[] = [];
    const values: any[] = [];
    
    if (card.plate_number) { fields.push('plate_number = ?'); values.push(card.plate_number); }
    if (card.owner_name) { fields.push('owner_name = ?'); values.push(card.owner_name); }
    if (card.phone !== undefined) { fields.push('phone = ?'); values.push(card.phone); }
    if (card.start_date) { fields.push('start_date = ?'); values.push(card.start_date); }
    if (card.end_date) { fields.push('end_date = ?'); values.push(card.end_date); }
    
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    
    db.run(
      `UPDATE monthly_cards SET ${fields.join(', ')} WHERE id = ?`,
      values,
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

export function deleteMonthlyCard(id: number): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run("DELETE FROM monthly_cards WHERE id = ?", [id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}
