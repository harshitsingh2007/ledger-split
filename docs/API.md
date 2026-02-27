# LedgerSplit API Reference

- `GET /api/health` â€” Readiness status check.
- `GET /api/groups` â€” Lists groups along with computed `netBalances` and simplified `settlements`.
- `POST /api/groups` â€” Creates a group (`name`, `members`, optional `currency`).
- `POST /api/groups/:id/expenses` â€” Validates and records an expense (`title`, `amount`, `paidBy`, `mode`).
- `GET /api/groups/:id/settlements` â€” Computes simplified transfer pairs for one group.
- `GET /api/groups/:id/export.csv` â€” Streams group expenses as RFC-4180 CSV.
- `GET /api/groups/:id/settlements.md` â€” Renders settlement plan as Markdown table.

Validation and split errors respond with JSON \{ "error": string }\ and status \400\.
