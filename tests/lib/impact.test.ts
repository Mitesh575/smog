import { describe, it, expect } from 'vitest';
import {
  buildBaselineSchedule,
  buildOptimizedSchedule,
  calculateChoiceSavings,
  calculateCo2Savings,
  calculateCommuteCo2,
  calculateDailyBudget,
  calculateDailyExposure,
  calculateImpactComparison,
  calculateSegmentExposure,
  getBudgetStatus,
  getBudgetStatusKey,
} from '../../src/lib/impact';
import {
  BASE_DAILY_BUDGET,
  BUDGET_ADJUSTMENTS,
  COOKING_HOURS,
  COOKING_PM25_ADDITION,
} from '../../src/lib/config';

describe('calculateDailyBudget', () => {
  it('returns base budget (360) for adults-only household', () => {
    expect(calculateDailyBudget(0, 0)).toBe(BASE_DAILY_BUDGET);
  });

  it('applies children reduction factor', () => {
    expect(calculateDailyBudget(2, 0)).toBeCloseTo(
      BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.childrenFactor,
      2,
    );
  });

  it('applies elderly reduction factor', () => {
    expect(calculateDailyBudget(0, 1)).toBeCloseTo(
      BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.elderlyFactor,
      2,
    );
  });

  it('applies combined reduction when both children and elderly are present', () => {
    expect(calculateDailyBudget(1, 1)).toBeCloseTo(
      BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.bothFactor,
      2,
    );
  });
});

describe('calculateSegmentExposure', () => {
  it('returns 0 for 0 hours', () => {
    expect(calculateSegmentExposure(100, 0, 'outdoors')).toBe(0);
  });

  it('returns 0 for negative PM2.5 or NaN', () => {
    expect(calculateSegmentExposure(-5, 2, 'outdoors')).toBe(0);
    expect(calculateSegmentExposure(Number.NaN, 2, 'outdoors')).toBe(0);
  });

  it('returns 0 when PM2.5 is 0 (AQI 0)', () => {
    expect(calculateSegmentExposure(0, 8, 'outdoors')).toBe(0);
  });

  it('calculates outdoor exposure correctly', () => {
    expect(calculateSegmentExposure(100, 2, 'outdoors')).toBe(200);
  });

  it('applies vehicle environment factor (~0.6)', () => {
    expect(calculateSegmentExposure(100, 1, 'vehicle')).toBe(60);
  });

  it('applies indoors without purifier factor (~0.7)', () => {
    expect(calculateSegmentExposure(100, 10, 'indoorsNoPurifier')).toBe(700);
  });

  it('applies indoors with purifier factor (~0.3)', () => {
    expect(calculateSegmentExposure(100, 8, 'indoorsWithPurifier')).toBe(240);
  });

  it('applies N95 mask filtration (~0.9) outdoors', () => {
    expect(calculateSegmentExposure(100, 1, 'outdoors', 'n95')).toBe(10);
  });

  it('applies cloth mask filtration (~0.3) outdoors', () => {
    expect(calculateSegmentExposure(100, 1, 'outdoors', 'cloth')).toBe(70);
  });

  it('does not apply mask filtration indoors', () => {
    const withMask = calculateSegmentExposure(100, 1, 'indoorsNoPurifier', 'n95');
    const withoutMask = calculateSegmentExposure(100, 1, 'indoorsNoPurifier', 'none');
    expect(withMask).toBe(withoutMask);
  });

  it('adds cooking PM2.5 to indoor concentration', () => {
    expect(calculateSegmentExposure(100, 2, 'indoorsNoPurifier', 'none', 10)).toBe(160);
  });
});

