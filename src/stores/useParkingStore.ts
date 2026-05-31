import { create } from 'zustand';
import { VehicleRecord, MonthlyCard, FeeRule, GateStatus, EntranceEvent, ExitEvent, PaymentInfo, ManualOverrideEvent } from '../types';

interface ParkingState {
  user: { username: string; role: string } | null;
  vehicleRecords: VehicleRecord[];
  monthlyCards: MonthlyCard[];
  feeRules: FeeRule | null;
  gateStatus: { entrance: GateStatus; exit: GateStatus };
  entranceEvent: EntranceEvent | null;
  exitEvent: ExitEvent | null;
  pendingPayment: PaymentInfo | null;
  manualOverrideEvent: ManualOverrideEvent | null;
  isConnected: boolean;

  setUser: (user: { username: string; role: string } | null) => void;
  setVehicleRecords: (records: VehicleRecord[]) => void;
  addVehicleRecord: (record: VehicleRecord) => void;
  setMonthlyCards: (cards: MonthlyCard[]) => void;
  setFeeRules: (rules: FeeRule) => void;
  setGateStatus: (gate: 'entrance' | 'exit', status: GateStatus) => void;
  setEntranceEvent: (event: EntranceEvent | null) => void;
  setExitEvent: (event: ExitEvent | null) => void;
  setPendingPayment: (payment: PaymentInfo | null) => void;
  setManualOverrideEvent: (event: ManualOverrideEvent | null) => void;
  setIsConnected: (connected: boolean) => void;
  logout: () => void;
}

export const useParkingStore = create<ParkingState>((set) => ({
  user: null,
  vehicleRecords: [],
  monthlyCards: [],
  feeRules: null,
  gateStatus: { entrance: 'closed', exit: 'closed' },
  entranceEvent: null,
  exitEvent: null,
  pendingPayment: null,
  manualOverrideEvent: null,
  isConnected: false,

  setUser: (user) => set({ user }),
  setVehicleRecords: (records) => set({ vehicleRecords: records }),
  addVehicleRecord: (record) =>
    set((state) => ({
      vehicleRecords: [record, ...state.vehicleRecords].slice(0, 100),
    })),
  setMonthlyCards: (cards) => set({ monthlyCards: cards }),
  setFeeRules: (rules) => set({ feeRules: rules }),
  setGateStatus: (gate, status) =>
    set((state) => ({
      gateStatus: { ...state.gateStatus, [gate]: status },
    })),
  setEntranceEvent: (event) => set({ entranceEvent: event }),
  setExitEvent: (event) => set({ exitEvent: event }),
  setPendingPayment: (payment) => set({ pendingPayment: payment }),
  setManualOverrideEvent: (event) => set({ manualOverrideEvent: event }),
  setIsConnected: (connected) => set({ isConnected: connected }),
  logout: () =>
    set({
      user: null,
      vehicleRecords: [],
      monthlyCards: [],
      entranceEvent: null,
      exitEvent: null,
      pendingPayment: null,
      manualOverrideEvent: null,
    }),
}));
