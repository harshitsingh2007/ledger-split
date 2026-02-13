import { formatMoney } from './currency.js';

export function renderSettlementTable(transfers, currency = 'INR') {
  if (!Array.isArray(transfers) || transfers.length === 0) {
    return 'All balances settled.';
  }

  const lines = [
    'From           | To             | Amount',
    '---------------+----------------+-----------',
  ];

  for (const tr of transfers) {
    const fromCol = String(tr.from).slice(0, 14).padEnd(14, ' ');
    const toCol = String(tr.to).slice(0, 14).padEnd(14, ' ');
    const amtCol = formatMoney(tr.cents, currency);
    lines.push(`${fromCol} | ${toCol} | ${amtCol}`);
  }

  return lines.join('\n');
}
