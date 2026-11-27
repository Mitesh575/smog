import {
  BASE_DAILY_BUDGET,
  BUDGET_ADJUSTMENTS,
  BUDGET_STATUS_THRESHOLDS,
  CO2_PER_KM,
  COMMUTE_DAYS_PER_WEEK,
  COMMUTE_ENVIRONMENT,
  COOKING_HOURS,
  COOKING_PM25_ADDITION,
  COOKING_VENTILATION_REDUCTION_FACTOR,
  DAYS_PER_WEEK,
  DEFAULT_SCHEDULE,
  ENVIRONMENT_FACTORS,
  MASK_FILTRATION,
  MIN_OUTDOOR_OTHER_HOURS,
  OUTDOOR_TIME_REDUCTION_HOURS,
  type CommuteMode,
  type CookingFuel,
  type EnvironmentType,
  type MaskType,
} from './config';

/** Activity identifier for localized timeline & breakdown rendering. */
export type ActivityKey =
  | 'sleep'
  | 'commute'
  | 'commuteMasked'
  | 'outdoorActivities'
  | 'outdoorActivitiesMasked'
  | 'movedIndoors'
  | 'workIndoors'
  | 'cooking'
  | 'cookingVentilated'
  | 'homeOther';

/** Activity segment in a daily schedule. */
export interface ActivitySegment {
  activityKey: ActivityKey;
  activity: string;
  period: 'morning' | 'daytime' | 'evening' | 'night';
  hours: number;
  environment: EnvironmentType;
  maskType?: MaskType;
  cookingAddition?: number;
}

/** Breakdown of a single activity's exposure. */
export interface ExposureBreakdown {
  activityKey: ActivityKey;
  activity: string;
  period: 'morning' | 'daytime' | 'evening' | 'night';
  hours: number;
  concentration: number;
  exposure: number;
}

/** Full exposure scenario. */
export interface ExposureScenario {
  label: string;
  totalExposure: number;
  breakdown: ExposureBreakdown[];
}

/** Direct impact of an individual protective or low-emission choice. */
export interface ChoiceSaving {
  id: string;
  titleKey: 'mask' | 'outdoorShift' | 'cooking' | 'purifier' | 'commute';
  exposureSaved: number;
  weeklyExposureSaved: number;
  co2Saved: number;
  weeklyCo2Saved: number;
  isOptionalScenario?: boolean;
  meta: {
    maskHours?: number;
    maskFiltrationPct?: number;
    shiftHours?: number;
    indoorFactor?: number;
    cookingFuel?: CookingFuel;
    cookingAdded?: number;
    purifierHours?: number;
    hasPurifier?: boolean;
    commuteMode?: CommuteMode;
    oneWayKm?: number;
    roundTripKm?: number;
  };
}

/** Period-by-period timeline entry comparing baseline vs plan. */
export interface TimelineEntry {
  period: 'morning' | 'daytime' | 'evening' | 'night';
  hours: number;
  withoutExposure: number;
  withExposure: number;
  savedExposure: number;
}

/** User-configurable What-If levers for interactive impact exploration. */
export interface WhatIfChoices {
  maskType: MaskType;
  shiftOutdoorsIndoors: boolean;
  ventilateCooking: boolean;
  usePurifierAtHome: boolean;
  switchToMetro: boolean;
}

/**
 * Build default What-If choices matching the recommended plan.
 */
export function getDefaultWhatIfChoices(
  hasPurifier: boolean,
  commuteMode: CommuteMode,
): WhatIfChoices {
  return {
    maskType: 'n95',
    shiftOutdoorsIndoors: true,
    ventilateCooking: true,
    usePurifierAtHome: hasPurifier,
    switchToMetro: ['car', 'auto', 'twoWheeler'].includes(commuteMode),
  };
}

