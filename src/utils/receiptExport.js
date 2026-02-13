import { formatMoney } from './currency.js';

function escapeCsv(value) {
  const str = String(value ?? '');
  return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function formatLedgerCsv(group) {
  const lines = ['ExpenseID,Title,PaidBy,Amount,Mode,Participants'];
  for (const exp of group.expenses || []) {
    lines.push(
      [
        exp.id,
        exp.title,
        exp.paidBy,
        Number(exp.amount).toFixed(2),
        exp.mode || 'equal',
        (exp.participants || []).join('; '),
      ]
        .map(escapeCsv)
        .join(','),
    );
  }
  return `${lines.join('\n')}\n`;
}

export function formatSettlementMarkdown(group, transfers) {
  const rows = [
    `# Settlement Summary — ${group.name} (${group.currency})`,
    '',
    `Total expenses recorded: ${(group.expenses || []).length}`,
    '',
  ];

  if (transfers.length === 0) {
    rows.push('All balances are settled.');
  } else {
    rows.push('| From | To | Amount |');
    rows.push('| :--- | :--- | ---: |');
    for (const tr of transfers) {
      rows.push(`| ${tr.from} | ${tr.to} | ${formatMoney(tr.cents, group.currency)} |`);
    }
  }

  return `${rows.join('\n')}\n`;
}
