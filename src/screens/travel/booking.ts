import type { Txn } from '../../demo/types';
export function bookingPhase(status: Txn['status']): 'done' | 'failed' | 'pending' {
  return status === 'failed' ? 'failed' : status === 'pending' ? 'pending' : 'done';
}
