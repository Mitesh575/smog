import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useProfile } from '../hooks/useProfile';
import { createDebouncedSearch, type CityResult } from '../lib/aqi';
import {
  CO2_PER_KM,
  COOKING_PM25_ADDITION,
  QUICK_CITIES,
  type CommuteMode,
  type CookingFuel,
} from '../lib/config';
import { getTranslations, type Language } from '../lib/i18n';

interface OnboardingForm {
  city: string;
  latitude: number;
  longitude: number;
  adults: number;
  children: number;
  elderly: number;
  commuteMode: CommuteMode;
  commuteDistanceKm: number;
  hasPurifier: boolean;
  cookingFuel: CookingFuel;
  language: Language;
}

const DEFAULT_FORM: OnboardingForm = {
  city: '',
  latitude: 0,
  longitude: 0,
  adults: 2,
  children: 0,
  elderly: 0,
  commuteMode: 'bus',
  commuteDistanceKm: 10,
  hasPurifier: false,
  cookingFuel: 'lpg',
  language: 'en',
};

const TOTAL_STEPS = 5;
const COMMUTE_MODES: readonly CommuteMode[] = [
  'walk',
  'cycle',
  'metro',
  'bus',
  'twoWheeler',
  'car',
  'auto',
];
const COOKING_FUELS: readonly CookingFuel[] = ['lpg', 'electric', 'biomass', 'piped_gas'];

function clampInt(raw: string, min: number, max: number): number {
  return Math.min(max, Math.max(min, parseInt(raw, 10) || 0));
}

function clampFloat(raw: string, min: number, max: number): number {
  return Math.min(max, Math.max(min, parseFloat(raw) || 0));
}

/**
 * 5-step (max 5 quick taps) household onboarding wizard.
 */
