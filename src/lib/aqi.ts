import {
  AQI_BREAKPOINTS,
  AQI_CACHE_TTL,
  AUTOCOMPLETE_DEBOUNCE_MS,
  FORECAST_WINDOW_HOURS,
  MIN_SEARCH_LENGTH,
  type AqiCategoryLabel,
} from './config';

/** AQI category metadata returned by classification. */
export interface AqiCategory {
  label: AqiCategoryLabel;
  color: string;
  textColor: string;
  textOnWhite: string;
  icon: string;
}

/** Single hourly forecast data point. */
export interface HourlyForecastPoint {
  time: string;
  usAqi: number;
  pm25: number;
}

/** Sliding 2-hour window summary from today's hourly forecast. */
export interface HourlyWindow {
  startTime: string;
  endTime: string;
  avgAqi: number;
  avgPm25: number;
}

/** Cleanest and peak smog windows derived from today's 24h forecast. */
export interface DailyForecastWindows {
  bestWindow: HourlyWindow;
  peakWindow: HourlyWindow;
  hourly: HourlyForecastPoint[];
}

/** Normalized AQI data point from Open-Meteo. */
export interface AqiData {
  usAqi: number;
  pm25: number;
  timestamp: string;
  category: AqiCategory;
  forecast?: DailyForecastWindows;
}

