import React, { useMemo } from 'react';
import { classifyAqi, type HourlyForecastPoint } from '../lib/aqi';

interface HourlyForecastChartProps {
  hourly: HourlyForecastPoint[];
  title: string;
  bestStartTime: string;
  peakStartTime: string;
}

function extractHour(iso: string): string {
  const match = iso.match(/T(\d{2})/);
  return match ? match[1] : iso.slice(0, 2);
}

/**
 * Pure accessible SVG 24-hour US AQI bar chart with EPA category colors.
 */
const HourlyForecastChart = React.memo(function HourlyForecastChart({
  hourly,
  title,
  bestStartTime,
  peakStartTime,
}: HourlyForecastChartProps) {
  const points = useMemo(() => hourly.slice(0, 24), [hourly]);
  const maxAqi = useMemo(
    () => Math.max(100, ...points.map((p) => p.usAqi)),
    [points],
  );

  if (points.length < 2) return null;

  const width = 360;
  const height = 100;
  const chartBottom = 80;
  const barGap = 2;
  const barWidth = Math.max(4, (width - barGap * (points.length - 1)) / points.length);

  return (
    <div className="mt-3">
      <p className="text-xs font-semibold text-gray-800 mb-1.5">{title}</p>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-28"
        role="img"
        aria-label={title}
      >
        <title>{title}</title>
        {points.map((pt, idx) => {
          const barHeight = Math.max(6, Math.round((pt.usAqi / maxAqi) * (chartBottom - 10)));
          const x = idx * (barWidth + barGap);
          const y = chartBottom - barHeight;
          const cat = classifyAqi(pt.usAqi);
          const isBest = pt.time === bestStartTime;
          const isPeak = pt.time === peakStartTime;

          return (
            <g key={pt.time}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={2}
                fill={cat.color}
                stroke={isBest ? '#15803d' : isPeak ? '#991b1b' : '#374151'}
                strokeWidth={isBest || isPeak ? 1.8 : 0.4}
              >
                <title>{`${extractHour(pt.time)}:00 — US AQI ${Math.round(pt.usAqi)} (${cat.label})`}</title>
              </rect>
              {idx % 6 === 0 && (
                <text
                  x={x + barWidth / 2}
                  y={95}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#374151"
                >
                  {extractHour(pt.time)}h
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
});

export default HourlyForecastChart;
