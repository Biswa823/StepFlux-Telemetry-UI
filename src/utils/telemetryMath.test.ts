import { describe, expect, it } from 'vitest';
import {
  buildSevenDaySpectrum,
  computeGaugeStrokeOffset,
  evaluateSessionIntegrity,
  filterSessionsByScope,
  formatDurationCompact,
  summarizeTelemetry,
  SVG_GAUGE_CIRCUMFERENCE,
  SVG_GAUGE_INACTIVE_OFFSET,
} from './telemetryMath';
import type { WalkSession } from '../types/telemetry';

const NOW = new Date('2026-12-09T12:00:00Z').getTime();

const SAMPLE_SESSIONS: WalkSession[] = [
  {
    id: 'w-1',
    title: 'Morning Stride',
    steps: 6400,
    distanceKm: 4.8,
    durationMinutes: 48,
    calories: 256,
    sfxEarned: 6.4,
    timestamp: NOW - 2 * 3600_000, // 2h ago (Daily)
    integrityStatus: 'verified',
  },
  {
    id: 'w-2',
    title: 'Evening Park Loop',
    steps: 5200,
    distanceKm: 3.9,
    durationMinutes: 42,
    calories: 208,
    sfxEarned: 5.2,
    timestamp: NOW - 3 * 86_400_000, // 3 days ago (Weekly)
    integrityStatus: 'verified',
  },
  {
    id: 'w-3',
    title: 'Suspicious Shake Test',
    steps: 400,
    distanceKm: 0.005,
    durationMinutes: 2,
    calories: 16,
    sfxEarned: 0.4,
    timestamp: NOW - 12 * 86_400_000, // 12 days ago (Monthly)
    integrityStatus: 'shaker_flagged',
  },
];

describe('telemetryMath', () => {
  it('computes bounded 270-degree SVG stroke offsets accurately', () => {
    expect(computeGaugeStrokeOffset(0, 10)).toBeCloseTo(SVG_GAUGE_CIRCUMFERENCE, 1);
    expect(computeGaugeStrokeOffset(10, 10)).toBeCloseTo(SVG_GAUGE_INACTIVE_OFFSET, 1);
    expect(computeGaugeStrokeOffset(25, 10)).toBeCloseTo(SVG_GAUGE_INACTIVE_OFFSET, 1);
    expect(computeGaugeStrokeOffset(-5, 10)).toBeCloseTo(SVG_GAUGE_CIRCUMFERENCE, 1);
  });

  it('flags unnatural cadence (>5 steps/sec) and stationary phone shaking', () => {
    expect(evaluateSessionIntegrity(3000, 2.2, 25)).toBe('verified');
    expect(evaluateSessionIntegrity(400, 0.3, 1)).toBe('cadence_flagged'); // 6.67 steps/s
    expect(evaluateSessionIntegrity(300, 0.008, 4)).toBe('shaker_flagged');
  });

  it('filters sessions cleanly by Daily, Weekly, and Monthly windows', () => {
    expect(filterSessionsByScope(SAMPLE_SESSIONS, 'Daily', NOW)).toHaveLength(1);
    expect(filterSessionsByScope(SAMPLE_SESSIONS, 'Weekly', NOW)).toHaveLength(2);
    expect(filterSessionsByScope(SAMPLE_SESSIONS, 'Monthly', NOW)).toHaveLength(3);
  });

  it('excludes flagged sessions from verified SFX earnings in telemetry summary', () => {
    const summary = summarizeTelemetry(SAMPLE_SESSIONS);
    expect(summary.totalSteps).toBe(12000);
    expect(summary.totalDistanceKm).toBe(8.71);
    expect(summary.totalSfxEarned).toBe(11.6); // w-3 excluded
    expect(summary.flaggedCount).toBe(1);
  });

  it('builds a 7-day rolling spectrum ending on reference day', () => {
    const spectrum = buildSevenDaySpectrum(SAMPLE_SESSIONS, NOW);
    expect(spectrum).toHaveLength(7);
    expect(spectrum[6].isToday).toBe(true);
    expect(spectrum[6].steps).toBe(6400);
    expect(spectrum[3].steps).toBe(5200);
  });

  it('formats durations compactly', () => {
    expect(formatDurationCompact(45)).toBe('45m');
    expect(formatDurationCompact(125)).toBe('2h 5m');
  });
});
