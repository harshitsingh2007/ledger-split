import fs from 'node:fs/promises';
import path from 'node:path';

export function createInitialLedger() {
  return {
    version: 1,
    nextGroupId: 1,
    nextExpenseId: 1,
    groups: [],
  };
}

export async function loadLedger(storePath) {
  try {
    const raw = await fs.readFile(storePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.groups)) {
      return createInitialLedger();
    }
    return {
      version: parsed.version || 1,
      nextGroupId: parsed.nextGroupId || 1,
      nextExpenseId: parsed.nextExpenseId || 1,
      groups: parsed.groups,
    };
  } catch (err) {
    if (err.code === 'ENOENT') {
      return createInitialLedger();
    }
    throw err;
  }
}

export async function saveLedger(storePath, ledger) {
  await fs.mkdir(path.dirname(storePath), { recursive: true });
  const tmpPath = `${storePath}.tmp`;
  await fs.writeFile(tmpPath, `${JSON.stringify(ledger, null, 2)}\n`, 'utf8');
  await fs.rename(tmpPath, storePath);
  return storePath;
}
