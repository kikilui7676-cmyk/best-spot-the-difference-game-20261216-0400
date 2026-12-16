// Persistent progress (localStorage, with an in-memory fallback for file://
// and privacy modes) plus the 24-award cabinet. Awards are checked against a
// stats snapshot after every meaningful event; newly earned ones toast.

const KEY = 'twin-worlds-atlas-v1';
let memoryFallback = null;

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...freshProgress(), ...JSON.parse(raw) };
  } catch { /* fall through */ }
  return memoryFallback ? structuredClone(memoryFallback) : freshProgress();
}

export function saveProgress(progress) {
  memoryFallback = structuredClone(progress);
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* memory only */ }
}

function freshProgress() {
  return {
    scenes: {},          // sceneId -> { stars, bestScore, bestTime }
    awards: {},          // awardId -> true
    stats: {
      scenesCleared: 0, differencesFound: 0, perfectScenes: 0, hintsUsed: 0,
      misses: 0, bestStreak: 0, blitzBest: 0, dailyCleared: 0, zenCleared: 0,
      regionsCleared: 0, totalScore: 0, fastestClear: null,
    },
  };
}

/** Stars for a clear: 3 = no misses & no hints, 2 = one slip, else 1. */
export function starsFor({ misses, hints }) {
  if (misses === 0 && hints === 0) return 3;
  if (misses + hints <= 2) return 2;
  return 1;
}

export const AWARDS = [
  { id: 'first-lie', icon: '🔍', name: 'First Lie Caught', desc: 'Find your first difference.', test: (s) => s.differencesFound >= 1 },
  { id: 'scene-1', icon: '🗺️', name: 'Atlas Opened', desc: 'Clear your first scene.', test: (s) => s.scenesCleared >= 1 },
  { id: 'scene-10', icon: '🧭', name: 'Seasoned Traveller', desc: 'Clear 10 scenes.', test: (s) => s.scenesCleared >= 10 },
  { id: 'scene-32', icon: '🌍', name: 'Third of the World', desc: 'Clear 32 scenes.', test: (s) => s.scenesCleared >= 32 },
  { id: 'scene-64', icon: '🌏', name: 'Two Worlds Down', desc: 'Clear 64 scenes.', test: (s) => s.scenesCleared >= 64 },
  { id: 'scene-96', icon: '👑', name: 'Keeper of the Atlas', desc: 'Clear all 96 scenes.', test: (s) => s.scenesCleared >= 96 },
  { id: 'diff-50', icon: '👀', name: 'Sharp Eyes', desc: 'Find 50 differences.', test: (s) => s.differencesFound >= 50 },
  { id: 'diff-200', icon: '🦅', name: 'Hawk Vision', desc: 'Find 200 differences.', test: (s) => s.differencesFound >= 200 },
  { id: 'diff-672', icon: '💎', name: 'Every Last Lie', desc: 'Find all 672 differences.', test: (s) => s.differencesFound >= 672 },
  { id: 'perfect-1', icon: '✨', name: 'Flawless', desc: 'Clear a scene with no misses or hints.', test: (s) => s.perfectScenes >= 1 },
  { id: 'perfect-10', icon: '🌟', name: 'Untouchable', desc: 'Clear 10 scenes flawlessly.', test: (s) => s.perfectScenes >= 10 },
  { id: 'streak-5', icon: '🔥', name: 'On Fire', desc: 'Reach a 5-find streak.', test: (s) => s.bestStreak >= 5 },
  { id: 'streak-8', icon: '☄️', name: 'Comet', desc: 'Reach an 8-find streak.', test: (s) => s.bestStreak >= 8 },
  { id: 'fast-30', icon: '⚡', name: 'Blink and Miss It', desc: 'Clear a scene in under 30 seconds.', test: (s) => s.fastestClear !== null && s.fastestClear < 30 },
  { id: 'fast-60', icon: '🏃', name: 'Quick Study', desc: 'Clear a scene in under a minute.', test: (s) => s.fastestClear !== null && s.fastestClear < 60 },
  { id: 'region-1', icon: '🏮', name: 'Region Complete', desc: 'Clear all 8 hours of one region.', test: (s) => s.regionsCleared >= 1 },
  { id: 'region-6', icon: '🛤️', name: 'Half the Map', desc: 'Complete 6 regions.', test: (s) => s.regionsCleared >= 6 },
  { id: 'region-12', icon: '🏔️', name: 'Every Horizon', desc: 'Complete all 12 regions.', test: (s) => s.regionsCleared >= 12 },
  { id: 'blitz-3', icon: '⏱️', name: 'Blitz Runner', desc: 'Clear 3 scenes in one Blitz run.', test: (s) => s.blitzBest >= 3 },
  { id: 'blitz-6', icon: '🚀', name: 'Blitz Legend', desc: 'Clear 6 scenes in one Blitz run.', test: (s) => s.blitzBest >= 6 },
  { id: 'daily-1', icon: '📅', name: 'Daily Ritual', desc: 'Clear a Daily Mirror.', test: (s) => s.dailyCleared >= 1 },
  { id: 'daily-7', icon: '🗓️', name: 'Week of Mirrors', desc: 'Clear 7 Daily Mirrors.', test: (s) => s.dailyCleared >= 7 },
  { id: 'zen-5', icon: '🧘', name: 'Zen Master', desc: 'Clear 5 scenes in Zen mode.', test: (s) => s.zenCleared >= 5 },
  { id: 'score-100k', icon: '🏆', name: 'Six Figures', desc: 'Earn 100,000 total score.', test: (s) => s.totalScore >= 100000 },
];

/** Award anything newly earned; returns the list of new awards. */
export function checkAwards(progress) {
  const fresh = [];
  for (const award of AWARDS) {
    if (!progress.awards[award.id] && award.test(progress.stats)) {
      progress.awards[award.id] = true;
      fresh.push(award);
    }
  }
  return fresh;
}