/** Side-by-side impact comparison computed purely in code. */
export interface ImpactComparison {
  withoutPlan: ExposureScenario;
  withPlan: ExposureScenario;
  totalSaved: number;
  weeklySaved: number;
  co2Saved: number;
  weeklyCo2Saved: number;
  budgetTotal: number;
  budgetUsedWithout: number;
  budgetUsedWith: number;
  choiceSavings: ChoiceSaving[];
  timeline: TimelineEntry[];
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Calculate the daily PM2.5 exposure budget for a household.
 * Base = WHO 24h guideline (15 µg/m³) × 24h = 360 µg·h/m³, adjusted down
 * when children or elderly members are present.
 *
 * @param children - Number of children in household
 * @param elderly - Number of elderly members in household
 * @returns Daily budget in µg·h/m³ (approximation)
 */
export function calculateDailyBudget(children: number, elderly: number): number {
  const hasChildren = children > 0;
  const hasElderly = elderly > 0;

  if (hasChildren && hasElderly) {
    return round2(BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.bothFactor);
  }
  if (hasChildren) {
    return round2(BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.childrenFactor);
  }
  if (hasElderly) {
    return round2(BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.elderlyFactor);
  }
  return BASE_DAILY_BUDGET;
}

/**
 * Calculate PM2.5 exposure for a single activity segment.
 * Exposure = effective_concentration × hours.
 * Masks reduce outdoor and commute (`outdoors` and `vehicle`) exposure; masks are not applied indoors.
 *
 * @param pm25 - Ambient PM2.5 in µg/m³
 * @param hours - Duration in hours
 * @param environment - Environment factor key
 * @param maskType - Mask type worn (applies to outdoors & vehicle commute)
 * @param cookingAddition - Additional indoor PM2.5 from cooking (µg/m³)
 * @returns Exposure in µg·h/m³ (approximation)
 */
export function calculateSegmentExposure(
  pm25: number,
  hours: number,
  environment: EnvironmentType,
  maskType: MaskType = 'none',
  cookingAddition: number = 0,
): number {
  if (!Number.isFinite(pm25) || !Number.isFinite(hours) || hours <= 0 || pm25 < 0) {
    return 0;
  }

  const envFactor = ENVIRONMENT_FACTORS[environment];
  let concentration = pm25 * envFactor + Math.max(0, cookingAddition);

  if (environment === 'outdoors' || environment === 'vehicle') {
    const filtration = MASK_FILTRATION[maskType] ?? 0;
    concentration = concentration * (1 - filtration);
  }

  return round2(concentration * hours);
}

/**
 * Calculate total daily exposure from a list of activity segments.
 *
 * @param pm25 - Ambient PM2.5 in µg/m³
 * @param segments - Activity segments covering the day
 * @param label - Scenario label
 * @returns Scenario with total exposure and per-activity breakdown
 */
export function calculateDailyExposure(
  pm25: number,
  segments: ActivitySegment[],
  label: string = 'Daily Exposure',
): ExposureScenario {
  const safePm25 = Number.isFinite(pm25) && pm25 >= 0 ? pm25 : 0;

  const breakdown: ExposureBreakdown[] = segments.map((seg) => {
    const exposure = calculateSegmentExposure(
      safePm25,
      seg.hours,
      seg.environment,
      seg.maskType,
      seg.cookingAddition,
    );
    const baseConc =
      safePm25 * ENVIRONMENT_FACTORS[seg.environment] + Math.max(0, seg.cookingAddition ?? 0);
    const maskApplies = seg.environment === 'outdoors' || seg.environment === 'vehicle';
    const effectiveConc = maskApplies
      ? baseConc * (1 - (MASK_FILTRATION[seg.maskType ?? 'none'] ?? 0))
      : baseConc;

    return {
      activityKey: seg.activityKey,
      activity: seg.activity,
      period: seg.period,
      hours: seg.hours,
      concentration: round2(effectiveConc),
      exposure,
    };
  });

  const totalExposure = round2(breakdown.reduce((sum, b) => sum + b.exposure, 0));
  return { label, totalExposure, breakdown };
}

/**
 * Resolve the commute environment factor type.
 * Open commute modes (twoWheeler, walk, cycle, auto, bus, metro) use 1.0; only car uses 0.6.
 */
export function getCommuteEnvironment(commuteMode: CommuteMode): EnvironmentType {
  return COMMUTE_ENVIRONMENT[commuteMode] ?? 'outdoors';
}

/**
 * Build the baseline ("without changes") 24-hour schedule for a household.
 *
 * @param commuteMode - Household primary commute mode
 * @param hasPurifier - Whether household uses an air purifier
 * @param cookingFuel - Household primary cooking fuel
 * @returns Baseline 24h activity segments
 */
export function buildBaselineSchedule(
  commuteMode: CommuteMode,
  hasPurifier: boolean,
  cookingFuel: CookingFuel,
): ActivitySegment[] {
  const indoorEnv: EnvironmentType = hasPurifier ? 'indoorsWithPurifier' : 'indoorsNoPurifier';
  const commuteEnv = getCommuteEnvironment(commuteMode);
  const cookingPm25 = COOKING_PM25_ADDITION[cookingFuel] ?? 0;

  return [
    {
      activityKey: 'sleep',
      activity: 'Sleep',
      period: 'night',
      hours: DEFAULT_SCHEDULE.sleepHours,
      environment: indoorEnv,
    },
    {
      activityKey: 'commute',
      activity: 'Commute',
      period: 'morning',
      hours: DEFAULT_SCHEDULE.outdoorCommuteHours,
      environment: commuteEnv,
    },
    {
      activityKey: 'outdoorActivities',
      activity: 'Outdoor activities',
      period: 'daytime',
      hours: DEFAULT_SCHEDULE.outdoorOtherHours,
      environment: 'outdoors',
    },
    {
      activityKey: 'workIndoors',
      activity: 'Work/school (indoors)',
      period: 'daytime',
      hours: DEFAULT_SCHEDULE.indoorWorkHours,
      environment: indoorEnv,
    },
    {
      activityKey: 'cooking',
      activity: 'Cooking',
      period: 'evening',
      hours: COOKING_HOURS,
      environment: indoorEnv,
      cookingAddition: cookingPm25,
    },
    {
      activityKey: 'homeOther',
      activity: 'Home (other)',
      period: 'evening',
      hours: DEFAULT_SCHEDULE.indoorHomeHours - COOKING_HOURS,
      environment: indoorEnv,
    },
  ];
}

/**
 * Build the optimized ("with this plan") 24-hour schedule.
 * Applies N95 mask to commute and outdoor hours, moves 0.5h of outdoor time indoors
 * as its own explicit row, and improves kitchen ventilation during cooking.
 *
 * @param commuteMode - Household primary commute mode
 * @param hasPurifier - Whether household uses an air purifier
 * @param cookingFuel - Household primary cooking fuel
 * @returns Optimized 24h activity segments
 */
export function buildOptimizedSchedule(
  commuteMode: CommuteMode,
  hasPurifier: boolean,
  cookingFuel: CookingFuel,
  whatIf?: Partial<WhatIfChoices>,
): ActivitySegment[] {
  const effectivePurifier = whatIf?.usePurifierAtHome ?? hasPurifier;
  const maskType = whatIf?.maskType ?? 'n95';
  const shiftOutdoors = whatIf?.shiftOutdoorsIndoors ?? true;
  const ventilateCooking = whatIf?.ventilateCooking ?? true;

  const indoorEnv: EnvironmentType = effectivePurifier ? 'indoorsWithPurifier' : 'indoorsNoPurifier';
  const commuteEnv = getCommuteEnvironment(commuteMode);
  const baseCookingPm25 = COOKING_PM25_ADDITION[cookingFuel] ?? 0;
  const cookingPm25 = ventilateCooking
    ? baseCookingPm25 * COOKING_VENTILATION_REDUCTION_FACTOR
    : baseCookingPm25;

  const shiftedOutdoorHours = shiftOutdoors
    ? Math.max(
        DEFAULT_SCHEDULE.outdoorOtherHours - OUTDOOR_TIME_REDUCTION_HOURS,
        MIN_OUTDOOR_OTHER_HOURS,
      )
    : DEFAULT_SCHEDULE.outdoorOtherHours;
  const movedIndoorHours = round2(DEFAULT_SCHEDULE.outdoorOtherHours - shiftedOutdoorHours);

  const segments: ActivitySegment[] = [
    {
      activityKey: 'sleep',
      activity: 'Sleep',
      period: 'night',
      hours: DEFAULT_SCHEDULE.sleepHours,
      environment: indoorEnv,
    },
    {
      activityKey: maskType === 'none' ? 'commute' : 'commuteMasked',
      activity: maskType === 'none' ? 'Commute' : 'Commute (with mask)',
      period: 'morning',
      hours: DEFAULT_SCHEDULE.outdoorCommuteHours,
      environment: commuteEnv,
      maskType,
    },
    {
      activityKey: maskType === 'none' ? 'outdoorActivities' : 'outdoorActivitiesMasked',
      activity: maskType === 'none' ? 'Outdoor activities' : 'Outdoor activities (with mask)',
      period: 'daytime',
      hours: shiftedOutdoorHours,
      environment: 'outdoors',
      maskType,
    },
  ];

  if (movedIndoorHours > 0) {
    segments.push({
      activityKey: 'movedIndoors',
      activity: 'Moved indoors (instead of outdoors)',
      period: 'daytime',
      hours: movedIndoorHours,
      environment: indoorEnv,
    });
  }

  segments.push(
    {
      activityKey: 'workIndoors',
      activity: 'Work/school (indoors)',
      period: 'daytime',
      hours: DEFAULT_SCHEDULE.indoorWorkHours,
      environment: indoorEnv,
    },
    {
      activityKey: ventilateCooking ? 'cookingVentilated' : 'cooking',
      activity: ventilateCooking ? 'Cooking (with exhaust/ventilation)' : 'Cooking',
      period: 'evening',
      hours: COOKING_HOURS,
      environment: indoorEnv,
      cookingAddition: cookingPm25,
    },
    {
      activityKey: 'homeOther',
      activity: 'Home (other)',
      period: 'evening',
      hours: DEFAULT_SCHEDULE.indoorHomeHours - COOKING_HOURS,
      environment: indoorEnv,
    },
  );

  return segments;
}

/**
 * Calculate round-trip daily CO2 emissions for a commute mode.
 *
 * @param mode - Transport mode
 * @param distanceKm - One-way commute distance in km
 * @returns Daily CO2 emissions in grams (approximation)
 */
export function calculateCommuteCo2(mode: CommuteMode, distanceKm: number): number {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) return 0;
  const perKm = CO2_PER_KM[mode] ?? 0;
  return Math.round(perKm * distanceKm * 2);
}

