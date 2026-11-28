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
  calculateMemberRiskSplit,
  calculateSegmentExposure,
  getBudgetStatus,
  getBudgetStatusKey,
  getCommuteEnvironment,
  getDefaultWhatIfChoices,
} from '../../src/lib/impact';
import {
  BASE_DAILY_BUDGET,
  BUDGET_ADJUSTMENTS,
  COMMUTE_DAYS_PER_WEEK,
  COOKING_HOURS,
  COOKING_PM25_ADDITION,
  DAYS_PER_WEEK,
} from '../../src/lib/config';
import { formatChoiceAssumption } from '../../src/lib/i18n';

describe('calculateDailyBudget', () => {
  it('returns base budget (360) for adults-only household', () => {
    expect(calculateDailyBudget(0, 0)).toBe(BASE_DAILY_BUDGET);
  });

  it('applies children, elderly, and combined reduction factors', () => {
    expect(calculateDailyBudget(2, 0)).toBeCloseTo(
      BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.childrenFactor,
      2,
    );
    expect(calculateDailyBudget(0, 1)).toBeCloseTo(
      BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.elderlyFactor,
      2,
    );
    expect(calculateDailyBudget(1, 1)).toBeCloseTo(
      BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.bothFactor,
      2,
    );
  });
});

describe('getCommuteEnvironment & calculateSegmentExposure', () => {
  it('uses outdoors (1.0) for open modes and vehicle (0.6) only for car', () => {
    expect(getCommuteEnvironment('twoWheeler')).toBe('outdoors');
    expect(getCommuteEnvironment('walk')).toBe('outdoors');
    expect(getCommuteEnvironment('cycle')).toBe('outdoors');
    expect(getCommuteEnvironment('auto')).toBe('outdoors');
    expect(getCommuteEnvironment('bus')).toBe('outdoors');
    expect(getCommuteEnvironment('metro')).toBe('outdoors');
    expect(getCommuteEnvironment('car')).toBe('vehicle');
  });

  it('returns 0 for 0 hours, negative PM2.5, or PM2.5 = 0', () => {
    expect(calculateSegmentExposure(100, 0, 'outdoors')).toBe(0);
    expect(calculateSegmentExposure(-5, 2, 'outdoors')).toBe(0);
    expect(calculateSegmentExposure(Number.NaN, 2, 'outdoors')).toBe(0);
    expect(calculateSegmentExposure(0, 8, 'outdoors')).toBe(0);
  });

  it('applies environment factors and mask filtration on outdoor/commute segments only', () => {
    expect(calculateSegmentExposure(100, 2, 'outdoors')).toBe(200);
    expect(calculateSegmentExposure(100, 1, 'vehicle')).toBe(60);
    expect(calculateSegmentExposure(100, 10, 'indoorsNoPurifier')).toBe(700);
    expect(calculateSegmentExposure(100, 8, 'indoorsWithPurifier')).toBe(240);

    // Mask applies outdoors and in car commute
    expect(calculateSegmentExposure(100, 1, 'outdoors', 'n95')).toBe(10);
    expect(calculateSegmentExposure(100, 1, 'outdoors', 'cloth')).toBe(70);
    expect(calculateSegmentExposure(100, 1, 'vehicle', 'n95')).toBe(6);

    // Mask does NOT apply indoors
    expect(calculateSegmentExposure(100, 1, 'indoorsNoPurifier', 'n95')).toBe(
      calculateSegmentExposure(100, 1, 'indoorsNoPurifier', 'none'),
    );

    // Cooking addition adds to indoor concentration
    expect(calculateSegmentExposure(100, 2, 'indoorsNoPurifier', 'none', 10)).toBe(160);
  });
});

