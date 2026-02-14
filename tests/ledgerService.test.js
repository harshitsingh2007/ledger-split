import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { LedgerService } from '../src/services/ledgerService.js';
import { formatLedgerCsv, formatSettlementMarkdown } from '../src/utils/receiptExport.js';

describe('LedgerService and exporters', () => {
  it('stores groups, validates splits, and exports CSV & Markdown receipts', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ledger-svc-'));
    const storePath = path.join(dir, 'ledger.json');

    try {
      const service = new LedgerService(storePath);
      const group = await service.createGroup({
        name: 'Weekend Stay',
        members: ['Aman', 'Neha', 'Vikram'],
        currency: 'INR',
      });
      await service.addExpense(group.id, {
        title: 'Hotel Booking',
        amount: 6000,
        paidBy: 'Aman',
        mode: 'equal',
      });

      const summary = await service.getGroupSummary(group.id);
      assert.equal(summary.settlements.length, 2);

      const csv = formatLedgerCsv(summary.group);
      assert.match(csv, /Hotel Booking,Aman,6000\.00/);

      const md = formatSettlementMarkdown(summary.group, summary.settlements);
      assert.match(md, /\| Neha \| Aman \| Rs\.2000\.00 \|/);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});