/**
 * Calculate daily CO2 savings from switching from currentMode to alternativeMode.
 *
 * @param currentMode - Current commute mode
 * @param alternativeMode - Lower-emission alternative mode
 * @param distanceKm - One-way distance in km
 * @returns CO2 saved in grams per day (approximation)
 */
export function calculateCo2Savings(
  currentMode: CommuteMode,
  alternativeMode: CommuteMode,
  distanceKm: number,
): number {
  const current = calculateCommuteCo2(currentMode, distanceKm);
  const alternative = calculateCommuteCo2(alternativeMode, distanceKm);
  return Math.max(0, current - alternative);
}

/**
 * Calculate individual per-choice savings in code from visible assumptions.
 * HEPA purifier is shown with its actual saving (active when owned, or as an optional scenario when not owned).
 *
 * @param pm25 - Ambient PM2.5 in µg/m³
 * @param commuteMode - Current commute mode
 * @param commuteDistanceKm - One-way commute distance in km
 * @param hasPurifier - Whether household already owns an air purifier
 * @param cookingFuel - Household primary cooking fuel
 * @returns Array of per-choice savings with transparent structured metadata
 */
export function calculateChoiceSavings(
  pm25: number,
  commuteMode: CommuteMode,
  commuteDistanceKm: number,
  hasPurifier: boolean,
  cookingFuel: CookingFuel,
): ChoiceSaving[] {
  const safePm25 = Number.isFinite(pm25) && pm25 >= 0 ? pm25 : 0;
  const indoorEnv: EnvironmentType = hasPurifier ? 'indoorsWithPurifier' : 'indoorsNoPurifier';
  const commuteEnv = getCommuteEnvironment(commuteMode);
  const outdoorActivityHours = Math.max(
    DEFAULT_SCHEDULE.outdoorOtherHours - OUTDOOR_TIME_REDUCTION_HOURS,
    MIN_OUTDOOR_OTHER_HOURS,
  );

  const commuteMaskSavings =
    calculateSegmentExposure(safePm25, DEFAULT_SCHEDULE.outdoorCommuteHours, commuteEnv, 'none') -
    calculateSegmentExposure(safePm25, DEFAULT_SCHEDULE.outdoorCommuteHours, commuteEnv, 'n95');
  const outdoorMaskSavings =
    calculateSegmentExposure(safePm25, outdoorActivityHours, 'outdoors', 'none') -
    calculateSegmentExposure(safePm25, outdoorActivityHours, 'outdoors', 'n95');
  const maskSavings = round2(commuteMaskSavings + outdoorMaskSavings);
  const totalMaskedHours = round2(DEFAULT_SCHEDULE.outdoorCommuteHours + outdoorActivityHours);

  const shiftHours = round2(DEFAULT_SCHEDULE.outdoorOtherHours - outdoorActivityHours);
  const shiftSavings = round2(
    calculateSegmentExposure(safePm25, shiftHours, 'outdoors', 'none') -
      calculateSegmentExposure(safePm25, shiftHours, indoorEnv, 'none'),
  );

  const cookingAdded = COOKING_PM25_ADDITION[cookingFuel] ?? 0;
  const cookingSavings = round2(
    cookingAdded * (1 - COOKING_VENTILATION_REDUCTION_FACTOR) * COOKING_HOURS,
  );

  const sleepPurifierSavings = round2(
    calculateSegmentExposure(safePm25, DEFAULT_SCHEDULE.sleepHours, 'indoorsNoPurifier') -
      calculateSegmentExposure(safePm25, DEFAULT_SCHEDULE.sleepHours, 'indoorsWithPurifier'),
  );

  const co2Saved = ['car', 'auto', 'twoWheeler'].includes(commuteMode)
    ? calculateCo2Savings(commuteMode, 'metro', commuteDistanceKm)
    : 0;

  return [
    {
      id: 'n95-mask',
      titleKey: 'mask',
      exposureSaved: maskSavings,
      weeklyExposureSaved: round2(maskSavings * DAYS_PER_WEEK),
      co2Saved: 0,
      weeklyCo2Saved: 0,
      meta: {
        maskHours: totalMaskedHours,
        maskFiltrationPct: Math.round(MASK_FILTRATION.n95 * 100),
      },
    },
    {
      id: 'outdoor-shift',
      titleKey: 'outdoorShift',
      exposureSaved: shiftSavings,
      weeklyExposureSaved: round2(shiftSavings * DAYS_PER_WEEK),
      co2Saved: 0,
      weeklyCo2Saved: 0,
      meta: {
        shiftHours,
        indoorFactor: ENVIRONMENT_FACTORS[indoorEnv],
      },
    },
    {
      id: 'cooking-ventilation',
      titleKey: 'cooking',
      exposureSaved: cookingSavings,
      weeklyExposureSaved: round2(cookingSavings * DAYS_PER_WEEK),
      co2Saved: 0,
      weeklyCo2Saved: 0,
      meta: {
        cookingFuel,
        cookingAdded,
      },
    },
    {
      id: 'purifier-sleep',
      titleKey: 'purifier',
      exposureSaved: sleepPurifierSavings,
      weeklyExposureSaved: round2(sleepPurifierSavings * DAYS_PER_WEEK),
      co2Saved: 0,
      weeklyCo2Saved: 0,
      isOptionalScenario: !hasPurifier,
      meta: {
        purifierHours: DEFAULT_SCHEDULE.sleepHours,
        hasPurifier,
      },
    },
    {
      id: 'commute-shift',
      titleKey: 'commute',
      exposureSaved: 0,
      weeklyExposureSaved: 0,
      co2Saved,
      weeklyCo2Saved: co2Saved * COMMUTE_DAYS_PER_WEEK,
      meta: {
        commuteMode,
        oneWayKm: commuteDistanceKm,
        roundTripKm: commuteDistanceKm * 2,
      },
    },
  ];
}

