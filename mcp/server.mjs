#!/usr/bin/env node
/**
 * Balance 2027 MCP server (stdio).
 * Run: node mcp/server.mjs
 * Data: ~/.balance-2027/balance-2027.json (or BALANCE_DATA_FILE).
 */
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createBalanceServer } from './create-server.mjs';
import { resolveDataFile } from './store.mjs';

const server = createBalanceServer();
const transport = new StdioServerTransport();
await server.connect(transport);
console.error('[balance-2027] MCP stdio server is running. Data file: ' + resolveDataFile());
