import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { calculateImpactComparison } from '../../src/lib/impact';

const sendMock = vi.fn();
const mockImpact = calculateImpactComparison(150, 1, 0, 'car', 10, false, 'lpg');

vi.mock('../../src/context/AppContext', () => ({
  useAppContext: () => ({
    state: {
      preferredLanguage: 'en',
      profile: {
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
      impact: mockImpact,
    },
    dispatch: vi.fn(),
    navigate: vi.fn(),
    setLanguage: vi.fn(),
  }),
}));

vi.mock('../../src/hooks/useChat', () => ({
  useChat: () => ({
    messages: [],
    isSending: false,
    send: sendMock,
    clearChat: vi.fn(),
  }),
}));

import CommunityCard from '../../src/components/CommunityCard';
import Chat from '../../src/components/Chat';

describe('CommunityCard & Chat', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders shareable plan card and copies summary to clipboard on click', async () => {
    const user = userEvent.setup();
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText');
    render(<CommunityCard />);

    expect(screen.getByText(/Delhi, India/i)).toBeInTheDocument();
    expect(screen.getByText(/Not medical advice/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Share \/ Copy Plan Card/i }));
    await waitFor(() =>
      expect(screen.getByText(/Plan card copied to clipboard!/i)).toBeInTheDocument(),
    );
    expect(writeTextSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /Download PNG Card/i })).toBeEnabled();
  });

  it('allows sending follow-up chat questions and clicking quick prompts', async () => {
    const user = userEvent.setup();
    render(<Chat />);

    await user.click(
      screen.getByRole('button', { name: /Is it safe for kids to play outside today\?/i }),
    );
    expect(sendMock).toHaveBeenCalledWith('Is it safe for kids to play outside today?');

    await user.type(screen.getByPlaceholderText(/Ask about masks/i), 'Best N95 fit?');
    await user.click(screen.getByRole('button', { name: /Send/i }));
    expect(sendMock).toHaveBeenCalledWith('Best N95 fit?');
  });
});