/**
 * Build a period-by-period timeline comparing baseline vs optimized day.
 *
 * @param withoutPlan - Baseline scenario
 * @param withPlan - Optimized scenario
 * @returns Timeline entries for morning, daytime, evening, and night
 */
export function buildTimelineComparison(
  withoutPlan: ExposureScenario,
  withPlan: ExposureScenario,
): TimelineEntry[] {
  const periods: Array<'morning' | 'daytime' | 'evening' | 'night'> = [
    'morning',
    'daytime',
    'evening',
    'night',
  ];

  return periods.map((period) => {
    const withoutItems = withoutPlan.breakdown.filter((b) => b.period === period);
    const withItems = withPlan.breakdown.filter((b) => b.period === period);
    const hours = round2(withoutItems.reduce((sum, item) => sum + item.hours, 0));
    const withoutExposure = round2(withoutItems.reduce((sum, item) => sum + item.exposure, 0));
    const withExposure = round2(withItems.reduce((sum, item) => sum + item.exposure, 0));
    return {
      period,
      hours,
      withoutExposure,
      withExposure,
      savedExposure: round2(Math.max(0, withoutExposure - withExposure)),
    };
  });
}

/**
 * Build a complete impact comparison between "your day without changes"
 * and "your day with this plan". All numbers are calculated in code.
 *
 * @param pm25 - Current ambient PM2.5 in µg/m³
 * @param children - Number of children in household
 * @param elderly - Number of elderly members in household
 * @param commuteMode - Current commute mode
 * @param commuteDistanceKm - One-way commute distance in km
 * @param hasPurifier - Whether household has an air purifier
 * @param cookingFuel - Cooking fuel type
 * @returns Complete impact comparison with per-choice savings and timeline
 */
