import { z } from 'zod';

/** Effort level for a plan item. */
const effortLevelSchema = z.enum(['low', 'medium', 'high']);

/** Single actionable plan item returned by Gemini. */
export const planItemSchema = z.object({
  action: z.string().min(1),
  why: z.string().min(1),
  effort: effortLevelSchema,
});

/** Full daily plan JSON schema validated against Gemini output. */
export const dailyPlanSchema = z.object({
  morning: z.array(planItemSchema).min(1),
  daytime: z.array(planItemSchema).min(1),
  evening: z.array(planItemSchema).min(1),
  indoorHacks: z.array(planItemSchema).min(1),
  sustainableAlternatives: z.array(planItemSchema).min(1),
  kidElderlyPrecautions: z.array(planItemSchema),
  impactExplanation: z.string().min(1).optional(),
  disclaimer: z.string().min(1),
});

/** Chat response JSON schema returned by Gemini. */
export const chatResponseSchema = z.object({
  message: z.string().min(1),
  suggestions: z.array(z.string()).optional(),
});

export type EffortLevel = z.infer<typeof effortLevelSchema>;
export type PlanItem = z.infer<typeof planItemSchema>;
export type DailyPlan = z.infer<typeof dailyPlanSchema>;
export type ChatResponse = z.infer<typeof chatResponseSchema>;

/** Validated request payload for POST /api/plan. */
export const planRequestSchema = z.object({
  city: z.string().trim().min(1).max(100),
  aqi: z.number().min(0).max(999),
  pm25: z.number().min(0).max(999),
  adults: z.number().int().min(0).max(20),
  children: z.number().int().min(0).max(20),
  elderly: z.number().int().min(0).max(20),
  commuteMode: z.enum(['walk', 'cycle', 'metro', 'bus', 'twoWheeler', 'car', 'auto']),
  commuteDistanceKm: z.number().min(0).max(200),
  hasPurifier: z.boolean(),
  cookingFuel: z.enum(['lpg', 'electric', 'biomass', 'piped_gas']),
  language: z.enum(['en', 'hi', 'ta']),
  computedSummary: z
    .object({
      budgetTotal: z.number().min(0).max(5000),
      withoutExposure: z.number().min(0).max(50000),
      withExposure: z.number().min(0).max(50000),
      exposureSaved: z.number().min(0).max(50000),
      co2Saved: z.number().min(0).max(500000),
    })
    .optional(),
  forecastWindow: z
    .object({
      bestWindow: z.string().trim().max(100),
      peakWindow: z.string().trim().max(100),
    })
    .optional(),
});

/** Validated request payload for POST /api/chat. */
export const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  city: z.string().trim().min(1).max(100),
  aqi: z.number().min(0).max(999),
  pm25: z.number().min(0).max(999),
  language: z.enum(['en', 'hi', 'ta']),
  householdSummary: z.string().trim().max(500),
});

export type PlanRequest = z.infer<typeof planRequestSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;

/** Schema for validating persisted household profile loaded from localStorage. */
export const householdProfileSchema = z.object({
  city: z.string().min(1).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  adults: z.number().int().min(0).max(20),
  children: z.number().int().min(0).max(20),
  elderly: z.number().int().min(0).max(20),
  commuteMode: z.enum(['walk', 'cycle', 'metro', 'bus', 'twoWheeler', 'car', 'auto']),
  commuteDistanceKm: z.number().min(0).max(200),
  hasPurifier: z.boolean(),
  cookingFuel: z.enum(['lpg', 'electric', 'biomass', 'piped_gas']),
  language: z.enum(['en', 'hi', 'ta']),
});

/**
 * Validate Gemini plan output against the daily plan schema.
 *
 * @param data - Raw parsed JSON from Gemini or API
 * @returns Validated DailyPlan or null if invalid
 */
export function validatePlanResponse(data: unknown): DailyPlan | null {
  const result = dailyPlanSchema.safeParse(data);
  return result.success ? result.data : null;
}

/**
 * Validate Gemini chat output against the chat response schema.
 *
 * @param data - Raw parsed JSON from Gemini or API
 * @returns Validated ChatResponse or null if invalid
 */
export function validateChatResponse(data: unknown): ChatResponse | null {
  const result = chatResponseSchema.safeParse(data);
  return result.success ? result.data : null;
}
