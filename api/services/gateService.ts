import { GateStatus } from '../types.js';

const gateStatus: Record<'entrance' | 'exit', GateStatus> = {
  entrance: 'closed',
  exit: 'closed'
};

export function getGateStatus(gate: 'entrance' | 'exit'): GateStatus {
  return gateStatus[gate];
}

export function getAllGateStatus(): Record<'entrance' | 'exit', GateStatus> {
  return { ...gateStatus };
}

export async function openGate(gate: 'entrance' | 'exit'): Promise<boolean> {
  return new Promise((resolve) => {
    gateStatus[gate] = 'opening';
    
    setTimeout(() => {
      gateStatus[gate] = 'open';
      
      setTimeout(() => {
        gateStatus[gate] = 'closing';
        
        setTimeout(() => {
          gateStatus[gate] = 'closed';
        }, 2000);
      }, 5000);
      
      resolve(true);
    }, 1000);
  });
}