export function calculateImpactComparison(
  pm25: number,
  children: number,
  elderly: number,
  commuteMode: CommuteMode,
  commuteDistanceKm: number,
  hasPurifier: boolean,
  cookingFuel: CookingFuel,
  whatIf?: Partial<WhatIfChoices>,
): ImpactComparison {
  const budgetTotal = calculateDailyBudget(children, elderly);
  const baselineSegments = buildBaselineSchedule(commuteMode, hasPurifier, cookingFuel);
  const optimizedSegments = buildOptimizedSchedule(commuteMode, hasPurifier, cookingFuel, whatIf);

  const withoutPlan = calculateDailyExposure(pm25, baselineSegments, 'Your day without changes');
  const withPlan = calculateDailyExposure(pm25, optimizedSegments, 'Your day with this plan');
  const totalSaved = round2(Math.max(0, withoutPlan.totalExposure - withPlan.totalExposure));

  const switchToMetro = whatIf?.switchToMetro ?? ['car', 'auto', 'twoWheeler'].includes(commuteMode);
  const co2Saved =
    switchToMetro && ['car', 'auto', 'twoWheeler'].includes(commuteMode)
      ? calculateCo2Savings(commuteMode, 'metro', commuteDistanceKm)
      : 0;

  const choiceSavings = calculateChoiceSavings(
    pm25,
    commuteMode,
    commuteDistanceKm,
    hasPurifier,
    cookingFuel,
  );
  const timeline = buildTimelineComparison(withoutPlan, withPlan);

  return {
    withoutPlan,
    withPlan,
    totalSaved,
    weeklySaved: round2(totalSaved * DAYS_PER_WEEK),
    co2Saved,
    weeklyCo2Saved: co2Saved * COMMUTE_DAYS_PER_WEEK,
    budgetTotal,
    budgetUsedWithout: budgetTotal > 0 ? Math.round((withoutPlan.totalExposure / budgetTotal) * 100) : 0,
    budgetUsedWith: budgetTotal > 0 ? Math.round((withPlan.totalExposure / budgetTotal) * 100) : 0,
    choiceSavings,
    timeline,
  };
}

