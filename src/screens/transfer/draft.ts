import { create } from 'zustand';

export type TransferStep = 'account' | 'amount' | 'review' | 'dup' | 'pin' | 'result';
interface Draft {
  query: string;
  account: string;
  bankCode: string;
  name: string;
  amount: string /* whole naira, as typed on the keypad */;
  note: string;
  save: boolean;
  step: TransferStep;
}
const EMPTY: Draft = {
  query: '',
  account: '',
  bankCode: '',
  name: '',
  amount: '',
  note: '',
  save: false,
  step: 'account',
};

/** Lives outside the screen so a resize, rotate or unfold mid-transfer keeps what was entered. */
export const useTransferDraft = create<Draft & { set(p: Partial<Draft>): void; clear(): void }>(
  (set) => ({
    ...EMPTY,
    set: (p) => set(p),
    clear: () => set({ ...EMPTY }),
  }),
);
