import { useCallback, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { fetchAqiData } from '../lib/aqi';
import { AQI_CACHE_TTL } from '../lib/config';
import { getTranslations } from '../lib/i18n';

/**
 * Hook to fetch and auto-refresh live AQI and PM2.5 data for the household city.
 * Uses AbortController to cancel stale requests.
 */
export function useAqi() {
  const { state, dispatch } = useAppContext();
  const abortRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async () => {
    if (!state.profile) return;

    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();

    dispatch({ type: 'SET_LOADING', isLoading: true });

    try {
      const data = await fetchAqiData(
        state.profile.latitude,
        state.profile.longitude,
        abortRef.current.signal,
      );
      dispatch({ type: 'SET_AQI', data });
      dispatch({ type: 'SET_ERROR', error: null });
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        const t = getTranslations(state.preferredLanguage);
        dispatch({
          type: 'SET_ERROR',
          error: t.common.error,
        });
      }
    } finally {
      dispatch({ type: 'SET_LOADING', isLoading: false });
    }
  }, [state.profile, state.preferredLanguage, dispatch]);

  useEffect(() => {
    fetchData();
    const intervalId = setInterval(fetchData, AQI_CACHE_TTL);

    return () => {
      if (abortRef.current) abortRef.current.abort();
      clearInterval(intervalId);
    };
  }, [fetchData]);

  return {
    aqiData: state.aqiData,
    isLoading: state.isLoading,
    error: state.error,
    refresh: fetchData,
  };
}
