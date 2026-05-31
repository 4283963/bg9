export interface User {
  id: number;
  username: string;
  role: 'admin' | 'operator';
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

export interface PaymentInfo {
  plateNumber: string;
  entryTime: string;
  duration: number;
  fee: number;
  recordId: number;
  requirePayment: boolean;
}

export interface EntranceEvent {
  plateNumber: string;
  type: 'monthly' | 'temporary';
  timestamp: string;
  message?: string;
  gateStatus?: string;
}

export interface ExitEvent {
  plateNumber: string;
  type: 'monthly' | 'temporary';
  entryTime: string;
  duration: number;
  fee: number;
  recordId: number;
  requirePayment: boolean;
}

export interface GateStatusEvent {
  gate: 'entrance' | 'exit';
  status: GateStatus;
}

export interface ManualOverrideEvent {
  gate: 'entrance' | 'exit';
  operator: string;
  remark: string;
  recordId: number;
  timestamp: string;
}
