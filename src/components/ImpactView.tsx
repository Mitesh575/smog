import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import {
  CO2_PER_KM,
  COOKING_PM25_ADDITION,
  ENVIRONMENT_FACTORS,
  MASK_FILTRATION,
  type CommuteMode,
  type CookingFuel,
  type EnvironmentType,
  type MaskType,
} from '../lib/config';
import { formatChoiceAssumption, getTranslations } from '../lib/i18n';
import {
  calculateImpactComparison,
  getDefaultWhatIfChoices,
  type ExposureScenario,
  type WhatIfChoices,
} from '../lib/impact';

type BoolWhatIfKey =
  | 'shiftOutdoorsIndoors'
  | 'ventilateCooking'
  | 'usePurifierAtHome'
  | 'switchToMetro';

const MASK_TYPES: readonly MaskType[] = ['none', 'cloth', 'surgical', 'n95'];

const SummaryStatCard = React.memo(function SummaryStatCard({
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

const WhatIfToggleButton = React.memo(function WhatIfToggleButton({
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

const ScenarioBreakdownCard = React.memo(function ScenarioBreakdownCard({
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

const AssumptionsTable = React.memo(function AssumptionsTable({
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

/**
 * Direct impact view showing daily & weekly savings, interactive What-If toggles,
 * per-choice savings (with optional HEPA scenario), with/without-plan timeline,
 * and localized assumptions tables.
 */
const ImpactView = React.memo(function ImpactView() {
  const { state, navigate } = useAppContext();
  const lang = state.preferredLanguage;
  const t = useMemo(() => getTranslations(lang), [lang]);
  const [showAssumptions, setShowAssumptions] = useState(false);

  const hasPurifier = state.profile?.hasPurifier ?? false;
  const commuteMode = state.profile?.commuteMode ?? 'bus';
  const defaultWhatIf = useMemo(
    () => getDefaultWhatIfChoices(hasPurifier, commuteMode),
    [hasPurifier, commuteMode],
  );
  const [whatIf, setWhatIf] = useState<WhatIfChoices>(defaultWhatIf);

  useEffect(() => {
    setWhatIf(defaultWhatIf);
  }, [defaultWhatIf]);

  const impact = useMemo(() => {
    if (state.profile && state.aqiData) {
      return calculateImpactComparison(
        state.aqiData.pm25,
        state.profile.children,
        state.profile.elderly,
        state.profile.commuteMode,
        state.profile.commuteDistanceKm,
        state.profile.hasPurifier,
        state.profile.cookingFuel,
        whatIf,
      );
    }
    return state.impact;
  }, [state.profile, state.aqiData, state.impact, whatIf]);

  const toggleBool = useCallback((key: BoolWhatIfKey) => {
    setWhatIf((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const setMaskType = useCallback((maskType: MaskType) => {
    setWhatIf((prev) => ({ ...prev, maskType }));
  }, []);

  const resetWhatIf = useCallback(() => setWhatIf(defaultWhatIf), [defaultWhatIf]);

  const canSwitchCommute = Boolean(
    state.profile && ['car', 'auto', 'twoWheeler'].includes(state.profile.commuteMode),
  );

  const whatIfToggles = useMemo(
    () => [
      {
        key: 'shiftOutdoorsIndoors' as const,
        label: t.impact.whatIfShiftLabel,
        tone: 'green' as const,
        visible: true,
      },
      {
        key: 'ventilateCooking' as const,
        label: t.impact.whatIfVentilateLabel,
        tone: 'green' as const,
        visible: true,
      },
      {
        key: 'usePurifierAtHome' as const,
        label: t.impact.whatIfPurifierLabel,
        tone: 'green' as const,
        visible: true,
      },
      {
        key: 'switchToMetro' as const,
        label: t.impact.whatIfMetroLabel,
        tone: 'blue' as const,
        visible: canSwitchCommute,
      },
    ],
    [t, canSwitchCommute],
  );

  const assumptionTables = useMemo(
    () => [
      {
        title: t.impact.envTableTitle,
        col1: t.impact.envHeader,
        col2: t.impact.factorHeader,
        rows: (Object.entries(ENVIRONMENT_FACTORS) as [EnvironmentType, number][]).map(
          ([key, val]) => ({ key, label: t.environments[key], value: `~${val}×` }),
        ),
      },
      {
        title: t.impact.maskTableTitle,
        col1: t.impact.maskHeader,
        col2: t.impact.filtrationHeader,
        rows: (Object.entries(MASK_FILTRATION) as [MaskType, number][]).map(([key, val]) => ({
          key,
          label: t.masks[key],
          value: `~${Math.round(val * 100)}%`,
        })),
      },
      {
        title: t.impact.co2TableTitle,
        col1: t.impact.modeHeader,
        col2: t.impact.co2Header,
        rows: (Object.entries(CO2_PER_KM) as [CommuteMode, number][]).map(([key, val]) => ({
          key,
          label: t.commute[key],
          value: `~${Math.round(val)}`,
        })),
      },
      {
        title: t.impact.cookingTableTitle,
        col1: t.impact.fuelHeader,
        col2: t.impact.pm25AddedHeader,
        rows: (Object.entries(COOKING_PM25_ADDITION) as [CookingFuel, number][]).map(
          ([key, val]) => ({ key, label: t.cooking[key], value: `+~${Math.round(val)}` }),
        ),
      },
    ],
    [t],
  );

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

      <div className="grid grid-cols-2 gap-3" aria-live="polite">
        <SummaryStatCard
          title={t.impact.saved}
          value={impact.totalSaved}
          dailyUnit={`µg·h/m³ ${t.impact.dailyLabel}`}
          weeklyText={`~${Math.round(impact.weeklySaved)} µg·h/m³ ${t.impact.weeklyExposureLabel}`}
          tone="green"
        />
        <SummaryStatCard
          title={t.impact.co2Saved}
          value={impact.co2Saved}
          dailyUnit={`${t.impact.grams} ${t.impact.dailyLabel}`}
          weeklyText={`~${Math.round(impact.weeklyCo2Saved)} ${t.impact.grams} ${t.impact.weeklyCo2Label}`}
          tone="blue"
        />
      </div>

      {state.profile && state.aqiData && (
        <section className="card space-y-4" aria-label={t.impact.whatIfTitle}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-gray-900">{t.impact.whatIfTitle}</h3>
              <p className="text-xs text-gray-700">{t.impact.whatIfSubtitle}</p>
            </div>
            <button
              type="button"
              className="btn-secondary !px-3 !py-1.5 text-xs"
              onClick={resetWhatIf}
            >
              {t.impact.whatIfReset}
            </button>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-800 mb-2">{t.impact.whatIfMaskLabel}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MASK_TYPES.map((mask) => (
                <button
                  key={mask}
                  type="button"
                  onClick={() => setMaskType(mask)}
                  aria-pressed={whatIf.maskType === mask}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold min-h-[44px] transition-colors ${
                    whatIf.maskType === mask
                      ? 'border-blue-700 bg-blue-50 text-blue-950'
                      : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  {t.masks[mask]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {whatIfToggles
              .filter((item) => item.visible)
              .map((item) => (
                <WhatIfToggleButton
                  key={item.key}
                  active={whatIf[item.key]}
                  label={item.label}
                  tone={item.tone}
                  onToggle={() => toggleBool(item.key)}
                />
              ))}
          </div>
        </section>
      )}

      <section className="card" aria-label={t.impact.perChoiceTitle}>
        <h3 className="text-lg font-bold text-gray-900 mb-3">{t.impact.perChoiceTitle}</h3>
        <ul className="space-y-2.5">
          {impact.choiceSavings.map((choice) => {
            const hasSaving = choice.exposureSaved > 0 || choice.co2Saved > 0;
            const dailyAmount =
              choice.exposureSaved > 0
                ? `−${Math.round(choice.exposureSaved)} µg·h/m³`
                : `−${Math.round(choice.co2Saved)} ${t.impact.grams}`;
            const weeklyAmount =
              choice.weeklyExposureSaved > 0
                ? `−${Math.round(choice.weeklyExposureSaved)} µg·h/m³ ${t.impact.weeklyExposureLabel}`
                : choice.weeklyCo2Saved > 0
                  ? `−${Math.round(choice.weeklyCo2Saved)} ${t.impact.grams} ${t.impact.weeklyCo2Label}`
                  : null;

            return (
              <li key={choice.id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-gray-900">
                      {t.impact.choiceTitles[choice.titleKey]}
                    </span>
                    {choice.isOptionalScenario && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                        {t.impact.optionalScenarioTag}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      choice.isOptionalScenario ? 'text-amber-900' : 'text-green-900'
                    }`}
                  >
                    {hasSaving ? dailyAmount : `0 ${t.impact.grams}`}
                  </span>
                </div>
                {weeklyAmount && (
                  <p className="text-xs font-medium text-gray-800 mt-1">{weeklyAmount}</p>
                )}
                <p className="text-xs text-gray-700 mt-1">{formatChoiceAssumption(choice, lang)}</p>
              </li>
            );
          })}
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
                    {Math.round(row.withoutExposure)} µg·h/m³
                  </td>
                  <td className="py-2 text-green-900 font-semibold">
                    {Math.round(row.withExposure)} µg·h/m³
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ScenarioBreakdownCard
        title={t.impact.withoutPlan}
        budgetPct={impact.budgetUsedWithout}
        budgetLabel={t.impact.budgetUsed}
        scenario={impact.withoutPlan}
        budgetTotal={impact.budgetTotal}
        totalLabel={t.impact.exposure}
        barColor="#b91c1c"
        activityLabels={t.activities}
      />

      <ScenarioBreakdownCard
        title={t.impact.withPlan}
        budgetPct={impact.budgetUsedWith}
        budgetLabel={t.impact.budgetUsed}
        scenario={impact.withPlan}
        budgetTotal={impact.budgetTotal}
        totalLabel={t.impact.exposure}
        barColor="#15803d"
        activityLabels={t.activities}
      />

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
            {assumptionTables.map((tbl) => (
              <AssumptionsTable
                key={tbl.title}
                title={tbl.title}
                col1={tbl.col1}
                col2={tbl.col2}
                rows={tbl.rows}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

export default ImpactView;
