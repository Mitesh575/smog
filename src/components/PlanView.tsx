import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { usePlan } from '../hooks/usePlan';
import { BASE_DAILY_BUDGET } from '../lib/config';
import { formatChoiceAssumption, getTranslations, type Language } from '../lib/i18n';
import type { ChoiceSaving } from '../lib/impact';
import type { DailyPlan, EffortLevel, PlanItem } from '../lib/schema';

const EFFORT_STYLES: Record<EffortLevel, string> = {
  low: 'bg-green-100 text-green-900 border border-green-300',
  medium: 'bg-amber-100 text-amber-900 border border-amber-300',
  high: 'bg-red-100 text-red-900 border border-red-300',
};

interface SectionConfig {
  key: string;
  title: string;
  items: PlanItem[];
  directImpact?: ChoiceSaving;
  extraAssumption?: string;
}

const PlanSection = React.memo(function PlanSection({
  title,
  items,
  directImpact,
  extraAssumption,
  lang,
  t,
}: {
  title: string;
  items: PlanItem[];
  directImpact?: ChoiceSaving;
  extraAssumption?: string;
  lang: Language;
  t: ReturnType<typeof getTranslations>;
}) {
  if (items.length === 0) return null;

  const impactLabel =
    directImpact && directImpact.exposureSaved > 0
      ? `−${Math.round(directImpact.exposureSaved)} µg·h/m³`
      : directImpact && directImpact.co2Saved > 0
        ? `−${Math.round(directImpact.co2Saved)} g CO₂`
        : null;

  const assumptionText = directImpact
    ? `${formatChoiceAssumption(directImpact, lang)} (${t.common.approximation})`
    : extraAssumption;

  return (
    <section className="card" aria-label={title}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        {impactLabel && (
          <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-900">
            {directImpact?.isOptionalScenario
              ? `${t.plan.optionalScenarioBadge}: ${impactLabel}`
              : `${t.plan.directImpactLabel}: ${impactLabel}`}
          </span>
        )}
      </div>

      {assumptionText && (
        <p className="text-xs text-gray-700 bg-gray-50 rounded p-2 mb-3">{assumptionText}</p>
      )}

      <ul className="space-y-3">
        {items.map((item, idx) => (
          <li key={idx} className="border-l-4 border-blue-600 pl-3 py-1">
            <p className="font-semibold text-gray-900">{item.action}</p>
            <p className="text-sm text-gray-700 mt-1">{item.why}</p>
            <span
              className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full mt-2 ${EFFORT_STYLES[item.effort]}`}
            >
              {t.plan[item.effort]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
});

/**
 * Personalized daily plan view rendered strictly from Zod-validated JSON
 * with code-calculated impact badges and visible assumptions.
 */
const PlanView = React.memo(function PlanView() {
  const { state, navigate } = useAppContext();
  const { generatePlan, isGenerating } = usePlan();
  const lang = state.preferredLanguage;
  const t = useMemo(() => getTranslations(lang), [lang]);
  const plan: DailyPlan | null = state.plan;
  const impact = state.impact;

  const sections: SectionConfig[] = useMemo(() => {
    if (!plan) return [];
    const byId = new Map((impact?.choiceSavings ?? []).map((c) => [c.id, c]));

    return [
      {
        key: 'morning',
        title: t.plan.morning,
        items: plan.morning,
        directImpact: byId.get('n95-mask'),
      },
      {
        key: 'daytime',
        title: t.plan.daytime,
        items: plan.daytime,
        directImpact: byId.get('outdoor-shift'),
      },
      {
        key: 'evening',
        title: t.plan.evening,
        items: plan.evening,
        directImpact: byId.get('cooking-ventilation'),
      },
      {
        key: 'indoorHacks',
        title: t.plan.indoorHacks,
        items: plan.indoorHacks,
        directImpact: byId.get('purifier-sleep'),
      },
      {
        key: 'sustainable',
        title: t.plan.sustainable,
        items: plan.sustainableAlternatives,
        directImpact: byId.get('commute-shift'),
      },
      {
        key: 'kidElderly',
        title: t.plan.kidElderly,
        items: plan.kidElderlyPrecautions,
        extraAssumption: impact
          ? `${t.dashboard.budget}: ${Math.round(impact.budgetTotal)} µg·h/m³ (vs ${BASE_DAILY_BUDGET} µg·h/m³ base). ${t.common.approximation}`
          : undefined,
      },
    ];
  }, [plan, impact, t]);

  if (!plan) {
    return (
      <div className="card text-center space-y-4">
        <p className="text-gray-700">{t.impact.noData}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {state.aqiData && (
            <button
              type="button"
              className="btn-primary"
              onClick={generatePlan}
              disabled={isGenerating}
            >
              {isGenerating ? t.plan.generating : t.plan.generateNow}
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={() => navigate('dashboard')}>
            {t.nav.dashboard}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">{t.plan.title}</h2>

      {plan.impactExplanation && (
        <section className="card bg-blue-50 border-blue-200" aria-label={t.plan.aiSummaryTitle}>
          <h3 className="text-base font-bold text-blue-950 mb-1">{t.plan.aiSummaryTitle}</h3>
          <p className="text-sm text-blue-900">{plan.impactExplanation}</p>
        </section>
      )}

      {sections.map(({ key, title, items, directImpact, extraAssumption }) => (
        <PlanSection
          key={key}
          title={title}
          items={items}
          directImpact={directImpact}
          extraAssumption={extraAssumption}
          lang={lang}
          t={t}
        />
      ))}

      <p className="text-xs text-gray-800 bg-gray-100 border border-gray-200 p-3 rounded-lg">
        {plan.disclaimer}
      </p>

      <button type="button" className="btn-primary w-full" onClick={() => navigate('impact')}>
        {t.plan.viewImpact}
      </button>
    </div>
  );
});

export default PlanView;
