import { describe, expect, it } from 'vitest';
import {
  formatAmount, formatCount, itemCount, formatDate, formatDateTimeIST, formatPercent, formatRupees, formatTimeIST,
  groupIndian, istDateKey, paiseToText, sumMoney, toPaise,
} from '../../src/lib/format';

describe('Indian digit grouping', () => {
  it.each([['0', '0'], ['999', '999'], ['1000', '1,000'], ['529080', '5,29,080'], ['12345678', '1,23,45,678'], ['007', '7']])('%s -> %s', (a, b) => {
    expect(groupIndian(a)).toBe(b);
  });
});

describe('money', () => {
  it('formats decimal text without floats', () => {
    expect(formatRupees('529080.00')).toBe('₹5,29,080.00');
    expect(formatRupees('7362')).toBe('₹7,362.00');
    expect(formatRupees('13039.2')).toBe('₹13,039.20');
    expect(formatRupees('99999999999999999.99')).toBe('₹99,99,99,99,99,99,99,999.99');
    expect(formatRupees('-12500.00')).toBe('−₹12,500.00');
    expect(formatRupees('-0.00')).toBe('₹0.00');
  });
  it('rejects text that is not money', () => {
    expect(formatRupees('abc')).toBe('–');
    expect(formatRupees('1.234')).toBe('–');
    expect(formatRupees(null)).toBe('–');
    expect(formatAmount(undefined)).toBeNull();
  });
  it('sums exactly in paise', () => {
    expect(sumMoney(['0.10', '0.20'])).toBe('0.30');
    expect(sumMoney(['13039.20'])).toBe('13039.20');
    expect(sumMoney([])).toBe('0.00');
    expect(sumMoney(['1200.5', '-0.50'])).toBe('1200.00');
    expect(toPaise('85.5')).toBe(8550n);
    expect(paiseToText(-5n)).toBe('-0.05');
    expect(() => toPaise('x')).toThrow();
  });
  it('percent and counts', () => {
    expect(formatPercent('5.00')).toBe('5%');
    expect(formatPercent('12.50')).toBe('12.5%');
    expect(formatPercent('0.00')).toBe('0%');
    expect(formatCount(150000)).toBe('1,50,000');
    expect(formatCount(-3)).toBe('−3');
    expect(formatCount(null)).toBe('–');
    expect(itemCount(1)).toBe('1 item');
    expect(itemCount(1200)).toBe('1,200 items');
  });
});

describe('dates in IST', () => {
  it('calendar dates do not shift', () => {
    expect(formatDate('2027-06-30')).toBe('30 Jun 2027');
    expect(formatDate('2027-01-05T00:00:00Z')).toBe('5 Jan 2027');
    expect(formatDate(null)).toBe('–');
    expect(formatDate('2027-13-01')).toBe('–');
  });
  it('moments are shown at UTC+5:30', () => {
    expect(formatDateTimeIST('2026-12-18T10:30:00.000Z')).toBe('18 Dec 2026, 16:00');
    expect(formatDateTimeIST('2026-12-19T20:00:00Z')).toBe('20 Dec 2026, 01:30');
    expect(formatTimeIST('2026-12-20T05:15:00Z')).toBe('10:45');
    expect(istDateKey('2026-12-31T18:30:00Z')).toBe('2027-01-01');
    expect(formatDateTimeIST('not a date')).toBe('–');
  });
});
