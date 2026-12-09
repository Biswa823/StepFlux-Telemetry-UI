import React from 'react';
import { AlertTriangle, CheckCircle2, Flame, Footprints, Trash2 } from 'lucide-react';
import type { WalkSession } from '../types/telemetry';
import { formatDurationCompact } from '../utils/telemetryMath';

interface StrideLedgerProps {
  sessions: WalkSession[];
  onRemoveSession: (id: string) => void;
}

export const StrideLedger: React.FC<StrideLedgerProps> = ({ sessions, onRemoveSession }) => {
  if (sessions.length === 0) {
    return (
      <div className="bg-slate-900/80 rounded-2xl p-8 border border-dashed border-white/15 text-center flex flex-col items-center gap-2">
        <Footprints className="w-8 h-8 text-lime-400" />
        <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white">
          No walk sessions in selected temporal window
        </h3>
        <p className="text-sm text-slate-400 max-w-md">
          Switch between Daily, Weekly, or Monthly scope, or simulate a new telemetry session below.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {sessions.map((session) => {
        const isVerified = session.integrityStatus === 'verified';
        const dateStr = new Date(session.timestamp).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        return (
          <article
            key={session.id}
            className={`rounded-xl p-4 border transition flex flex-wrap items-center justify-between gap-3 ${
              isVerified
                ? 'bg-slate-900/90 border-white/10 hover:border-lime-400/40'
                : 'bg-rose-950/30 border-rose-500/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                  isVerified
                    ? 'bg-lime-400/15 text-lime-400'
                    : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {isVerified ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-['Space_Grotesk'] font-bold text-white text-sm">
                    {session.title}
                  </h3>
                  {isVerified ? (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-lime-400/15 text-lime-300 font-bold">
                      +{session.sfxEarned.toFixed(2)} SFX
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold uppercase">
                      {session.integrityStatus.replace('_', ' ')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs font-mono text-slate-400 mt-1">
                  <span>{dateStr}</span>
                  <span>•</span>
                  <span>{formatDurationCompact(session.durationMinutes)}</span>
                  <span className="flex items-center gap-1 text-orange-300">
                    <Flame className="w-3 h-3" />
                    {session.calories} kcal
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 ml-auto">
              <div className="text-right">
                <div className="font-mono text-base font-bold text-white">
                  {session.distanceKm.toFixed(2)}{' '}
                  <span className="text-xs text-slate-400 font-normal">km</span>
                </div>
                <div className="font-mono text-[11px] text-slate-400">
                  {session.steps.toLocaleString()} steps
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRemoveSession(session.id)}
                className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                aria-label={`Remove ${session.title}`}
                title="Remove session"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
};
