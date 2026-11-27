import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockProfile = {
  city: 'Delhi, India',
  latitude: 28.6,
  longitude: 77.2,
  adults: 2,
  children: 1,
  elderly: 0,
  commuteMode: 'car' as const,
  commuteDistanceKm: 10,
  hasPurifier: false,
  cookingFuel: 'lpg' as const,
  language: 'en' as const,
};

const mockAqiData = {
  usAqi: 180,
  pm25: 95,
  timestamp: '2026-11-27T10:00',
  category: {
    label: 'Unhealthy' as const,
    color: '#ff0000',
    textColor: '#ffffff',
    textOnWhite: '#b91c1c',
    icon: '😨',
  },
  forecast: {
    bestWindow: {
      startTime: '2026-11-27T14:00',
      endTime: '2026-11-27T16:00',
      avgAqi: 78,
      avgPm25: 25,
    },
    peakWindow: {
      startTime: '2026-11-27T07:00',
      endTime: '2026-11-27T09:00',
      avgAqi: 210,
      avgPm25: 130,
    },
    hourly: [
      { time: '2026-11-27T00:00', usAqi: 150, pm25: 55 },
      { time: '2026-11-27T07:00', usAqi: 210, pm25: 130 },
      { time: '2026-11-27T14:00', usAqi: 78, pm25: 25 },
    ],
  },
};

const useAqiMock = vi.fn();
const generatePlanMock = vi.fn();
const saveProfileMock = vi.fn();

vi.mock('../../src/hooks/useAqi', () => ({
  useAqi: () => useAqiMock(),
}));

vi.mock('../../src/hooks/useProfile', () => ({
  useProfile: () => ({
    profile: mockProfile,
    saveProfile: saveProfileMock,
    resetProfile: vi.fn(),
  }),
}));

vi.mock('../../src/hooks/usePlan', () => ({
  usePlan: () => ({
    plan: null,
    impact: null,
    isGenerating: false,
    generatePlan: generatePlanMock,
  }),
}));

vi.mock('../../src/context/AppContext', () => ({
  useAppContext: () => ({
    state: {
      profile: mockProfile,
      aqiData: mockAqiData,
      error: null,
      preferredLanguage: 'en',
    },
    dispatch: vi.fn(),
    navigate: vi.fn(),
    setLanguage: vi.fn(),
  }),
}));

import Dashboard from '../../src/components/Dashboard';

describe('Dashboard states', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays live AQI, PM2.5, scale labels, and daily budget', () => {
    useAqiMock.mockReturnValue({
      aqiData: mockAqiData,
      isLoading: false,
      error: null,
      refresh: vi.fn(),
    });

    render(<Dashboard />);

    expect(screen.getByText('180')).toBeInTheDocument();
    expect(screen.getByText('95')).toBeInTheDocument();
    expect(screen.getAllByText('Unhealthy').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Delhi, India/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Scale used: US EPA AQI/i)).toBeInTheDocument();
    expect(screen.getByText(/Hazardous/i)).toBeInTheDocument();
    expect(screen.getByText('252')).toBeInTheDocument();
    expect(screen.getByText(/Member Risk Split/i)).toBeInTheDocument();
    expect(screen.getByText('Children')).toBeInTheDocument();
    expect(screen.getByText(/Cleanest outdoor window/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /24-Hour US AQI Trend/i })).toBeInTheDocument();
    expect(screen.getByText('14:00 – 16:00')).toBeInTheDocument();
    expect(screen.getByText('07:00 – 09:00')).toBeInTheDocument();
    expect(screen.getByText(/Air Clarity Comparison/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Outdoor Air: 95/i })).toBeInTheDocument();
    expect(screen.getByText(/City Location Map/i)).toBeInTheDocument();
    expect(screen.getByTitle(/City Location Map: Delhi, India/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Build My Daily Plan/i })).toBeInTheDocument();
  });

  it('toggles the CityMapCard iframe when clicking Hide Map / Show Map', async () => {
    useAqiMock.mockReturnValue({
      aqiData: mockAqiData,
      isLoading: false,
      error: null,
      refresh: vi.fn(),
    });

    const user = userEvent.setup();
    render(<Dashboard />);
    expect(screen.getByTitle(/City Location Map: Delhi, India/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Hide Map/i }));
    expect(screen.queryByTitle(/City Location Map: Delhi, India/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Show Map/i }));
    expect(screen.getByTitle(/City Location Map: Delhi, India/i)).toBeInTheDocument();
  });

  it('renders loading state before AQI arrives', () => {
    useAqiMock.mockReturnValue({
      aqiData: null,
      isLoading: true,
      error: null,
      refresh: vi.fn(),
    });

    render(<Dashboard />);
    expect(screen.getByText(/Refreshing AQI data/i)).toBeInTheDocument();
  });

  it('renders error alert with retry button when AQI fetch fails', async () => {
    const refreshMock = vi.fn();
    useAqiMock.mockReturnValue({
      aqiData: null,
      isLoading: false,
      error: 'Could not load air quality data.',
      refresh: refreshMock,
    });

    const user = userEvent.setup();
    render(<Dashboard />);

    expect(screen.getByRole('alert')).toHaveTextContent(/Could not load air quality data/i);
    await user.click(screen.getByRole('button', { name: /Try Again/i }));
    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it('allows changing the city directly from the Dashboard', async () => {
    useAqiMock.mockReturnValue({
      aqiData: mockAqiData,
      isLoading: false,
      error: null,
      refresh: vi.fn(),
    });

    const user = userEvent.setup();
    render(<Dashboard />);

    await user.click(screen.getByRole('button', { name: /Change city/i }));
    expect(screen.getByLabelText(/Your City/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Chennai' }));
    expect(saveProfileMock).toHaveBeenCalledWith(
      expect.objectContaining({
        city: expect.stringContaining('Chennai'),
      }),
    );
  });

  it('expands and collapses the beginner AQI, PM2.5, and signs guide', async () => {
    useAqiMock.mockReturnValue({
      aqiData: mockAqiData,
      isLoading: false,
      error: null,
      refresh: vi.fn(),
    });

    const user = userEvent.setup();
    render(<Dashboard />);

    expect(screen.getByText(/What do AQI, PM2\.5 & these signs mean\?/i)).toBeInTheDocument();
    expect(screen.queryByText(/Key Numbers & Units/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Show Guide/i }));
    expect(screen.getByText(/Key Numbers & Units/i)).toBeInTheDocument();
    expect(screen.getByText(/What Each AQI Sign & Color Means/i)).toBeInTheDocument();
    expect(screen.getByText(/Ultra-fine|Tiny smoke/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Hide Guide/i }));
    expect(screen.queryByText(/Key Numbers & Units/i)).not.toBeInTheDocument();
  });
});
