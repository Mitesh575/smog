import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { calculateImpactComparison } from '../../src/lib/impact';

const mockImpact = calculateImpactComparison(150, 1, 0, 'car', 10, false, 'lpg');
const mockPlan = {
  morning: [{ action: 'Wear N95 outdoors', why: 'Blocks fine particles', effort: 'low' as const }],
  daytime: [{ action: 'Keep windows closed', why: 'Slows smog entry', effort: 'low' as const }],
  evening: [{ action: 'Ventilate while cooking', why: 'Clears smoke', effort: 'low' as const }],
  indoorHacks: [{ action: 'Wet mop floors', why: 'Traps settled dust', effort: 'low' as const }],
  sustainableAlternatives: [{ action: 'Take metro', why: 'Cuts CO2', effort: 'medium' as const }],
  kidElderlyPrecautions: [{ action: 'Play indoors', why: 'Protects kids', effort: 'low' as const }],
  impactExplanation: 'Your plan lowers exposure significantly.',
  disclaimer: 'Not medical advice; see a doctor for symptoms.',
};

vi.mock('../../src/context/AppContext', () => ({
  useAppContext: () => ({
    state: {
      preferredLanguage: 'en',
      profile: {
        city: 'Delhi',
        latitude: 28.6,
        longitude: 77.2,
        adults: 2,
        children: 1,
        elderly: 0,
        commuteMode: 'car',
        commuteDistanceKm: 10,
        hasPurifier: false,
        cookingFuel: 'lpg',
        language: 'en',
      },
      aqiData: {
        usAqi: 200,
        pm25: 150,
        timestamp: '2026-11-27T10:00',
        category: {
          label: 'Unhealthy',
          color: '#ff0000',
          textColor: '#ffffff',
          textOnWhite: '#b91c1c',
          icon: '😨',
        },
      },
      plan: mockPlan,
      impact: mockImpact,
    },
    dispatch: vi.fn(),
    navigate: vi.fn(),
    setLanguage: vi.fn(),
  }),
}));

vi.mock('../../src/hooks/usePlan', () => ({
  usePlan: () => ({
    plan: mockPlan,
    impact: mockImpact,
    isGenerating: false,
    generatePlan: vi.fn(),
  }),
}));

import PlanView from '../../src/components/PlanView';
import ImpactView from '../../src/components/ImpactView';

describe('PlanView & ImpactView', () => {
  it('renders plan sections, direct impact badges, and disclaimer', () => {
    render(<PlanView />);
    expect(screen.getByText(/Wear N95 outdoors/i)).toBeInTheDocument();
    expect(screen.getByText(/Your plan lowers exposure significantly/i)).toBeInTheDocument();
    expect(screen.getByText(/Not medical advice/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Estimated direct impact/i).length).toBeGreaterThan(0);
  });

  it('renders per-choice savings, timeline, and expandable approximations', async () => {
    const user = userEvent.setup();
    render(<ImpactView />);

    expect(screen.getByText(/Per-Choice Savings/i)).toBeInTheDocument();
    expect(screen.getByText(/With \/ Without Plan Timeline/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Your day without changes/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Your day with this plan/i).length).toBeGreaterThanOrEqual(1);

    const expander = screen.getByRole('button', { name: /View Calculation Assumptions/i });
    await user.click(expander);
    expect(screen.getByText(/population-average approximations/i)).toBeInTheDocument();
    expect(screen.getByText(/indoorsWithPurifier/i)).toBeInTheDocument();
  });
});
