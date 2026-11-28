import React from 'react';
import type { ExposureScenario } from '../lib/impact';

/**
 * KPI stat card showing daily and weekly savings for exposure or CO2.
 */
export const SummaryStatCard = React.memo(function SummaryStatCard({
  title,
  value,
  dailyUnit,
  weeklyText,
  tone,
}: {
  title: string;
  value: number;
  dailyUnit: string;
  weeklyText: string;
  tone: 'green' | 'blue';
}) {
  const styles =
    tone === 'green'
      ? {
          card: 'bg-green-50 border-green-300',
          title: 'text-green-900',
          value: 'text-green-950',
          sub: 'text-green-900',
        }
      : {
          card: 'bg-blue-50 border-blue-300',
          title: 'text-blue-900',
          value: 'text-blue-950',
          sub: 'text-blue-900',
        };

  return (
    <div className={`card ${styles.card} text-center`}>
      <p className={`text-sm font-medium ${styles.title}`}>{title}</p>
      <p className={`text-2xl font-bold ${styles.value}`}>{Math.round(value)}</p>
      <p className={`text-xs ${styles.sub}`}>{dailyUnit}</p>
      <p className={`text-xs font-semibold ${styles.sub} mt-1`}>{weeklyText}</p>
    </div>
  );
});

/**
 * Accessible toggle pill button for interactive What-If habit choices.
 */
export const WhatIfToggleButton = React.memo(function WhatIfToggleButton({
  active,
  label,
  tone = 'green',
  onToggle,
}: {
  active: boolean;
  label: string;
  tone?: 'green' | 'blue';
  onToggle: () => void;
}) {
  const activeStyle =
    tone === 'blue'
      ? 'border-blue-700 bg-blue-50 text-blue-950'
      : 'border-green-700 bg-green-50 text-green-950';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={`p-3 rounded-lg border text-left text-xs font-semibold min-h-[44px] transition-colors ${
        active ? activeStyle : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
      }`}
    >
      {active ? '✓ ' : ''}
      {label}
    </button>
  );
});

const ExposureBar = React.memo(function ExposureBar({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) {
  const safeMax = max > 0 ? max : 1;
  const roundedValue = Math.round(value);
  const percentage = Math.min((roundedValue / safeMax) * 100, 100);

  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1 gap-2">
        <span className="text-gray-800">{label}</span>
        <span className="font-semibold text-gray-900 shrink-0">{roundedValue} µg·h/m³</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className="h-3 rounded-full transition-all"
          style={{ width: `${percentage}%`, backgroundColor: color }}
          role="progressbar"
          aria-label={label}
          aria-valuenow={roundedValue}
          aria-valuemin={0}
          aria-valuemax={Math.round(safeMax)}
        />
      </div>
    </div>
  );
});

/**
 * Full breakdown card for either "without plan" or "with plan" daily segments.
 */
export const ScenarioBreakdownCard = React.memo(function ScenarioBreakdownCard({
  title,
  budgetPct,
  budgetLabel,
  scenario,
  budgetTotal,
  totalLabel,
  barColor,
  activityLabels,
}: {
  title: string;
  budgetPct: number;
  budgetLabel: string;
  scenario: ExposureScenario;
  budgetTotal: number;
  totalLabel: string;
  barColor: string;
  activityLabels: Record<string, string>;
}) {
  return (
    <section className="card" aria-label={title}>
      <h3 className="text-lg font-bold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-700 mb-3">
        {Math.round(budgetPct)}% {budgetLabel}
      </p>
      {scenario.breakdown.map((item, idx) => (
        <ExposureBar
          key={idx}
          label={`${activityLabels[item.activityKey]} (${item.hours}h)`}
          value={item.exposure}
          max={budgetTotal}
          color={barColor}
        />
      ))}
      <p className="text-right font-bold text-base text-gray-900 mt-2">
        {totalLabel}: {Math.round(scenario.totalExposure)} µg·h/m³
      </p>
    </section>
  );
});

/**
 * Table rendering approximation constants used in exposure and CO2 modeling.
 */
export const AssumptionsTable = React.memo(function AssumptionsTable({
  title,
  col1,
  col2,
  rows,
}: {
  title: string;
  col1: string;
  col2: string;
  rows: Array<{ key: string; label: string; value: string }>;
}) {
  return (
    <div>
      <h4 className="font-bold text-gray-900 mb-2">{title}</h4>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-300">
            <th className="py-1">{col1}</th>
            <th className="py-1">{col2}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-gray-200">
              <td className="py-1">{row.label}</td>
              <td className="py-1">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
