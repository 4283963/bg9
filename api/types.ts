export interface User {
  id: number;
  username: string;
  password_hash: string;
  role: 'admin' | 'operator';
  created_at: string;
}

export interface MonthlyCard {
  id: number;
  plate_number: string;
  owner_name: string;
  phone: string;
  start_date: string;
  end_date: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface VehicleRecord {
  id: number;
  plate_number?: string;
  type: 'monthly' | 'temporary' | 'manual';
  entry_time?: string;
  exit_time?: string;
  duration_hours?: number;
  fee?: number;
  status: 'entered' | 'exited' | 'pending_payment';
  operator?: string;
  remark?: string;
  created_at: string;
}

export interface FeeRule {
  id: number;
  free_minutes: number;
  hourly_rate: number;
  max_daily_fee: number;
  updated_at: string;
}

export type GateStatus = 'closed' | 'opening' | 'open' | 'closing';

export interface VehicleDetectedEvent {
  plateNumber: string;
  type: 'monthly' | 'temporary';
  timestamp: string;
  direction: 'entrance' | 'exit';
}

export interface PaymentInfo {
  plateNumber: string;
  entryTime: string;
  duration: number;
  fee: number;
  recordId: number;
}

export interface GateControlService {
  openGate: (gate: 'entrance' | 'exit') => Promise<boolean>;
  getGateStatus: (gate: 'entrance' | 'exit') => GateStatus;
}

export interface FeeCalculationService {
  calculateFee: (entryTime: Date, exitTime: Date) => Promise<number>;
  getFeeRules: () => Promise<FeeRule>;
}
