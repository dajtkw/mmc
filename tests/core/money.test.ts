import { describe, expect, it } from 'vitest';
import { formatDong, parseDong } from '../../src/core/money';

describe('parseDong', () => {
  it.each([
    ['1234567', 1234567],
    ['1.234.567', 1234567],
    ['1,234,567', 1234567],
    ['1.234', 1234],
    ['1.234.567,00', 1234567],
    ['1,234,567.00', 1234567],
    ['-50.000', -50000],
    ['+50,000', 50000],
    [' 50.000 ₫ ', 50000],
    ['50,000 VND', 50000],
    ['0', 0],
    ['50.000đ', 50000],
    ['50.000 đ', 50000],
    ['50.000 VNĐ', 50000],
  ])('đọc %j thành %d', (text, expected) => expect(parseDong(text)).toBe(expected));

  it.each(['', 'abc', '12.34.567', '1.234,5', '1,50', '--5', '99999999999999999999'])(
    'trả null với %j thay vì đoán',
    (text) => expect(parseDong(text)).toBeNull(),
  );
});

it('formatDong hiển thị kiểu Việt Nam', () => {
  expect(formatDong(1234567)).toBe('1.234.567\u00a0₫');
  expect(formatDong(-50000)).toBe('-50.000\u00a0₫');
});
