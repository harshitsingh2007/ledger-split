import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { allocateEqually, formatMoney, fromCents, toCents } from '../src/utils/currency.js';

describe('currency utilities', () => {
  it('converts amounts to integer cents and back safely', () => {
    assert.equal(toCents(19.99), 1999);
    assert.equal(fromCents(1999), 19.99);
    assert.equal(formatMoney(1250, 'INR'), 'Rs.12.50');
    assert.equal(formatMoney(-500, 'USD'), '-$5.00');
  });

  it('allocates odd cent remainders cleanly across participants', () => {
    assert.deepEqual(allocateEqually(1000, 3), [334, 333, 333]);
    assert.deepEqual(allocateEqually(900, 3), [300, 300, 300]);
  });
});
