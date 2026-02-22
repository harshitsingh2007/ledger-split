import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { createLedgerServer } from '../src/server.js';

const execFileAsync = promisify(execFile);

describe('ledger-split HTTP server & CLI', () => {
  it('handles API group creation, expense splitting, exports, and web UI', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ledger-http-'));
    const storePath = path.join(dir, 'ledger.json');
    const server = createLedgerServer({ storePath });
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      const gRes = await fetch(`${baseUrl}/api/groups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Road Trip', members: ['Alice', 'Bob'], currency: 'USD' }),
      });
      assert.equal(gRes.status, 201);
      const group = await gRes.json();

      const eRes = await fetch(`${baseUrl}/api/groups/${group.id}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Fuel', amount: 80, paidBy: 'Alice', mode: 'equal' }),
      });
      assert.equal(eRes.status, 201);

      const sRes = await fetch(`${baseUrl}/api/groups/${group.id}/settlements`);
      const summary = await sRes.json();
      assert.deepEqual(summary.settlements, [{ from: 'Bob', to: 'Alice', cents: 4000 }]);

      const uiRes = await fetch(`${baseUrl}/`);
      assert.equal(uiRes.status, 200);
      assert.match(await uiRes.text(), /LedgerSplit/);
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('executes CLI group creation and settlement formatting', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ledger-cli-'));
    const storePath = path.join(dir, 'cli.json');
    const cli = path.resolve('bin/ledger.js');
    const env = { ...process.env, LEDGER_STORE_PATH: storePath };

    try {
      const created = await execFileAsync(process.execPath, [
        cli,
        'create-group',
        'Dinner',
        '--members',
        'Sam,Tina',
      ], { env });
      assert.match(created.stdout, /Created group #1/);

      await execFileAsync(process.execPath, [
        cli,
        'add-expense',
        '1',
        'Pizza',
        '--amount',
        '500',
        '--by',
        'Sam',
      ], { env });

      const settle = await execFileAsync(process.execPath, [cli, 'settle', '1'], { env });
      assert.match(settle.stdout, /Tina -> Sam: Rs\.250\.00/);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});