describe('calculateDailyExposure', () => {
  it('sums segment exposures and handles edge cases', () => {
    const result = calculateDailyExposure(100, [
      {
        activityKey: 'outdoorActivities',
        activity: 'Outdoors',
        period: 'morning',
        hours: 1,
        environment: 'outdoors',
      },
      {
        activityKey: 'workIndoors',
        activity: 'Indoors',
        period: 'daytime',
        hours: 1,
        environment: 'indoorsNoPurifier',
      },
    ]);
    expect(result.totalExposure).toBe(170);
    expect(result.breakdown).toHaveLength(2);
    expect(calculateDailyExposure(100, []).totalExposure).toBe(0);
    expect(
      calculateDailyExposure(0, [
        {
          activityKey: 'outdoorActivities',
          activity: 'Outdoors',
          period: 'morning',
          hours: 8,
          environment: 'outdoors',
        },
      ]).totalExposure,
    ).toBe(0);
  });
});

describe('CO2 calculations', () => {
  it('calculates daily round-trip CO2 and savings correctly', () => {
    expect(calculateCommuteCo2('walk', 5)).toBe(0);
    expect(calculateCommuteCo2('cycle', 10)).toBe(0);
    expect(calculateCommuteCo2('car', 10)).toBe(3000);
    expect(calculateCommuteCo2('bus', 5)).toBe(500);
    expect(calculateCo2Savings('car', 'metro', 10)).toBe(2600);
    expect(calculateCo2Savings('metro', 'car', 10)).toBe(0);
  });
});

describe('calculateChoiceSavings & calculateImpactComparison', () => {
  it('applies mask filtration to commute hours and reconciles daily + weekly savings', () => {
    const choices = calculateChoiceSavings(150, 'twoWheeler', 10, false, 'lpg');
    const mask = choices.find((c) => c.id === 'n95-mask');
    const purifier = choices.find((c) => c.id === 'purifier-sleep');
    const commute = choices.find((c) => c.id === 'commute-shift');

    // twoWheeler uses 1.0 factor, 1.5h commute + 0.5h outdoor = 2.0h masked
    expect(mask?.meta.maskHours).toBe(2);
    expect(mask?.exposureSaved).toBe(270);
    expect(mask?.weeklyExposureSaved).toBe(270 * DAYS_PER_WEEK);

    // HEPA purifier shows optional scenario saving (not 0) when hasPurifier is false
    expect(purifier?.isOptionalScenario).toBe(true);
    expect(purifier?.exposureSaved).toBe(480);

    // Commute formats 10 km each way, 20 km round trip and weekly (5 days)
    expect(commute?.co2Saved).toBe(800);
    expect(commute?.weeklyCo2Saved).toBe(800 * COMMUTE_DAYS_PER_WEEK);
    expect(formatChoiceAssumption(commute!, 'en')).toContain('10 km each way, 20 km round trip');
    expect(formatChoiceAssumption(commute!, 'hi')).toContain('10 किमी एक तरफ़, 20 किमी आना-जाना');
  });

  it('formats human-readable labels in EN and HI without raw config keys', () => {
    const choices = calculateChoiceSavings(100, 'twoWheeler', 10, true, 'piped_gas');
    const cooking = choices.find((c) => c.id === 'cooking-ventilation')!;
    expect(cooking.exposureSaved).toBe(COOKING_PM25_ADDITION.piped_gas * 0.5 * COOKING_HOURS);
    expect(formatChoiceAssumption(cooking, 'en')).toContain('Piped Natural Gas');
    expect(formatChoiceAssumption(cooking, 'en')).not.toContain('piped_gas');
    expect(formatChoiceAssumption(cooking, 'hi')).toContain('पाइप प्राकृतिक गैस');
  });

  it('produces complete with/without comparison and 4-period timeline', () => {
    const result = calculateImpactComparison(150, 1, 0, 'car', 10, false, 'lpg');
    expect(result.withoutPlan.totalExposure).toBeGreaterThan(result.withPlan.totalExposure);
    expect(result.totalSaved).toBeGreaterThan(0);
    expect(result.weeklySaved).toBeCloseTo(result.totalSaved * DAYS_PER_WEEK, 2);
    expect(result.co2Saved).toBe(2600);
    expect(result.weeklyCo2Saved).toBe(2600 * COMMUTE_DAYS_PER_WEEK);
    expect(result.timeline).toHaveLength(4);
    expect(result.timeline.map((t) => t.period)).toEqual([
      'morning',
      'daytime',
      'evening',
      'night',
    ]);
  });

  it('supports WhatIfChoices overrides for mask, purifier, and metro switch', () => {
    const defaults = getDefaultWhatIfChoices(false, 'car');
    expect(defaults.switchToMetro).toBe(true);
    expect(defaults.usePurifierAtHome).toBe(false);

    const noChanges = calculateImpactComparison(150, 1, 0, 'car', 10, false, 'lpg', {
      maskType: 'none',
      shiftOutdoorsIndoors: false,
      ventilateCooking: false,
      usePurifierAtHome: false,
      switchToMetro: false,
    });
    expect(noChanges.totalSaved).toBe(0);
    expect(noChanges.co2Saved).toBe(0);

    const withPurifier = calculateImpactComparison(150, 1, 0, 'car', 10, false, 'lpg', {
      usePurifierAtHome: true,
    });
    expect(withPurifier.totalSaved).toBeGreaterThan(
      calculateImpactComparison(150, 1, 0, 'car', 10, false, 'lpg').totalSaved,
    );
  });
});

