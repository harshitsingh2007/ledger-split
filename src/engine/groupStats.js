import { toCents } from '../utils/currency.js';

export function computeGroupTotals(group) {
  const expenses = group.expenses || [];
  let totalCents = 0;
  const paidByTotals = new Map();

  for (const exp of expenses) {
    const cents = toCents(exp.amount);
    totalCents += cents;
    paidByTotals.set(exp.paidBy, (paidByTotals.get(exp.paidBy) || 0) + cents);
  }

  let topPayer = null;
  let maxPaid = -1;
  for (const [member, cents] of paidByTotals.entries()) {
    if (cents > maxPaid) {
      topPayer = { member, cents };
      maxPaid = cents;
    }
  }

  const memberCount = Array.isArray(group.members) && group.members.length > 0 ? group.members.length : 1;
  return {
    expenseCount: expenses.length,
    totalCents,
    averagePerMemberCents: Math.round(totalCents / memberCount),
    topPayer,
  };
}
