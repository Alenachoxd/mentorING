export const LEVELS = [
  { level: 1, title: 'Explorador', minXp: 0, maxXp: 150 },
  { level: 2, title: 'Constructor', minXp: 150, maxXp: 350 },
  { level: 3, title: 'Estratega', minXp: 350, maxXp: 600 },
  { level: 4, title: 'Ejecutor Pro', minXp: 600, maxXp: 900 },
  { level: 5, title: 'Leyenda Flow', minXp: 900, maxXp: 1400 },
];

export function getLevelInfo(xp) {
  const safeXp = Math.max(0, Number(xp) || 0);
  let current = LEVELS[0];

  for (const lvl of LEVELS) {
    if (safeXp >= lvl.minXp) {
      current = lvl;
    }
  }

  const isMaxLevel = current.level === LEVELS[LEVELS.length - 1].level;
  const span = current.maxXp - current.minXp;
  const currentLevelXp = safeXp - current.minXp;
  // floor (not round) so 599/600 never shows "100%" while still at Nivel 3
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.floor((currentLevelXp / span) * 100))
  );
  const xpToNext = isMaxLevel ? 0 : Math.max(0, current.maxXp - safeXp);

  return {
    level: current.level,
    title: current.title,
    xp: safeXp,
    minXp: current.minXp,
    nextLevelXp: current.maxXp,
    currentLevelXp,
    progressPercent,
    xpToNext,
    isMaxLevel,
  };
}

let idCounter = 0;

// Collision-safe IDs (Date.now() alone can repeat within the same millisecond)
export function createId(prefix) {
  idCounter = (idCounter + 1) % 1e6;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export function formatTimeNow() {
  return new Date().toLocaleTimeString('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
