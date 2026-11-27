/**
 * Smog Budget Configuration
 *
 * All constants, factors, and assumptions used in exposure and impact calculations.
 *
 * IMPORTANT: Every numerical factor in this file is an APPROXIMATION based on
 * published guidelines and research averages. They are NOT precise measurements
 * for any specific location, device, or individual.
 */

/** WHO 24-hour guideline for PM2.5 in µg/m³. */
export const WHO_PM25_24H_GUIDELINE = 15;

/** Base daily exposure budget in µg·h/m³ (WHO guideline × 24 hours). */
export const BASE_DAILY_BUDGET = WHO_PM25_24H_GUIDELINE * 24; // 360

/**
 * Budget reduction multipliers for vulnerable household members.
 * Applied to BASE_DAILY_BUDGET. Values are approximations.
 */
export const BUDGET_ADJUSTMENTS = {
  /** 30% reduction when children are present (approximation) */
  childrenFactor: 0.7,
  /** 25% reduction when elderly members are present (approximation) */
  elderlyFactor: 0.75,
  /** 40% reduction when both children and elderly are present (approximation) */
  bothFactor: 0.6,
} as const;

/**
 * Environment exposure factors relative to outdoor PM2.5 concentration.
 * Multiply by outdoor PM2.5 to estimate indoor/vehicle concentration.
 * All values are population-average approximations, not measurements.
 */
export const ENVIRONMENT_FACTORS = {
  /** Direct outdoor exposure (approximation: 1.0x) */
  outdoors: 1.0,
  /** Inside a closed car cabin (approximation: ~0.6x) */
  vehicle: 0.6,
  /** Indoors without an air purifier (approximation: ~0.7x) */
  indoorsNoPurifier: 0.7,
  /** Indoors with a HEPA air purifier running (approximation: ~0.3x) */
  indoorsWithPurifier: 0.3,
} as const;

export type EnvironmentType = keyof typeof ENVIRONMENT_FACTORS;

/**
 * Mask filtration efficiency (fraction of PM2.5 filtered out).
 * Applied to outdoor and commute exposure. Values are approximations, not measurements.
 */
export const MASK_FILTRATION = {
  none: 0,
  cloth: 0.3,
  surgical: 0.5,
  n95: 0.9,
} as const;

export type MaskType = keyof typeof MASK_FILTRATION;

/**
 * Supported commute modes.
 */
export type CommuteMode = 'walk' | 'cycle' | 'metro' | 'bus' | 'twoWheeler' | 'car' | 'auto';

/**
 * Environment exposure mapping per commute mode.
 * Open/public modes use the outdoor factor (1.0); only closed car uses vehicle (0.6).
 * Values are approximations, not measurements.
 */
export const COMMUTE_ENVIRONMENT: Record<CommuteMode, EnvironmentType> = {
  walk: 'outdoors',
  cycle: 'outdoors',
  twoWheeler: 'outdoors',
  auto: 'outdoors',
  bus: 'outdoors',
  metro: 'outdoors',
  car: 'vehicle',
} as const;

/**
 * CO2 emissions per passenger-km by transport mode (grams CO2/km).
 * City-average approximations, not exact vehicle measurements.
 */
export const CO2_PER_KM: Record<CommuteMode, number> = {
  walk: 0,
  cycle: 0,
  metro: 20,
  bus: 50,
  twoWheeler: 60,
  auto: 80,
  car: 150,
} as const;

/** Commute days per week used for weekly CO2 savings (approximation). */
export const COMMUTE_DAYS_PER_WEEK = 5;

/** Hours in each sliding forecast window for best/peak outdoor timing. */
export const FORECAST_WINDOW_HOURS = 2;

/** Days per week used for weekly exposure savings (approximation). */
export const DAYS_PER_WEEK = 7;

/**
 * Supported cooking fuels.
 */
export type CookingFuel = 'electric' | 'piped_gas' | 'lpg' | 'biomass';

/**
 * Indoor PM2.5 contribution from cooking fuels (additional µg/m³, approximation).
 * Added on top of ambient indoor concentration during cooking hours.
 */
export const COOKING_PM25_ADDITION: Record<CookingFuel, number> = {
  electric: 0,
  piped_gas: 5,
  lpg: 10,
  biomass: 80,
} as const;

/** Typical cooking duration in hours per day (approximation). */
export const COOKING_HOURS = 2;

/** Fraction of cooking PM2.5 retained when kitchen ventilation/exhaust is improved (approximation). */
export const COOKING_VENTILATION_REDUCTION_FACTOR = 0.5;

