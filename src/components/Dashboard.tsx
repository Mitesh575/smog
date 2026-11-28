import React, { useCallback, useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAqi } from '../hooks/useAqi';
import { usePlan } from '../hooks/usePlan';
import { useProfile } from '../hooks/useProfile';
import type { CityResult } from '../lib/aqi';
import { AQI_BREAKPOINTS } from '../lib/config';
import { getTranslations } from '../lib/i18n';
import {
  calculateDailyBudget,
  calculateImpactComparison,
  calculateMemberRiskSplit,
  getBudgetStatusKey,
} from '../lib/impact';
import AirClarityVisual from './AirClarityVisual';
import AqiGuideCard from './AqiGuideCard';
import CityMapCard from './CityMapCard';
import CityPicker from './CityPicker';
import {
  DailyBudgetCard,
  ForecastSection,
  LiveAqiHeroCard,
  MemberRiskCard,
} from './DashboardCards';

function getLocalizedBudgetStatus(
  percentage: number,
  t: ReturnType<typeof getTranslations>,
): string {
  const key = getBudgetStatusKey(percentage);
  switch (key) {
    case 'safe':
      return t.dashboard.statusSafe;
    case 'moderate':
      return t.dashboard.statusModerate;
    case 'nearLimit':
      return t.dashboard.statusNearLimit;
    case 'over':
      return t.dashboard.statusOver;
  }
}

/**
 * Live AQI dashboard with inline city switching, beginner guide, OpenStreetMap pin,
 * Member Risk Split, 24h forecast, atmospheric clarity SVG, and EPA scale reference.
 */
