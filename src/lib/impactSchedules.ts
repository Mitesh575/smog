import {
  COMMUTE_ENVIRONMENT,
  COOKING_HOURS,
  COOKING_PM25_ADDITION,
  COOKING_VENTILATION_REDUCTION_FACTOR,
  DEFAULT_SCHEDULE,
  MIN_OUTDOOR_OTHER_HOURS,
  OUTDOOR_TIME_REDUCTION_HOURS,
  type CommuteMode,
  type CookingFuel,
  type EnvironmentType,
} from './config';
import { round2, type ActivitySegment, type WhatIfChoices } from './impactTypes';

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
 * Applies mask filtration to commute and outdoor hours, shifts 0.5h outdoors to indoors,
 * and applies kitchen ventilation during cooking.
 *
 * @param commuteMode - Household primary commute mode
 * @param hasPurifier - Whether household uses an air purifier
 * @param cookingFuel - Household primary cooking fuel
 * @param whatIf - Optional interactive What-If overrides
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

  const indoorEnv: EnvironmentType = effectivePurifier
    ? 'indoorsWithPurifier'
    : 'indoorsNoPurifier';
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
