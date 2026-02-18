# LedgerSplit API Reference

- `GET /api/health` — Readiness status check.
- `GET /api/groups` — Lists groups along with computed `netBalances` and simplified `settlements`.
- `POST /api/groups` — Creates a group (`name`, `members`, optional `currency`).
- `POST /api/groups/:id/expenses` — Validates and records an expense (`title`, `amount`, `paidBy`, `mode`).
- `GET /api/groups/:id/settlements` — Computes simplified transfer pairs for one group.
- `GET /api/groups/:id/export.csv` — Streams group expenses as RFC-4180 CSV.
- `GET /api/groups/:id/settlements.md` — Renders settlement plan as Markdown table.
