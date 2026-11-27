import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createDebouncedSearch, type CityResult } from '../lib/aqi';
import { QUICK_CITIES } from '../lib/config';
import type { Translations } from '../lib/i18n';

interface CityPickerProps {
  value: string;
  hasCoordinates: boolean;
  t: Translations;
  autoFocus?: boolean;
  onTextChange: (value: string) => void;
  onSelectCity: (city: CityResult) => void;
}

/**
 * Reusable accessible city autocomplete + 1-tap quick-city preset picker.
 */
const CityPicker = React.memo(function CityPicker({
  value,
  hasCoordinates,
  t,
  autoFocus = false,
  onTextChange,
  onSelectCity,
}: CityPickerProps) {
  const [cityResults, setCityResults] = useState<CityResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => () => debounced.cancel(), [debounced]);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleInput = useCallback(
    (next: string) => {
      onTextChange(next);
      setSearchError(null);
      debounced.search(next);
    },
    [onTextChange, debounced],
  );

  const handlePick = useCallback(
    (city: CityResult) => {
      onSelectCity(city);
      setShowResults(false);
      setCityResults([]);
      setSearchError(null);
    },
    [onSelectCity],
  );

  const handleClear = useCallback(() => {
    onTextChange('');
    setShowResults(false);
    setCityResults([]);
    setSearchError(null);
    inputRef.current?.focus();
  }, [onTextChange]);

  const showCityHint = !hasCoordinates && value.trim().length > 0;

  return (
    <div className="space-y-4">
      <div className="relative">
        <label htmlFor="city-input" className="block text-sm font-semibold text-gray-800 mb-2">
          {t.onboarding.cityLabel}
        </label>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            id="city-input"
            type="text"
            className="input-field flex-1"
            placeholder={t.onboarding.cityPlaceholder}
            value={value}
            onChange={(e) => handleInput(e.target.value)}
            autoComplete="off"
            role="combobox"
            aria-expanded={showResults}
            aria-controls="city-results"
            aria-autocomplete="list"
            aria-describedby={showCityHint || searchError ? 'city-feedback' : undefined}
          />
          {value.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="btn-secondary !px-3 text-sm shrink-0"
              aria-label={t.onboarding.clearCity}
            >
              ×
            </button>
          )}
        </div>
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
                    onClick={() => handlePick(city)}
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

      <div>
        <p className="text-xs font-semibold text-gray-700 mb-2">{t.onboarding.quickCitiesLabel}</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_CITIES.map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => handlePick(city)}
              className="px-3 py-2 rounded-full border border-gray-300 bg-gray-50 hover:bg-blue-50 hover:border-blue-600 text-xs font-semibold text-gray-900 min-h-[44px] transition-colors"
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

export default CityPicker;
