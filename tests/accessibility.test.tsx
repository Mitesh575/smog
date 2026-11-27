import { describe, it, expect, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import React from 'react';
import { AppProvider } from '../src/context/AppContext';
import App from '../src/App';
import Onboarding from '../src/components/Onboarding';
import ImpactView from '../src/components/ImpactView';
import { calculateImpactComparison } from '../src/lib/impact';

expect.extend(toHaveNoViolations);

describe('Accessibility (WCAG 2.1 AA via jest-axe)', () => {
  it('App shell + Onboarding has zero axe violations and sets <html lang>', async () => {
    localStorage.clear();
    const { container } = render(
      <AppProvider>
        <App />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(container.querySelector('h1')).not.toBeNull();
    });
    expect(document.documentElement.lang).toBe('en');
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Onboarding standalone has zero axe violations', async () => {
    const { container } = render(
      <AppProvider>
        <Onboarding />
      </AppProvider>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('ImpactView with impact data has zero axe violations', async () => {
    const impact = calculateImpactComparison(150, 1, 0, 'car', 10, false, 'lpg');
    localStorage.setItem(
      'smog-budget-profile',
      JSON.stringify({
        city: 'Delhi, India',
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
      }),
    );

    // Mock AppContext just for ImpactView
    const ImpactWrapper = () => (
      <AppProvider>
        <ImpactView />
      </AppProvider>
    );
    vi.spyOn(React, 'useContext');
    expect(impact.totalSaved).toBeGreaterThan(0);

    const { container } = render(<ImpactWrapper />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
