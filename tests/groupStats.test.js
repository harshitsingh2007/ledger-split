import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeGroupTotals } from '../src/engine/groupStats.js';

describe('groupStats', () => {
  it('calculates total group spend, per-member average, and top payer', () => {
    const stats = computeGroupTotals({
      members: ['Alice', 'Bob', 'Charlie'],
      expenses: [
        { amount: 600, paidBy: 'Alice' },
        { amount: 300, paidBy: 'Bob' },
      ],
    });
    assert.equal(stats.expenseCount, 2);
    assert.equal(stats.totalCents, 90000);
    assert.equal(stats.averagePerMemberCents, 30000);
    assert.deepEqual(stats.topPayer, { member: 'Alice', cents: 60000 });
  });
});
