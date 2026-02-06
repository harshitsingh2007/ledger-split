import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateSplitShares } from '../src/engine/splitCalculator.js';

describe('splitCalculator', () => {
  it('splits equal, exact, weighted shares, and percentage expenses accurately', () => {
    const eq = calculateSplitShares({ amount: 100, participants: ['A', 'B', 'C'], mode: 'equal' });
    assert.deepEqual(eq.map((s) => s.cents), [3334, 3333, 3333]);

    const exact = calculateSplitShares({
      amount: 50,
      participants: ['A', 'B'],
      mode: 'exact',
      exactAmounts: { A: 30, B: 20 },
    });
    assert.deepEqual(exact.map((s) => s.cents), [3000, 2000]);

    const pct = calculateSplitShares({
      amount: 200,
      participants: ['A', 'B'],
      mode: 'percent',
      percentages: { A: 25, B: 75 },
    });
    assert.deepEqual(pct.map((s) => s.cents), [5000, 15000]);

    const weighted = calculateSplitShares({
      amount: 90,
      participants: ['A', 'B'],
      mode: 'shares',
      weights: { A: 2, B: 1 },
    });
    assert.deepEqual(weighted.map((s) => s.cents), [6000, 3000]);
  });

  it('rejects mismatched exact or percentage totals', () => {
    assert.throws(
      () => calculateSplitShares({ amount: 50, participants: ['A', 'B'], mode: 'exact', exactAmounts: { A: 10, B: 10 } }),
      /Exact split totals/,
    );
    assert.throws(
      () => calculateSplitShares({ amount: 50, participants: ['A', 'B'], mode: 'percent', percentages: { A: 20, B: 50 } }),
      /Percentages must add up to 100/,
    );
  });
});
