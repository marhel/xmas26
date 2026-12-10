const PREFIX = 'chess-score:';

export function scoreKey(opponent, player = 'Farfar') {
  return `${PREFIX}${opponent}:${player}`;
}

// Nyckel från före spelarval fanns – läses som Farfar.
export function legacyScoreKey(opponent) {
  return `${PREFIX}${opponent}`;
}

export function readScore(storage, key, fallbackKey) {
  try {
    let raw = storage.getItem(key);
    if (raw == null && fallbackKey) raw = storage.getItem(fallbackKey);
    const saved = JSON.parse(raw ?? 'null');
    return {
      w: Number.isFinite(saved?.w) ? saved.w : 0,
      b: Number.isFinite(saved?.b) ? saved.b : 0,
      d: Number.isFinite(saved?.d) ? saved.d : 0,
    };
  } catch {
    return { w: 0, b: 0, d: 0 };
  }
}

const RESULTS = { '1-0': 'w', '0-1': 'b', '1/2-1/2': 'd' };

export function recordResult(storage, key, result) {
  const field = RESULTS[result];
  if (!field) return;
  const score = readScore(storage, key);
  score[field] += 1;
  try {
    storage.setItem(key, JSON.stringify(score));
  } catch {
    // Poängen går att leva utan om webbläsaren spärrar lokal lagring.
  }
}

export function removeResult(storage, key, result) {
  const field = RESULTS[result];
  if (!field) return;
  const score = readScore(storage, key);
  score[field] = Math.max(0, score[field] - 1);
  try {
    storage.setItem(key, JSON.stringify(score));
  } catch {
    // Samma som recordResult: poängen går att leva utan.
  }
}

export function formatScore(score, whiteName, blackName) {
  const draw = score.d > 0 ? ` (${score.d} remi)` : '';
  return `${whiteName} ${score.w} - ${score.b} ${blackName}${draw}`;
}
