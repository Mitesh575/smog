import React from 'react';
import { formatHourRange, type AqiData, type DailyForecastWindows } from '../lib/aqi';
import { AQI_SCALE_NOTE, WHO_PM25_24H_GUIDELINE } from '../lib/config';
import type { Translations } from '../lib/i18n';
import type { MemberRiskEntry } from '../lib/impact';
import HourlyForecastChart from './HourlyForecastChart';

const RISK_BADGE_STYLES: Record<'safe' | 'moderate' | 'nearLimit' | 'over', string> = {
  safe: 'bg-green-100 text-green-900 border-green-300',
  moderate: 'bg-amber-100 text-amber-900 border-amber-300',
  nearLimit: 'bg-orange-100 text-orange-900 border-orange-300',
  over: 'bg-red-100 text-red-900 border-red-300',
};

function getProgressBarColor(percentage: number): string {
  if (percentage > 100) return '#b91c1c';
  if (percentage > 80) return '#b45309';
  return '#15803d';
}

function formatReadingTime(isoTimestamp: string): string {
  const match = isoTimestamp.match(/T(\d{2}:\d{2})/);
  return match ? match[1] : isoTimestamp;
}

/**
 * Primary Live US AQI & PM2.5 card with loading state and WHO 24h benchmark.
 */
export const LiveAqiHeroCard = React.memo(function LiveAqiHeroCard({
  aqiData,
  isLoading,
  t,
}: {
  aqiData: AqiData | null;
  isLoading: boolean;
  t: Translations['dashboard'];
}) {
  return (
    <div className="card relative overflow-hidden pt-6" role="region" aria-label={t.aqi}>
      {isLoading && !aqiData && (
        <div className="text-center py-8" aria-live="polite">
          <div
            className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700 mx-auto"
            aria-hidden="true"
          />
          <p className="mt-3 text-gray-700">{t.refreshing}</p>
        </div>
      )}

      {aqiData && (
        <>
          <div
            className="absolute top-0 left-0 right-0 h-1.5"
            style={{ backgroundColor: aqiData.category.color }}
            aria-hidden="true"
          />
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-7 flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border"
                style={{
                  backgroundColor: `${aqiData.category.color}18`,
                  borderColor: `${aqiData.category.color}40`,
                }}
                aria-hidden="true"
              >
                {aqiData.category.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums text-gray-900 leading-none">
                    {Math.round(aqiData.usAqi)}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
                    {t.aqi}
                  </span>
                </div>
                <span
                  className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold"
                  style={{
                    backgroundColor: aqiData.category.color,
                    color: aqiData.category.textColor,
                  }}
                >
                  {aqiData.category.label}
                </span>
              </div>
            </div>

            <div className="sm:col-span-5 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-gray-700">{t.pm25}</p>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  WHO 24h: {WHO_PM25_24H_GUIDELINE} {t.ugm3}
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold tabular-nums text-gray-900 leading-none">
                  {Math.round(aqiData.pm25)}
                </p>
                <p className="text-xs font-medium text-gray-600 mt-0.5">{t.ugm3}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
            <span>{AQI_SCALE_NOTE}</span>
            <span>
              {t.lastUpdated}: {formatReadingTime(aqiData.timestamp)}
            </span>
          </div>

          {isLoading && (
            <p className="text-xs text-blue-700 mt-2" aria-live="polite">
              {t.refreshing}
            </p>
          )}
        </>
      )}
    </div>
  );
});

/**
 * Household daily PM2.5 exposure allowance meter.
 */
export const DailyBudgetCard = React.memo(function DailyBudgetCard({
  budget,
  budgetUsed,
  statusText,
  t,
}: {
  budget: number;
  budgetUsed: number;
  statusText: string;
  t: Translations['dashboard'];
}) {
  return (
    <section aria-label={t.budget}>
      <div className="card">
        <h3 className="text-lg font-bold text-gray-900 mb-2">{t.budget}</h3>
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-3xl font-bold text-gray-900">{budget}</span>
          <span className="text-sm font-medium text-gray-700">{t.budgetUnit}</span>
        </div>
        <div
          className="w-full bg-gray-200 rounded-full h-4 mb-2"
          role="progressbar"
          aria-valuenow={budgetUsed}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.budgetUsed}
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
          {budgetUsed}% {t.budgetUsed} — {statusText}
        </p>
        <p className="text-xs text-gray-700 mt-2">{t.budgetFormula}</p>
      </div>
    </section>
  );
});

/**
 * Per-group risk breakdown comparing baseline daily exposure against adults, kids, and elderly allowances.
 */
export const MemberRiskCard = React.memo(function MemberRiskCard({
  entries,
  t,
}: {
  entries: MemberRiskEntry[];
  t: Translations['dashboard'];
}) {
  return (
    <section className="card" aria-label={t.memberRiskTitle}>
      <h3 className="text-base font-bold text-gray-900 mb-1">{t.memberRiskTitle}</h3>
      <p className="text-xs text-gray-700 mb-3">{t.memberRiskSubtitle}</p>
      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {entries.map((entry) => (
          <li
            key={entry.group}
            className={`rounded-lg border p-2.5 text-xs ${RISK_BADGE_STYLES[entry.statusKey]}`}
          >
            <p className="font-bold">{t.memberGroups[entry.group]}</p>
            <p className="text-base font-bold mt-0.5">{entry.budgetUsedPct}%</p>
            <p className="mt-0.5">
              {Math.round(entry.budgetTotal)} {t.budgetUnit}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
});

/**
 * Today's cleanest/peak 2-hour outdoor windows paired with the 24-hour hourly US AQI SVG trend chart.
 */
export const ForecastSection = React.memo(function ForecastSection({
  forecast,
  t,
}: {
  forecast: DailyForecastWindows;
  t: Translations['dashboard'];
}) {
  return (
    <section className="card" aria-label={t.forecastTitle}>
      <h3 className="text-lg font-bold text-gray-900 mb-3">{t.forecastTitle}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-lg border border-green-300 bg-green-50 p-3">
          <p className="text-xs font-semibold text-green-900">{t.bestWindow}</p>
          <p className="text-lg font-bold text-green-950 mt-0.5">
            {formatHourRange(forecast.bestWindow.startTime, forecast.bestWindow.endTime)}
          </p>
          <p className="text-xs text-green-900 mt-1">
            {t.avgAqiLabel}: {Math.round(forecast.bestWindow.avgAqi)}
          </p>
        </div>
        <div className="rounded-lg border border-red-300 bg-red-50 p-3">
          <p className="text-xs font-semibold text-red-900">{t.peakWindow}</p>
          <p className="text-lg font-bold text-red-950 mt-0.5">
            {formatHourRange(forecast.peakWindow.startTime, forecast.peakWindow.endTime)}
          </p>
          <p className="text-xs text-red-900 mt-1">
            {t.avgAqiLabel}: {Math.round(forecast.peakWindow.avgAqi)}
          </p>
        </div>
      </div>

      <HourlyForecastChart
        hourly={forecast.hourly}
        title={t.hourlyChartTitle}
        bestStartTime={forecast.bestWindow.startTime}
        peakStartTime={forecast.peakWindow.startTime}
      />

      <p className="text-xs text-gray-700 mt-2">{t.forecastNote}</p>
    </section>
  );
});
