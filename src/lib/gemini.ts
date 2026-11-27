import { PLAN_CACHE_TTL, type CommuteMode, type CookingFuel } from './config';
import {
  validateChatResponse,
  validatePlanResponse,
  type ChatResponse,
  type DailyPlan,
  type PlanRequest,
} from './schema';

const planCache = new Map<string, { plan: DailyPlan; timestamp: number }>();

function planCacheKey(city: string, profileHash: string, aqi: number): string {
  const roundedAqi = Math.round(aqi / 10) * 10;
  return `${city.trim().toLowerCase()}:${profileHash}:${roundedAqi}`;
}

/**
 * Create a deterministic hash of household profile settings for plan caching.
 *
 * @param profile - Key-value profile attributes
 * @returns Short alphanumeric cache key hash
 */
export function hashProfile(profile: Record<string, unknown>): string {
  const str = JSON.stringify(profile, Object.keys(profile).sort());
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

/**
 * Request a personalized daily plan from the Express proxy (`/api/plan`).
 * Results are cached by city + profile hash + rounded AQI for 30 minutes,
 * and validated with Zod before returning.
 *
 * @param params - Plan request parameters including optional computed impact figures
 * @param signal - Optional AbortSignal
 * @returns Validated DailyPlan
 * @throws Error if the proxy request fails or returns invalid data
 */
export async function fetchPlan(
  params: {
    city: string;
    aqi: number;
    pm25: number;
    adults: number;
    children: number;
    elderly: number;
    commuteMode: CommuteMode;
    commuteDistanceKm: number;
    hasPurifier: boolean;
    cookingFuel: CookingFuel;
    language: 'en' | 'hi' | 'ta';
    computedSummary?: PlanRequest['computedSummary'];
    forecastWindow?: PlanRequest['forecastWindow'];
  },
  signal?: AbortSignal,
): Promise<DailyPlan> {
  const profileHash = hashProfile({
    adults: params.adults,
    children: params.children,
    elderly: params.elderly,
    commuteMode: params.commuteMode,
    commuteDistanceKm: params.commuteDistanceKm,
    hasPurifier: params.hasPurifier,
    cookingFuel: params.cookingFuel,
    language: params.language,
  });

  const key = planCacheKey(params.city, profileHash, params.aqi);
  const cached = planCache.get(key);

  if (cached && Date.now() - cached.timestamp < PLAN_CACHE_TTL) {
    return cached.plan;
  }

  const response = await fetch('/api/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    signal,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Plan API error: ${response.status} - ${errorText}`);
  }

  const raw: unknown = await response.json();
  const validated = validatePlanResponse(raw);
  if (!validated) {
    throw new Error('Invalid plan response from server');
  }

  planCache.set(key, { plan: validated, timestamp: Date.now() });
  return validated;
}

/**
 * Send a follow-up chat message through the Express proxy (`/api/chat`).
 * Validates the response with Zod before returning.
 *
 * @param params - Chat message and grounded AQI + household context
 * @param signal - Optional AbortSignal
 * @returns Validated ChatResponse
 * @throws Error if the proxy request fails or returns invalid data
 */
export async function sendChatMessage(
  params: {
    message: string;
    city: string;
    aqi: number;
    pm25: number;
    language: 'en' | 'hi' | 'ta';
    householdSummary: string;
  },
  signal?: AbortSignal,
): Promise<ChatResponse> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    signal,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Chat API error: ${response.status} - ${errorText}`);
  }

  const raw: unknown = await response.json();
  const validated = validateChatResponse(raw);
  if (!validated) {
    throw new Error('Invalid chat response from server');
  }

  return validated;
}

/** Clear the in-memory plan cache (used in tests). */
export function clearPlanCache(): void {
  planCache.clear();
}