export default function Onboarding() {
  const { setLanguage } = useAppContext();
  const { profile, saveProfile } = useProfile();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<OnboardingForm>(() =>
    profile ? { ...profile } : DEFAULT_FORM,
  );
  const [cityResults, setCityResults] = useState<CityResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const cityInputRef = useRef<HTMLInputElement>(null);

  const t = useMemo(() => getTranslations(form.language), [form.language]);

  const debounced = useMemo(
    () =>
      createDebouncedSearch(
        (results) => {
          setCityResults(results);
          setShowResults(results.length > 0);
          setSearchError(null);
        },
        (msg) => setSearchError(msg),
      ),
    [],
  );

  useEffect(() => {
    return () => debounced.cancel();
  }, [debounced]);

  useEffect(() => {
    if (step === 1 && cityInputRef.current) {
      cityInputRef.current.focus();
    }
  }, [step]);

  const handleCityInput = useCallback(
    (value: string) => {
      setForm((prev) => ({ ...prev, city: value, latitude: 0, longitude: 0 }));
      setSearchError(null);
      debounced.search(value);
    },
    [debounced],
  );

  const selectCity = useCallback((city: CityResult) => {
    const label = `${city.name}${city.admin1 ? `, ${city.admin1}` : ''}, ${city.country}`;
    setForm((prev) => ({
      ...prev,
      city: label,
      latitude: city.latitude,
      longitude: city.longitude,
    }));
    setShowResults(false);
    setCityResults([]);
  }, []);

  const updateField = useCallback(
    <K extends keyof OnboardingForm>(key: K, value: OnboardingForm[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      if (key === 'language') {
        setLanguage(value as Language);
      }
    },
    [setLanguage],
  );

  const canProceed = useMemo(() => {
    switch (step) {
      case 1:
        return form.city.trim().length > 0 && form.latitude !== 0;
      case 2:
        return form.adults + form.children + form.elderly > 0;
      case 3:
        return form.commuteDistanceKm >= 0;
      case 4:
      case 5:
        return true;
      default:
        return false;
    }
  }, [step, form]);

  const handleNext = useCallback(() => {
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      return;
    }
    saveProfile({ ...form });
  }, [step, form, saveProfile]);

  const handleBack = useCallback(() => {
    if (step > 1) {
      setStep((s) => s - 1);
    }
  }, [step]);

  const progressPct = `${(step / TOTAL_STEPS) * 100}%`;
  const showCityHint = form.latitude === 0 && form.city.trim().length > 0;

  return (
    <section className="min-h-[70vh] flex flex-col justify-center" aria-label={t.onboarding.welcome}>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            {t.onboarding.step} {step} {t.onboarding.of} {TOTAL_STEPS}
          </span>
        </div>
        <div
          className="w-full bg-gray-200 rounded-full h-2"
          role="progressbar"
          aria-label="Onboarding progress"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
        >
          <div className="bg-blue-700 h-2 rounded-full transition-all" style={{ width: progressPct }} />
        </div>
      </div>

      {step === 1 && (
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.onboarding.welcome}</h2>
          <p className="text-gray-700 mb-6">{t.onboarding.subtitle}</p>
          <div className="relative">
            <label htmlFor="city-input" className="block text-sm font-semibold text-gray-800 mb-2">
              {t.onboarding.cityLabel}
            </label>
            <input
              ref={cityInputRef}
              id="city-input"
              type="text"
              className="input-field"
              placeholder={t.onboarding.cityPlaceholder}
              value={form.city}
              onChange={(e) => handleCityInput(e.target.value)}
              autoComplete="off"
              role="combobox"
              aria-expanded={showResults}
              aria-controls="city-results"
              aria-autocomplete="list"
              aria-describedby={showCityHint || searchError ? 'city-feedback' : undefined}
            />
            {(showCityHint || searchError) && (
              <p
                id="city-feedback"
                className={`text-sm mt-2 ${searchError ? 'text-red-700' : 'text-amber-800'}`}
                role="status"
                aria-live="polite"
              >
                {searchError ?? t.onboarding.cityHint}
              </p>
            )}
            {showResults && (
              <ul
                id="city-results"
                className="absolute z-20 w-full bg-white border border-gray-300 rounded-lg mt-1 shadow-lg max-h-60 overflow-auto"
                role="listbox"
                aria-label={t.onboarding.cityLabel}
              >
                {cityResults.map((city, idx) => {
                  const optionLabel = `${city.name}${city.admin1 ? `, ${city.admin1}` : ''}, ${city.country}`;
                  return (
                    <li key={`${city.latitude}-${city.longitude}-${idx}`} role="none">
                      <button
                        type="button"
                        role="option"
                        aria-selected={false}
                        aria-label={optionLabel}
                        className="w-full text-left px-4 py-3 hover:bg-blue-50 focus:bg-blue-50 min-h-[44px] text-gray-900"
                        onClick={() => selectCity(city)}
                      >
                        <span className="font-semibold">{city.name}</span>
                        {city.admin1 && <span className="text-gray-700">, {city.admin1}</span>}
                        <span className="text-gray-600">, {city.country}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-gray-700 mb-2">
              {t.onboarding.quickCitiesLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_CITIES.map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => selectCity(city)}
                  className="px-3 py-2 rounded-full border border-gray-300 bg-gray-50 hover:bg-blue-50 hover:border-blue-600 text-xs font-semibold text-gray-900 min-h-[44px] transition-colors"
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-5">{t.onboarding.householdLabel}</h2>
          {(['adults', 'children', 'elderly'] as const).map((member) => (
            <div key={member} className="flex items-center justify-between gap-3 mb-4">
              <label htmlFor={`member-${member}`} className="text-gray-800 font-medium">
                {t.onboarding[member]}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn-secondary !w-11 !h-11 !p-0 rounded-full"
                  onClick={() => updateField(member, Math.max(0, form[member] - 1))}
                  aria-label={`Decrease ${member}`}
                >
                  −
                </button>
                <input
                  id={`member-${member}`}
                  type="number"
                  min={0}
                  max={20}
                  className="w-16 text-center input-field !px-2"
                  value={form[member]}
                  onChange={(e) => updateField(member, clampInt(e.target.value, 0, 20))}
                />
                <button
                  type="button"
                  className="btn-secondary !w-11 !h-11 !p-0 rounded-full"
                  onClick={() => updateField(member, Math.min(20, form[member] + 1))}
                  aria-label={`Increase ${member}`}
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t.onboarding.commuteLabel}</h2>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {COMMUTE_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                className={`p-3 rounded-lg border-2 text-left min-h-[44px] transition-colors ${
                  form.commuteMode === mode
                    ? 'border-blue-700 bg-blue-50 text-gray-900'
                    : 'border-gray-300 bg-white text-gray-800 hover:border-gray-400'
                }`}
                onClick={() => updateField('commuteMode', mode)}
                aria-pressed={form.commuteMode === mode}
              >
                <span className="font-semibold block">{t.commute[mode]}</span>
                <span className="block text-xs text-gray-700 mt-0.5">
                  ~{CO2_PER_KM[mode]}g CO₂/km
                </span>
              </button>
            ))}
          </div>
          <label htmlFor="commute-distance" className="block text-sm font-semibold text-gray-800 mb-2">
            {t.onboarding.commuteDistance}
          </label>
          <input
            id="commute-distance"
            type="number"
            min={0}
            max={200}
            step={0.5}
            className="input-field"
            value={form.commuteDistanceKm}
            onChange={(e) => updateField('commuteDistanceKm', clampFloat(e.target.value, 0, 200))}
          />
        </div>
      )}

      {step === 4 && (
        <div className="card space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3">{t.onboarding.purifierLabel}</h2>
            <div className="flex gap-3">
              {[true, false].map((val) => (
                <button
                  key={String(val)}
                  type="button"
                  className={`flex-1 p-3 rounded-lg border-2 font-semibold min-h-[44px] transition-colors ${
                    form.hasPurifier === val
                      ? 'border-blue-700 bg-blue-50 text-gray-900'
                      : 'border-gray-300 bg-white text-gray-800 hover:border-gray-400'
                  }`}
                  onClick={() => updateField('hasPurifier', val)}
                  aria-pressed={form.hasPurifier === val}
                >
                  {val ? t.onboarding.yes : t.onboarding.no}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3">{t.onboarding.cookingLabel}</h2>
            <div className="grid grid-cols-2 gap-3">
              {COOKING_FUELS.map((fuel) => (
                <button
                  key={fuel}
                  type="button"
                  className={`p-3 rounded-lg border-2 text-left min-h-[44px] transition-colors ${
                    form.cookingFuel === fuel
                      ? 'border-blue-700 bg-blue-50 text-gray-900'
                      : 'border-gray-300 bg-white text-gray-800 hover:border-gray-400'
                  }`}
                  onClick={() => updateField('cookingFuel', fuel)}
                  aria-pressed={form.cookingFuel === fuel}
                >
                  <span className="font-semibold block">{t.cooking[fuel]}</span>
                  <span className="block text-xs text-gray-700 mt-0.5">
                    +~{COOKING_PM25_ADDITION[fuel]} µg/m³
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-5">{t.onboarding.languageLabel}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिन्दी (Hindi)' },
                { code: 'ta', label: 'தமிழ் (Tamil)' },
              ] as const
            ).map(({ code, label }) => (
              <button
                key={code}
                type="button"
                className={`p-4 rounded-lg border-2 text-center font-semibold min-h-[44px] transition-colors ${
                  form.language === code
                    ? 'border-blue-700 bg-blue-50 text-gray-900'
                    : 'border-gray-300 bg-white text-gray-800 hover:border-gray-400'
                }`}
                onClick={() => updateField('language', code)}
                aria-pressed={form.language === code}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 mt-6">
        {step > 1 && (
          <button type="button" className="btn-secondary flex-1" onClick={handleBack}>
            {t.onboarding.back}
          </button>
        )}
        <button
          type="button"
          className="btn-primary flex-1"
          onClick={handleNext}
          disabled={!canProceed}
        >
          {step === TOTAL_STEPS ? t.onboarding.getMyPlan : t.onboarding.next}
        </button>
      </div>
    </section>
  );
}
