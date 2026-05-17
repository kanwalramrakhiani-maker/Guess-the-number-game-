export type Difficulty = 'easy' | 'medium' | 'hard' | 'extreme';

export type GameMode = 'classic' | 'timer' | 'speed' | 'survival' | 'endless';

export interface GameStats {
  wins: number;
  losses: number;
  accuracy: number; // percentage
  fastestGuessSecs: number;
  highestStreak: number;
  totalGuesses: number;
  correctGuesses: number;
  xp: number;
  level: number;
  coins: number;
}

export interface PlayerProfile {
  name: string;
  avatarId: string;
  unlockedThemes: string[];
  activeTheme: string;
  achievements: string[];
}

export interface HistoryEntry {
  date: string;
  score: number;
  mode: GameMode;
  difficulty: Difficulty;
  won: boolean;
  timeUsed?: number;
  attemptsUsed: number;
}

export interface GameState {
  target: number;
  range: [number, number];
  attemptsRemaining: number;
  maxAttempts: number;
  history: number[];
  status: 'playing' | 'won' | 'lost' | 'idle';
  startTime: number;
  endTime?: number;
  hints: string[];
  lastAiHint?: string;
  combo: number;
}
