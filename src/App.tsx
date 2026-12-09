import React, { useMemo, useState } from 'react';
import { Activity, Flame, RotateCcw, Route, Satellite } from 'lucide-react';
import { ChronoGauge } from './components/ChronoGauge';
import { ShareCardCanvas } from './components/ShareCardCanvas';
import { StrideLedger } from './components/StrideLedger';
import { TelemetryDebugger } from './components/TelemetryDebugger';
import { VelocitySpectrumChart } from './components/VelocitySpectrumChart';
import { INITIAL_WALK_SESSIONS } from './data/mockSessions';
import type { TemporalScope, WalkSession } from './types/telemetry';
import {
  buildSevenDaySpectrum,
  filterSessionsByScope,
  formatDurationCompact,
  summarizeTelemetry,
} from './utils/telemetryMath';

const SCOPES: TemporalScope[] = ['Daily', 'Weekly', 'Monthly'];

const SCOPE_GOALS: Record<TemporalScope, { distanceKm: number; calories: number }> = {
  Daily: { distanceKm: 5, calories: 400 },
  Weekly: { distanceKm: 25, calories: 2000 },
  Monthly: { distanceKm: 100, calories: 8000 },
};

export const App: React.FC = () => {
  const [scope, setScope] = useState<TemporalScope>('Weekly');
  const [sessions, setSessions] = useState<WalkSession[]>(INITIAL_WALK_SESSIONS);

  const filteredSessions = useMemo(
    () => filterSessionsByScope(sessions, scope),
    [sessions, scope]
  );

  const summary = useMemo(() => summarizeTelemetry(filteredSessions), [filteredSessions]);
  const spectrum = useMemo(() => buildSevenDaySpectrum(sessions), [sessions]);
  const liveStepsToday = spectrum[spectrum.length - 1]?.steps ?? 0;

  const handleAddSession = (newSession: WalkSession) => {
    setSessions((prev) => [newSession, ...prev]);
  };

  const handleRemoveSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const goals = SCOPE_GOALS[scope];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-lime-400 text-slate-950 flex items-center justify-center shadow-lg shadow-lime-400/25">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-['Space_Grotesk'] font-bold text-base tracking-tight text-white">
                StepFlux Telemetry Studio
              </h1>
              <p className="font-mono text-[10px] text-lime-400 uppercase tracking-widest">
                React + TypeScript + SVG + Canvas 2D
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSessions(INITIAL_WALK_SESSIONS)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 font-mono text-xs text-slate-300 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 flex flex-col gap-6">
        {/* 1. Temporal Scope Switcher */}
        <section aria-label="Temporal Scope Filter" className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
              Temporal Frame
            </span>
            <span className="font-mono text-[11px] text-lime-400 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping" />
              BIOMETRIC FLUX ENGINE // LIVE
            </span>
          </div>

          <div
            role="tablist"
            className="bg-slate-900 p-1 rounded-xl border border-white/10 grid grid-cols-3 gap-1"
          >
            {SCOPES.map((item) => {
              const active = item === scope;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScope(item)}
                  className={`py-2.5 rounded-lg font-mono text-xs font-bold uppercase transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    active
                      ? 'bg-lime-400 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {active && <span className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                  {item}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Dual SVG Chrono-Gauge HUD */}
        <section
          aria-label="Dual Chrono-Gauge HUD"
          className="bg-slate-900/60 rounded-2xl p-5 border border-white/10 shadow-2xl relative overflow-hidden flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs tracking-widest text-lime-300 uppercase font-bold">
              SVG CHRONO-GAUGE CLUSTER ({scope.toUpperCase()})
            </span>
            <span className="font-mono text-[11px] text-emerald-300 flex items-center gap-1">
              <Satellite className="w-3.5 h-3.5" />
              {summary.flaggedCount === 0
                ? 'INTEGRITY 100% VERIFIED'
                : `${summary.flaggedCount} ANOMALY FLAGGED`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ChronoGauge
              label="Total Distance"
              value={summary.totalDistanceKm}
              displayValue={summary.totalDistanceKm.toFixed(1)}
              unit="KM"
              goal={goals.distanceKm}
              footerLabel="Elapsed Time"
              footerValue={formatDurationCompact(summary.totalDurationMinutes)}
              accentColor="#acf847"
              icon={<Route className="w-4 h-4" />}
            />

            <ChronoGauge
              label="Active Burn"
              value={summary.totalCalories}
              displayValue={summary.totalCalories.toLocaleString()}
              unit="KCAL"
              goal={goals.calories}
              footerLabel="Verified Yield"
              footerValue={`+${summary.totalSfxEarned.toFixed(2)} SFX`}
              accentColor="#4edea3"
              icon={<Flame className="w-4 h-4" />}
            />
          </div>
        </section>

        {/* 3. 7-Day Velocity Spectrum */}
        <VelocitySpectrumChart points={spectrum} liveStepsToday={liveStepsToday} />

        {/* 4. Grid: Canvas Milestone Generator + Anti-Cheat Debugger */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ShareCardCanvas summary={summary} spectrum={spectrum} />
          <TelemetryDebugger onAddSession={handleAddSession} />
        </div>

        {/* 5. Stride Ledger */}
        <section aria-label="Stride Ledger" className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-slate-300">
              Stride Ledger ({filteredSessions.length} Logs)
            </h2>
            <span className="font-mono text-xs text-slate-400">
              Total Steps: {summary.totalSteps.toLocaleString()}
            </span>
          </div>
          <StrideLedger sessions={filteredSessions} onRemoveSession={handleRemoveSession} />
        </section>
      </main>
    </div>
  );
};

export default App;
