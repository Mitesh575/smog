import React, { useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import {
  CO2_PER_KM,
  COOKING_PM25_ADDITION,
  ENVIRONMENT_FACTORS,
  MASK_FILTRATION,
} from '../lib/config';
import { getTranslations } from '../lib/i18n';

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
  const percentage = Math.min((value / safeMax) * 100, 100);

  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1 gap-2">
        <span className="text-gray-800">{label}</span>
        <span className="font-semibold text-gray-900 shrink-0">
          {Math.round(value)} µg·h/m³
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className="h-3 rounded-full transition-all"
          style={{ width: `${percentage}%`, backgroundColor: color }}
          role="progressbar"
          aria-label={label}
          aria-valuenow={Math.round(value)}
          aria-valuemin={0}
          aria-valuemax={Math.round(safeMax)}
        />
      </div>
    </div>
  );
});

/**
 * Direct impact view showing per-choice savings, with/without-plan timeline,
 * and an expandable assumptions table from config.ts.
 */
const ImpactView = React.memo(function ImpactView() {
  const { state, navigate } = useAppContext();
  const t = useMemo(() => getTranslations(state.preferredLanguage), [state.preferredLanguage]);
  const [showAssumptions, setShowAssumptions] = useState(false);

  const impact = state.impact;

  if (!impact) {
    return (
      <div className="card text-center space-y-4">
        <p className="text-gray-700">{t.impact.noData}</p>
        <button type="button" className="btn-primary" onClick={() => navigate('dashboard')}>
          {t.nav.dashboard}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">{t.impact.title}</h2>

      <div className="grid grid-cols-2 gap-3">
        <div className="card bg-green-50 border-green-300 text-center">
          <p className="text-sm font-medium text-green-900">{t.impact.saved}</p>
          <p className="text-2xl font-bold text-green-950">{Math.round(impact.totalSaved)}</p>
          <p className="text-xs text-green-900">µg·h/m³</p>
        </div>
        <div className="card bg-blue-50 border-blue-300 text-center">
          <p className="text-sm font-medium text-blue-900">{t.impact.co2Saved}</p>
          <p className="text-2xl font-bold text-blue-950">{impact.co2Saved}</p>
          <p className="text-xs text-blue-900">
            {t.impact.grams} {t.impact.perDay}
          </p>
        </div>
      </div>

      <section className="card" aria-label={t.impact.perChoiceTitle}>
        <h3 className="text-lg font-bold text-gray-900 mb-3">{t.impact.perChoiceTitle}</h3>
        <ul className="space-y-2.5">
          {impact.choiceSavings.map((choice) => (
            <li key={choice.id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-gray-900">
                  {t.impact.choiceTitles[choice.titleKey]}
                </span>
                <span className="text-sm font-bold text-green-900">
                  {choice.exposureSaved > 0
                    ? `−${Math.round(choice.exposureSaved)} µg·h/m³`
                    : choice.co2Saved > 0
                      ? `−${choice.co2Saved} g CO₂`
                      : '0'}
                </span>
              </div>
              <p className="text-xs text-gray-700 mt-1">{choice.assumption}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="card" aria-label={t.impact.timelineTitle}>
        <h3 className="text-lg font-bold text-gray-900 mb-3">{t.impact.timelineTitle}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-300 text-gray-900">
                <th className="py-2 pr-2">{t.impact.activity}</th>
                <th className="py-2 pr-2">{t.impact.hours}</th>
                <th className="py-2 pr-2">{t.impact.withoutPlan}</th>
                <th className="py-2">{t.impact.withPlan}</th>
              </tr>
            </thead>
            <tbody>
              {impact.timeline.map((row) => (
                <tr key={row.period} className="border-b border-gray-200 text-gray-800">
                  <td className="py-2 pr-2 font-medium">{t.impact.periods[row.period]}</td>
                  <td className="py-2 pr-2">{row.hours}h</td>
                  <td className="py-2 pr-2 text-red-800 font-medium">
                    {Math.round(row.withoutExposure)}
                  </td>
                  <td className="py-2 text-green-900 font-semibold">
                    {Math.round(row.withExposure)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" aria-label={t.impact.withoutPlan}>
        <h3 className="text-lg font-bold text-gray-900 mb-1">{t.impact.withoutPlan}</h3>
        <p className="text-sm text-gray-700 mb-3">
          {impact.budgetUsedWithout}% {t.impact.budgetUsed}
        </p>
        {impact.withoutPlan.breakdown.map((item, idx) => (
          <ExposureBar
            key={idx}
            label={item.activity}
            value={item.exposure}
            max={impact.budgetTotal}
            color="#b91c1c"
          />
        ))}
        <p className="text-right font-bold text-base text-gray-900 mt-2">
          {t.impact.exposure}: {Math.round(impact.withoutPlan.totalExposure)} µg·h/m³
        </p>
      </section>

      <section className="card" aria-label={t.impact.withPlan}>
        <h3 className="text-lg font-bold text-gray-900 mb-1">{t.impact.withPlan}</h3>
        <p className="text-sm text-gray-700 mb-3">
          {impact.budgetUsedWith}% {t.impact.budgetUsed}
        </p>
        {impact.withPlan.breakdown.map((item, idx) => (
          <ExposureBar
            key={idx}
            label={item.activity}
            value={item.exposure}
            max={impact.budgetTotal}
            color="#15803d"
          />
        ))}
        <p className="text-right font-bold text-base text-gray-900 mt-2">
          {t.impact.exposure}: {Math.round(impact.withPlan.totalExposure)} µg·h/m³
        </p>
      </section>

      <div className="card">
        <button
          type="button"
          className="w-full flex items-center justify-between text-left min-h-[44px]"
          onClick={() => setShowAssumptions((s) => !s)}
          aria-expanded={showAssumptions}
          aria-controls="assumptions-panel"
        >
          <span className="font-semibold text-gray-900">{t.impact.assumptions}</span>
          <span className="text-gray-700" aria-hidden="true">
            {showAssumptions ? '▲' : '▼'}
          </span>
        </button>

        {showAssumptions && (
          <div id="assumptions-panel" className="mt-4 space-y-4 text-sm">
            <p className="text-amber-950 bg-amber-50 border border-amber-300 p-3 rounded">
              {t.impact.assumptionsNote}
            </p>

            <div>
              <h4 className="font-bold text-gray-900 mb-2">
                Environment Factors (Approximations)
              </h4>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="py-1">Environment</th>
                    <th className="py-1">Factor</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(ENVIRONMENT_FACTORS).map(([key, val]) => (
                    <tr key={key} className="border-b border-gray-200">
                      <td className="py-1">{key}</td>
                      <td className="py-1">~{val}×</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-2">
                Mask Filtration (Approximations)
              </h4>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="py-1">Type</th>
                    <th className="py-1">Filtration</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(MASK_FILTRATION).map(([key, val]) => (
                    <tr key={key} className="border-b border-gray-200">
                      <td className="py-1">{key}</td>
                      <td className="py-1">~{Math.round(val * 100)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-2">CO₂ per km (Approximations)</h4>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="py-1">Mode</th>
                    <th className="py-1">g CO₂/km</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(CO2_PER_KM).map(([key, val]) => (
                    <tr key={key} className="border-b border-gray-200">
                      <td className="py-1">{key}</td>
                      <td className="py-1">~{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-2">
                Cooking PM2.5 Addition (Approximations)
              </h4>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="py-1">Fuel</th>
                    <th className="py-1">µg/m³ added</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(COOKING_PM25_ADDITION).map(([key, val]) => (
                    <tr key={key} className="border-b border-gray-200">
                      <td className="py-1">{key}</td>
                      <td className="py-1">+~{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export default ImpactView;
