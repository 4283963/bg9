import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '..', 'data', 'parking.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
  } else {
    console.log('数据库连接成功');
    initDatabase();
  }
});

function initDatabase() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'operator',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS monthly_cards (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plate_number TEXT UNIQUE NOT NULL,
        owner_name TEXT NOT NULL,
        phone TEXT,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        balance DECIMAL(10,2) DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS vehicle_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plate_number TEXT,
        type TEXT NOT NULL DEFAULT 'temporary',
        entry_time DATETIME,
        exit_time DATETIME,
        duration_hours DECIMAL(10,2),
        fee DECIMAL(10,2),
        status TEXT NOT NULL DEFAULT 'entered',
        operator TEXT,
        remark TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.all("PRAGMA table_info(vehicle_records)", [], (err, rows: any[]) => {
      if (err || !rows) return;
      const columns = rows.map(r => r.name);
      if (!columns.includes('operator')) {
        db.run("ALTER TABLE vehicle_records ADD COLUMN operator TEXT");
      }
      if (!columns.includes('remark')) {
        db.run("ALTER TABLE vehicle_records ADD COLUMN remark TEXT");
      }
    });

    db.run(`
      CREATE TABLE IF NOT EXISTS fee_rules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        free_minutes INTEGER NOT NULL DEFAULT 30,
        hourly_rate DECIMAL(10,2) NOT NULL DEFAULT 5.00,
        max_daily_fee DECIMAL(10,2) NOT NULL DEFAULT 50.00,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.get("SELECT COUNT(*) as count FROM users", (err, row: { count: number }) => {
      if (row.count === 0) {
        db.run(`
          INSERT INTO users (username, password_hash, role) VALUES 
          ('admin', 'admin123', 'admin'),
          ('operator', 'operator123', 'operator')
        `);
      }
    });

    db.get("SELECT COUNT(*) as count FROM fee_rules", (err, row: { count: number }) => {
      if (row.count === 0) {
        db.run(`
          INSERT INTO fee_rules (free_minutes, hourly_rate, max_daily_fee) 
          VALUES (30, 5.00, 50.00)
        `);
      }
    });

    db.get("SELECT COUNT(*) as count FROM monthly_cards", (err, row: { count: number }) => {
      if (row.count === 0) {
        const today = new Date();
        const nextMonth = new Date(today);
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        const next3Months = new Date(today);
        next3Months.setMonth(next3Months.getMonth() + 3);

        db.run(`
          INSERT INTO monthly_cards (plate_number, owner_name, phone, start_date, end_date)
          VALUES 
            ('京A12345', '张三', '13800138001', ?, ?),
            ('京B67890', '李四', '13800138002', ?, ?)
        `, [
          today.toISOString().split('T')[0],
          nextMonth.toISOString().split('T')[0],
          today.toISOString().split('T')[0],
          next3Months.toISOString().split('T')[0]
        ]);
      }
    });
  });
}

export default db;