const Dashboard = React.memo(function Dashboard() {
  const { state } = useAppContext();
  const { saveProfile } = useProfile();
  const { aqiData, isLoading, error, refresh } = useAqi();
  const { generatePlan, isGenerating } = usePlan();
  const [isChangingCity, setIsChangingCity] = useState(false);
  const [cityDraft, setCityDraft] = useState('');

  const t = useMemo(() => getTranslations(state.preferredLanguage), [state.preferredLanguage]);

  const openCitySwitcher = useCallback(() => {
    setCityDraft('');
    setIsChangingCity(true);
  }, []);

  const closeCitySwitcher = useCallback(() => {
    setCityDraft('');
    setIsChangingCity(false);
  }, []);

  const handleCitySwitch = useCallback(
    (picked: CityResult) => {
      if (!state.profile) return;
      const label = `${picked.name}${picked.admin1 ? `, ${picked.admin1}` : ''}, ${picked.country}`;
      saveProfile({
        ...state.profile,
        city: label,
        latitude: picked.latitude,
        longitude: picked.longitude,
      });
      setIsChangingCity(false);
      setCityDraft('');
    },
    [state.profile, saveProfile],
  );

  const budget = useMemo(() => {
    if (!state.profile) return 0;
    return Math.round(calculateDailyBudget(state.profile.children, state.profile.elderly));
  }, [state.profile]);

  const baselineImpact = useMemo(() => {
    if (!state.profile || !aqiData) return null;
    return calculateImpactComparison(
      aqiData.pm25,
      state.profile.children,
      state.profile.elderly,
      state.profile.commuteMode,
      state.profile.commuteDistanceKm,
      state.profile.hasPurifier,
      state.profile.cookingFuel,
    );
  }, [state.profile, aqiData]);

  const budgetUsed = baselineImpact ? Math.round(baselineImpact.budgetUsedWithout) : 0;

  const memberSplit = useMemo(() => {
    if (!state.profile || !baselineImpact) return [];
    if (state.profile.children === 0 && state.profile.elderly === 0) return [];
    return calculateMemberRiskSplit(
      baselineImpact.withoutPlan.totalExposure,
      state.profile.adults,
      state.profile.children,
      state.profile.elderly,
    );
  }, [state.profile, baselineImpact]);

  const budgetStatusText = useMemo(
    () => getLocalizedBudgetStatus(budgetUsed, t),
    [budgetUsed, t],
  );

  const citySwitcherCard =
    isChangingCity && state.profile ? (
      <div
        className="card mb-4 border-blue-300 bg-blue-50/40"
        role="region"
        aria-label={t.dashboard.changeCity}
      >
        <CityPicker
          value={cityDraft}
          hasCoordinates={false}
          t={t}
          autoFocus
          onTextChange={setCityDraft}
          onSelectCity={handleCitySwitch}
        />
      </div>
    ) : null;

  if (error && !aqiData) {
    return (
      <div className="space-y-4">
        <div className="card text-center" role="alert">
          <p className="text-red-700 font-medium mb-4">{error}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" className="btn-primary" onClick={refresh}>
              {t.common.retry}
            </button>
            {state.profile && (
              <button
                type="button"
                className="btn-secondary"
                onClick={isChangingCity ? closeCitySwitcher : openCitySwitcher}
                aria-expanded={isChangingCity}
              >
                {isChangingCity ? t.dashboard.cancelChangeCity : t.dashboard.changeCity}
              </button>
            )}
          </div>
        </div>
        {citySwitcherCard}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section aria-label={t.dashboard.title}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{t.dashboard.title}</h2>
            {state.profile && (
              <p className="text-sm text-gray-700 mt-0.5 flex items-center gap-1.5">
                <span aria-hidden="true">📍</span>
                <span>
                  {t.dashboard.location}:{' '}
                  <strong className="font-semibold text-gray-900">{state.profile.city}</strong>
                </span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {state.profile && (
              <button
                type="button"
                className="btn-secondary !px-3.5 !py-2 text-xs"
                onClick={isChangingCity ? closeCitySwitcher : openCitySwitcher}
                aria-expanded={isChangingCity}
              >
                {isChangingCity ? t.dashboard.cancelChangeCity : t.dashboard.changeCity}
              </button>
            )}
            <button
              type="button"
              className="btn-secondary !px-3.5 !py-2 text-xs"
              onClick={refresh}
              disabled={isLoading}
            >
              {t.dashboard.refresh}
            </button>
          </div>
        </div>

        {citySwitcherCard}

        <LiveAqiHeroCard aqiData={aqiData} isLoading={isLoading} t={t.dashboard} />
      </section>

      <AqiGuideCard guide={t.guide} />

      {state.profile && (
        <CityMapCard
          city={state.profile.city}
          latitude={state.profile.latitude}
          longitude={state.profile.longitude}
          title={t.dashboard.cityMapTitle}
          showLabel={t.dashboard.showMap}
          hideLabel={t.dashboard.hideMap}
          externalLabel={t.dashboard.openOsmLink}
        />
      )}

      {aqiData && (
        <DailyBudgetCard
          budget={budget}
          budgetUsed={budgetUsed}
          statusText={budgetStatusText}
          t={t.dashboard}
        />
      )}

      {memberSplit.length > 0 && <MemberRiskCard entries={memberSplit} t={t.dashboard} />}

      {aqiData?.forecast && <ForecastSection forecast={aqiData.forecast} t={t.dashboard} />}

      {aqiData && (
        <button
          type="button"
          className="btn-primary w-full text-base py-4"
          onClick={generatePlan}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <span className="flex items-center gap-2" aria-live="polite">
              <span
                className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"
                aria-hidden="true"
              />
              {t.plan.generating}
            </span>
          ) : (
            t.dashboard.viewPlan
          )}
        </button>
      )}

      {state.error && (
        <div className="card bg-red-50 border-red-300" role="alert">
          <p className="text-red-800 text-sm font-medium">{state.error}</p>
        </div>
      )}

      {state.profile && aqiData && (
        <AirClarityVisual
          pm25={aqiData.pm25}
          hasPurifier={state.profile.hasPurifier}
          accentColor={aqiData.category.color}
          title={t.dashboard.clarityTitle}
          subtitle={t.dashboard.claritySubtitle}
          outdoorLabel={t.dashboard.clarityOutdoorLabel}
          protectedLabel={t.dashboard.clarityProtectedLabel}
        />
      )}

      <section className="card" aria-label={t.dashboard.scaleReferenceTitle}>
        <h3 className="text-sm font-bold text-gray-900 mb-2">{t.dashboard.scaleReferenceTitle}</h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
          {AQI_BREAKPOINTS.map((bp) => (
            <li key={bp.label} className="flex items-center gap-2 text-gray-800">
              <span
                className="inline-flex items-center justify-center w-6 h-6 rounded text-xs font-bold shrink-0"
                style={{ backgroundColor: bp.color, color: bp.textColor }}
                aria-hidden="true"
              >
                {bp.icon}
              </span>
              <span>
                <strong>
                  {bp.min}–{bp.max}:
                </strong>{' '}
                {bp.label}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-gray-700 text-center">{t.common.approximation}</p>
    </div>
  );
});

export default Dashboard;
