import React from 'react';
import {
  computeGaugeStrokeOffset,
  SVG_GAUGE_ARC_LENGTH,
  SVG_GAUGE_CIRCUMFERENCE,
  SVG_GAUGE_RADIUS,
} from '../utils/telemetryMath';

interface ChronoGaugeProps {
  label: string;
  value: number;
  displayValue: string;
  unit: string;
  goal: number;
  footerLabel: string;
  footerValue: string;
  accentColor: string;
  icon: React.ReactNode;
}

export const ChronoGauge: React.FC<ChronoGaugeProps> = ({
  label,
  value,
  displayValue,
  unit,
  goal,
  footerLabel,
  footerValue,
  accentColor,
  icon,
}) => {
  const dashOffset = computeGaugeStrokeOffset(value, goal);
  const trackOffset = Number((SVG_GAUGE_CIRCUMFERENCE - SVG_GAUGE_ARC_LENGTH).toFixed(2));
  const pct = Math.min(100, Math.round((value / Math.max(1, goal)) * 100));

  return (
    <div
      className="bg-slate-900/70 rounded-xl p-4 flex flex-col items-center justify-between gap-2 border border-white/10 shadow-inner"
      role="region"
      aria-label={`${label}: ${displayValue} ${unit} (${pct}% of goal)`}
    >
      <div className="flex items-center justify-between w-full">
        <span className="font-mono text-[11px] font-bold tracking-widest text-slate-400 uppercase">
          {label}
        </span>
        <span style={{ color: accentColor }}>{icon}</span>
      </div>

      <div className="relative w-32 h-32 flex items-center justify-center my-1">
        <svg className="w-full h-full rotate-[135deg]" viewBox="0 0 100 100" aria-hidden="true">
          {/* 270-degree background arc */}
          <circle
            cx="50"
            cy="50"
            r={SVG_GAUGE_RADIUS}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeDasharray={SVG_GAUGE_CIRCUMFERENCE}
            strokeDashoffset={trackOffset}
          />
          {/* Dynamic active progress arc */}
          <circle
            cx="50"
            cy="50"
            r={SVG_GAUGE_RADIUS}
            fill="none"
            stroke={accentColor}
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeDasharray={SVG_GAUGE_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
            style={{ filter: `drop-shadow(0 0 8px ${accentColor}55)` }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-['Space_Grotesk'] text-3xl font-bold text-white leading-none tracking-tight">
            {displayValue}
          </span>
          <span
            className="font-mono text-[11px] font-bold uppercase tracking-wider mt-1"
            style={{ color: accentColor }}
          >
            {unit}
          </span>
          <span className="font-mono text-[10px] text-slate-400 mt-0.5">{pct}% GOAL</span>
        </div>
      </div>

      <div className="w-full flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/5">
        <span className="font-mono text-[10px] text-slate-400 uppercase">{footerLabel}</span>
        <span className="font-mono text-[11px] font-bold text-slate-100">{footerValue}</span>
      </div>
    </div>
  );
};
