import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  classifyAqi,
  clearAqiCache,
  computeDailyWindows,
  fetchAqiData,
  formatHourRange,
  searchCities,
} from '../../src/lib/aqi';

describe('classifyAqi', () => {
  it('classifies all US EPA breakpoints accurately', () => {
    expect(classifyAqi(0).label).toBe('Good');
    expect(classifyAqi(50).label).toBe('Good');
    expect(classifyAqi(51).label).toBe('Moderate');
    expect(classifyAqi(101).label).toBe('Unhealthy for Sensitive Groups');
    expect(classifyAqi(151).label).toBe('Unhealthy');
    expect(classifyAqi(201).label).toBe('Very Unhealthy');
    expect(classifyAqi(301).label).toBe('Hazardous');
    expect(classifyAqi(600).label).toBe('Hazardous');
    expect(classifyAqi(-1).label).toBe('Unknown');
  });

  it('returns accessible colors and icon', () => {
    const cat = classifyAqi(100);
    expect(cat.color).toBeTruthy();
    expect(cat.textColor).toBeTruthy();
    expect(cat.textOnWhite).toBeTruthy();
    expect(cat.icon).toBeTruthy();
  });
});

describe('fetchAqiData', () => {
  beforeEach(() => {
    clearAqiCache();
    vi.restoreAllMocks();
  });

  it('fetches only us_aqi and pm2_5 and caches for 15 minutes', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          current: { us_aqi: 150, pm2_5: 55.3, time: '2026-11-27T10:00' },
        }),
    } as Response);

    const first = await fetchAqiData(28.61, 77.21);
    const second = await fetchAqiData(28.61, 77.21);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0][0])).toContain('current=us_aqi%2Cpm2_5');
    expect(first).toEqual(second);
    expect(first.category.label).toBe('Unhealthy for Sensitive Groups');
  });

  it('parses hourly forecast into cleanest and peak 2h windows', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          current: { us_aqi: 150, pm2_5: 55, time: '2026-11-27T10:00' },
          hourly: {
            time: [
              '2026-11-27T07:00',
              '2026-11-27T08:00',
              '2026-11-27T14:00',
              '2026-11-27T15:00',
            ],
            us_aqi: [210, 200, 80, 76],
            pm2_5: [130, 120, 26, 24],
          },
        }),
    } as Response);

    const data = await fetchAqiData(13.08, 80.27);
    expect(data.forecast?.bestWindow.avgAqi).toBe(78);
    expect(formatHourRange(data.forecast!.bestWindow.startTime, data.forecast!.bestWindow.endTime)).toBe(
      '14:00 – 16:00',
    );
    expect(data.forecast?.peakWindow.avgAqi).toBe(205);
  });

  it('throws on HTTP error, invalid format, or abort', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 503,
      statusText: 'Service Unavailable',
    } as Response);
    await expect(fetchAqiData(28.61, 77.21)).rejects.toThrow('AQI API error');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ unexpected: true }),
    } as Response);
    await expect(fetchAqiData(28.62, 77.22)).rejects.toThrow('Invalid AQI API response');

    const controller = new AbortController();
    controller.abort();
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(
      Object.assign(new Error('Aborted'), { name: 'AbortError' }),
    );
    await expect(fetchAqiData(28.63, 77.23, controller.signal)).rejects.toThrow('Aborted');
  });
});

describe('searchCities', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns empty for short query and maps valid geocoding results', async () => {
    expect(await searchCities('D')).toEqual([]);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [
            { name: 'Delhi', country: 'India', admin1: 'Delhi', latitude: 28.65, longitude: 77.23 },
          ],
        }),
    } as Response);

    const results = await searchCities('Delhi');
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('Delhi');
  });

  it('throws on geocoding error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);
    await expect(searchCities('Delhi')).rejects.toThrow('Geocoding API error');
  });
});

describe('computeDailyWindows', () => {
  it('returns undefined when fewer than 2 hourly points exist', () => {
    expect(computeDailyWindows([])).toBeUndefined();
    expect(
      computeDailyWindows([{ time: '2026-11-27T10:00', usAqi: 100, pm25: 35 }]),
    ).toBeUndefined();
  });
});
