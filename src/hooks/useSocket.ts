import { useEffect } from 'react';
import { initSocket, disconnectSocket } from '../services/socket';
import { useParkingStore } from '../stores/useParkingStore';

export function useSocketConnection() {
  const {
    setIsConnected,
    setEntranceEvent,
    setExitEvent,
    setPendingPayment,
    setGateStatus,
    setManualOverrideEvent,
    addVehicleRecord,
  } = useParkingStore();

  useEffect(() => {
    const socket = initSocket();

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('WebSocket已连接');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('WebSocket已断开');
    });

    socket.on('entrance:vehicle-detected', (data) => {
      setEntranceEvent({
        ...data,
        timestamp: new Date().toISOString(),
      });

      setTimeout(() => setEntranceEvent(null), 5000);
    });

    socket.on('entrance:pass-allowed', (data) => {
      setEntranceEvent({
        plateNumber: data.plateNumber,
        type: 'monthly',
        timestamp: new Date().toISOString(),
        message: data.message,
        gateStatus: data.gateStatus,
      });

      setGateStatus('entrance', 'opening');

      setTimeout(() => setEntranceEvent(null), 5000);
    });

    socket.on('exit:vehicle-detected', (data) => {
      setExitEvent({
        ...data,
      });

      if (data.requirePayment) {
        setPendingPayment(data);
      }

      setTimeout(() => setExitEvent(null), 10000);
    });

    socket.on('exit:payment-confirmed', (data) => {
      setGateStatus('exit', 'opening');
      setPendingPayment(null);
    });

    socket.on('gate:status-changed', (data) => {
      setGateStatus(data.gate, data.status);
    });

    socket.on('gate:manual-override', (data) => {
      setManualOverrideEvent(data);
      setGateStatus(data.gate, 'opening');
      
      addVehicleRecord({
        id: data.recordId,
        plate_number: undefined,
        type: 'manual',
        entry_time: data.gate === 'entrance' ? data.timestamp : undefined,
        exit_time: data.gate === 'exit' ? data.timestamp : undefined,
        status: data.gate === 'entrance' ? 'entered' : 'exited',
        operator: data.operator,
        remark: data.remark,
        created_at: data.timestamp,
      });

      setTimeout(() => setManualOverrideEvent(null), 8000);
    });

    return () => {
      disconnectSocket();
    };
  }, [setIsConnected, setEntranceEvent, setExitEvent, setPendingPayment, setGateStatus, setManualOverrideEvent, addVehicleRecord]);
}
