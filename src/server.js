import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LEDGER_PATH, DEFAULT_PORT } from './config/constants.js';
import { LedgerService } from './services/ledgerService.js';
import { formatLedgerCsv, formatSettlementMarkdown } from './utils/receiptExport.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_DIR = path.resolve(__dirname, '..', 'web');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
};

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

async function parseJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    const error = new Error('Invalid JSON payload.');
    error.statusCode = 400;
    throw error;
  }
}

export function createLedgerServer({ storePath = DEFAULT_LEDGER_PATH, webDir = WEB_DIR } = {}) {
  const service = new LedgerService(storePath);

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const { pathname } = url;

      if (req.method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, { status: 'ok', service: 'ledger-split' });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/groups') {
        const groups = await service.listGroups();
        sendJson(res, 200, { groups });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/groups') {
        const body = await parseJson(req);
        const created = await service.createGroup(body);
        sendJson(res, 201, created);
        return;
      }

      const expMatch = pathname.match(/^\/api\/groups\/(\d+)\/expenses$/);
      if (req.method === 'POST' && expMatch) {
        const body = await parseJson(req);
        const expense = await service.addExpense(expMatch[1], body);
        sendJson(res, 201, expense);
        return;
      }

      const sumMatch = pathname.match(/^\/api\/groups\/(\d+)\/settlements$/);
      if (req.method === 'GET' && sumMatch) {
        const summary = await service.getGroupSummary(sumMatch[1]);
        sendJson(res, 200, summary);
        return;
      }

      const csvMatch = pathname.match(/^\/api\/groups\/(\d+)\/export\.csv$/);
      if (req.method === 'GET' && csvMatch) {
        const summary = await service.getGroupSummary(csvMatch[1]);
        const csv = formatLedgerCsv(summary.group);
        res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8' });
        res.end(csv);
        return;
      }

      const mdMatch = pathname.match(/^\/api\/groups\/(\d+)\/settlements\.md$/);
      if (req.method === 'GET' && mdMatch) {
        const summary = await service.getGroupSummary(mdMatch[1]);
        const md = formatSettlementMarkdown(summary.group, summary.settlements);
        res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8' });
        res.end(md);
        return;
      }

      if (req.method === 'GET') {
        const clean = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
        const resolvedRoot = path.resolve(webDir);
        const target = path.resolve(resolvedRoot, clean);
        if (target === resolvedRoot || target.startsWith(`${resolvedRoot}${path.sep}`)) {
          try {
            const bytes = await fs.readFile(target);
            const ext = path.extname(target).toLowerCase();
            res.writeHead(200, { 'Content-Type': MIME_MAP[ext] || 'application/octet-stream' });
            res.end(bytes);
            return;
          } catch (err) {
            if (err.code !== 'ENOENT') throw err;
          }
        }
      }

      sendJson(res, 404, { error: 'Route not found.' });
    } catch (err) {
      const status = err.statusCode || 500;
      sendJson(res, status, { error: status >= 500 ? 'Internal server error.' : err.message });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const server = createLedgerServer();
  server.listen(DEFAULT_PORT, () => {
    console.log(`ledger-split listening on http://localhost:${DEFAULT_PORT}`);
  });
}
