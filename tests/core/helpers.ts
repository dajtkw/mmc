import type { Entry, Transfer } from '../../src/core/types';

let n = 0;
export const entry = (kind: Entry['kind'], amount: number, over: Partial<Entry> = {}): Entry => ({
  id: `t${++n}`, kind, amount, date: '2026-12-10', walletId: 'bank', categoryId: null, note: '', importKeys: [], ...over,
});
export const transfer = (amount: number, over: Partial<Transfer> = {}): Transfer => ({
  id: `t${++n}`, kind: 'transfer', amount, date: '2026-12-10', fromWalletId: 'bank', toWalletId: 'cash', note: '', importKeys: [], ...over,
});