describe('schedules and status helpers', () => {
  it('builds 24-hour schedules with moved-indoors row and no sealed/closed-windows labels', () => {
    const base = buildBaselineSchedule('twoWheeler', false, 'lpg');
    const opt = buildOptimizedSchedule('car', false, 'biomass');

    expect(base.reduce((s, x) => s + x.hours, 0)).toBeCloseTo(24, 2);
    expect(opt.reduce((s, x) => s + x.hours, 0)).toBeCloseTo(24, 2);
    expect(base.find((s) => s.activityKey === 'commute')?.environment).toBe('outdoors');
    expect(opt.find((s) => s.activityKey === 'commuteMasked')?.environment).toBe('vehicle');
    expect(opt.find((s) => s.activityKey === 'commuteMasked')?.maskType).toBe('n95');
    expect(opt.find((s) => s.activityKey === 'movedIndoors')?.hours).toBe(0.5);

    const allLabels = [...base, ...opt].map((s) => s.activity.toLowerCase()).join(' ');
    expect(allLabels).not.toContain('sealed');
    expect(allLabels).not.toContain('closed windows');
  });

  it('calculates per-member risk split across adults, children, and elderly', () => {
    const split = calculateMemberRiskSplit(300, 2, 1, 1);
    expect(split).toHaveLength(3);
    expect(split[0]).toMatchObject({ group: 'adults', budgetTotal: 360, budgetUsedPct: 83 });
    expect(split[1]).toMatchObject({ group: 'children', budgetTotal: 252, budgetUsedPct: 119 });
    expect(split[2]).toMatchObject({ group: 'elderly', budgetTotal: 270, budgetUsedPct: 111 });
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

describe('formatChoiceAssumption', () => {
  const carNoPurifierChoices = calculateChoiceSavings(100, 'car', 8, false, 'lpg');
  const metroPurifierChoices = calculateChoiceSavings(100, 'metro', 8, true, 'biomass');
  const allChoices = [...carNoPurifierChoices, ...metroPurifierChoices];

  it('formats all choice assumptions across en, hi, and ta locales', () => {
    for (const lang of ['en', 'hi', 'ta'] as const) {
      const formatted = allChoices.map((choice) => formatChoiceAssumption(choice, lang));
      formatted.forEach((line) => expect(line.trim().length).toBeGreaterThan(10));
      expect(formatted.some((line) => line.includes('90%'))).toBe(true);
      expect(formatted.some((line) => line.includes('16'))).toBe(true);
      expect(formatted.some((line) => line.includes('CO₂'))).toBe(true);
    }
    const purifierOwnedEn = metroPurifierChoices.find((c) => c.titleKey === 'purifier')!;
    const purifierOptionalEn = carNoPurifierChoices.find((c) => c.titleKey === 'purifier')!;
    expect(formatChoiceAssumption(purifierOwnedEn, 'en')).toContain('during 8h sleep');
    expect(formatChoiceAssumption(purifierOptionalEn, 'en')).toContain('Optional scenario');
  });
});
