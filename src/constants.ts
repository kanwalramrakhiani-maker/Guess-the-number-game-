import { Difficulty } from "./types";

export const DIFFICULTY_CONFIG: Record<Difficulty, { range: [number, number], attempts: number, xpMult: number }> = {
  easy: { range: [1, 10], attempts: 5, xpMult: 1 },
  medium: { range: [1, 50], attempts: 8, xpMult: 2.5 },
  hard: { range: [1, 100], attempts: 10, xpMult: 5 },
  extreme: { range: [1, 1000], attempts: 12, xpMult: 15 },
};

export const INITIAL_STATS: any = {
  wins: 0,
  losses: 0,
  accuracy: 0,
  fastestGuessSecs: Infinity,
  highestStreak: 0,
  totalGuesses: 0,
  correctGuesses: 0,
  xp: 0,
  level: 1,
  coins: 0,
};

export const INITIAL_PROFILE: any = {
  name: "Player One",
  avatarId: "bot-1",
  unlockedThemes: ["neon-default"],
  activeTheme: "neon-default",
  achievements: [],
};