/** Hours shifted indoors under the recommended plan (approximation). */
export const OUTDOOR_TIME_REDUCTION_HOURS = 0.5;

/** Minimum outdoor activity hours retained in the optimized schedule. */
export const MIN_OUTDOOR_OTHER_HOURS = 0.5;

/**
 * US EPA AQI breakpoints with labels, accessible badge colors, and accessible text colors on white.
 * Badge colors + textColor and textOnWhite all meet WCAG 2.1 AA (>= 4.5:1) contrast.
 */
export const AQI_BREAKPOINTS = [
  {
    min: 0,
    max: 50,
    label: 'Good' as const,
    color: '#00e400',
    textColor: '#000000',
    textOnWhite: '#15803d',
    icon: '😊',
  },
  {
    min: 51,
    max: 100,
    label: 'Moderate' as const,
    color: '#ffff00',
    textColor: '#000000',
    textOnWhite: '#854d0e',
    icon: '🙂',
  },
  {
    min: 101,
    max: 150,
    label: 'Unhealthy for Sensitive Groups' as const,
    color: '#ff7e00',
    textColor: '#000000',
    textOnWhite: '#9a3412',
    icon: '😷',
  },
  {
    min: 151,
    max: 200,
    label: 'Unhealthy' as const,
    color: '#ff0000',
    textColor: '#ffffff',
    textOnWhite: '#b91c1c',
    icon: '😨',
  },
  {
    min: 201,
    max: 300,
    label: 'Very Unhealthy' as const,
    color: '#8f3f97',
    textColor: '#ffffff',
    textOnWhite: '#7e22ce',
    icon: '🤢',
  },
  {
    min: 301,
    max: 500,
    label: 'Hazardous' as const,
    color: '#7e0023',
    textColor: '#ffffff',
    textOnWhite: '#7f1d1d',
    icon: '☠️',
  },
] as const;

export type AqiCategoryLabel = (typeof AQI_BREAKPOINTS)[number]['label'] | 'Unknown';

/**
 * Default daily schedule (hours summing to 24h) for baseline exposure calculation.
 * Values are lifestyle approximations.
 */
export const DEFAULT_SCHEDULE = {
  sleepHours: 8,
  outdoorCommuteHours: 1.5,
  outdoorOtherHours: 1,
  indoorWorkHours: 8,
  indoorHomeHours: 5.5,
} as const;

/** AQI data cache duration in milliseconds (15 minutes). */
export const AQI_CACHE_TTL = 15 * 60 * 1000;

/** Plan cache duration in milliseconds (30 minutes). */
export const PLAN_CACHE_TTL = 30 * 60 * 1000;

/** City autocomplete debounce delay in milliseconds. */
export const AUTOCOMPLETE_DEBOUNCE_MS = 300;

/** Minimum characters before triggering city search. */
export const MIN_SEARCH_LENGTH = 2;

/** Server rate limit: max requests per window. */
export const RATE_LIMIT_MAX = 30;

/** Server rate limit: window duration in minutes. */
export const RATE_LIMIT_WINDOW_MIN = 15;

/** Maximum payload size for server requests. */
export const MAX_PAYLOAD_SIZE = '10kb';

/** Default Gemini model name. */
export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

/** Medical disclaimer text. */
export const MEDICAL_DISCLAIMER =
  'This is not medical advice; see a doctor for symptoms such as difficulty breathing, chest pain, or persistent cough.';

/** App name. */
export const APP_NAME = 'Smog Budget';

/** AQI scale attribution. */
export const AQI_SCALE_NOTE = 'Scale used: US EPA AQI (0–500) and PM2.5 (µg/m³).';

/** Budget status thresholds (percentage of daily budget used). */
export const BUDGET_STATUS_THRESHOLDS = {
  safeMax: 50,
  moderateMax: 80,
  nearLimitMax: 100,
} as const;

/** Preset cities for 1-tap onboarding demos (still fetches live Open-Meteo data). */
export const QUICK_CITIES = [
  { name: 'Delhi', admin1: 'Delhi', country: 'India', latitude: 28.65195, longitude: 77.23149 },
  {
    name: 'Chennai',
    admin1: 'Tamil Nadu',
    country: 'India',
    latitude: 13.08784,
    longitude: 80.27847,
  },
  {
    name: 'Mumbai',
    admin1: 'Maharashtra',
    country: 'India',
    latitude: 19.07283,
    longitude: 72.88261,
  },
  { name: 'Lahore', admin1: 'Punjab', country: 'Pakistan', latitude: 31.558, longitude: 74.35071 },
] as const;
