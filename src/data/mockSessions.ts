import type { WalkSession } from '../types/telemetry';

const now = Date.now();
const HOUR = 3_600_000;
const DAY = 86_400_000;

export const INITIAL_WALK_SESSIONS: WalkSession[] = [
  {
    id: 'sf-101',
    title: 'Morning Coastal Tempo',
    steps: 6_420,
    distanceKm: 4.82,
    durationMinutes: 46,
    calories: 257,
    sfxEarned: 6.42,
    timestamp: now - 3 * HOUR,
    integrityStatus: 'verified',
  },
  {
    id: 'sf-102',
    title: 'Midday Cadence Loop',
    steps: 4_180,
    distanceKm: 3.14,
    durationMinutes: 34,
    calories: 167,
    sfxEarned: 4.18,
    timestamp: now - 1 * DAY - 2 * HOUR,
    integrityStatus: 'verified',
  },
  {
    id: 'sf-103',
    title: 'Apex Perimeter 10K Push',
    steps: 10_340,
    distanceKm: 7.76,
    durationMinutes: 82,
    calories: 414,
    sfxEarned: 10.34,
    timestamp: now - 2 * DAY - 4 * HOUR,
    integrityStatus: 'verified',
  },
  {
    id: 'sf-104',
    title: 'Twilight Recovery Walk',
    steps: 5_110,
    distanceKm: 3.83,
    durationMinutes: 41,
    calories: 204,
    sfxEarned: 5.11,
    timestamp: now - 4 * DAY - 1 * HOUR,
    integrityStatus: 'verified',
  },
  {
    id: 'sf-105',
    title: 'Sensor Drift Calibration',
    steps: 7_850,
    distanceKm: 5.89,
    durationMinutes: 61,
    calories: 314,
    sfxEarned: 7.85,
    timestamp: now - 5 * DAY - 3 * HOUR,
    integrityStatus: 'verified',
  },
  {
    id: 'sf-106',
    title: 'Endurance Trail Block',
    steps: 12_400,
    distanceKm: 9.3,
    durationMinutes: 104,
    calories: 496,
    sfxEarned: 12.4,
    timestamp: now - 11 * DAY,
    integrityStatus: 'verified',
  },
];
