import { SPLIT_MODES, SUPPORTED_CURRENCIES } from '../config/constants.js';

export function validateGroupPayload(body = {}) {
  const errors = [];
  const data = {};

  if (typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push('Group name must be at least 2 characters.');
  } else {
    data.name = body.name.trim();
  }

  const currency = body.currency === undefined ? 'INR' : String(body.currency).toUpperCase();
  if (!SUPPORTED_CURRENCIES.has(currency)) {
    errors.push('Currency must be one of: INR, USD, EUR, GBP.');
  } else {
    data.currency = currency;
  }

  if (!Array.isArray(body.members) || body.members.length < 2) {
    errors.push('At least 2 group members are required.');
  } else {
    const cleaned = [];
    const seen = new Set();
    for (const raw of body.members) {
      if (typeof raw !== 'string' || raw.trim().length === 0) continue;
      const member = raw.trim();
      const key = member.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        cleaned.push(member);
      }
    }
    if (cleaned.length < 2) {
      errors.push('At least 2 unique non-empty members are required.');
    } else {
      data.members = cleaned;
    }
  }

  return { valid: errors.length === 0, errors, data };
}

export function validateExpensePayload(body = {}, validMembers = []) {
  const errors = [];
  const data = {};

  if (typeof body.title !== 'string' || body.title.trim().length < 2) {
    errors.push('Expense title must be at least 2 characters.');
  } else {
    data.title = body.title.trim();
  }

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.push('Expense amount must be a positive number.');
  } else {
    data.amount = Number(amount.toFixed(2));
  }

  const memberSet = new Set(validMembers);
  if (typeof body.paidBy !== 'string' || !memberSet.has(body.paidBy.trim())) {
    errors.push('paidBy must match an active group member.');
  } else {
    data.paidBy = body.paidBy.trim();
  }

  const participants = Array.isArray(body.participants) && body.participants.length > 0
    ? body.participants.map((p) => String(p).trim()).filter((p) => memberSet.has(p))
    : [...validMembers];

  if (participants.length === 0) {
    errors.push('Expense requires at least one valid participant.');
  } else {
    data.participants = [...new Set(participants)];
  }

  const mode = body.mode === undefined ? 'equal' : String(body.mode).toLowerCase();
  if (!SPLIT_MODES.has(mode)) {
    errors.push('Split mode must be equal, exact, percent, or shares.');
  } else {
    data.mode = mode;
  }

  if (body.exactAmounts) data.exactAmounts = body.exactAmounts;
  if (body.percentages) data.percentages = body.percentages;
  if (body.weights) data.weights = body.weights;

  return { valid: errors.length === 0, errors, data };
}
