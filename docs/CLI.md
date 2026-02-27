# LedgerSplit CLI Reference

- `ledger-split create-group "<name>" --members Alice,Bob,Charlie --currency INR`
- `ledger-split add-expense <groupId> "<title>" --amount 900 --by Alice --mode equal`
- `ledger-split settle <groupId> [--format text|markdown|json]`
- `ledger-split export <groupId>`

Set \LEDGER_STORE_PATH\ to keep separate JSON stores per workspace.
