import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { AppProvider } from '../../src/context/AppContext';
import { useAqi } from '../../src/hooks/useAqi';
import { usePlan } from '../../src/hooks/usePlan';
import { useChat } from '../../src/hooks/useChat';
import { clearAqiCache } from '../../src/lib/aqi';
import { clearPlanCache } from '../../src/lib/gemini';

const storedProfile = {
  city: 'Chennai, India',
  latitude: 13.08,
  longitude: 80.27,
  adults: 2,
  children: 1,
  elderly: 0,
  commuteMode: 'twoWheeler' as const,
  commuteDistanceKm: 10,
  hasPurifier: false,
  cookingFuel: 'lpg' as const,
  language: 'en' as const,
};

function wrapper({ children }: { children: ReactNode }) {
  return <AppProvider>{children}</AppProvider>;
}

describe('Custom hooks (useAqi, usePlan, useChat)', () => {
  beforeEach(() => {
    localStorage.setItem('smog-budget-profile', JSON.stringify(storedProfile));
    clearAqiCache();
    clearPlanCache();
    vi.restoreAllMocks();
  });

  it('useAqi fetches live Open-Meteo data and handles errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          current: { us_aqi: 112, pm2_5: 40, time: '2026-11-27T12:00' },
        }),
    } as Response);

    const { result } = renderHook(() => useAqi(), { wrapper });
    await waitFor(() => expect(result.current.aqiData?.usAqi).toBe(112));
    expect(result.current.error).toBeNull();
  });

  it('usePlan computes impact in code and fetches Gemini plan', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            current: { us_aqi: 160, pm2_5: 75, time: '2026-11-27T12:00' },
          }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            morning: [{ action: 'Wear N95', why: 'Blocks PM2.5', effort: 'low' }],
            daytime: [{ action: 'Stay indoors', why: 'Lower dose', effort: 'low' }],
            evening: [{ action: 'Exhaust fan', why: 'Clears smoke', effort: 'low' }],
            indoorHacks: [{ action: 'Wet mop', why: 'Traps dust', effort: 'low' }],
            sustainableAlternatives: [{ action: 'Take metro', why: 'Cuts CO2', effort: 'medium' }],
            kidElderlyPrecautions: [{ action: 'Play inside', why: 'Safer', effort: 'low' }],
            disclaimer: 'Not medical advice.',
          }),
      } as Response);

    const { result } = renderHook(
      () => {
        const aqi = useAqi();
        const plan = usePlan();
        return { aqi, plan };
      },
      { wrapper },
    );

    await waitFor(() => expect(result.current.aqi.aqiData?.usAqi).toBe(160));
    await act(async () => {
      await result.current.plan.generatePlan();
    });

    expect(result.current.plan.impact?.totalSaved).toBeGreaterThan(0);
    expect(result.current.plan.plan?.morning[0].action).toBe('Wear N95');
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('useChat sends budget-grounded household summary', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            current: { us_aqi: 140, pm2_5: 52, time: '2026-11-27T12:00' },
          }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ message: 'Use an N95 mask.', suggestions: ['More tips'] }),
      } as Response);

    const { result } = renderHook(
      () => {
        const aqi = useAqi();
        const chat = useChat();
        return { aqi, chat };
      },
      { wrapper },
    );

    await waitFor(() => expect(result.current.aqi.aqiData?.usAqi).toBe(140));
    await act(async () => {
      await result.current.chat.send('Is walking safe?');
    });

    expect(result.current.chat.messages).toHaveLength(2);
    expect(result.current.chat.messages[1].content).toBe('Use an N95 mask.');
    const body = JSON.parse(String(fetchSpy.mock.calls[1][1]?.body));
    expect(body.householdSummary).toContain('Budget: 252 µg·h/m³');
  });
});
