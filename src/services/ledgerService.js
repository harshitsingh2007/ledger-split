import { calculateSplitShares } from '../engine/splitCalculator.js';
import { computeNetBalances, simplifyDebts } from '../engine/simplifyDebts.js';
import { loadLedger, saveLedger } from '../storage/ledgerStore.js';
import { validateExpensePayload, validateGroupPayload } from '../utils/validators.js';

export class LedgerService {
  constructor(storePath) {
    this.storePath = storePath;
  }

  async listGroups() {
    const ledger = await loadLedger(this.storePath);
    return ledger.groups.map((group) => {
      const balances = computeNetBalances(group.expenses || []);
      const settlements = simplifyDebts(balances);
      return {
        ...group,
        netBalances: balances,
        settlements,
      };
    });
  }

  async createGroup(payload) {
    const validation = validateGroupPayload(payload);
    if (!validation.valid) {
      const error = new Error(validation.errors[0]);
      error.statusCode = 400;
      throw error;
    }

    const ledger = await loadLedger(this.storePath);
    const group = {
      id: ledger.nextGroupId,
      name: validation.data.name,
      currency: validation.data.currency,
      members: validation.data.members,
      expenses: [],
      createdAt: new Date().toISOString(),
    };

    ledger.nextGroupId += 1;
    ledger.groups.push(group);
    await saveLedger(this.storePath, ledger);
    return group;
  }

  async addExpense(groupId, payload) {
    const ledger = await loadLedger(this.storePath);
    const group = ledger.groups.find((item) => item.id === Number(groupId));
    if (!group) {
      const error = new Error('Group not found.');
      error.statusCode = 404;
      throw error;
    }

    const validation = validateExpensePayload(payload, group.members);
    if (!validation.valid) {
      const error = new Error(validation.errors[0]);
      error.statusCode = 400;
      throw error;
    }

    try {
      calculateSplitShares(validation.data);
    } catch (splitErr) {
      splitErr.statusCode = 400;
      throw splitErr;
    }

    const expense = {
      id: ledger.nextExpenseId,
      ...validation.data,
      recordedAt: new Date().toISOString(),
    };

    ledger.nextExpenseId += 1;
    group.expenses.push(expense);
    await saveLedger(this.storePath, ledger);
    return expense;
  }

  async getGroupSummary(groupId) {
    const ledger = await loadLedger(this.storePath);
    const group = ledger.groups.find((item) => item.id === Number(groupId));
    if (!group) {
      const error = new Error('Group not found.');
      error.statusCode = 404;
      throw error;
    }
    const netBalances = computeNetBalances(group.expenses);
    const settlements = simplifyDebts(netBalances);
    return {
      group,
      netBalances,
      settlements,
    };
  }
}
