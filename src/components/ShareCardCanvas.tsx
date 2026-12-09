import React, { useEffect, useRef, useState } from 'react';
import { Download, Palette } from 'lucide-react';
import type { CanvasCardTheme, DaySpectrumPoint, TelemetrySummary } from '../types/telemetry';

interface ShareCardCanvasProps {
  summary: TelemetrySummary;
  spectrum: DaySpectrumPoint[];
}

const THEMES: Record<'obsidian' | 'arctic', CanvasCardTheme> = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Neon',
    backgroundStart: '#0b1c30',
    backgroundMid: '#131b2e',
    backgroundEnd: '#060a12',
    cardFill: 'rgba(24, 34, 52, 0.90)',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    accentLime: '#acf847',
    accentMint: '#4edea3',
    textPrimary: '#ffffff',
    textMuted: '#94a3b8',
  },
  arctic: {
    id: 'arctic',
    label: 'Arctic Pulse',
    backgroundStart: '#0f292e',
    backgroundMid: '#111827',
    backgroundEnd: '#090d16',
    cardFill: 'rgba(17, 36, 46, 0.90)',
    cardBorder: 'rgba(78, 222, 163, 0.28)',
    accentLime: '#84cc16',
    accentMint: '#3cd096',
    textPrimary: '#f8fafc',
    textMuted: '#cbd5e1',
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export const ShareCardCanvas: React.FC<ShareCardCanvasProps> = ({ summary, spectrum }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [themeKey, setThemeKey] = useState<'obsidian' | 'arctic'>('obsidian');
  const [exportedStatus, setExportedStatus] = useState<string>('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = THEMES[themeKey];

    // 1. Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1080);
    bgGrad.addColorStop(0, theme.backgroundStart);
    bgGrad.addColorStop(0.5, theme.backgroundMid);
    bgGrad.addColorStop(1, theme.backgroundEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 1080);

    // 2. Ambient radial glow
    const glow = ctx.createRadialGradient(200, 200, 20, 200, 200, 420);
    glow.addColorStop(0, 'rgba(172, 248, 71, 0.22)');
    glow.addColorStop(1, 'rgba(172, 248, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(200, 200, 420, 0, Math.PI * 2);
    ctx.fill();

    // 3. Outer Glass Card
    ctx.save();
    ctx.fillStyle = theme.cardFill;
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 72, 72, 936, 936, 44);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 4. Header
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accentLime;
    ctx.font = '800 54px "Space Grotesk", sans-serif';
    ctx.fillText('STEPFLUX', 130, 175);

    ctx.fillStyle = theme.textMuted;
    ctx.font = '700 22px "Space Mono", monospace';
    ctx.fillText('KINETIC TELEMETRY // MILESTONE PROOF', 130, 215);

    // Badge
    ctx.fillStyle = 'rgba(172, 248, 71, 0.14)';
    drawRoundedRect(ctx, 700, 130, 245, 56, 28);
    ctx.fill();
    ctx.strokeStyle = theme.accentLime;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 700, 130, 245, 56, 28);
    ctx.stroke();
    ctx.fillStyle = theme.accentLime;
    ctx.textAlign = 'center';
    ctx.font = '700 20px "Space Mono", monospace';
    ctx.fillText('VERIFIED', 822, 165);

    // 5. Distance Hero Pod
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    drawRoundedRect(ctx, 130, 260, 820, 215, 28);
    ctx.fill();
    ctx.fillStyle = theme.textMuted;
    ctx.font = '700 22px "Space Mono", monospace';
    ctx.fillText('TOTAL TRAVERSED DISTANCE', 540, 320);

    ctx.fillStyle = theme.accentLime;
    ctx.font = '800 104px "Space Grotesk", sans-serif';
    ctx.fillText(`${summary.totalDistanceKm.toFixed(2)} KM`, 540, 430);

    // 6. Dual Metric Tiles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    drawRoundedRect(ctx, 130, 505, 395, 165, 24);
    ctx.fill();
    drawRoundedRect(ctx, 555, 505, 395, 165, 24);
    ctx.fill();

    ctx.fillStyle = '#fb923c';
    ctx.font = '700 20px "Space Mono", monospace';
    ctx.fillText('ACTIVE BURN', 327, 560);
    ctx.fillStyle = theme.textPrimary;
    ctx.font = '800 48px "Space Grotesk", sans-serif';
    ctx.fillText(`${summary.totalCalories.toLocaleString()} kcal`, 327, 630);

    ctx.fillStyle = theme.accentMint;
    ctx.font = '700 20px "Space Mono", monospace';
    ctx.fillText('TOTAL STEPS', 752, 560);
    ctx.fillStyle = theme.textPrimary;
    ctx.font = '800 48px "Space Grotesk", sans-serif';
    ctx.fillText(summary.totalSteps.toLocaleString(), 752, 630);

    // 7. 7-Day Mini Spectrum inside Canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    drawRoundedRect(ctx, 130, 700, 820, 150, 24);
    ctx.fill();

    spectrum.forEach((pt, idx) => {
      const barX = 195 + idx * 106;
      const barH = Math.max(20, Math.round(pt.goalRatio * 92));
      ctx.fillStyle = pt.isToday ? theme.accentLime : 'rgba(255, 255, 255, 0.22)';
      drawRoundedRect(ctx, barX, 822 - barH, 48, barH, 10);
      ctx.fill();
    });

    // 8. Footer
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.textPrimary;
    ctx.font = '700 26px "DM Sans", sans-serif';
    ctx.fillText(`Verified Yield: +${summary.totalSfxEarned.toFixed(2)} SFX`, 130, 920);
    ctx.fillStyle = theme.textMuted;
    ctx.font = '400 20px "Space Mono", monospace';
    ctx.fillText(`${summary.sessionCount} Stride Blocks • HTML5 Canvas 2D`, 130, 956);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.accentLime;
    ctx.font = '700 26px "Space Mono", monospace';
    ctx.fillText('stepflux.app', 945, 938);
  }, [summary, spectrum, themeKey]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `StepFlux_Telemetry_${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    setExportedStatus('Exported 1080×1080 PNG!');
    window.setTimeout(() => setExportedStatus(''), 2500);
  };

  return (
    <section
      aria-label="1080x1080 Canvas Milestone Exporter"
      className="bg-slate-900/90 rounded-2xl p-5 border border-white/10 shadow-xl flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400 block">
            GRAPHICS ENGINE // HTML5 CANVAS 1080×1080
          </span>
          <h2 className="font-['Space_Grotesk'] text-xl font-bold text-white mt-0.5">
            Milestone Share Card Generator
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setThemeKey((prev) => (prev === 'obsidian' ? 'arctic' : 'obsidian'))}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 font-mono text-xs text-slate-200 transition cursor-pointer"
        >
          <Palette className="w-3.5 h-3.5 text-lime-400" />
          Theme: {THEMES[themeKey].label}
        </button>
      </div>

      <div className="flex justify-center bg-slate-950/80 rounded-xl p-3 border border-white/5">
        <canvas
          ref={canvasRef}
          width={1080}
          height={1080}
          className="w-full max-w-[340px] aspect-square rounded-xl shadow-2xl border border-white/10"
        />
      </div>

      <button
        type="button"
        onClick={handleDownloadPng}
        className="w-full py-3 px-4 rounded-xl bg-lime-400 hover:bg-lime-300 active:scale-[0.99] text-slate-950 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-lime-400/20"
      >
        <Download className="w-4 h-4" />
        {exportedStatus || 'Export 1080×1080 PNG Card'}
      </button>
    </section>
  );
};