/** City search result from Open-Meteo Geocoding API. */
export interface CityResult {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

interface CacheEntry {
  data: AqiData;
  timestamp: number;
}

const aqiCache = new Map<string, CacheEntry>();

/**
 * Classify a US AQI value into its US EPA category.
 *
 * @param aqi - US AQI value (0-500+)
 * @returns Category with label, accessible badge colors, accessible text-on-white color, and icon
 */
export function classifyAqi(aqi: number): AqiCategory {
  if (!Number.isFinite(aqi) || aqi < 0) {
    return {
      label: 'Unknown',
      color: '#6b7280',
      textColor: '#ffffff',
      textOnWhite: '#374151',
      icon: '❓',
    };
  }

  for (const bp of AQI_BREAKPOINTS) {
    if (aqi >= bp.min && aqi <= bp.max) {
      return {
        label: bp.label,
        color: bp.color,
        textColor: bp.textColor,
        textOnWhite: bp.textOnWhite,
        icon: bp.icon,
      };
    }
  }

  const hazardous = AQI_BREAKPOINTS[AQI_BREAKPOINTS.length - 1];
  return {
    label: hazardous.label,
    color: hazardous.color,
    textColor: hazardous.textColor,
    textOnWhite: hazardous.textOnWhite,
    icon: hazardous.icon,
  };
}

function cacheKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`;
}

function parseHourlyPoints(hourly?: {
  time?: unknown;
  us_aqi?: unknown;
  pm2_5?: unknown;
}): HourlyForecastPoint[] {
  if (
    !hourly ||
    !Array.isArray(hourly.time) ||
    !Array.isArray(hourly.us_aqi) ||
    !Array.isArray(hourly.pm2_5)
  ) {
    return [];
  }

  const points: HourlyForecastPoint[] = [];
  const len = Math.min(hourly.time.length, hourly.us_aqi.length, hourly.pm2_5.length);
  for (let i = 0; i < len; i++) {
    const time = hourly.time[i];
    const usAqi = hourly.us_aqi[i];
    const pm25 = hourly.pm2_5[i];
    if (
      typeof time === 'string' &&
      typeof usAqi === 'number' &&
      Number.isFinite(usAqi) &&
      typeof pm25 === 'number' &&
      Number.isFinite(pm25)
    ) {
      points.push({ time, usAqi, pm25 });
    }
  }
  return points;
}

/**
 * Find the cleanest and peak smog sliding windows across today's hourly forecast.
 *
 * @param hourly - Array of hourly forecast points
 * @param windowHours - Window length in hours (defaults to FORECAST_WINDOW_HOURS)
 * @returns Best and peak windows plus the hourly series, or undefined if insufficient data
 */
export function computeDailyWindows(
  hourly: HourlyForecastPoint[],
  windowHours: number = FORECAST_WINDOW_HOURS,
): DailyForecastWindows | undefined {
  if (hourly.length < windowHours || windowHours <= 0) {
    return undefined;
  }

  let bestWindow: HourlyWindow | null = null;
  let peakWindow: HourlyWindow | null = null;

  for (let i = 0; i <= hourly.length - windowHours; i++) {
    const slice = hourly.slice(i, i + windowHours);
    const avgPm25 = slice.reduce((sum, p) => sum + p.pm25, 0) / windowHours;
    const avgAqi = slice.reduce((sum, p) => sum + p.usAqi, 0) / windowHours;
    const lastPoint = slice[slice.length - 1];
    const endHourIdx = i + windowHours;
    const endTime =
      endHourIdx < hourly.length ? hourly[endHourIdx].time : incrementHourIso(lastPoint.time);

    const candidate: HourlyWindow = {
      startTime: slice[0].time,
      endTime,
      avgAqi: Math.round(avgAqi),
      avgPm25: Math.round(avgPm25),
    };

    if (!bestWindow || candidate.avgPm25 < bestWindow.avgPm25) {
      bestWindow = candidate;
    }
    if (!peakWindow || candidate.avgPm25 > peakWindow.avgPm25) {
      peakWindow = candidate;
    }
  }

  if (!bestWindow || !peakWindow) {
    return undefined;
  }

  return { bestWindow, peakWindow, hourly };
}

function incrementHourIso(isoTime: string): string {
  const match = isoTime.match(/T(\d{2}):(\d{2})/);
  if (!match) return isoTime;
  const nextHour = (parseInt(match[1], 10) + 1) % 24;
  return isoTime.replace(/T\d{2}:\d{2}/, `T${String(nextHour).padStart(2, '0')}:${match[2]}`);
}

/**
 * Format an ISO timestamp pair (`2026-11-27T14:00`, `2026-11-27T16:00`) into `14:00 – 16:00`.
 *
 * @param startTime - ISO timestamp string
 * @param endTime - ISO timestamp string
 * @returns Clean time range string
 */
export function formatHourRange(startTime: string, endTime: string): string {
  const extract = (iso: string) => {
    const match = iso.match(/T(\d{2}:\d{2})/);
    return match ? match[1] : iso;
  };
  return `${extract(startTime)} – ${extract(endTime)}`;
}

/**
 * Fetch current US AQI, PM2.5, and today's 24h hourly forecast from Open-Meteo.
 * Requests only `us_aqi,pm2_5` and caches results per coordinate for 15 minutes.
 *
 * @param latitude - Location latitude
 * @param longitude - Location longitude
 * @param signal - Optional AbortSignal for request cancellation
 * @returns Current AQI data with optional 24h forecast windows
 * @throws Error if the API request fails or returns invalid data
 */
export async function fetchAqiData(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<AqiData> {
  const key = cacheKey(latitude, longitude);
  const cached = aqiCache.get(key);

  if (cached && Date.now() - cached.timestamp < AQI_CACHE_TTL) {
    return cached.data;
  }

  const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('current', 'us_aqi,pm2_5');
  url.searchParams.set('hourly', 'us_aqi,pm2_5');
  url.searchParams.set('forecast_days', '1');
  url.searchParams.set('timezone', 'auto');

  const response = await fetch(url.toString(), { signal });

  if (!response.ok) {
    throw new Error(`AQI API error: ${response.status} ${response.statusText}`);
  }

  const json = (await response.json()) as {
    current?: { us_aqi?: unknown; pm2_5?: unknown; time?: unknown };
    hourly?: { time?: unknown; us_aqi?: unknown; pm2_5?: unknown };
  };
  const current = json.current;

  if (!current || typeof current.us_aqi !== 'number' || typeof current.pm2_5 !== 'number') {
    throw new Error('Invalid AQI API response format');
  }

  const hourlyPoints = parseHourlyPoints(json.hourly);
  const forecast = computeDailyWindows(hourlyPoints);

  const data: AqiData = {
    usAqi: current.us_aqi,
    pm25: current.pm2_5,
    timestamp: typeof current.time === 'string' ? current.time : new Date().toISOString(),
    category: classifyAqi(current.us_aqi),
    ...(forecast ? { forecast } : {}),
  };

  aqiCache.set(key, { data, timestamp: Date.now() });
  return data;
}

/**
 * Search cities using Open-Meteo Geocoding API.
 * Requests only necessary location fields.
 *
 * @param query - City name search query
 * @param signal - Optional AbortSignal for cancellation
 * @returns Array of matching city results
 * @throws Error if the API request fails
 */
export async function searchCities(query: string, signal?: AbortSignal): Promise<CityResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < MIN_SEARCH_LENGTH) {
    return [];
  }

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '5');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url.toString(), { signal });

  if (!response.ok) {
    throw new Error(`Geocoding API error: ${response.status}`);
  }

  const json = (await response.json()) as {
    results?: Array<{
      name?: unknown;
      country?: unknown;
      admin1?: unknown;
      latitude?: unknown;
      longitude?: unknown;
    }>;
  };

  if (!Array.isArray(json.results)) {
    return [];
  }

  return json.results
    .filter(
      (r) =>
        typeof r.name === 'string' &&
        typeof r.country === 'string' &&
        typeof r.latitude === 'number' &&
        typeof r.longitude === 'number',
    )
    .map((r) => ({
      name: r.name as string,
      country: r.country as string,
      admin1: typeof r.admin1 === 'string' ? r.admin1 : undefined,
      latitude: r.latitude as number,
      longitude: r.longitude as number,
    }));
}

/**
 * Create a debounced city search function that aborts stale requests.
 *
 * @param callback - Invoked with search results (or empty array on clear/error)
 * @param onError - Optional error callback for non-abort failures
 * @returns Debounced search trigger function and cleanup cancel function
 */
export function createDebouncedSearch(
  callback: (results: CityResult[]) => void,
  onError?: (message: string) => void,
): { search: (query: string) => void; cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let abortController: AbortController | null = null;

  const cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
  };

  const search = (query: string) => {
    cancel();

    if (query.trim().length < MIN_SEARCH_LENGTH) {
      callback([]);
      return;
    }

    timeoutId = setTimeout(async () => {
      abortController = new AbortController();
      try {
        const results = await searchCities(query, abortController.signal);
        callback(results);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          onError?.('Could not search cities. Please check your connection.');
          callback([]);
        }
      }
    }, AUTOCOMPLETE_DEBOUNCE_MS);
  };

  return { search, cancel };
}

/** Clear the in-memory AQI cache (used in tests). */
export function clearAqiCache(): void {
  aqiCache.clear();
}
