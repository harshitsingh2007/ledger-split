import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createInitialLedger, loadLedger, saveLedger } from '../src/storage/ledgerStore.js';
import { formatLedgerCsv, formatSettlementMarkdown } from '../src/utils/receiptExport.js';
import { renderSettlementTable } from '../src/utils/tableRender.js';

describe('receiptExport, tableRender, and ledgerStore', () => {
  it('formats settlement tables and persists ledger files safely', async () => {
    assert.equal(renderSettlementTable([]), 'All balances settled.');
    const table = renderSettlementTable([{ from: 'Bob', to: 'Alice', cents: 4500 }], 'USD');
    assert.match(table, /Bob\s+\|\s+Alice\s+\|\s+\$45\.00/);

    const csv = formatLedgerCsv({
      expenses: [{ id: 1, title: 'Cab, Airport', paidBy: 'Alice', amount: 40, participants: ['Alice', 'Bob'] }],
    });
    assert.match(csv, /"Cab, Airport"/);

    const settledMd = formatSettlementMarkdown({ name: 'Trip', currency: 'INR', expenses: [] }, []);
    assert.match(settledMd, /All balances are settled\./);

    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ledger-store-'));
    const file = path.join(dir, 'db', 'ledger.json');
    try {
      await saveLedger(file, createInitialLedger());
      const loaded = await loadLedger(file);
      assert.equal(loaded.nextGroupId, 1);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});
