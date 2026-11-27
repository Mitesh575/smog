import React, { createContext, useCallback, useContext, useEffect, useReducer, type ReactNode } from 'react';
import type { AqiData } from '../lib/aqi';
import type { CommuteMode, CookingFuel } from '../lib/config';
import type { Language } from '../lib/i18n';
import type { ImpactComparison } from '../lib/impact';
import { householdProfileSchema, type DailyPlan } from '../lib/schema';

/** Household profile stored solely in localStorage (no accounts, no PII). */
export interface HouseholdProfile {
  city: string;
  latitude: number;
  longitude: number;
  adults: number;
  children: number;
  elderly: number;
  commuteMode: CommuteMode;
  commuteDistanceKm: number;
  hasPurifier: boolean;
  cookingFuel: CookingFuel;
  language: Language;
}

/** Active view identifier. */
export type ViewName = 'onboarding' | 'dashboard' | 'plan' | 'impact' | 'community' | 'chat';

interface AppState {
  currentView: ViewName;
  profile: HouseholdProfile | null;
  aqiData: AqiData | null;
  plan: DailyPlan | null;
  impact: ImpactComparison | null;
  isLoading: boolean;
  error: string | null;
  preferredLanguage: Language;
}

type AppAction =
  | { type: 'SET_VIEW'; view: ViewName }
  | { type: 'SET_PROFILE'; profile: HouseholdProfile }
  | { type: 'SET_LANGUAGE'; language: Language }
  | { type: 'SET_AQI'; data: AqiData }
  | { type: 'SET_PLAN'; plan: DailyPlan }
  | { type: 'SET_IMPACT'; impact: ImpactComparison }
  | { type: 'SET_LOADING'; isLoading: boolean }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'RESET' };

const STORAGE_KEY = 'smog-budget-profile';

function loadProfile(): HouseholdProfile | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const parsed = householdProfileSchema.safeParse(JSON.parse(stored));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function saveProfileToStorage(profile: HouseholdProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

const initialState: AppState = {
  currentView: 'onboarding',
  profile: null,
  aqiData: null,
  plan: null,
  impact: null,
  isLoading: false,
  error: null,
  preferredLanguage: 'en',
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_VIEW':
      return { ...state, currentView: action.view, error: null };
    case 'SET_PROFILE': {
      saveProfileToStorage(action.profile);
      const locationChanged =
        state.profile?.latitude !== action.profile.latitude ||
        state.profile?.longitude !== action.profile.longitude ||
        state.profile?.city !== action.profile.city;
      return {
        ...state,
        profile: action.profile,
        preferredLanguage: action.profile.language,
        aqiData: locationChanged ? null : state.aqiData,
        plan: null,
        impact: null,
      };
    }
    case 'SET_LANGUAGE': {
      const updatedProfile = state.profile
        ? { ...state.profile, language: action.language }
        : null;
      if (updatedProfile) {
        saveProfileToStorage(updatedProfile);
      }
      return {
        ...state,
        preferredLanguage: action.language,
        profile: updatedProfile,
      };
    }
    case 'SET_AQI':
      return { ...state, aqiData: action.data };
    case 'SET_PLAN':
      return { ...state, plan: action.plan };
    case 'SET_IMPACT':
      return { ...state, impact: action.impact };
    case 'SET_LOADING':
      return { ...state, isLoading: action.isLoading };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'RESET':
      localStorage.removeItem(STORAGE_KEY);
      return { ...initialState };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  navigate: (view: ViewName) => void;
  setLanguage: (language: Language) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function initAppState(initial: AppState): AppState {
  const profile = loadProfile();
  return {
    ...initial,
    profile,
    preferredLanguage: profile?.language ?? 'en',
    currentView: profile ? 'dashboard' : 'onboarding',
  };
}

/**
 * Root application state provider. Persists household profile in localStorage
 * and synchronizes `<html lang>` with the selected language.
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState, initAppState);

  const navigate = useCallback((view: ViewName) => {
    dispatch({ type: 'SET_VIEW', view });
  }, []);

  const setLanguage = useCallback((language: Language) => {
    dispatch({ type: 'SET_LANGUAGE', language });
  }, []);

  useEffect(() => {
    document.documentElement.lang = state.preferredLanguage;
  }, [state.preferredLanguage]);

  return (
    <AppContext.Provider value={{ state, dispatch, navigate, setLanguage }}>
      {children}
    </AppContext.Provider>
  );
}

/**
 * Access global application state and navigation helpers.
 *
 * @returns AppContextValue
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useAppContext(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
