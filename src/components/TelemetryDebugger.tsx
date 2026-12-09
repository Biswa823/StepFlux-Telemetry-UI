import React, { useState } from 'react';
import { Bug, PlusCircle, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { WalkSession } from '../types/telemetry';
import { evaluateSessionIntegrity } from '../utils/telemetryMath';

interface TelemetryDebuggerProps {
  onAddSession: (session: WalkSession) => void;
}

export const TelemetryDebugger: React.FC<TelemetryDebuggerProps> = ({ onAddSession }) => {
  const [title, setTitle] = useState('Custom Telemetry Run');
  const [steps, setSteps] = useState(3200);
  const [distanceKm, setDistanceKm] = useState(2.4);
  const [durationMinutes, setDurationMinutes] = useState(28);

  const previewStatus = evaluateSessionIntegrity(steps, distanceKm, durationMinutes);
  const previewCadence = (steps / Math.max(1, durationMinutes * 60)).toFixed(2);

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    const status = evaluateSessionIntegrity(steps, distanceKm, durationMinutes);
    onAddSession({
      id: `sf-${Date.now()}`,
      title: title.trim() || 'Simulated Walk',
      steps,
      distanceKm,
      durationMinutes,
      calories: Math.round(steps * 0.04),
      sfxEarned: status === 'verified' ? Number((steps * 0.001).toFixed(2)) : 0,
      timestamp: Date.now(),
      integrityStatus: status,
    });
  };

  return (
    <section
      aria-label="Anti-Cheat Telemetry Debugger"
      className="bg-slate-900/90 rounded-2xl p-5 border border-white/10 shadow-xl flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400 block">
            DEBUGGING &amp; ANTI-CHEAT SANDBOX
          </span>
          <h2 className="font-['Space_Grotesk'] text-xl font-bold text-white mt-0.5 flex items-center gap-2">
            <Bug className="w-5 h-5 text-lime-400" />
            Session Invariant Simulator
          </h2>
        </div>

        <span
          className={`font-mono text-xs px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 ${
            previewStatus === 'verified'
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
          }`}
        >
          {previewStatus === 'verified' ? (
            <ShieldCheck className="w-3.5 h-3.5" />
          ) : (
            <ShieldAlert className="w-3.5 h-3.5" />
          )}
          {previewStatus.toUpperCase()} ({previewCadence} steps/s)
        </span>
      </div>

      <form onSubmit={handleSimulate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs font-mono text-slate-300 sm:col-span-2">
          Session Label
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-lime-400 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-mono text-slate-300">
          Steps (Max 5.0/sec)
          <input
            type="number"
            min={0}
            max={50000}
            value={steps}
            onChange={(e) => setSteps(Number(e.target.value) || 0)}
            className="bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-lime-400 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-mono text-slate-300">
          Distance (KM)
          <input
            type="number"
            step="0.01"
            min={0}
            max={100}
            value={distanceKm}
            onChange={(e) => setDistanceKm(Number(e.target.value) || 0)}
            className="bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-lime-400 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-mono text-slate-300">
          Duration (Minutes)
          <input
            type="number"
            min={1}
            max={600}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Math.max(1, Number(e.target.value) || 1))}
            className="bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-lime-400 focus:outline-none"
          />
        </label>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => {
              setTitle('Phone Shaker Anomaly Test');
              setSteps(500);
              setDistanceKm(0.005);
              setDurationMinutes(3);
            }}
            className="px-3 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 font-mono text-xs text-rose-300 transition cursor-pointer"
          >
            Trigger Shaker Flag
          </button>
          <button
            type="submit"
            className="flex-1 py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Inject Session
          </button>
        </div>
      </form>
    </section>
  );
};
