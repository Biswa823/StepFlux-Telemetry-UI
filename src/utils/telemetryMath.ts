import type { DaySpectrumPoint, SessionIntegrityStatus, TelemetrySummary, TemporalScope, WalkSession } from '../types/telemetry';

export const SVG_GAUGE_RADIUS = 40;
export const SVG_GAUGE_CIRCUMFERENCE = 2 * Math.PI * SVG_GAUGE_RADIUS;
/** Active sweep is 270 degrees (75% of full circle) matching StepFlux Chrono-Gauge HUD. */
export const SVG_GAUGE_ARC_LENGTH = SVG_GAUGE_CIRCUMFERENCE * 0.75;
export const SVG_GAUGE_INACTIVE_OFFSET = SVG_GAUGE_CIRCUMFERENCE * 0.25;

export const MAX_VALID_CADENCE_STEPS_PER_SEC = 5.0;
export const DAILY_STEP_GOAL = 10_000;
export const DAILY_SFX_CAP = 15.0;

/**
 * Computes stroke-dashoffset for a 270-degree SVG Chrono-Gauge arc.
 * Returns a clamped value in [SVG_GAUGE_INACTIVE_OFFSET, SVG_GAUGE_CIRCUMFERENCE].
 */
export function computeGaugeStrokeOffset(currentValue: number, targetGoal: number): number {
  if (!Number.isFinite(currentValue) || !Number.isFinite(targetGoal) || targetGoal <= 0) {
    return SVG_GAUGE_CIRCUMFERENCE;
  }
  const ratio = Math.min(1, Math.max(0, currentValue / targetGoal));
  return Number((SVG_GAUGE_CIRCUMFERENCE - ratio * SVG_GAUGE_ARC_LENGTH).toFixed(2));
}

/**
 * Evaluates walk session telemetry against StepFlux anti-cheat invariants:
 * - Rejects cadence > 5.0 steps/sec
 * - Rejects stationary oscillation (shaker) when steps >= 150 and distance < 0.015 km
 */
export function evaluateSessionIntegrity(
  steps: number,
  distanceKm: number,
  durationMinutes: number
): SessionIntegrityStatus {
  const durationSeconds = Math.max(1, durationMinutes * 60);
  const cadence = steps / durationSeconds;

  if (cadence > MAX_VALID_CADENCE_STEPS_PER_SEC) {
    return 'cadence_flagged';
  }
  if (steps >= 150 && distanceKm < 0.015) {
    return 'shaker_flagged';
  }
  return 'verified';
}

export function getScopeWindowMs(scope: TemporalScope): number {
  switch (scope) {
    case 'Daily':
      return 86_400_000;
    case 'Weekly':
      return 7 * 86_400_000;
    case 'Monthly':
      return 30 * 86_400_000;
  }
}

export function filterSessionsByScope(
  sessions: readonly WalkSession[],
  scope: TemporalScope,
  referenceNowMs: number = Date.now()
): WalkSession[] {
  const windowMs = getScopeWindowMs(scope);
  return sessions.filter((session) => {
    const delta = referenceNowMs - session.timestamp;
    return delta >= 0 && delta <= windowMs;
  });
}

export function summarizeTelemetry(sessions: readonly WalkSession[]): TelemetrySummary {
  let totalDistanceKm = 0;
  let totalCalories = 0;
  let totalSteps = 0;
  let totalDurationMinutes = 0;
  let totalSfxEarned = 0;
  let flaggedCount = 0;

  for (const session of sessions) {
    totalDistanceKm += Math.max(0, session.distanceKm);
    totalCalories += Math.max(0, session.calories);
    totalSteps += Math.max(0, session.steps);
    totalDurationMinutes += Math.max(0, session.durationMinutes);
    if (session.integrityStatus === 'verified') {
      totalSfxEarned += Math.max(0, session.sfxEarned);
    } else {
      flaggedCount += 1;
    }
  }

  return {
    totalDistanceKm: Number(totalDistanceKm.toFixed(2)),
    totalCalories: Math.round(totalCalories),
    totalSteps,
    totalDurationMinutes,
    totalSfxEarned: Number(totalSfxEarned.toFixed(2)),
    sessionCount: sessions.length,
    flaggedCount,
  };
}

export function buildSevenDaySpectrum(
  sessions: readonly WalkSession[],
  referenceNowMs: number = Date.now()
): DaySpectrumPoint[] {
  const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;
  const today = new Date(referenceNowMs);
  const todayKey = today.toDateString();

  const points: DaySpectrumPoint[] = [];
  for (let i = 0; i < 7; i += 1) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() - (6 - i));
    const dateKey = targetDate.toDateString();

    let stepsForDay = 0;
    for (const session of sessions) {
      if (new Date(session.timestamp).toDateString() === dateKey) {
        stepsForDay += session.steps;
      }
    }

    points.push({
      dateKey,
      shortLabel: dayLetters[targetDate.getDay()],
      steps: stepsForDay,
      goalRatio: Math.min(1, stepsForDay / DAILY_STEP_GOAL),
      isToday: dateKey === todayKey,
    });
  }

  return points;
}

export function formatDurationCompact(totalMinutes: number): string {
  const clamped = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
}
