import type { Dong } from './types';
    
const PLAIN = /^\d+(?:[.,]0{1,2})?$/; // 1234567 | 1234567,00
const DOT_GROUPS = /^\d{1,3}(?:\.\d{3})+(?:,0{1,2})?$/; // 1.234.567 | 1.234.567,00
const COMMA_GROUPS = /^\d{1,3}(?:,\d{3})+(?:\.0{1,2})?$/; // 1,234,567 | 1,234,567.00

export function parseDong(text: string): Dong | null {
  const cleaned = text.replace(/(?:₫|VND)\s*$/i, '').trim();
  const negative = cleaned.startsWith('-');
  const body = cleaned.replace(/^[+-]/, '');

  if (![PLAIN, DOT_GROUPS, COMMA_GROUPS].some((pattern) => pattern.test(body))) return null;

    const digits = body.replace(/[.,]0{1,2}$/, '').replace(/[.,]/g, '');
  const amount = Number(digits);
  if (!Number.isSafeInteger(amount)) return null;

  return negative && amount !== 0 ? -amount : amount;
}

const formatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export function formatDong(n: Dong): string {
  return formatter.format(n);
}