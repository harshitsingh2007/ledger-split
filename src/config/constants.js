import path from 'node:path';

export const DEFAULT_PORT = Number.parseInt(process.env.PORT || '4200', 10) || 4200;

export const DEFAULT_LEDGER_PATH = path.resolve(
  process.env.LEDGER_STORE_PATH || path.join(process.cwd(), 'data', 'ledger.json'),
);

export const SPLIT_MODES = new Set(['equal', 'exact', 'percent', 'shares']);

export const SUPPORTED_CURRENCIES = new Set(['INR', 'USD', 'EUR', 'GBP']);
