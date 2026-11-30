// Defensive normalization of persisted state.
// Any corrupt / partial / legacy shape coming from localStorage is coerced
// into the exact structure the components expect, so the UI never crashes
// with "Cannot read properties of undefined".

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

const toNum = (v, fallback) => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) {
    return Number(v);
  }
  return fallback;
};

const toStr = (v, fallback = '') =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : fallback;

const hasId = (v) =>
  isObj(v) && (typeof v.id === 'string' || typeof v.id === 'number');

function dedupeById(list) {
  const seen = new Set();
  return list.filter((item) => {
    const id = String(item.id);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

const NODE_STATUSES = ['pending', 'in_progress', 'done'];
const VOTE_KEYS = ['going', 'maybe', 'cant'];

function sanitizeTasks(raw, fallback) {
  if (!Array.isArray(raw)) return fallback;
  return dedupeById(raw.filter(hasId)).map((t) => {
    const completed = Boolean(t.completed);
    const task = {
      ...t,
      id: String(t.id),
      title: toStr(t.title).trim() || 'Misión sin título',
      type: t.type === 'recurrente' ? 'recurrente' : 'one-shot',
      xp: Math.max(0, Math.round(toNum(t.xp, 25))),
      completed,
      stage: completed
        ? 'done'
        : t.stage === 'in_progress' || t.stage === 'backlog'
          ? t.stage
          : 'backlog',
      snoozed: !completed && Boolean(t.snoozed),
    };
    if (!completed) delete task.completedVia;
    if (Array.isArray(t.substeps)) {
      task.substeps = dedupeById(t.substeps.filter(hasId)).map((s) => ({
        ...s,
        id: String(s.id),
        label: toStr(s.label, 'Paso'),
        done: Boolean(s.done),
      }));
    } else {
      delete task.substeps;
    }
    return task;
  });
}

function sanitizeWeeklyMission(raw, fallback) {
  if (!isObj(raw)) return fallback;
  const steps =
    Array.isArray(raw.steps) && raw.steps.some(hasId)
      ? dedupeById(raw.steps.filter(hasId)).map((s) => ({
          ...s,
          id: String(s.id),
          label: toStr(s.label, 'Paso'),
          done: Boolean(s.done),
        }))
      : fallback.steps;
  return {
    ...fallback,
    ...raw,
    title: toStr(raw.title).trim() || fallback.title,
    rewardXp: Math.max(0, toNum(raw.rewardXp, fallback.rewardXp)),
    rewardClaimed: Boolean(raw.rewardClaimed),
    steps,
  };
}

function sanitizeWeekDays(raw, fallback) {
  if (!Array.isArray(raw) || raw.length !== 7) return fallback;
  if (!raw.every((d) => isObj(d) && typeof d.key === 'string')) return fallback;
  return raw.map((d) => ({ ...d, name: toStr(d.name, d.key) }));
}

function sanitizeMessages(raw, fallback) {
  if (!Array.isArray(raw)) return fallback;
  return dedupeById(raw.filter(hasId)).map((m) => ({
    ...m,
    id: String(m.id),
    sender: m.sender === 'user' ? 'user' : 'bot',
    time: toStr(m.time),
    text: toStr(m.text),
    taskId:
      typeof m.taskId === 'string' || typeof m.taskId === 'number'
        ? String(m.taskId)
        : undefined,
  }));
}

function sanitizeMonthHistory(raw, fallback) {
  const src = isObj(raw) ? raw : {};
  const out = { ...fallback, ...src };
  [
    'baseCompletedOneShot',
    'baseCompletedRecurrente',
    'baseTotalPlanned',
    'bestDailyStreak',
    'baseTelegramCompletedCount',
  ].forEach((k) => {
    out[k] = Math.max(0, toNum(src[k], fallback[k]));
  });
  out.monthName = toStr(src.monthName) || fallback.monthName;
  out.topDay = toStr(src.topDay) || fallback.topDay;
  return out;
}

function sanitizeCanvas(raw, fallback) {
  if (!isObj(raw)) return fallback;
  const nodes = Array.isArray(raw.nodes)
    ? dedupeById(raw.nodes.filter(hasId)).map((n) => ({
        ...n,
        id: String(n.id),
        title: toStr(n.title),
        status: NODE_STATUSES.includes(n.status) ? n.status : 'pending',
        x: Math.min(828, Math.max(0, toNum(n.x, 40))),
        y: Math.min(338, Math.max(0, toNum(n.y, 40))),
        syncedToGoal: Boolean(n.syncedToGoal),
      }))
    : fallback.nodes;
  const nodeIds = new Set(nodes.map((n) => n.id));
  const edges = Array.isArray(raw.edges)
    ? dedupeById(raw.edges.filter(hasId))
        .map((e) => ({ ...e, id: String(e.id), from: String(e.from), to: String(e.to) }))
        .filter((e) => nodeIds.has(e.from) && nodeIds.has(e.to))
    : fallback.edges;
  const strokes = Array.isArray(raw.strokes)
    ? dedupeById(raw.strokes.filter(hasId))
        .map((s) => ({
          ...s,
          id: String(s.id),
          color: toStr(s.color, '#4f46e5'),
          points: Array.isArray(s.points)
            ? s.points.filter(
                (p) =>
                  isObj(p) && Number.isFinite(p.x) && Number.isFinite(p.y)
              )
            : [],
        }))
        .filter((s) => s.points.length > 0)
    : [];
  return { ...raw, nodes, edges, strokes };
}

function sanitizeSocial(raw, fallback) {
  if (!isObj(raw)) return fallback;
  const outings = Array.isArray(raw.outings)
    ? dedupeById(raw.outings.filter(hasId)).map((o) => {
        const votes = isObj(o.votes) ? o.votes : {};
        return {
          ...o,
          id: String(o.id),
          title: toStr(o.title, 'Salida'),
          date: toStr(o.date),
          location: toStr(o.location),
          description: toStr(o.description),
          attendees: Array.isArray(o.attendees)
            ? o.attendees.filter((a) => isObj(a))
            : [],
          votes: Object.fromEntries(
            VOTE_KEYS.map((k) => [k, Math.max(0, Math.round(toNum(votes[k], 0)))])
          ),
          userVote: VOTE_KEYS.includes(o.userVote) ? o.userVote : null,
        };
      })
    : fallback.outings;
  const workshops = Array.isArray(raw.workshops)
    ? dedupeById(raw.workshops.filter(hasId)).map((w) => {
        const totalSessions = Math.max(1, Math.round(toNum(w.totalSessions, 1)));
        return {
          ...w,
          id: String(w.id),
          title: toStr(w.title, 'Taller'),
          host: toStr(w.host),
          nextTopic: toStr(w.nextTopic),
          totalSessions,
          completedSessions: Math.min(
            totalSessions,
            Math.max(0, Math.round(toNum(w.completedSessions, 0)))
          ),
          xpPerSession: Math.max(0, toNum(w.xpPerSession, 25)),
        };
      })
    : fallback.workshops;
  return { ...raw, outings, workshops };
}

export function sanitizeState(parsed, defaults) {
  if (!isObj(parsed)) return defaults;
  return {
    ...defaults,
    xp: Math.max(0, Math.round(toNum(parsed.xp, defaults.xp))),
    weekStreak: Math.max(0, Math.round(toNum(parsed.weekStreak, defaults.weekStreak))),
    weeklyMission: sanitizeWeeklyMission(parsed.weeklyMission, defaults.weeklyMission),
    tasks: sanitizeTasks(parsed.tasks, defaults.tasks),
    weekDays: sanitizeWeekDays(parsed.weekDays, defaults.weekDays),
    telegramMessages: sanitizeMessages(parsed.telegramMessages, defaults.telegramMessages),
    monthHistory: sanitizeMonthHistory(parsed.monthHistory, defaults.monthHistory),
    canvas: sanitizeCanvas(parsed.canvas, defaults.canvas),
    social: sanitizeSocial(parsed.social, defaults.social),
  };
}