describe('calculateDailyExposure', () => {
  it('sums segment exposures', () => {
    const result = calculateDailyExposure(100, [
      { activity: 'Outdoors', period: 'morning', hours: 1, environment: 'outdoors' },
      { activity: 'Indoors', period: 'daytime', hours: 1, environment: 'indoorsNoPurifier' },
    ]);
    expect(result.totalExposure).toBe(170);
    expect(result.breakdown).toHaveLength(2);
  });

  it('handles empty segments and zero/negative PM2.5 safely', () => {
    expect(calculateDailyExposure(100, []).totalExposure).toBe(0);
    expect(
      calculateDailyExposure(0, [
        { activity: 'Outdoors', period: 'morning', hours: 8, environment: 'outdoors' },
      ]).totalExposure,
    ).toBe(0);
    expect(
      calculateDailyExposure(-10, [
        { activity: 'Outdoors', period: 'morning', hours: 4, environment: 'outdoors' },
      ]).totalExposure,
    ).toBe(0);
  });
});

describe('CO2 calculations', () => {
  it('returns 0 for walking and cycling', () => {
    expect(calculateCommuteCo2('walk', 5)).toBe(0);
    expect(calculateCommuteCo2('cycle', 10)).toBe(0);
  });

  it('calculates round-trip CO2 for car and bus', () => {
    expect(calculateCommuteCo2('car', 10)).toBe(3000);
    expect(calculateCommuteCo2('bus', 5)).toBe(500);
  });

  it('calculates savings when switching car to metro', () => {
    expect(calculateCo2Savings('car', 'metro', 10)).toBe(2600);
    expect(calculateCo2Savings('metro', 'car', 10)).toBe(0);
  });
});

describe('calculateChoiceSavings & calculateImpactComparison', () => {
  it('computes per-choice savings from visible assumptions', () => {
    const choices = calculateChoiceSavings(150, 'car', 10, false, 'lpg');
    expect(choices.length).toBeGreaterThanOrEqual(4);
    const mask = choices.find((c) => c.id === 'n95-mask');
    const cooking = choices.find((c) => c.id === 'cooking-ventilation');
    const commute = choices.find((c) => c.id === 'commute-shift');
    expect(mask?.exposureSaved).toBeGreaterThan(0);
    expect(cooking?.exposureSaved).toBe(COOKING_PM25_ADDITION.lpg * 0.5 * COOKING_HOURS);
    expect(commute?.co2Saved).toBe(2600);
  });

  it('produces complete with/without comparison and 4-period timeline', () => {
    const result = calculateImpactComparison(150, 1, 0, 'car', 10, false, 'lpg');
    expect(result.withoutPlan.totalExposure).toBeGreaterThan(result.withPlan.totalExposure);
    expect(result.totalSaved).toBeGreaterThan(0);
    expect(result.co2Saved).toBe(2600);
    expect(result.budgetTotal).toBeCloseTo(
      BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.childrenFactor,
      2,
    );
    expect(result.timeline).toHaveLength(4);
    expect(result.timeline.map((t) => t.period)).toEqual(['morning', 'daytime', 'evening', 'night']);
  });

  it('handles PM2.5 = 0 edge case gracefully', () => {
    const result = calculateImpactComparison(0, 0, 0, 'walk', 2, true, 'electric');
    expect(result.withoutPlan.totalExposure).toBe(0);
    expect(result.withPlan.totalExposure).toBe(0);
    expect(result.totalSaved).toBe(0);
    expect(result.budgetUsedWithout).toBe(0);
  });
});

describe('schedules and status helpers', () => {
  it('builds 24-hour baseline and optimized schedules', () => {
    const base = buildBaselineSchedule('car', false, 'lpg');
    const opt = buildOptimizedSchedule('walk', true, 'biomass');
    expect(base.reduce((s, x) => s + x.hours, 0)).toBeCloseTo(24, 2);
    expect(opt.reduce((s, x) => s + x.hours, 0)).toBeCloseTo(24, 2);
    expect(opt.find((s) => s.period === 'morning')?.maskType).toBe('n95');
  });

  it('classifies budget status keys and descriptions', () => {
    expect(getBudgetStatusKey(40)).toBe('safe');
    expect(getBudgetStatusKey(75)).toBe('moderate');
    expect(getBudgetStatusKey(95)).toBe('nearLimit');
    expect(getBudgetStatusKey(120)).toBe('over');
    expect(getBudgetStatus(30)).toContain('safe');
    expect(getBudgetStatus(150)).toContain('Over');
  });
});
