import { describe, it, expect, vi, beforeEach } from 'vitest';
import { clearPlanCache, fetchPlan, hashProfile, sendChatMessage } from '../../src/lib/gemini';

const validPlan = {
  morning: [{ action: 'Wear mask', why: 'Filters PM2.5', effort: 'low' }],
  daytime: [{ action: 'Stay indoors', why: 'Reduces intake', effort: 'low' }],
  evening: [{ action: 'Ventilate kitchen', why: 'Clears cooking smoke', effort: 'low' }],
  indoorHacks: [{ action: 'Wet mop', why: 'Traps dust', effort: 'low' }],
  sustainableAlternatives: [{ action: 'Take metro', why: 'Cuts CO2', effort: 'medium' }],
  kidElderlyPrecautions: [],
  disclaimer: 'Not medical advice.',
};

describe('gemini client', () => {
  beforeEach(() => {
    clearPlanCache();
    vi.restoreAllMocks();
  });

  it('produces deterministic profile hashes', () => {
    const h1 = hashProfile({ a: 1, b: 'x' });
    const h2 = hashProfile({ b: 'x', a: 1 });
    expect(h1).toBe(h2);
  });

  it('fetches and caches plans by city + profile hash + rounded AQI', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(validPlan),
    } as Response);

    const params = {
      city: 'Delhi',
      aqi: 182,
      pm25: 90,
      adults: 2,
      children: 1,
      elderly: 0,
      commuteMode: 'car' as const,
      commuteDistanceKm: 10,
      hasPurifier: false,
      cookingFuel: 'lpg' as const,
      language: 'en' as const,
    };

    const p1 = await fetchPlan(params);
    const p2 = await fetchPlan({ ...params, aqi: 184 }); // rounds to 180 -> cache hit
    expect(spy).toHaveBeenCalledTimes(1);
    expect(p1).toEqual(p2);
  });

  it('rejects malformed plan responses and proxy errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ invalid: true }),
    } as Response);

    await expect(
      fetchPlan({
        city: 'Lahore',
        aqi: 200,
        pm25: 100,
        adults: 1,
        children: 0,
        elderly: 0,
        commuteMode: 'bus',
        commuteDistanceKm: 5,
        hasPurifier: false,
        cookingFuel: 'lpg',
        language: 'en',
      }),
    ).rejects.toThrow('Invalid plan response');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 429,
      text: () => Promise.resolve('Rate limited'),
    } as Response);

    await expect(
      sendChatMessage({
        message: 'Help',
        city: 'Lahore',
        aqi: 200,
        pm25: 100,
        language: 'en',
        householdSummary: '1 adult',
      }),
    ).rejects.toThrow('Chat API error: 429');
  });
});
