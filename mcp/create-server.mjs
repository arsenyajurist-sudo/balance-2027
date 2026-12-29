/**
 * Balance 2027 MCP server factory.
 * Registers tools over a single JSON state file (see store.mjs).
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  SPHERES,
  SCORE_KEYS,
  TACTICS,
  TACTIC_IDS,
  setScores,
  updateWeek,
  addCheckin,
  deleteCheckin,
  summarize,
  checkinsBetween,
  planFor,
  executionScore,
  round1,
} from './core.mjs';
import { loadState, updateState, resolveDataFile } from './store.mjs';

const json = data => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });

function tool(handler) {
  return async args => {
    try {
      return json(await handler(args || {}));
    } catch (error) {
      return {
        isError: true,
        content: [{ type: 'text', text: 'Balance 2027: ' + (error && error.message ? error.message : String(error)) }],
      };
    }
  };
}

const scoresSchema = z.array(z.number().min(1).max(10)).length(SPHERES.length)
  .describe('12 scores from 1 to 10, in the fixed sphere order: ' + SPHERES.map((s, i) => `${i + 1}. ${s.name}`).join('; '));

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD');

export function createBalanceServer() {
  const server = new McpServer({
    name: 'balance-2027',
    version: '1.0.0',
  });

  server.registerTool('balance_info', {
    title: 'Balance 2027: storage and vocabulary',
    description: 'Show where the JSON state is stored, the 12 spheres, the score sets and the weekly tactic ids. Call this first if you are unsure how the data is structured.',
    inputSchema: {},
  }, tool(() => ({
    dataFile: resolveDataFile(),
    schema: 'balance-2027/v1',
    scoreSets: {
      now: 'current self-assessment (baseline)',
      t3: 'target in 3 months',
      y: 'target for 2027',
      long: 'target for 2032',
      fact3: 'actual measured in 3 months',
    },
    spheres: SPHERES.map((s, index) => ({ index: index + 1, ...s })),
    tactics: TACTICS,
    privacy: 'The JSON file stays on this machine. Do not paste personal scores into public chats or repositories.',
  })));

  server.registerTool('balance_get_state', {
    title: 'Balance 2027: read state',
    description: 'Read the full Balance 2027 state: 12-sphere scores and targets, weekly ticks, weekly focus, WAM notes and daily check-ins. The plan is omitted unless includePlan is true.',
    inputSchema: {
      includePlan: z.boolean().optional().describe('Include the plan (q1, year, long) in the response.'),
    },
  }, tool(({ includePlan }) => {
    const state = loadState();
    const { plan, baselineFacts, ...rest } = state;
    return includePlan ? { ...rest, plan, baselineFacts } : rest;
  }));

  server.registerTool('balance_summary', {
    title: 'Balance 2027: summary and dynamics',
    description: 'Return computed averages, deltas from the current score, weakest and strongest spheres, Execution Score by week, and check-in statistics. Useful for analysis and coaching.',
    inputSchema: {},
  }, tool(() => {
    const state = loadState();
    return { ...summarize(state), lastSaved: state.updatedAt || null };
  }));

  server.registerTool('balance_set_scores', {
    title: 'Balance 2027: set scores',
    description: 'Set one score set (now, t3, y, long or fact3) with exactly 12 integers from 1 to 10. Replaces the whole set. For now and fact3, confirm defaults to true; pass confirm=false to keep it a draft. Ask the user for their own numbers — never invent them.',
    inputSchema: {
      set: z.enum(SCORE_KEYS).describe('Which score set to replace.'),
      scores: scoresSchema,
      confirm: z.boolean().optional().describe('For now/fact3: mark the set as confirmed. For targets it is ignored.'),
    },
  }, tool(({ set, scores, confirm }) => {
    const effectiveConfirm = confirm === undefined ? (set === 'now' || set === 'fact3') : confirm;
    const next = updateState(state => setScores(state, { set, scores, confirm: effectiveConfirm }));
    return {
      ok: true,
      set,
      scores: next.scores,
      baselineConfirmed: next.baselineConfirmed,
      fact3Confirmed: next.fact3Confirmed,
      averages: summarize(next).averages,
    };
  }));

  server.registerTool('balance_update_week', {
    title: 'Balance 2027: update a week',
    description: 'Update one 12-week cycle week (1–12): replace the tick list with checks, or add/remove tick ids; set the weekly focus; write WAM answers (worked / missed / change). Set clear=true to erase this week. Execution Score = ticks / 8 × 100%.',
    inputSchema: {
      week: z.number().int().min(1).max(12),
      checks: z.array(z.enum(TACTIC_IDS)).optional().describe('Replace the full list of completed tactic ids for this week.'),
      addChecks: z.array(z.enum(TACTIC_IDS)).optional().describe('Add completed tactic ids without removing existing ticks.'),
      removeChecks: z.array(z.enum(TACTIC_IDS)).optional().describe('Remove tactic ids from the completed list.'),
      focus: z.string().max(500).optional().describe('Main focus of the week; empty string clears it.'),
      wam: z.object({
        worked: z.string().max(2000).optional(),
        missed: z.string().max(2000).optional(),
        change: z.string().max(2000).optional(),
      }).optional(),
      clear: z.boolean().optional().describe('Erase ticks, focus and WAM for this week.'),
    },
  }, tool(args => {
    const file = resolveDataFile();
    const current = loadState(file);
    const key = String(args.week);
    let checks = args.checks !== undefined ? args.checks : undefined;
    const hasAdd = Array.isArray(args.addChecks) && args.addChecks.length > 0;
    const hasRemove = Array.isArray(args.removeChecks) && args.removeChecks.length > 0;
    if (checks !== undefined || hasAdd || hasRemove) {
      const base = new Set(checks !== undefined ? checks : (current.weeks[key] || []));
      if (hasAdd) for (const id of args.addChecks) base.add(id);
      if (hasRemove) for (const id of args.removeChecks) base.delete(id);
      checks = [...base];
    }
    const hasWork = args.checks !== undefined || hasAdd || hasRemove || args.focus !== undefined || args.wam !== undefined || args.clear === true;
    if (!hasWork) throw new Error('nothing to change: pass checks/addChecks/removeChecks, focus, wam or clear');
    const next = updateState(state => updateWeek(state, {
      week: args.week,
      checks,
      focus: args.focus,
      wam: args.wam,
      clear: args.clear,
    }), file);
    return {
      ok: true,
      week: args.week,
      ticks: next.weeks[key] || [],
      focus: next.focus[key] || '',
      wam: next.wam[key] || {},
      executionScore: executionScore(next, args.week),
    };
  }));

  server.registerTool('balance_checkin', {
    title: 'Balance 2027: daily check-in',
    description: 'Save or merge a short daily check-in: sleep hours, work hours, energy 1–10, whether it was a family/day-off day, and a note. Date defaults to today. Only provided fields are changed.',
    inputSchema: {
      date: dateSchema.optional().describe('YYYY-MM-DD; defaults to today (local date is not guaranteed — better pass the user’s date).'),
      sleepHours: z.number().min(0).max(24).optional(),
      workHours: z.number().min(0).max(24).optional(),
      energy: z.number().min(1).max(10).optional(),
      familyDay: z.boolean().optional().describe('True if there was a family day or a proper day off.'),
      note: z.string().max(2000).optional(),
    },
  }, tool(args => {
    const next = updateState(state => addCheckin(state, {
      date: args.date,
      sleepHours: args.sleepHours,
      workHours: args.workHours,
      energy: args.energy,
      familyDay: args.familyDay,
      note: args.note,
    }));
    const date = args.date || new Date().toISOString().slice(0, 10);
    return { ok: true, date, checkin: next.checkins[date] };
  }));

  server.registerTool('balance_list_checkins', {
    title: 'Balance 2027: list check-ins',
    description: 'List daily check-ins, optionally between two dates, plus averages: sleep, work hours, energy, family days, overwork days (>6 h) and good-sleep days (≥7.5 h).',
    inputSchema: {
      from: dateSchema.optional(),
      to: dateSchema.optional(),
    },
  }, tool(({ from, to }) => {
    const state = loadState();
    return { ...checkinsBetween(state, { from, to }), sphereCount: SPHERES.length };
  }));

  server.registerTool('balance_delete_checkin', {
    title: 'Balance 2027: delete a check-in',
    description: 'Delete one daily check-in by date. Use only when the user explicitly asks to remove it.',
    inputSchema: { date: dateSchema },
  }, tool(({ date }) => {
    const next = updateState(state => deleteCheckin(state, date));
    return { ok: true, date, remainingCheckins: Object.keys(next.checkins).length };
  }));

  server.registerTool('balance_get_plan', {
    title: 'Balance 2027: read the plan',
    description: 'Return the plan from the JSON: q1 (priorities, support spheres, tactics, if-then), year (priorities, quarters, stop-list, codex) or long (2032 metrics, picture, milestones, scenarios). Horizon "all" returns everything plus baseline facts.',
    inputSchema: {
      horizon: z.enum(['all', 'q1', 'year', 'long']).optional().describe('Defaults to all.'),
    },
  }, tool(({ horizon }) => {
    const state = loadState();
    const chosen = planFor(state, horizon || 'all');
    return horizon && horizon !== 'all' ? { horizon, plan: chosen } : { plan: chosen, baselineFacts: state.baselineFacts || [] };
  }));

  return server;
}

export { round1 };