/**
 * Generate a status key for a budget usage percentage.
 *
 * @param percentage - Budget used as percentage
 * @returns Status key ('safe' | 'moderate' | 'nearLimit' | 'over')
 */
export function getBudgetStatusKey(
  percentage: number,
): 'safe' | 'moderate' | 'nearLimit' | 'over' {
  if (percentage <= BUDGET_STATUS_THRESHOLDS.safeMax) return 'safe';
  if (percentage <= BUDGET_STATUS_THRESHOLDS.moderateMax) return 'moderate';
  if (percentage <= BUDGET_STATUS_THRESHOLDS.nearLimitMax) return 'nearLimit';
  return 'over';
}

/** Per-group daily budget comparison for households with vulnerable members. */
export interface MemberRiskEntry {
  group: 'adults' | 'children' | 'elderly';
  budgetTotal: number;
  budgetUsedPct: number;
  statusKey: 'safe' | 'moderate' | 'nearLimit' | 'over';
}

/**
 * Compute individual budget percentages for each member group present in a household.
 * Uses pure WHO-guideline-based group budgets (adults 360, children 252, elderly 270 µg·h/m³).
 *
 * @param totalExposure - Household baseline daily exposure in µg·h/m³
 * @param adults - Number of adults
 * @param children - Number of children
 * @param elderly - Number of elderly members
 * @returns Array of risk entries for each group with count > 0
 */
