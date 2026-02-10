import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { expandRecurringBill, nextBillingDate } from '../src/engine/recurringBills.js';

describe('recurringBills', () => {
  it('computes weekly and monthly schedule dates and expands recurring bills', () => {
    assert.equal(nextBillingDate('2026-02-01', 'weekly', 2), '2026-02-15');
    assert.equal(nextBillingDate('2026-02-05', 'monthly', 1), '2026-03-05');

    const expanded = expandRecurringBill(
      {
        title: 'Shared Wi-Fi',
        amount: 999,
        paidBy: 'Aarav',
        participants: ['Aarav', 'Rohan'],
        startDate: '2026-02-01',
        cadence: 'monthly',
      },
      2,
    );
    assert.equal(expanded.length, 2);
    assert.equal(expanded[1].dueDate, '2026-03-01');
  });
});
