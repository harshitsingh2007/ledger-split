import { allocateEqually, toCents } from '../utils/currency.js';

export function calculateSplitShares(expense) {
  const totalCents = toCents(expense.amount);
  if (totalCents <= 0) {
    throw new Error('Expense amount must be greater than zero.');
  }

  const mode = expense.mode || 'equal';
  const participants = [...new Set(expense.participants || [])];
  if (participants.length === 0) {
    throw new Error('At least one participant is required.');
  }

  if (mode === 'equal') {
    const splits = allocateEqually(totalCents, participants.length);
    return participants.map((member, index) => ({ member, cents: splits[index] }));
  }

  if (mode === 'exact') {
    const exactMap = expense.exactAmounts || {};
    const entries = participants.map((member) => ({
      member,
      cents: toCents(exactMap[member] ?? 0),
    }));
    const sum = entries.reduce((acc, item) => acc + item.cents, 0);
    if (sum !== totalCents) {
      throw new Error(`Exact split totals ${sum} cents instead of ${totalCents} cents.`);
    }
    return entries;
  }

  if (mode === 'shares') {
    const weightMap = expense.weights || {};
    const weights = participants.map((member) => Number(weightMap[member] ?? 1));
    const totalWeight = weights.reduce((acc, w) => acc + w, 0);
    if (totalWeight <= 0 || weights.some((w) => !Number.isFinite(w) || w < 0)) {
      throw new Error('Split weights must be positive finite numbers.');
    }

    const allocations = weights.map((w) => Math.floor((totalCents * w) / totalWeight));
    let remainder = totalCents - allocations.reduce((acc, c) => acc + c, 0);
    for (let i = 0; remainder > 0 && i < allocations.length; i += 1) {
      allocations[i] += 1;
      remainder -= 1;
    }

    return participants.map((member, index) => ({ member, cents: allocations[index] }));
  }

  if (mode === 'percent') {
    const pctMap = expense.percentages || {};
    const pcts = participants.map((member) => Number(pctMap[member] ?? 0));
    const sumPct = pcts.reduce((acc, p) => acc + p, 0);
    if (Math.abs(sumPct - 100) > 0.01) {
      throw new Error('Percentages must add up to 100.');
    }
    const allocations = pcts.map((p) => Math.floor((totalCents * p) / 100));
    let remainder = totalCents - allocations.reduce((acc, c) => acc + c, 0);
    for (let i = 0; remainder > 0 && i < allocations.length; i += 1) {
      allocations[i] += 1;
      remainder -= 1;
    }
    return participants.map((member, index) => ({ member, cents: allocations[index] }));
  }

  throw new Error(`Unsupported split mode: ${mode}`);
}
