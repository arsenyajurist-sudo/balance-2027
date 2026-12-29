/**
 * Balance 2027 core — shared domain logic used by the MCP server.
 * Pure functions: take a state object, return a new state (no I/O here).
 */

export const SPHERES = [
  { id: 'environment', name: 'Что вокруг меня', short: 'Среда' },
  { id: 'family', name: 'Семья и окружение', short: 'Семья' },
  { id: 'love', name: 'Отношения и любовь', short: 'Любовь' },
  { id: 'children', name: 'Дети', short: 'Дети' },
  { id: 'health', name: 'Здоровье', short: 'Здоровье' },
  { id: 'beauty', name: 'Красота', short: 'Красота' },
  { id: 'rest', name: 'Отдых и энергия', short: 'Отдых' },
  { id: 'money', name: 'Деньги', short: 'Деньги' },
  { id: 'career', name: 'Карьера, статус, успех', short: 'Карьера' },
  { id: 'hobby', name: 'Хобби, увлечения, яркость жизни', short: 'Хобби' },
  { id: 'growth', name: 'Развиваю себя, вложения на перспективу', short: 'Развитие' },
  { id: 'meaning', name: 'Духовность', short: 'Смысл' },
];

export const SCORE_KEYS = ['now', 't3', 'y', 'long', 'fact3'];
export const TARGET_KEYS = ['now', 't3', 'y', 'long', 'fact3'];
export const TACTICS = [
  { id: 'sleep', label: 'Сон 7,5 ч (5 ночей)' },
  { id: 'move', label: 'Движение 3 раза в неделю' },
  { id: 'main', label: 'Главное дело дня (5 дней)' },
  { id: 'money', label: 'Финансовая пятница 30 минут' },
  { id: 'family', label: 'Семейный день без работы' },
  { id: 'growth', label: '20 минут чтения или учёбы' },
  { id: 'order', label: '15 минут порядка (5 дней)' },
  { id: 'wam', label: 'WAM + план недели' },
];
export const TACTIC_IDS = TACTICS.map(item => item.id);

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function normalizeDate(value) {
  const date = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('date must be YYYY-MM-DD');
  const parsed = new Date(date + 'T00:00:00Z');
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error('date is not a real calendar date');
  }
  return date;
}

export function validateScores(scores) {
  if (!Array.isArray(scores) || scores.length !== SPHERES.length) {
    throw new Error(`scores must be an array of ${SPHERES.length} numbers (1–10), one per sphere`);
  }
  const out = scores.map((value, index) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 1 || n > 10) {
      throw new Error(`score #${index + 1} (${SPHERES[index].name}) must be a number from 1 to 10`);
    }
    return Math.round(n);
  });
  return out;
}

export function normalizeState(raw) {
  if (!isObject(raw)) throw new Error('state must be a JSON object');
  if (raw.schema !== 'balance-2027/v1') throw new Error('unsupported schema (expected balance-2027/v1)');
  const next = structuredClone(raw);
  next.profile = isObject(next.profile) ? next.profile : {};
  next.cycle = isObject(next.cycle) ? next.cycle : { start: '2027-01-04', weeks: 12 };
  next.weeks = isObject(next.weeks) ? next.weeks : {};
  next.focus = isObject(next.focus) ? next.focus : {};
  next.wam = isObject(next.wam) ? next.wam : {};
  next.checkins = isObject(next.checkins) ? next.checkins : {};
  if (!isObject(next.scores)) throw new Error('scores object is required');
  for (const key of ['now', 't3', 'y', 'long']) {
    next.scores[key] = validateScores(next.scores[key]);
  }
  next.scores.fact3 = next.scores.fact3 === null || typeof next.scores.fact3 === 'undefined'
    ? null
    : validateScores(next.scores.fact3);
  next.baselineConfirmed = next.baselineConfirmed === true;
  next.fact3Confirmed = next.fact3Confirmed === true;
  return next;
}

export function setScores(state, { set, scores, confirm }) {
  if (!SCORE_KEYS.includes(set)) throw new Error(`set must be one of: ${SCORE_KEYS.join(', ')}`);
  const clean = validateScores(scores);
  const next = structuredClone(state);
  next.scores[set] = clean;
  if (set === 'now' && confirm === true) next.baselineConfirmed = true;
  if (set === 'now' && confirm === false) next.baselineConfirmed = false;
  if (set === 'fact3' && confirm === true) next.fact3Confirmed = true;
  if (set === 'fact3' && confirm === false) next.fact3Confirmed = false;
  next.updatedAt = new Date().toISOString();
  return next;
}

export function updateWeek(state, { week, checks, focus, wam, clear }) {
  const number = Number(week);
  if (!Number.isInteger(number) || number < 1 || number > 12) throw new Error('week must be an integer from 1 to 12');
  const key = String(number);
  const next = structuredClone(state);
  if (clear === true) {
    delete next.weeks[key];
    delete next.focus[key];
    delete next.wam[key];
    next.updatedAt = new Date().toISOString();
    return next;
  }
  if (Array.isArray(checks)) {
    const unique = [...new Set(checks.map(String))];
    const unknown = unique.filter(id => !TACTIC_IDS.includes(id));
    if (unknown.length) throw new Error(`unknown tactic id(s): ${unknown.join(', ')}; available: ${TACTIC_IDS.join(', ')}`);
    if (unique.length === 0) delete next.weeks[key];
    else next.weeks[key] = unique;
  }
  if (typeof focus === 'string') {
    const text = focus.trim();
    if (text) next.focus[key] = text.slice(0, 500);
    else delete next.focus[key];
  }
  if (isObject(wam)) {
    const item = { ...(next.wam[key] || {}) };
    for (const field of ['worked', 'missed', 'change']) {
      if (typeof wam[field] === 'string') {
        const text = wam[field].trim();
        if (text) item[field] = text.slice(0, 2000);
        else delete item[field];
      }
    }
    if (Object.keys(item).length) next.wam[key] = item;
    else delete next.wam[key];
  }
  next.updatedAt = new Date().toISOString();
  return next;
}

