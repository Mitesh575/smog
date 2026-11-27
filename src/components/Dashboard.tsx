import React, { useCallback, useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAqi } from '../hooks/useAqi';
import { usePlan } from '../hooks/usePlan';
import { useProfile } from '../hooks/useProfile';
import { formatHourRange, type CityResult } from '../lib/aqi';
import { AQI_BREAKPOINTS, AQI_SCALE_NOTE } from '../lib/config';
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
import HourlyForecastChart from './HourlyForecastChart';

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

function getProgressBarColor(percentage: number): string {
  if (percentage > 100) return '#b91c1c';
  if (percentage > 80) return '#b45309';
  return '#15803d';
}

const RISK_BADGE_STYLES: Record<'safe' | 'moderate' | 'nearLimit' | 'over', string> = {
  safe: 'bg-green-100 text-green-900 border-green-300',
  moderate: 'bg-amber-100 text-amber-900 border-amber-300',
  nearLimit: 'bg-orange-100 text-orange-900 border-orange-300',
  over: 'bg-red-100 text-red-900 border-red-300',
};

/**
 * Live AQI, PM2.5, 24h forecast chart & windows, member risk split,
 * US EPA AQI scale legend, and household daily budget dashboard.
 */
const Dashboard = React.memo(function Dashboard() {
  const { state } = useAppContext();
  const { saveProfile } = useProfile();
  const { aqiData, isLoading, error, refresh } = useAqi();
  const { generatePlan, isGenerating } = usePlan();
  const [isChangingCity, setIsChangingCity] = useState(false);
  const [cityDraft, setCityDraft] = useState('');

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

  const t = useMemo(() => getTranslations(state.preferredLanguage), [state.preferredLanguage]);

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
        {isChangingCity && state.profile && (
          <div
            className="card border-blue-300 bg-blue-50/40"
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
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section aria-label={t.dashboard.title}>
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{t.dashboard.title}</h2>
            {state.profile && (
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <p className="text-sm text-gray-700">
                  {t.dashboard.location}:{' '}
                  <span className="font-medium text-gray-900">{state.profile.city}</span>
                </p>
                <button
                  type="button"
                  className="text-xs font-semibold text-blue-700 underline hover:text-blue-900 min-h-[44px] px-2 inline-flex items-center"
                  onClick={isChangingCity ? closeCitySwitcher : openCitySwitcher}
                  aria-expanded={isChangingCity}
                >
                  {isChangingCity ? t.dashboard.cancelChangeCity : t.dashboard.changeCity}
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn-secondary !px-3 !py-2 text-sm"
            onClick={refresh}
            disabled={isLoading}
          >
            {t.dashboard.refresh}
          </button>
        </div>

        {isChangingCity && state.profile && (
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
        )}

        <div className="card relative overflow-hidden" role="region" aria-label={t.dashboard.aqi}>
          {isLoading && !aqiData && (
            <div className="text-center py-8" aria-live="polite">
              <div
                className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700 mx-auto"
                aria-hidden="true"
              />
              <p className="mt-3 text-gray-700">{t.dashboard.refreshing}</p>
            </div>
          )}

          {aqiData && (
            <>
              <div
                className="absolute top-0 left-0 w-2 h-full"
                style={{ backgroundColor: aqiData.category.color }}
                aria-hidden="true"
              />
              <div className="pl-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-3xl" aria-hidden="true">
                        {aqiData.category.icon}
                      </span>
                      <span className="text-4xl font-bold text-gray-900">
                        {Math.round(aqiData.usAqi)}
                      </span>
                      <span className="text-xs font-semibold uppercase text-gray-700">
                        {t.dashboard.aqi}
                      </span>
                    </div>
                    <span
                      className="inline-block px-3 py-1 rounded-full text-sm font-semibold"
                      style={{
                        backgroundColor: aqiData.category.color,
                        color: aqiData.category.textColor,
                      }}
                    >
                      {aqiData.category.label}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-700">{t.dashboard.pm25}</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {Math.round(aqiData.pm25)}
                    </p>
                    <p className="text-xs text-gray-700">{t.dashboard.ugm3}</p>
                  </div>
                </div>

                <p className="text-xs text-gray-700 mt-3">{AQI_SCALE_NOTE}</p>
                {isLoading && (
                  <p className="text-xs text-blue-700 mt-1" aria-live="polite">
                    {t.dashboard.refreshing}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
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
        <section aria-label={t.dashboard.budget}>
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-2">{t.dashboard.budget}</h3>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-3xl font-bold text-gray-900">{budget}</span>
              <span className="text-sm font-medium text-gray-700">{t.dashboard.budgetUnit}</span>
            </div>
            <div
              className="w-full bg-gray-200 rounded-full h-4 mb-2"
              role="progressbar"
              aria-valuenow={budgetUsed}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t.dashboard.budgetUsed}
            >
              <div
                className="h-4 rounded-full transition-all"
                style={{
                  width: `${Math.min(budgetUsed, 100)}%`,
                  backgroundColor: getProgressBarColor(budgetUsed),
                }}
              />
            </div>
            <p className="text-sm font-medium text-gray-800">
              {budgetUsed}% {t.dashboard.budgetUsed} — {budgetStatusText}
            </p>
            <p className="text-xs text-gray-700 mt-2">{t.dashboard.budgetFormula}</p>
          </div>
        </section>
      )}

      {memberSplit.length > 0 && (
        <section className="card" aria-label={t.dashboard.memberRiskTitle}>
          <h3 className="text-base font-bold text-gray-900 mb-1">{t.dashboard.memberRiskTitle}</h3>
          <p className="text-xs text-gray-700 mb-3">{t.dashboard.memberRiskSubtitle}</p>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {memberSplit.map((entry) => (
              <li
                key={entry.group}
                className={`rounded-lg border p-2.5 text-xs ${RISK_BADGE_STYLES[entry.statusKey]}`}
              >
                <p className="font-bold">{t.dashboard.memberGroups[entry.group]}</p>
                <p className="text-base font-bold mt-0.5">{entry.budgetUsedPct}%</p>
                <p className="mt-0.5">
                  {Math.round(entry.budgetTotal)} {t.dashboard.budgetUnit}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {aqiData?.forecast && (
        <section className="card" aria-label={t.dashboard.forecastTitle}>
          <h3 className="text-lg font-bold text-gray-900 mb-3">{t.dashboard.forecastTitle}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-green-300 bg-green-50 p-3">
              <p className="text-xs font-semibold text-green-900">{t.dashboard.bestWindow}</p>
              <p className="text-lg font-bold text-green-950 mt-0.5">
                {formatHourRange(
                  aqiData.forecast.bestWindow.startTime,
                  aqiData.forecast.bestWindow.endTime,
                )}
              </p>
              <p className="text-xs text-green-900 mt-1">
                {t.dashboard.avgAqiLabel}: {Math.round(aqiData.forecast.bestWindow.avgAqi)}
              </p>
            </div>
            <div className="rounded-lg border border-red-300 bg-red-50 p-3">
              <p className="text-xs font-semibold text-red-900">{t.dashboard.peakWindow}</p>
              <p className="text-lg font-bold text-red-950 mt-0.5">
                {formatHourRange(
                  aqiData.forecast.peakWindow.startTime,
                  aqiData.forecast.peakWindow.endTime,
                )}
              </p>
              <p className="text-xs text-red-900 mt-1">
                {t.dashboard.avgAqiLabel}: {Math.round(aqiData.forecast.peakWindow.avgAqi)}
              </p>
            </div>
          </div>

          <HourlyForecastChart
            hourly={aqiData.forecast.hourly}
            title={t.dashboard.hourlyChartTitle}
            bestStartTime={aqiData.forecast.bestWindow.startTime}
            peakStartTime={aqiData.forecast.peakWindow.startTime}
          />

          <p className="text-xs text-gray-700 mt-2">{t.dashboard.forecastNote}</p>
        </section>
      )}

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
