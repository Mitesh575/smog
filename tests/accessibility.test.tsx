import { describe, it, expect, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import React from 'react';
import { AppProvider } from '../src/context/AppContext';
import App from '../src/App';
import Onboarding from '../src/components/Onboarding';
import ImpactView from '../src/components/ImpactView';
import AirClarityVisual from '../src/components/AirClarityVisual';
import AqiGuideCard from '../src/components/AqiGuideCard';
import CityMapCard from '../src/components/CityMapCard';
import ErrorBoundary from '../src/components/ErrorBoundary';
import { getTranslations } from '../src/lib/i18n';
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
    const results = await axe(container, { iframes: false });
    expect(results).toHaveNoViolations();
  });

  it('Onboarding standalone has zero axe violations', async () => {
    const { container } = render(
      <AppProvider>
        <Onboarding />
      </AppProvider>,
    );
    const results = await axe(container, { iframes: false });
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
    const results = await axe(container, { iframes: false });
    expect(results).toHaveNoViolations();
  });

  it('AirClarityVisual and CityMapCard have zero axe violations', async () => {
    const { container } = render(
      <div>
        <AirClarityVisual
          pm25={120}
          hasPurifier={false}
          accentColor="#ff0000"
          title="Air Clarity Comparison"
          subtitle="Approximate haze"
          outdoorLabel="Outdoor Air"
          protectedLabel="With N95 / Purifier"
        />
        <CityMapCard
          city="Chennai, India"
          latitude={13.08}
          longitude={80.27}
          title="City Location Map"
          showLabel="Show Map"
          hideLabel="Hide Map"
          externalLabel="Open in OpenStreetMap"
        />
        <AqiGuideCard guide={getTranslations('en').guide} />
      </div>,
    );
    const results = await axe(container, { iframes: false });
    expect(results).toHaveNoViolations();
  });

  it('ErrorBoundary renders accessible fallback when a child throws', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('Test render boom');
    };
    const { container, getByRole } = render(
      <ErrorBoundary fallbackTitle="Recoverable error" fallbackActionLabel="Retry">
        <Broken />
      </ErrorBoundary>,
    );
    expect(getByRole('alert')).toHaveTextContent('Recoverable error');
    expect(getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
    spy.mockRestore();
  });
});
