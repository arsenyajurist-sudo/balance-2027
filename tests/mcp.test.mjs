import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function connect() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'balance-2027-test-'));
  const dataFile = path.join(dir, 'balance-2027.json');
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(root, 'mcp', 'server.mjs')],
    env: { ...process.env, BALANCE_DATA_FILE: dataFile },
    stderr: 'pipe',
  });
  const client = new Client({ name: 'balance-2027-test', version: '1.0.0' });
  await client.connect(transport);
  return { client, dataFile, dir, transport };
}

const parse = result => JSON.parse(result.content[0].text);

test('MCP stdio server exposes tools, reads demo state and writes JSON', async () => {
  const { client, dataFile, dir, transport } = await connect();
  try {
    const { tools } = await client.listTools();
    const names = tools.map(tool => tool.name);
    for (const expected of ['balance_info', 'balance_get_state', 'balance_summary', 'balance_set_scores', 'balance_update_week', 'balance_checkin', 'balance_list_checkins', 'balance_get_plan']) {
      assert.ok(names.includes(expected), 'missing tool ' + expected);
    }

    const info = parse(await client.callTool({ name: 'balance_info', arguments: {} }));
    assert.equal(info.schema, 'balance-2027/v1');
    assert.equal(info.spheres.length, 12);
    assert.equal(info.tactics.length, 8);
    assert.equal(info.dataFile, dataFile);

    const state = parse(await client.callTool({ name: 'balance_get_state', arguments: {} }));
    assert.equal(state.scores.now.length, 12);
    assert.equal(state.plan, undefined);

    const scores = [4, 5, 6, 7, 5, 6, 4, 5, 8, 5, 7, 6];
    const saved = parse(await client.callTool({ name: 'balance_set_scores', arguments: { set: 'now', scores } }));
    assert.equal(saved.ok, true);
    assert.deepEqual(saved.scores.now, scores);
    assert.equal(saved.baselineConfirmed, true);
    const summary = parse(await client.callTool({ name: 'balance_summary', arguments: {} }));
    assert.equal(summary.averages.now, 5.7);
    assert.equal(summary.lowest[0].now, 4);

    const week = parse(await client.callTool({ name: 'balance_update_week', arguments: { week: 1, addChecks: ['sleep', 'move', 'family'], focus: 'Первый шаг', wam: { worked: 'режим', missed: 'спорт', change: 'раньше спать' } } }));
    assert.deepEqual(week.ticks, ['sleep', 'move', 'family']);
    assert.equal(week.executionScore, 38);
    const week2 = parse(await client.callTool({ name: 'balance_update_week', arguments: { week: 1, removeChecks: ['family'] } }));
    assert.deepEqual(week2.ticks, ['sleep', 'move']);
    assert.equal(week2.executionScore, 25);

    const checkin = parse(await client.callTool({ name: 'balance_checkin', arguments: { date: '2027-01-05', sleepHours: 7.5, workHours: 5, energy: 8, familyDay: false, note: 'хороший день' } }));
    assert.equal(checkin.checkin.sleep, 7.5);
    const list = parse(await client.callTool({ name: 'balance_list_checkins', arguments: { from: '2027-01-01', to: '2027-01-31' } }));
    assert.equal(list.count, 1);
    assert.equal(list.averages.sleep, 7.5);
    assert.equal(list.averages.goodSleepDays, 1);

    const plan = parse(await client.callTool({ name: 'balance_get_plan', arguments: { horizon: 'q1' } }));
    assert.equal(plan.horizon, 'q1');
    assert.ok(Array.isArray(plan.plan.cards));
    assert.ok(plan.plan.cards.length === 4);

    const audit = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    assert.deepEqual(audit.scores.now, scores);
    assert.equal(audit.checkins['2027-01-05'].energy, 8);

    const bad = await client.callTool({ name: 'balance_set_scores', arguments: { set: 'now', scores: [11, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] } });
    assert.equal(bad.isError, true);
    const badWeek = await client.callTool({ name: 'balance_update_week', arguments: { week: 13, checks: [] } });
    assert.equal(badWeek.isError, true);
  } finally {
    await client.close();
    await transport.close().catch(() => {});
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
