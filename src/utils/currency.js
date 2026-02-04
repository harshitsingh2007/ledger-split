export function toCents(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) {
    throw new Error('Amount must be a finite number.');
  }
  return Math.round(num * 100);
}

export function fromCents(cents) {
  return Number((cents / 100).toFixed(2));
}

export function formatMoney(cents, currency = 'INR') {
  const symbolMap = { INR: 'Rs.', USD: '$', EUR: 'EUR ', GBP: 'GBP ' };
  const prefix = symbolMap[currency] || `${currency} `;
  const absFormatted = (Math.abs(cents) / 100).toFixed(2);
  return cents < 0 ? `-${prefix}${absFormatted}` : `${prefix}${absFormatted}`;
}

export function allocateEqually(totalCents, count) {
  if (!Number.isInteger(count) || count <= 0) {
    throw new Error('Participant count must be a positive integer.');
  }
  const base = Math.trunc(totalCents / count);
  let remainder = totalCents - base * count;
  const shares = [];

  for (let i = 0; i < count; i += 1) {
    const step = remainder > 0 ? 1 : remainder < 0 ? -1 : 0;
    shares.push(base + step);
    remainder -= step;
  }

  return shares;
}
