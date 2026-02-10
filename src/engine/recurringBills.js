export function nextBillingDate(startIsoDate, cadence = 'monthly', step = 1) {
  const dt = new Date(`${startIsoDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) {
    throw new Error(`Invalid ISO date: ${startIsoDate}`);
  }
  if (cadence === 'weekly') {
    dt.setUTCDate(dt.getUTCDate() + 7 * step);
  } else if (cadence === 'monthly') {
    dt.setUTCMonth(dt.getUTCMonth() + step);
  } else {
    throw new Error(`Unsupported recurring cadence: ${cadence}`);
  }
  return dt.toISOString().slice(0, 10);
}

export function expandRecurringBill(template, occurrences = 3) {
  const results = [];
  for (let i = 0; i < occurrences; i += 1) {
    const dueDate = nextBillingDate(template.startDate, template.cadence, i);
    results.push({
      title: `${template.title} (${dueDate})`,
      amount: template.amount,
      paidBy: template.paidBy,
      participants: template.participants,
      mode: template.mode || 'equal',
      dueDate,
    });
  }
  return results;
}