export function addCheckin(state, { date, sleepHours, workHours, energy, familyDay, note }) {
  const day = normalizeDate(date || new Date().toISOString().slice(0, 10));
  const next = structuredClone(state);
  const entry = { ...(next.checkins[day] || {}) };
  const setNumber = (field, value, min, max) => {
    if (typeof value === 'undefined' || value === null) return;
    const n = Number(value);
    if (!Number.isFinite(n) || n < min || n > max) throw new Error(`${field} must be a number from ${min} to ${max}`);
    entry[field] = Math.round(n * 10) / 10;
  };
  setNumber('sleep', sleepHours, 0, 24);
  setNumber('work', workHours, 0, 24);
  setNumber('energy', energy, 1, 10);
  if (typeof familyDay === 'boolean') entry.familyDay = familyDay;
  if (typeof note === 'string') {
    const text = note.trim();
    if (text) entry.note = text.slice(0, 2000);
    else delete entry.note;
  }
  if (!Object.keys(entry).length) throw new Error('nothing to save: pass at least one of sleepHours, workHours, energy, familyDay, note');
  next.checkins[day] = entry;
  next.updatedAt = new Date().toISOString();
  return next;
}

export function deleteCheckin(state, date) {
  const day = normalizeDate(date);
  const next = structuredClone(state);
  if (!next.checkins[day]) throw new Error(`no check-in for ${day}`);
  delete next.checkins[day];
  next.updatedAt = new Date().toISOString();
  return next;
}

export function round1(value) {
  return Math.round(Number(value) * 10) / 10;
}

export function average(scores) {
  if (!Array.isArray(scores) || !scores.length) return null;
  return round1(scores.reduce((sum, value) => sum + Number(value || 0), 0) / scores.length);
}

export function executionScore(state, week) {
  const key = String(week);
  const done = Array.isArray(state.weeks[key]) ? state.weeks[key].length : 0;
  return done ? Math.round((done / TACTICS.length) * 100) : null;
}

export function summarize(state) {
  const scores = state.scores;
  const averages = {};
  for (const key of ['now', 't3', 'y', 'long', 'fact3']) {
    averages[key] = scores[key] ? average(scores[key]) : null;
  }
  const now = scores.now;
  const deltas = {
    t3: scores.t3.map((value, i) => round1(value - now[i])),
    y: scores.y.map((value, i) => round1(value - now[i])),
    long: scores.long.map((value, i) => round1(value - now[i])),
    fact3: scores.fact3 ? scores.fact3.map((value, i) => round1(value - now[i])) : null,
  };
  const sorted = SPHERES.map((sphere, index) => ({ id: sphere.id, name: sphere.short, now: now[index], t3: scores.t3[index] }))
    .sort((a, b) => a.now - b.now);
  const weekNumbers = [];
  for (const key of new Set([...Object.keys(state.weeks), ...Object.keys(state.focus), ...Object.keys(state.wam)])) {
    const n = Number(key);
    if (Number.isInteger(n) && n >= 1 && n <= 12) weekNumbers.push(n);
  }
  weekNumbers.sort((a, b) => a - b);
  const weeks = weekNumbers.map(n => ({ week: n, ticks: (state.weeks[String(n)] || []).length, executionScore: executionScore(state, n), focus: state.focus[String(n)] || '', wam: state.wam[String(n)] || {} }));
  const allScores = weeks.map(item => item.executionScore).filter(value => value !== null);
  const checkinDays = Object.keys(state.checkins).sort();
  return {
    schema: state.schema,
    profile: state.profile,
    baselineConfirmed: state.baselineConfirmed,
    fact3Confirmed: state.fact3Confirmed,
    averages,
    deltas,
    lowest: sorted.slice(0, 3),
    strongest: sorted.slice(-3).reverse(),
    weeks,
    averageExecutionScore: allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : null,
    checkinDays: checkinDays.length,
    lastCheckin: checkinDays.length ? { date: checkinDays[checkinDays.length - 1], ...state.checkins[checkinDays[checkinDays.length - 1]] } : null,
  };
}

export function checkinsBetween(state, { from, to } = {}) {
  const keys = Object.keys(state.checkins).sort().filter(day => {
    if (from && day < normalizeDate(from)) return false;
    if (to && day > normalizeDate(to)) return false;
    return true;
  });
  const items = keys.map(day => ({ date: day, ...state.checkins[day] }));
  const avg = field => {
    const values = items.map(item => item[field]).filter(value => typeof value === 'number');
    return values.length ? round1(values.reduce((a, b) => a + b, 0) / values.length) : null;
  };
  return {
    count: items.length,
    items,
    averages: {
      sleep: avg('sleep'),
      work: avg('work'),
      energy: avg('energy'),
      familyDays: items.filter(item => item.familyDay === true).length,
      overworkDays: items.filter(item => typeof item.work === 'number' && item.work > 6).length,
      goodSleepDays: items.filter(item => typeof item.sleep === 'number' && item.sleep >= 7.5).length,
    },
  };
}

export function planFor(state, horizon) {
  const plan = state.plan || {};
  if (!horizon || horizon === 'all') return plan;
  if (!['q1', 'year', 'long'].includes(horizon)) throw new Error('horizon must be q1, year, long or all');
  if (!plan[horizon]) throw new Error(`plan.${horizon} is not present in this state file`);
  return plan[horizon];
}
