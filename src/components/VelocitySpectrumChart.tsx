import React, { useState } from 'react';
import type { DaySpectrumPoint } from '../types/telemetry';
import { DAILY_STEP_GOAL } from '../utils/telemetryMath';

interface VelocitySpectrumChartProps {
  points: DaySpectrumPoint[];
  liveStepsToday: number;
}

export const VelocitySpectrumChart: React.FC<VelocitySpectrumChartProps> = ({
  points,
  liveStepsToday,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(points.length - 1);
  const activePoint = points[selectedIdx] ?? points[points.length - 1];
  const efficiencyPct = Math.min(100, Math.round((liveStepsToday / DAILY_STEP_GOAL) * 100));

  return (
    <section
      aria-label="7-Day Velocity Spectrum"
      className="bg-slate-900/90 rounded-2xl p-5 border border-white/10 shadow-xl flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400 block">
            VELOCITY SPECTRUM // 7-DAY CADENCE
          </span>
          <h2 className="font-['Space_Grotesk'] text-xl font-bold text-white mt-0.5">
            Weekly Stride Distribution
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs bg-slate-800 border border-white/10 px-2.5 py-1 rounded-lg text-lime-300 font-bold">
            TODAY: {liveStepsToday.toLocaleString()} STEPS
          </span>
          <span className="font-mono text-xs text-slate-400">GOAL: 10,000 / DAY</span>
        </div>
      </div>

      {/* SVG + Interactive Bar Horizon */}
      <div className="bg-slate-950/70 rounded-xl p-4 border border-white/5 relative">
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">
            10K TARGET THRESHOLD ({activePoint?.dateKey ?? ''}:{' '}
            <strong className="text-lime-400">{activePoint?.steps.toLocaleString() ?? 0} steps</strong>)
          </span>
          <span className="font-mono text-[10px] text-emerald-400 font-bold">
            EFFICIENCY: {efficiencyPct}%
          </span>
        </div>

        {/* Dashed threshold SVG guide */}
        <div className="relative h-36 flex items-end gap-2.5 pt-4">
          <svg
            className="absolute inset-x-0 top-4 w-full h-[1px] pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              x1="0"
              y1="0"
              x2="100%"
              y2="0"
              stroke="#84cc16"
              strokeOpacity="0.4"
              strokeDasharray="6 4"
              strokeWidth="1.5"
            />
          </svg>

          {points.map((pt, idx) => {
            const heightPct = Math.max(12, Math.round(pt.goalRatio * 100));
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={pt.dateKey}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group focus:outline-none"
                aria-label={`${pt.dateKey}: ${pt.steps} steps`}
              >
                <div className="w-full h-full flex items-end justify-center">
                  <div
                    className={`w-full max-w-[36px] rounded-t-md transition-all duration-500 ${
                      pt.isToday
                        ? 'bg-gradient-to-t from-lime-500 to-lime-300 shadow-[0_0_16px_rgba(163,230,53,0.45)]'
                        : isSelected
                          ? 'bg-emerald-400/80'
                          : 'bg-slate-700/80 group-hover:bg-slate-600'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={`font-mono text-xs font-bold ${
                    pt.isToday
                      ? 'text-lime-400'
                      : isSelected
                        ? 'text-emerald-300'
                        : 'text-slate-400'
                  }`}
                >
                  {pt.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
