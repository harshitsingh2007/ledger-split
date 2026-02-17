#!/usr/bin/env node
import { DEFAULT_LEDGER_PATH } from '../src/config/constants.js';
import { LedgerService } from '../src/services/ledgerService.js';
import { formatMoney } from '../src/utils/currency.js';
import { formatLedgerCsv, formatSettlementMarkdown } from '../src/utils/receiptExport.js';

function printUsage() {
  console.log(`ledger-split CLI

Usage:
  ledger-split create-group "<name>" --members Alice,Bob,Charlie [--currency INR]
  ledger-split add-expense <groupId> "<title>" --amount 1200 --by Alice [--mode equal]
  ledger-split settle <groupId> [--format markdown|json]
  ledger-split export <groupId>
  ledger-split --help`);
}

function flag(args, name) {
  const idx = args.indexOf(name);
  return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : undefined;
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];
  if (!cmd || cmd === '--help' || cmd === '-h') {
    printUsage();
    return;
  }

  const service = new LedgerService(DEFAULT_LEDGER_PATH);

  if (cmd === 'create-group') {
    const members = (flag(args, '--members') || '').split(',').map((m) => m.trim()).filter(Boolean);
    const currency = flag(args, '--currency');
    const created = await service.createGroup({ name: args[1], members, currency });
    console.log(`Created group #${created.id}: ${created.name} (${created.currency})`);
    return;
  }

  if (cmd === 'add-expense') {
    const groupId = Number(args[1]);
    const title = args[2];
    const amount = Number(flag(args, '--amount'));
    const paidBy = flag(args, '--by');
    const mode = flag(args, '--mode') || 'equal';
    const created = await service.addExpense(groupId, { title, amount, paidBy, mode });
    console.log(`Recorded expense #${created.id}: ${created.title} (${created.amount})`);
    return;
  }

  if (cmd === 'settle') {
    const groupId = Number(args[1]);
    const format = flag(args, '--format') || 'text';
    const summary = await service.getGroupSummary(groupId);
    if (format === 'json') {
      console.log(JSON.stringify(summary, null, 2));
      return;
    }
    if (format === 'markdown') {
      process.stdout.write(formatSettlementMarkdown(summary.group, summary.settlements));
      return;
    }
    if (summary.settlements.length === 0) {
      console.log('All balances settled.');
      return;
    }
    for (const tr of summary.settlements) {
      console.log(`${tr.from} -> ${tr.to}: ${formatMoney(tr.cents, summary.group.currency)}`);
    }
    return;
  }

  if (cmd === 'export') {
    const groupId = Number(args[1]);
    const summary = await service.getGroupSummary(groupId);
    process.stdout.write(formatLedgerCsv(summary.group));
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
