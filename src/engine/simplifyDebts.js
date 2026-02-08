import { calculateSplitShares } from './splitCalculator.js';
import { toCents } from '../utils/currency.js';

export function computeNetBalances(expenses) {
  const balances = new Map();

  for (const expense of expenses) {
    const totalCents = toCents(expense.amount);
    balances.set(expense.paidBy, (balances.get(expense.paidBy) || 0) + totalCents);

    const shares = calculateSplitShares(expense);
    for (const share of shares) {
      balances.set(share.member, (balances.get(share.member) || 0) - share.cents);
    }
  }

  return Object.fromEntries(
    [...balances.entries()].sort(([a], [b]) => a.localeCompare(b)),
  );
}

export function simplifyDebts(netBalances) {
  const debtors = [];
  const creditors = [];

  for (const [member, balance] of Object.entries(netBalances)) {
    if (balance < 0) debtors.push({ member, cents: -balance });
    if (balance > 0) creditors.push({ member, cents: balance });
  }

  debtors.sort((a, b) => b.cents - a.cents || a.member.localeCompare(b.member));
  creditors.sort((a, b) => b.cents - a.cents || a.member.localeCompare(b.member));

  const transfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].cents, creditors[j].cents);
    if (amount > 0) {
      transfers.push({
        from: debtors[i].member,
        to: creditors[j].member,
        cents: amount,
      });
    }
    debtors[i].cents -= amount;
    creditors[j].cents -= amount;
    if (debtors[i].cents === 0) i += 1;
    if (creditors[j].cents === 0) j += 1;
  }

  return transfers;
}
