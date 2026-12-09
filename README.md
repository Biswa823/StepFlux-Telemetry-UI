# StepFlux Telemetry Studio (React + TypeScript + SVG + Canvas 2D)

Interactive frontend telemetry cockpit and graphics exporter built with **React 18**, **TypeScript (strict mode)**, **Tailwind CSS v4**, custom **SVG radial Chrono-Gauges**, and a programmatic **1080×1080 HTML5 Canvas** milestone card renderer.

Companion web UI showcase to [StepFlux](https://github.com/Biswa823/StepFlux) (Android GPS Walk-to-Earn ecosystem).

---

## Core Frontend Engineering Highlights

1. **Precision SVG Dual Chrono-Gauges (`src/components/ChronoGauge.tsx`)**
   - 270-degree circular SVG arc geometry (`strokeDasharray` / `strokeDashoffset` math in `src/utils/telemetryMath.ts`) with smooth CSS transitions, glow filters, and accessible ARIA region labels.
2. **7-Day Velocity Spectrum (`src/components/VelocitySpectrumChart.tsx`)**
   - Interactive bar spectrum paired with an SVG 10K target threshold guide, keyboard/click day inspection, and live efficiency metrics.
3. **HTML5 Canvas 2D Milestone Exporter (`src/components/ShareCardCanvas.tsx`)**
   - Offscreen/live `1080×1080` Canvas renderer drawing radial glow gradients, rounded-rect primitives, dynamic theme palettes (`Obsidian Neon` / `Arctic Pulse`), embedded 7-day mini bars, and one-click PNG export.
4. **Anti-Cheat Session Invariant Simulator (`src/components/TelemetryDebugger.tsx`)**
   - Real-time debugging sandbox testing StepFlux's native integrity rules: rejects unnatural cadence (`> 5.0 steps/sec`) and stationary phone oscillation (`>= 150 steps` with `< 0.015 km` displacement), excluding flagged sessions from verified SFX yield totals.

---

## Reproducible Verification Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Static Type Checking & Unit Tests
```bash
npm run typecheck
npm test
```
**Expected Output:**
- `tsc --noEmit` exits with `0` errors under `"strict": true`.
- `vitest run` executes `src/utils/telemetryMath.test.ts` and verifies:
  - SVG stroke-dashoffset clamping across zero, partial, full, and overflow ratios.
  - Cadence (`> 5.0 steps/sec`) and shaker anomaly detection.
  - Temporal window filtering (`Daily` / `Weekly` / `Monthly`).
  - Verified SFX exclusion for flagged sessions.

### 3. Production Bundle & Interactive Browser Check
```bash
npm run build
npm run dev
```
1. Switch between **DAILY**, **WEEKLY**, and **MONTHLY** tabs — both SVG Chrono-Gauges, elapsed time, calories, SFX yield, and the Stride Ledger update immediately.
2. Click any day column (`M T W T F S S`) in the Velocity Spectrum — the inspected date and step count update above the chart.
3. Click **Trigger Shaker Flag** ➔ **Inject Session** in the Anti-Cheat Simulator — the new session renders with a `SHAKER FLAGGED` badge and does **not** increment the Verified SFX Yield gauge.
4. Toggle **Theme** on the Milestone Share Card and click **Export 1080×1080 PNG Card** to download the rendered PNG.
