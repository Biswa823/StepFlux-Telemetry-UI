export type TemporalScope = 'Daily' | 'Weekly' | 'Monthly';

export type SessionIntegrityStatus = 'verified' | 'cadence_flagged' | 'shaker_flagged';

export interface WalkSession {
  id: string;
  title: string;
  steps: number;
  distanceKm: number;
  durationMinutes: number;
  calories: number;
  sfxEarned: number;
  timestamp: number;
  integrityStatus: SessionIntegrityStatus;
}

export interface TelemetrySummary {
  totalDistanceKm: number;
  totalCalories: number;
  totalSteps: number;
  totalDurationMinutes: number;
  totalSfxEarned: number;
  sessionCount: number;
  flaggedCount: number;
}

export interface DaySpectrumPoint {
  dateKey: string;
  shortLabel: string;
  steps: number;
  goalRatio: number;
  isToday: boolean;
}

export interface CanvasCardTheme {
  id: 'obsidian' | 'arctic';
  label: string;
  backgroundStart: string;
  backgroundMid: string;
  backgroundEnd: string;
  cardFill: string;
  cardBorder: string;
  accentLime: string;
  accentMint: string;
  textPrimary: string;
  textMuted: string;
}
