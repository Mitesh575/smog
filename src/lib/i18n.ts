import { CO2_PER_KM, COOKING_HOURS, ENVIRONMENT_FACTORS } from './config';
import type { ChoiceSaving } from './impact';
import { en } from './locales/en';
import { hi } from './locales/hi';
import { ta } from './locales/ta';

const translations = { en, hi, ta } as const;

export type Language = 'en' | 'hi' | 'ta';
export type Translations = (typeof translations)[Language];

/**
 * Get the full localized strings dictionary for the chosen language.
 *
 * @param lang - 'en', 'hi', or 'ta'
 * @returns Translations object
 */
export function getTranslations(lang: Language): Translations {
  return translations[lang];
}

/**
 * Format a localized, human-readable assumption description for a per-choice saving.
 * Never exposes raw config keys and formats commute distances as "X km each way, Y km round trip".
 *
 * @param choice - Calculated choice saving record
 * @param lang - Selected UI language
 * @returns Human-readable assumption string
 */
export function formatChoiceAssumption(choice: ChoiceSaving, lang: Language): string {
  const t = getTranslations(lang);
  const { meta } = choice;

  switch (choice.titleKey) {
    case 'mask': {
      const hours = meta.maskHours ?? 0;
      const pct = meta.maskFiltrationPct ?? 90;
      if (lang === 'hi') {
        return `${t.masks.n95} (~${pct}% फ़िल्ट्रेशन), ${hours} घंटे यात्रा और बाहर`;
      }
      if (lang === 'ta') {
        return `${t.masks.n95} (~${pct}% வடிகட்டுதல்), ${hours} மணி பயணம் & வெளிப்புறம்`;
      }
      return `${t.masks.n95} (~${pct}% filtration) over ${hours}h commute & outdoors`;
    }
    case 'outdoorShift': {
      const hours = meta.shiftHours ?? 0.5;
      const factor = meta.indoorFactor ?? ENVIRONMENT_FACTORS.indoorsNoPurifier;
      if (lang === 'hi') {
        return `${hours} घंटे बाहर (${ENVIRONMENT_FACTORS.outdoors}×) से अंदर (${factor}×) शिफ्ट`;
      }
      if (lang === 'ta') {
        return `${hours} மணி வெளிப்புறம் (${ENVIRONMENT_FACTORS.outdoors}×) இருந்து உள்ளே (${factor}×) மாற்றம்`;
      }
      return `Moving ${hours}h from outdoors (${ENVIRONMENT_FACTORS.outdoors}×) to indoors (${factor}×)`;
    }
    case 'cooking': {
      const fuelLabel = meta.cookingFuel ? t.cooking[meta.cookingFuel] : '';
      const added = Math.round(meta.cookingAdded ?? 0);
      if (lang === 'hi') {
        return `एग्जॉस्ट/वेंटिलेशन ${fuelLabel} धुआं (+${added} µg/m³) को ${COOKING_HOURS} घंटे में ~50% कम करता है`;
      }
      if (lang === 'ta') {
        return `காற்றோட்டம் ${fuelLabel} புகையை (+${added} µg/m³) ${COOKING_HOURS} மணியில் ~50% குறைக்கும்`;
      }
      return `Exhaust/ventilation cuts ${fuelLabel} spike (+${added} µg/m³) by ~50% over ${COOKING_HOURS}h`;
    }
    case 'purifier': {
      const hours = meta.purifierHours ?? 8;
      if (meta.hasPurifier) {
        if (lang === 'hi') {
          return `${hours} घंटे की नींद में ${t.environments.indoorsWithPurifier} (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× बनाम ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×)`;
        }
        if (lang === 'ta') {
          return `${hours} மணி தூக்கத்தில் ${t.environments.indoorsWithPurifier} (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× எதிராக ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×)`;
        }
        return `${t.environments.indoorsWithPurifier} (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× vs ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×) during ${hours}h sleep`;
      }
      if (lang === 'hi') {
        return `वैकल्पिक परिदृश्य: ${hours} घंटे की नींद में HEPA प्यूरिफायर (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× बनाम ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×) जोड़ने पर`;
      }
      if (lang === 'ta') {
        return `விருப்பத் தேர்வு: ${hours} மணி தூக்கத்தில் HEPA ப்யூரிஃபையர் (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× எதிராக ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×) சேர்த்தால்`;
      }
      return `Optional scenario: adding a HEPA purifier (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× vs ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×) for ${hours}h sleep`;
    }
    case 'commute': {
      const mode = meta.commuteMode ?? 'car';
      const modeLabel = t.commute[mode];
      const oneWay = Math.round(meta.oneWayKm ?? 0);
      const roundTrip = Math.round(meta.roundTripKm ?? 0);
      if (choice.co2Saved > 0) {
        if (lang === 'hi') {
          return `${oneWay} किमी एक तरफ़, ${roundTrip} किमी आना-जाना: ${modeLabel} (~${CO2_PER_KM[mode]} ग्रा/किमी) से ${t.commute.metro} (~${CO2_PER_KM.metro} ग्रा/किमी) में बदलाव`;
        }
        if (lang === 'ta') {
          return `${oneWay} கி.மீ ஒரு வழி, ${roundTrip} கி.மீ இரு வழி: ${modeLabel} (~${CO2_PER_KM[mode]} கி/கி.மீ) இருந்து ${t.commute.metro} (~${CO2_PER_KM.metro} கி/கி.மீ)`;
        }
        return `Switching ${oneWay} km each way, ${roundTrip} km round trip from ${modeLabel} (~${CO2_PER_KM[mode]}g/km) to ${t.commute.metro} (~${CO2_PER_KM.metro}g/km)`;
      }
      if (lang === 'hi') {
        return `${oneWay} किमी एक तरफ़, ${roundTrip} किमी आना-जाना: ${modeLabel} (~${CO2_PER_KM[mode]} ग्राम CO₂/किमी)`;
      }
      if (lang === 'ta') {
        return `${oneWay} கி.மீ ஒரு வழி, ${roundTrip} கி.மீ இரு வழி: ${modeLabel} (~${CO2_PER_KM[mode]} கிராம் CO₂/கி.மீ)`;
      }
      return `${oneWay} km each way, ${roundTrip} km round trip via ${modeLabel} (~${CO2_PER_KM[mode]}g CO₂/km)`;
    }
  }
}

export default translations;
