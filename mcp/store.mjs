/**
 * File-backed storage for Balance 2027 MCP server.
 * Data lives outside the repository by default: ~/.balance-2027/balance-2027.json.
 * Override with BALANCE_DATA_FILE=/absolute/path/balance-2027.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { normalizeState } from './core.mjs';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const demoFile = path.join(packageRoot, 'data', 'balance-2027.json');

export function resolveDataFile() {
  const fromEnv = process.env.BALANCE_DATA_FILE;
  if (fromEnv && fromEnv.trim()) return path.resolve(fromEnv.trim());
  return path.join(os.homedir(), '.balance-2027', 'balance-2027.json');
}

export function ensureDataFile(file) {
  if (fs.existsSync(file)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.copyFileSync(demoFile, file);
}

export function loadState(file = resolveDataFile()) {
  ensureDataFile(file);
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`Cannot read Balance state at ${file}: ${error.message}`);
  }
  return normalizeState(parsed);
}

export function saveState(state, file = resolveDataFile()) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp-' + process.pid + '-' + Date.now();
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(tmp, file);
  return file;
}

export function updateState(mutator, file = resolveDataFile()) {
  const current = loadState(file);
  const next = normalizeState(mutator(current));
  saveState(next, file);
  return next;
}
