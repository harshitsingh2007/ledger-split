import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateExpensePayload, validateGroupPayload } from '../src/utils/validators.js';

describe('ledger validators', () => {
  it('deduplicates group members and enforces currency enum', () => {
    const valid = validateGroupPayload({
      name: '  Hostel Mess  ',
      members: ['Riya', ' diya ', 'riya'],
      currency: 'usd',
    });
    assert.equal(valid.valid, true);
    assert.deepEqual(valid.data.members, ['Riya', 'diya']);
    assert.equal(valid.data.currency, 'USD');

    const invalid = validateGroupPayload({ name: 'X', members: ['Solo'], currency: 'XYZ' });
    assert.equal(invalid.valid, false);
    assert.equal(invalid.errors.length, 3);
  });

  it('validates paidBy membership and positive expense amounts', () => {
    const ok = validateExpensePayload({ title: 'Dinner', amount: 420.5, paidBy: 'Riya' }, ['Riya', 'Diya']);
    assert.equal(ok.valid, true);
    assert.deepEqual(ok.data.participants, ['Riya', 'Diya']);

    const bad = validateExpensePayload({ title: 'X', amount: -5, paidBy: 'Stranger' }, ['Riya', 'Diya']);
    assert.equal(bad.valid, false);
  });
});
