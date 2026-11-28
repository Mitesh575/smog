import { describe, it, expect } from 'vitest';
import {
  chatRequestSchema,
  chatResponseSchema,
  dailyPlanSchema,
  planRequestSchema,
  validateChatResponse,
  validatePlanResponse,
} from '../../src/lib/schema';

describe('dailyPlanSchema', () => {
  const validPlan = {
    morning: [{ action: 'Wear N95 mask', why: 'Reduces PM2.5 intake', effort: 'low' as const }],
    daytime: [{ action: 'Stay indoors', why: 'Lower exposure', effort: 'low' as const }],
    evening: [{ action: 'Run purifier', why: 'Clean bedroom air', effort: 'low' as const }],
    indoorHacks: [{ action: 'Wet mop floors', why: 'Traps settled dust', effort: 'low' as const }],
    sustainableAlternatives: [
      { action: 'Use metro', why: 'Lower emissions', effort: 'medium' as const },
    ],
    kidElderlyPrecautions: [
      { action: 'Keep kids indoors', why: 'More vulnerable', effort: 'low' as const },
    ],
    impactExplanation: 'Following this plan cuts your exposure safely.',
    disclaimer: 'Not medical advice; see a doctor for symptoms.',
  };

  it('accepts a valid plan with optional impactExplanation', () => {
    expect(dailyPlanSchema.safeParse(validPlan).success).toBe(true);
  });

  it('accepts a valid plan without impactExplanation', () => {
    const withoutExplanation: Record<string, unknown> = { ...validPlan };
    delete withoutExplanation.impactExplanation;
    expect(dailyPlanSchema.safeParse(withoutExplanation).success).toBe(true);
  });

  it('rejects empty required sections or missing disclaimer', () => {
    expect(dailyPlanSchema.safeParse({ ...validPlan, morning: [] }).success).toBe(false);
    const noDis: Record<string, unknown> = { ...validPlan };
    delete noDis.disclaimer;
    expect(dailyPlanSchema.safeParse(noDis).success).toBe(false);
  });

  it('rejects invalid effort levels and malformed objects', () => {
    expect(
      dailyPlanSchema.safeParse({
        ...validPlan,
        morning: [{ action: 'Test', why: 'Test', effort: 'extreme' }],
      }).success,
    ).toBe(false);
    expect(dailyPlanSchema.safeParse({ foo: 'bar' }).success).toBe(false);
    expect(dailyPlanSchema.safeParse(null).success).toBe(false);
  });
});

describe('validatePlanResponse & validateChatResponse', () => {
  it('returns parsed data for valid payloads and null for malformed payloads', () => {
    expect(validatePlanResponse('not json')).toBeNull();
    expect(validatePlanResponse({ bad: true })).toBeNull();
    expect(validateChatResponse({ message: '' })).toBeNull();
    expect(validateChatResponse({ message: 'Wear N95', suggestions: ['More tips'] })).toEqual({
      message: 'Wear N95',
      suggestions: ['More tips'],
    });
  });
});

describe('chatResponseSchema & request schemas', () => {
  it('validates chat responses', () => {
    expect(chatResponseSchema.safeParse({ message: 'Helpful tip' }).success).toBe(true);
    expect(chatResponseSchema.safeParse({ message: '' }).success).toBe(false);
  });

  it('validates planRequestSchema and rejects invalid values', () => {
    const valid = {
      city: 'Delhi',
      aqi: 200,
      pm25: 150,
      adults: 2,
      children: 1,
      elderly: 0,
      commuteMode: 'car',
      commuteDistanceKm: 10,
      hasPurifier: true,
      cookingFuel: 'lpg',
      language: 'en',
    };
    expect(planRequestSchema.safeParse(valid).success).toBe(true);
    expect(planRequestSchema.safeParse({ ...valid, city: '   ' }).success).toBe(false);
    expect(planRequestSchema.safeParse({ ...valid, aqi: -1 }).success).toBe(false);
    expect(planRequestSchema.safeParse({ ...valid, commuteMode: 'helicopter' }).success).toBe(
      false,
    );
    expect(planRequestSchema.safeParse({ ...valid, language: 'fr' }).success).toBe(false);
  });

  it('validates chatRequestSchema', () => {
    const valid = {
      message: 'Is it safe outside?',
      city: 'Delhi',
      aqi: 180,
      pm25: 90,
      language: 'hi',
      householdSummary: '2 adults',
    };
    expect(chatRequestSchema.safeParse(valid).success).toBe(true);
    expect(chatRequestSchema.safeParse({ ...valid, message: '' }).success).toBe(false);
  });
});
