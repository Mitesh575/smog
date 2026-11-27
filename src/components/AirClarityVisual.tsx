import React, { useMemo } from 'react';
import { ENVIRONMENT_FACTORS, MASK_FILTRATION } from '../lib/config';

interface AirClarityVisualProps {
  pm25: number;
  hasPurifier: boolean;
  accentColor: string;
  title: string;
  subtitle: string;
  outdoorLabel: string;
  protectedLabel: string;
}

const PARTICLE_POSITIONS: ReadonlyArray<{ x: number; y: number; r: number }> = [
  { x: 18, y: 24, r: 2.2 },
  { x: 42, y: 38, r: 1.8 },
  { x: 64, y: 20, r: 2.4 },
  { x: 88, y: 44, r: 2.0 },
  { x: 112, y: 28, r: 2.3 },
  { x: 136, y: 40, r: 1.9 },
  { x: 30, y: 54, r: 2.1 },
  { x: 75, y: 58, r: 2.0 },
  { x: 102, y: 52, r: 1.8 },
  { x: 148, y: 26, r: 2.2 },
  { x: 52, y: 30, r: 1.7 },
  { x: 125, y: 56, r: 2.1 },
];

const REFERENCE_HIGH_PM25 = 180;

/**
 * Pure SVG atmospheric clarity comparison showing ambient outdoor haze
 * alongside N95 / purifier-protected indoor air quality.
 */
const AirClarityVisual = React.memo(function AirClarityVisual({
  pm25,
  hasPurifier,
  accentColor,
  title,
  subtitle,
  outdoorLabel,
  protectedLabel,
}: AirClarityVisualProps) {
  const safePm25 = Math.max(0, Math.round(pm25));
  const protectionFactor = hasPurifier
    ? ENVIRONMENT_FACTORS.indoorsWithPurifier
    : 1 - MASK_FILTRATION.n95;
  const protectedPm25 = Math.round(safePm25 * protectionFactor);

  const outdoorHaze = useMemo(
    () => Math.min(0.75, Math.max(0.08, safePm25 / REFERENCE_HIGH_PM25)),
    [safePm25],
  );
  const protectedHaze = useMemo(
    () => Math.min(0.28, Math.max(0.03, protectedPm25 / REFERENCE_HIGH_PM25)),
    [protectedPm25],
  );

  const outdoorParticles = useMemo(() => {
    const count = Math.min(PARTICLE_POSITIONS.length, Math.max(2, Math.round(safePm25 / 15)));
    return PARTICLE_POSITIONS.slice(0, count);
  }, [safePm25]);

  const protectedParticles = useMemo(() => {
    const count = Math.min(4, Math.max(1, Math.round(protectedPm25 / 20)));
    return PARTICLE_POSITIONS.slice(0, count);
  }, [protectedPm25]);

  return (
    <section className="card" aria-label={title}>
      <h3 className="text-base font-bold text-gray-900">{title}</h3>
      <p className="text-xs text-gray-700 mt-0.5 mb-3">{subtitle}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-lg border border-gray-300 overflow-hidden bg-slate-100">
          <svg
            viewBox="0 0 165 95"
            className="w-full h-28 block"
            role="img"
            aria-label={`${outdoorLabel}: ${safePm25} µg/m³`}
          >
            <title>{`${outdoorLabel}: ${safePm25} µg/m³`}</title>
            <rect width="165" height="95" fill="#e2e8f0" />
            <rect x="12" y="42" width="22" height="53" fill="#475569" />
            <rect x="40" y="28" width="26" height="67" fill="#334155" />
            <rect x="72" y="46" width="20" height="49" fill="#475569" />
            <rect x="98" y="34" width="28" height="61" fill="#334155" />
            <rect x="132" y="50" width="22" height="45" fill="#475569" />
            <rect width="165" height="95" fill={accentColor} opacity={outdoorHaze * 0.45} />
            <rect width="165" height="95" fill="#78716c" opacity={outdoorHaze * 0.35} />
            {outdoorParticles.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={p.r}
                fill="#1e293b"
                opacity={0.55}
              />
            ))}
          </svg>
          <div className="px-3 py-2 bg-white flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-900">{outdoorLabel}</span>
            <span className="font-bold text-red-800">~{safePm25} µg/m³</span>
          </div>
        </div>

        <div className="rounded-lg border border-green-300 overflow-hidden bg-sky-50">
          <svg
            viewBox="0 0 165 95"
            className="w-full h-28 block"
            role="img"
            aria-label={`${protectedLabel}: ${protectedPm25} µg/m³`}
          >
            <title>{`${protectedLabel}: ${protectedPm25} µg/m³`}</title>
            <rect width="165" height="95" fill="#e0f2fe" />
            <rect x="12" y="42" width="22" height="53" fill="#0369a1" />
            <rect x="40" y="28" width="26" height="67" fill="#075985" />
            <rect x="72" y="46" width="20" height="49" fill="#0369a1" />
            <rect x="98" y="34" width="28" height="61" fill="#075985" />
            <rect x="132" y="50" width="22" height="45" fill="#0369a1" />
            <rect width="165" height="95" fill="#94a3b8" opacity={protectedHaze} />
            {protectedParticles.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={p.r * 0.75}
                fill="#0f172a"
                opacity={0.25}
              />
            ))}
          </svg>
          <div className="px-3 py-2 bg-white flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-900">{protectedLabel}</span>
            <span className="font-bold text-green-900">~{protectedPm25} µg/m³</span>
          </div>
        </div>
      </div>
    </section>
  );
});

export default AirClarityVisual;
