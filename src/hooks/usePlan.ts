import { useCallback, useEffect, useRef, useState } from 'react';
import { formatHourRange } from '../lib/aqi';
import { useAppContext } from '../context/AppContext';
import { fetchPlan } from '../lib/gemini';
import { getTranslations } from '../lib/i18n';
import { calculateImpactComparison } from '../lib/impact';

/**
 * Hook to compute exposure impact in code and request the personalized Gemini plan.
 * Cancels stale requests on unmount or re-trigger via AbortController.
 */
export function usePlan() {
  const { state, dispatch, navigate } = useAppContext();
  const [isGenerating, setIsGenerating] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const generatePlan = useCallback(async () => {
    if (!state.profile || !state.aqiData) return;

    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();

    setIsGenerating(true);
    dispatch({ type: 'SET_ERROR', error: null });

    // Compute exact impact numbers in code first
    const computedImpact = calculateImpactComparison(
      state.aqiData.pm25,
      state.profile.children,
      state.profile.elderly,
      state.profile.commuteMode,
      state.profile.commuteDistanceKm,
      state.profile.hasPurifier,
      state.profile.cookingFuel,
    );
    dispatch({ type: 'SET_IMPACT', impact: computedImpact });

    try {
      const plan = await fetchPlan(
        {
          city: state.profile.city,
          aqi: state.aqiData.usAqi,
          pm25: state.aqiData.pm25,
          adults: state.profile.adults,
          children: state.profile.children,
          elderly: state.profile.elderly,
          commuteMode: state.profile.commuteMode,
          commuteDistanceKm: state.profile.commuteDistanceKm,
          hasPurifier: state.profile.hasPurifier,
          cookingFuel: state.profile.cookingFuel,
          language: state.profile.language,
          computedSummary: {
            budgetTotal: computedImpact.budgetTotal,
            withoutExposure: computedImpact.withoutPlan.totalExposure,
            withExposure: computedImpact.withPlan.totalExposure,
            exposureSaved: computedImpact.totalSaved,
            co2Saved: computedImpact.co2Saved,
          },
          ...(state.aqiData.forecast
            ? {
                forecastWindow: {
                  bestWindow: `${formatHourRange(state.aqiData.forecast.bestWindow.startTime, state.aqiData.forecast.bestWindow.endTime)} (avg US AQI ${state.aqiData.forecast.bestWindow.avgAqi})`,
                  peakWindow: `${formatHourRange(state.aqiData.forecast.peakWindow.startTime, state.aqiData.forecast.peakWindow.endTime)} (avg US AQI ${state.aqiData.forecast.peakWindow.avgAqi})`,
                },
              }
            : {}),
        },
        abortRef.current.signal,
      );
      dispatch({ type: 'SET_PLAN', plan });
      navigate('plan');
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        const t = getTranslations(state.preferredLanguage);
        dispatch({ type: 'SET_ERROR', error: t.common.error });
      }
    } finally {
      setIsGenerating(false);
    }
  }, [state.profile, state.aqiData, state.preferredLanguage, dispatch, navigate]);

  return {
    plan: state.plan,
    impact: state.impact,
    isGenerating,
    generatePlan,
  };
}
