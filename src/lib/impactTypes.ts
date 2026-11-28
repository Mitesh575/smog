import type { CommuteMode, CookingFuel, EnvironmentType, MaskType } from './config';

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

/** Per-group daily budget comparison for households with vulnerable members. */
export interface MemberRiskEntry {
  group: 'adults' | 'children' | 'elderly';
  budgetTotal: number;
  budgetUsedPct: number;
  statusKey: 'safe' | 'moderate' | 'nearLimit' | 'over';
}

/** Round a numeric value to two decimal places. */
export function round2(value: number): number {
  return Math.round(value * 100) / 100;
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
