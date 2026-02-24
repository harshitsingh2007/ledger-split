# Contributing to LedgerSplit

1. Run syntax and test suites locally before committing:
   ```bash
   npm run check
   npm test
   ```
2. Perform all money arithmetic in integer cents (`toCents` / `fromCents`) to prevent floating-point drift.
3. Add `node:test` unit coverage under `tests/` for new split modes or analytics helpers.
