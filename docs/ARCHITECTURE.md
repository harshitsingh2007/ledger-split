# LedgerSplit Architecture

1. `src/config/`: Default server port, JSON store path, currency and split enums.
2. `src/utils/`: Integer cent helpers, validators, CSV/Markdown exporters, ASCII table formatter.
3. `src/engine/`: Split calculators, debt simplification, group spending stats, recurring bill schedules.
4. `src/storage/` & `src/services/`: Atomic JSON file store and `LedgerService`.
5. `src/server.js`, `web/`, and `bin/`: HTTP API, browser interface, and CLI entrypoint.