export function calculateMemberRiskSplit(
  totalExposure: number,
  adults: number,
  children: number,
  elderly: number,
): MemberRiskEntry[] {
  const entries: MemberRiskEntry[] = [];
  const safeExposure = Number.isFinite(totalExposure) && totalExposure >= 0 ? totalExposure : 0;

  if (adults > 0) {
    const budgetTotal = BASE_DAILY_BUDGET;
    const budgetUsedPct = Math.round((safeExposure / budgetTotal) * 100);
    entries.push({
      group: 'adults',
      budgetTotal,
      budgetUsedPct,
      statusKey: getBudgetStatusKey(budgetUsedPct),
    });
  }
  if (children > 0) {
    const budgetTotal = round2(BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.childrenFactor);
    const budgetUsedPct = Math.round((safeExposure / budgetTotal) * 100);
    entries.push({
      group: 'children',
      budgetTotal,
      budgetUsedPct,
      statusKey: getBudgetStatusKey(budgetUsedPct),
    });
  }
  if (elderly > 0) {
    const budgetTotal = round2(BASE_DAILY_BUDGET * BUDGET_ADJUSTMENTS.elderlyFactor);
    const budgetUsedPct = Math.round((safeExposure / budgetTotal) * 100);
    entries.push({
      group: 'elderly',
      budgetTotal,
      budgetUsedPct,
      statusKey: getBudgetStatusKey(budgetUsedPct),
    });
  }

  return entries;
}

/**
 * Generate a human-readable English summary of a budget percentage.
 *
 * @param percentage - Budget used as percentage
 * @returns Status description
 */
export function getBudgetStatus(percentage: number): string {
  const key = getBudgetStatusKey(percentage);
  switch (key) {
    case 'safe':
      return 'Well within safe limits';
    case 'moderate':
      return 'Moderate – room for improvement';
    case 'nearLimit':
      return 'Near your daily limit – take precautions';
    case 'over':
      return 'Over budget – reduce exposure urgently';
  }
}
