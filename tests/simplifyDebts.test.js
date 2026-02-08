import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeNetBalances, simplifyDebts } from '../src/engine/simplifyDebts.js';

describe('simplifyDebts', () => {
  it('computes net balances and produces minimal settlement transfers', () => {
    const expenses = [
      { paidBy: 'Alice', amount: 300, participants: ['Alice', 'Bob', 'Charlie'], mode: 'equal' },
      { paidBy: 'Bob', amount: 150, participants: ['Bob', 'Charlie'], mode: 'equal' },
    ];
    const balances = computeNetBalances(expenses);
    assert.deepEqual(balances, {
      Alice: 20000,
      Bob: -2500,
      Charlie: -17500,
    });

    const transfers = simplifyDebts(balances);
    assert.deepEqual(transfers, [
      { from: 'Charlie', to: 'Alice', cents: 17500 },
      { from: 'Bob', to: 'Alice', cents: 2500 },
    ]);
  });
});
