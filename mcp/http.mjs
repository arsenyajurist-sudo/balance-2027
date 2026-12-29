#!/usr/bin/env node
/**
 * Balance 2027 — streamable HTTP MCP server + static web dashboard.
 *
 * Local use:
 *   node mcp/http.mjs
 *   open http://127.0.0.1:8787/           (dashboard)
 *   MCP endpoint: http://127.0.0.1:8787/mcp
 *
 * Remote connectors (ChatGPT custom connector, etc.) need a public HTTPS URL.
 * This server binds to localhost by default. If you expose it through a tunnel
 * or a proxy, set BALANCE_MCP_TOKEN and send "Authorization: Bearer <token>".
 * Do NOT publish a personal data file on the open internet: there is no
 * multi-user isolation here, the file belongs to one owner.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createBalanceServer } from './create-server.mjs';
import { resolveDataFile } from './store.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webRoot = path.join(root, 'web');
const host = process.env.BALANCE_MCP_HOST || '127.0.0.1';
const port = Number(process.env.BALANCE_MCP_PORT || 8787);
const token = (process.env.BALANCE_MCP_TOKEN || '').trim();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function jsonRpcError(res, status, message, code = -32600) {
  const body = JSON.stringify({ jsonrpc: '2.0', error: { code, message }, id: null });
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body) });
  res.end(body);
}

function authorized(req) {
  if (!token) return true;
  const header = req.headers.authorization || '';
  return header === 'Bearer ' + token;
}

async function readBody(req, limit = 2 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('request body too large');
    chunks.push(chunk);
  }
  if (!chunks.length) return undefined;
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function serveStatic(req, res, pathname) {
  let relative = decodeURIComponent(pathname);
  if (relative === '/') relative = '/index.html';
  const file = path.resolve(webRoot, '.' + relative);
  if (!file.startsWith(webRoot + path.sep) && file !== path.join(webRoot, 'index.html')) {
    res.writeHead(403, { 'content-type': 'text/plain' });
    res.end('Forbidden');
    return;
  }
  fs.stat(file, (error, stats) => {
    if (error || !stats.isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const headers = { 'content-type': type, 'content-length': stats.size };
    if (relative === '/sw.js') headers['cache-control'] = 'no-cache';
    res.writeHead(200, headers);
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname === '/health') {
      const body = JSON.stringify({ ok: true, service: 'balance-2027', mcp: '/mcp', auth: token ? 'bearer' : 'none' });
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body) });
      res.end(body);
      return;
    }
    if (url.pathname === '/mcp') {
      if (!authorized(req)) {
        res.setHeader('WWW-Authenticate', 'Bearer realm="balance-2027"');
        jsonRpcError(res, 401, 'Unauthorized');
        return;
      }
      if (req.method !== 'POST') {
        res.setHeader('allow', 'POST');
        jsonRpcError(res, 405, 'Method not allowed. Use POST to /mcp (stateless Streamable HTTP).');
        return;
      }
      const body = await readBody(req);
      const mcp = createBalanceServer();
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });
      res.on('close', () => { transport.close().catch(() => {}); });
      await mcp.connect(transport);
      await transport.handleRequest(req, res, body);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'content-type': 'text/plain' });
      res.end('Method not allowed');
      return;
    }
    serveStatic(req, res, url.pathname);
  } catch (error) {
    if (res.headersSent) {
      res.end();
      return;
    }
    jsonRpcError(res, 400, error && error.message ? error.message : String(error), -32700);
  }
});

server.listen(port, host, () => {
  console.log(`[balance-2027] Dashboard: http://${host}:${port}/`);
  console.log(`[balance-2027] MCP endpoint: http://${host}:${port}/mcp`);
  console.log(`[balance-2027] Data file: ${resolveDataFile()}`);
  if (host !== '127.0.0.1' && host !== 'localhost' && !token) {
    console.warn('[balance-2027] WARNING: listening on a non-loopback address without BALANCE_MCP_TOKEN. Anyone who can reach it can read and change the data.');
  }
});
