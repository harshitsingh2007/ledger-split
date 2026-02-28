# LedgerSplit

Group expense splitter, minimal-transfer debt-simplification engine, and browser ledger built in modern ESM Node.js.

## Features

- **Split Modes**: Supports `equal`, `exact`, `percent`, and weighted `shares` splits using integer cent math.
- **Debt Simplification**: Greedy net-balance settlement algorithm minimizing the number of transfers between group members.
- **Receipts & Exports**: Export expenses as sanitized CSV or Markdown settlement tables over HTTP or CLI.
- **Zero Dependencies**: Built exclusively with Node.js built-in modules (`http`, `fs`, `node:test`).

## Scripts

```bash
npm run check   # Verify syntax across server, CLI, and browser scripts
npm test        # Run all unit, HTTP server, and CLI integration tests
npm start       # Launch local ledger UI & API on port 4200
```

See [Settlement Math](docs/SETTLEMENT_MATH.md), [API Reference](docs/API.md), and [CLI Guide](docs/CLI.md).
