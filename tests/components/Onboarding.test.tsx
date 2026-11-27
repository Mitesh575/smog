import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '../../src/context/AppContext';
import Onboarding from '../../src/components/Onboarding';

describe('Onboarding flow', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders step 1 with city input and disables Next until a city is chosen', () => {
    render(
      <AppProvider>
        <Onboarding />
      </AppProvider>,
    );

    expect(screen.getByText(/Welcome to Smog Budget/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Your City/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Chennai' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next/i })).toBeDisabled();
  });

  it('supports 1-tap quick city preset and Tamil language selection', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <Onboarding />
      </AppProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Chennai' }));
    expect(screen.getByRole('button', { name: /Next/i })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: /Next/i }));
    await user.click(screen.getByRole('button', { name: /Next/i }));
    await user.click(screen.getByRole('button', { name: /Next/i }));
    await user.click(screen.getByRole('button', { name: /Next/i }));

    await user.click(screen.getByRole('button', { name: /தமிழ்/i }));
    expect(document.documentElement.lang).toBe('ta');
  });

  it('walks through all 5 steps with geocoding autocomplete and saves profile', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [
            {
              name: 'Delhi',
              admin1: 'Delhi',
              country: 'India',
              latitude: 28.65,
              longitude: 77.23,
            },
          ],
        }),
    } as Response);

    render(
      <AppProvider>
        <Onboarding />
      </AppProvider>,
    );

    // Step 1: City autocomplete
    await user.type(screen.getByLabelText(/Your City/i), 'Delhi');
    const option = await waitFor(() =>
      screen.getByRole('option', { name: /Delhi, Delhi, India/i }),
    );
    await user.click(option);

    const nextBtn = screen.getByRole('button', { name: /Next/i });
    expect(nextBtn).toBeEnabled();
    await user.click(nextBtn);

    // Step 2: Household
    expect(screen.getByText(/Household Members/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Increase children/i }));
    await user.click(screen.getByRole('button', { name: /Next/i }));

    // Step 3: Commute
    expect(screen.getByText(/Primary Commute Mode/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Metro/i }));
    await user.click(screen.getByRole('button', { name: /Next/i }));

    // Step 4: Purifier & cooking
    expect(screen.getByText(/Air Purifier at Home/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Yes, I have one/i }));
    await user.click(screen.getByRole('button', { name: /Next/i }));

    // Step 5: Language & submit
    expect(screen.getByText(/Preferred Language/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Get My Plan/i }));

    const saved = JSON.parse(localStorage.getItem('smog-budget-profile') || '{}');
    expect(saved.city).toContain('Delhi');
    expect(saved.children).toBe(1);
    expect(saved.commuteMode).toBe('metro');
    expect(saved.hasPurifier).toBe(true);
  });

  it('lets returning users clear city and quick-save directly to dashboard', async () => {
    localStorage.setItem(
      'smog-budget-profile',
      JSON.stringify({
        city: 'Delhi, India',
        latitude: 28.65,
        longitude: 77.23,
        adults: 2,
        children: 0,
        elderly: 0,
        commuteMode: 'bus',
        commuteDistanceKm: 10,
        hasPurifier: false,
        cookingFuel: 'lpg',
        language: 'en',
      }),
    );

    const user = userEvent.setup();
    render(
      <AppProvider>
        <Onboarding />
      </AppProvider>,
    );

    const clearBtn = screen.getByRole('button', { name: /Clear city/i });
    await user.click(clearBtn);
    expect(screen.getByLabelText(/Your City/i)).toHaveValue('');
    expect(screen.getByRole('button', { name: /Save & View Dashboard/i })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Chennai' }));
    const saveBtn = screen.getByRole('button', { name: /Save & View Dashboard/i });
    expect(saveBtn).toBeEnabled();
    await user.click(saveBtn);

    const updated = JSON.parse(localStorage.getItem('smog-budget-profile') || '{}');
    expect(updated.city).toContain('Chennai');
  });
});
