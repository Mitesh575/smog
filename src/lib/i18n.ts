import { CO2_PER_KM, COOKING_HOURS, ENVIRONMENT_FACTORS } from './config';
import type { ChoiceSaving } from './impact';

const translations = {
  en: {
    appName: 'Smog Budget',
    tagline: 'Navigate air pollution with a personalized daily exposure plan',
    skipToContent: 'Skip to main content',

    onboarding: {
      welcome: 'Welcome to Smog Budget',
      subtitle: 'Set up your household in up to 5 quick taps for a personalized smog plan.',
      cityLabel: 'Your City',
      cityPlaceholder: 'Type your city name (e.g. Delhi, Lahore, Beijing)...',
      cityHint: 'Please select a city from the autocomplete suggestions.',
      householdLabel: 'Household Members',
      adults: 'Adults',
      children: 'Children (under 14)',
      elderly: 'Elderly (65+)',
      commuteLabel: 'Primary Commute Mode',
      commuteDistance: 'One-way distance (km)',
      purifierLabel: 'Air Purifier at Home?',
      yes: 'Yes, I have one',
      no: 'No purifier',
      cookingLabel: 'Primary Cooking Fuel',
      languageLabel: 'Preferred Language',
      next: 'Next',
      back: 'Back',
      getMyPlan: 'Get My Plan',
      step: 'Step',
      of: 'of',
      searchingCities: 'Searching cities...',
      noCitiesFound: 'No matching cities found. Try another spelling.',
    },

    commute: {
      walk: 'Walk',
      cycle: 'Cycle',
      metro: 'Metro / Train',
      bus: 'Bus',
      twoWheeler: 'Two-wheeler',
      car: 'Car',
      auto: 'Auto-rickshaw',
    },

    cooking: {
      lpg: 'LPG Cylinder',
      electric: 'Electric / Induction',
      biomass: 'Biomass / Wood',
      piped_gas: 'Piped Natural Gas',
    },

    environments: {
      outdoors: 'Outdoors (direct ambient air)',
      vehicle: 'Inside a closed car',
      indoorsNoPurifier: 'Indoors without air purifier',
      indoorsWithPurifier: 'Indoors with HEPA air purifier',
    },

    masks: {
      none: 'No mask',
      cloth: 'Cloth mask',
      surgical: 'Surgical mask',
      n95: 'N95 respirator',
    },

    activities: {
      sleep: 'Sleep',
      commute: 'Commute',
      commuteMasked: 'Commute (with N95 mask)',
      outdoorActivities: 'Outdoor activities',
      outdoorActivitiesMasked: 'Outdoor activities (with N95 mask)',
      movedIndoors: 'Moved indoors (instead of outdoors)',
      workIndoors: 'Work or school (indoors)',
      cooking: 'Cooking',
      cookingVentilated: 'Cooking (with exhaust or ventilation)',
      homeOther: 'Home (other indoor hours)',
    },

    dashboard: {
      title: 'Air Quality Now',
      aqi: 'US AQI',
      pm25: 'PM2.5',
      ugm3: 'µg/m³',
      scale: 'Scale used: US EPA AQI (0–500)',
      scaleReferenceTitle: 'US EPA AQI Scale Reference',
      budget: 'Daily Exposure Budget',
      budgetFormula:
        'Based on WHO 24h guideline (15 µg/m³ × 24h = 360 µg·h/m³), adjusted for children/elderly.',
      budgetUnit: 'µg·h/m³',
      budgetUsed: 'of daily budget (without changes)',
      viewPlan: 'Build My Daily Plan',
      refresh: 'Refresh AQI',
      refreshing: 'Refreshing AQI data...',
      lastUpdated: 'Reading time',
      location: 'Location',
      statusSafe: 'Well within safe limits',
      statusModerate: 'Moderate — room for improvement',
      statusNearLimit: 'Near your daily limit — take precautions',
      statusOver: 'Over budget — reduce exposure urgently',
      forecastTitle: 'Today’s 24-Hour Air Windows',
      bestWindow: 'Cleanest outdoor window',
      peakWindow: 'Peak smog window (stay indoors)',
      avgAqiLabel: 'Avg US AQI',
      forecastNote: 'From today’s Open-Meteo 24h hourly forecast (local time).',
    },

    plan: {
      title: 'Your Personalized Plan',
      morning: 'Morning Routine',
      daytime: 'Daytime',
      evening: 'Evening',
      indoorHacks: 'Indoor Air Hacks (Low-Cost First)',
      sustainable: 'Sustainable Alternatives',
      kidElderly: 'Extra Precautions for Kids & Elderly',
      aiSummaryTitle: 'What Your Numbers Mean',
      effort: 'Effort',
      why: 'Why it helps',
      directImpactLabel: 'Estimated direct impact',
      optionalScenarioBadge: 'Optional scenario',
      viewImpact: 'See Impact & Timeline',
      generateNow: 'Generate Plan',
      generating: 'Generating your personalized plan...',
      fallbackNotice: 'Live AI plan unavailable — showing safe built-in recommendations.',
      low: 'Low effort',
      medium: 'Medium effort',
      high: 'High effort',
    },

    impact: {
      title: 'Direct Impact & Timeline',
      withoutPlan: 'Your day without changes',
      withPlan: 'Your day with this plan',
      saved: 'Exposure Saved',
      co2Saved: 'CO₂ Saved',
      dailyLabel: 'per day',
      weeklyExposureLabel: 'per week (7 days)',
      weeklyCo2Label: 'per week (5 commute days)',
      budgetUsed: 'of daily budget used',
      perChoiceTitle: 'Per-Choice Savings (Calculated in Code)',
      timelineTitle: 'With / Without Plan Timeline',
      optionalScenarioTag: 'Optional scenario (if added)',
      choiceTitles: {
        mask: 'Wear N95 Mask on Commute & Outdoors',
        outdoorShift: 'Move 30 min Outdoors to Indoors',
        cooking: 'Improve Kitchen Ventilation',
        purifier: 'HEPA Air Purifier During Sleep',
        commute: 'Switch High-Emission Commute to Metro',
      },
      periods: {
        morning: 'Morning (Commute)',
        daytime: 'Daytime (Work, Outdoors & Moved Indoors)',
        evening: 'Evening (Cooking & Home)',
        night: 'Night (Sleep)',
      },
      assumptions: 'View Calculation Assumptions (Approximations)',
      assumptionsTitle: 'Calculation Assumptions',
      assumptionsNote:
        'All factors below are population-average approximations, not measurements for your home, mask fit, or vehicle.',
      envTableTitle: 'Environment Factors (Approximations)',
      envHeader: 'Environment',
      factorHeader: 'Factor',
      maskTableTitle: 'Mask Filtration (Approximations)',
      maskHeader: 'Mask Type',
      filtrationHeader: 'Filtration',
      co2TableTitle: 'CO₂ per km (Approximations)',
      modeHeader: 'Transport Mode',
      co2Header: 'g CO₂/km',
      cookingTableTitle: 'Cooking PM2.5 Addition (Approximations)',
      fuelHeader: 'Cooking Fuel',
      pm25AddedHeader: 'µg/m³ added',
      activity: 'Activity',
      hours: 'Hours',
      concentration: 'Effective PM2.5',
      exposure: 'Total Exposure',
      grams: 'g CO₂',
      perDay: 'per day',
      noData: 'Open your Dashboard and build a plan to see your personalized impact.',
      whatIfTitle: 'Try What-If Choices',
      whatIfSubtitle: 'Toggle habits below to see your live exposure and CO₂ savings change.',
      whatIfMaskLabel: 'Mask on commute & outdoors',
      whatIfShiftLabel: 'Move 30 min outdoors to indoors',
      whatIfVentilateLabel: 'Ventilate kitchen while cooking',
      whatIfPurifierLabel: 'Use HEPA air purifier at home',
      whatIfMetroLabel: 'Switch commute to Metro',
      whatIfReset: 'Reset to plan defaults',
    },

    community: {
      title: 'Share with Your Community',
      subtitle: 'One-tap summary card for family, school, or neighborhood groups.',
      shareCard: 'Share / Copy Plan Card',
      copied: 'Plan card copied to clipboard!',
      shareError: 'Could not copy automatically. Select the card text above to copy.',
    },

    chat: {
      title: 'Follow-up Assistant',
      subtitle: 'Grounded in your live AQI and household profile.',
      placeholder: 'Ask about masks, school commute, cooking, or purifiers...',
      send: 'Send',
      thinking: 'Thinking...',
      error: 'Could not get a response right now. Please try again.',
      greeting:
        'Ask me anything about today’s air quality or your plan. Every answer is grounded in your current AQI and household setup.',
      quickPrompts: [
        'Is it safe for kids to play outside today?',
        'How can I cut indoor smoke without a purifier?',
        'Which mask should I wear for my commute?',
      ],
    },

    common: {
      loading: 'Loading...',
      error: 'Something went wrong',
      retry: 'Try Again',
      disclaimer:
        'Not medical advice; see a doctor for symptoms such as difficulty breathing, chest pain, or persistent cough.',
      approximation: 'All exposure and CO₂ figures are approximations, not measurements.',
      poweredBy: 'Live AQI by Open-Meteo • Guidance by Gemini',
    },

    nav: {
      dashboard: 'Dashboard',
      plan: 'Plan',
      impact: 'Impact',
      community: 'Share',
      chat: 'Chat',
      settings: 'Edit Profile',
    },
  },
  hi: {
    appName: 'स्मॉग बजट',
    tagline: 'व्यक्तिगत दैनिक एक्सपोज़र योजना के साथ वायु प्रदूषण से निपटें',
    skipToContent: 'मुख्य सामग्री पर जाएं',

    onboarding: {
      welcome: 'स्मॉग बजट में आपका स्वागत है',
      subtitle: 'व्यक्तिगत स्मॉग योजना के लिए 5 आसान टैप में अपना विवरण चुनें।',
      cityLabel: 'आपका शहर',
      cityPlaceholder: 'शहर का नाम लिखें (जैसे Delhi, Lucknow)...',
      cityHint: 'कृपया सुझाव सूची में से अपना शहर चुनें।',
      householdLabel: 'घर के सदस्य',
      adults: 'वयस्क',
      children: 'बच्चे (14 से कम)',
      elderly: 'बुज़ुर्ग (65+)',
      commuteLabel: 'मुख्य यात्रा का तरीका',
      commuteDistance: 'एक तरफ़ की दूरी (किमी)',
      purifierLabel: 'क्या घर में एयर प्यूरिफायर है?',
      yes: 'हाँ, प्यूरिफायर है',
      no: 'नहीं है',
      cookingLabel: 'खाना पकाने का मुख्य ईंधन',
      languageLabel: 'पसंदीदा भाषा',
      next: 'अगला',
      back: 'पीछे',
      getMyPlan: 'मेरी योजना बनाएं',
      step: 'चरण',
      of: 'का',
      searchingCities: 'शहर खोजे जा रहे हैं...',
      noCitiesFound: 'कोई शहर नहीं मिला। दूसरी वर्तनी आज़माएं।',
    },

    commute: {
      walk: 'पैदल',
      cycle: 'साइकिल',
      metro: 'मेट्रो / ट्रेन',
      bus: 'बस',
      twoWheeler: 'दोपहिया',
      car: 'कार',
      auto: 'ऑटो-रिक्शा',
    },

    cooking: {
      lpg: 'एलपीजी सिलेंडर',
      electric: 'बिजली / इंडक्शन',
      biomass: 'बायोमास / लकड़ी',
      piped_gas: 'पाइप प्राकृतिक गैस',
    },

    environments: {
      outdoors: 'बाहर (सीधी बाहरी हवा)',
      vehicle: 'बंद कार के अंदर',
      indoorsNoPurifier: 'बिना एयर प्यूरिफायर के घर के अंदर',
      indoorsWithPurifier: 'HEPA एयर प्यूरिफायर के साथ घर के अंदर',
    },

    masks: {
      none: 'बिना मास्क',
      cloth: 'कपड़े का मास्क',
      surgical: 'सर्जिकल मास्क',
      n95: 'N95 रेस्पिरेटर मास्क',
    },

    activities: {
      sleep: 'नींद',
      commute: 'यात्रा',
      commuteMasked: 'यात्रा (N95 मास्क के साथ)',
      outdoorActivities: 'बाहरी गतिविधियाँ',
      outdoorActivitiesMasked: 'बाहरी गतिविधियाँ (N95 मास्क के साथ)',
      movedIndoors: 'घर के अंदर शिफ्ट किया गया समय (बाहर के बजाय)',
      workIndoors: 'काम या स्कूल (अंदर)',
      cooking: 'खाना बनाना',
      cookingVentilated: 'खाना बनाना (एग्जॉस्ट/वेंटिलेशन के साथ)',
      homeOther: 'घर (अन्य इनडोर समय)',
    },

    dashboard: {
      title: 'अभी वायु गुणवत्ता',
      aqi: 'US AQI',
      pm25: 'PM2.5',
      ugm3: 'µg/m³',
      scale: 'प्रयुक्त पैमाना: US EPA AQI (0–500)',
      scaleReferenceTitle: 'US EPA AQI स्केल संदर्भ',
      budget: 'दैनिक एक्सपोज़र बजट',
      budgetFormula:
        'WHO 24 घंटे दिशानिर्देश (15 µg/m³ × 24h = 360 µg·h/m³) पर आधारित, बच्चों/बुज़ुर्गों के लिए समायोजित।',
      budgetUnit: 'µg·h/m³',
      budgetUsed: 'दैनिक बजट उपयोग (बिना बदलाव)',
      viewPlan: 'मेरी दैनिक योजना बनाएं',
      refresh: 'AQI रिफ्रेश करें',
      refreshing: 'AQI डेटा लोड हो रहा है...',
      lastUpdated: 'रीडिंग समय',
      location: 'स्थान',
      statusSafe: 'सुरक्षित सीमा के भीतर',
      statusModerate: 'मध्यम — सुधार की गुंजाइश',
      statusNearLimit: 'दैनिक सीमा के करीब — सावधानी बरतें',
      statusOver: 'बजट से अधिक — तुरंत एक्सपोज़र कम करें',
      forecastTitle: 'आज के 24-घंटे के एयर विंडो',
      bestWindow: 'बाहर जाने का सबसे साफ समय',
      peakWindow: 'सबसे अधिक स्मॉग समय (अंदर रहें)',
      avgAqiLabel: 'औसत US AQI',
      forecastNote: 'आज के Open-Meteo 24-घंटे के पूर्वानुमान पर आधारित (स्थानीय समय)।',
    },

    plan: {
      title: 'आपकी व्यक्तिगत योजना',
      morning: 'सुबह की दिनचर्या',
      daytime: 'दिन का समय',
      evening: 'शाम का समय',
      indoorHacks: 'कम खर्च वाले इनडोर उपाय',
      sustainable: 'टिकाऊ विकल्प',
      kidElderly: 'बच्चों और बुज़ुर्गों के लिए विशेष सावधानियां',
      aiSummaryTitle: 'आपके आंकड़ों का सरल अर्थ',
      effort: 'प्रयास',
      why: 'यह कैसे मदद करता है',
      directImpactLabel: 'अनुमानित सीधा प्रभाव',
      optionalScenarioBadge: 'वैकल्पिक परिदृश्य',
      viewImpact: 'प्रभाव और टाइमलाइन देखें',
      generateNow: 'योजना बनाएं',
      generating: 'आपकी व्यक्तिगत योजना तैयार हो रही है...',
      fallbackNotice: 'लाइव AI उपलब्ध नहीं — सुरक्षित बिल्ट-इन सुझाव दिखाए जा रहे हैं।',
      low: 'कम प्रयास',
      medium: 'मध्यम प्रयास',
      high: 'अधिक प्रयास',
    },

    impact: {
      title: 'सीधा प्रभाव और टाइमलाइन',
      withoutPlan: 'बिना बदलाव के आपका दिन',
      withPlan: 'इस योजना के साथ आपका दिन',
      saved: 'बचाया गया एक्सपोज़र',
      co2Saved: 'CO₂ बचत',
      dailyLabel: 'प्रति दिन',
      weeklyExposureLabel: 'प्रति सप्ताह (7 दिन)',
      weeklyCo2Label: 'प्रति सप्ताह (5 कार्यदिवस)',
      budgetUsed: 'दैनिक बजट उपयोग',
      perChoiceTitle: 'प्रत्येक विकल्प की बचत (कोड में गणना)',
      timelineTitle: 'योजना के साथ / बिना टाइमलाइन',
      optionalScenarioTag: 'वैकल्पिक परिदृश्य (यदि जोड़ें)',
      choiceTitles: {
        mask: 'यात्रा और बाहर N95 मास्क पहनें',
        outdoorShift: '30 मिनट बाहर से अंदर शिफ्ट करें',
        cooking: 'रसोई वेंटिलेशन सुधारें',
        purifier: 'नींद में HEPA एयर प्यूरिफायर',
        commute: 'मेट्रो अपनाकर उत्सर्जन घटाएं',
      },
      periods: {
        morning: 'सुबह (यात्रा)',
        daytime: 'दिन (काम, बाहर और अंदर शिफ्ट)',
        evening: 'शाम (रसोई और घर)',
        night: 'रात (नींद)',
      },
      assumptions: 'गणना के अनुमान देखें (लगभग मान)',
      assumptionsTitle: 'गणना के अनुमान',
      assumptionsNote:
        'नीचे दिए गए सभी कारक जनसंख्या-औसत अनुमान हैं, सटीक माप नहीं।',
      envTableTitle: 'वातावरण कारक (अनुमान)',
      envHeader: 'वातावरण',
      factorHeader: 'कारक',
      maskTableTitle: 'मास्क फ़िल्ट्रेशन (अनुमान)',
      maskHeader: 'मास्क प्रकार',
      filtrationHeader: 'फ़िल्ट्रेशन',
      co2TableTitle: 'CO₂ प्रति किमी (अनुमान)',
      modeHeader: 'यातायात माध्यम',
      co2Header: 'ग्राम CO₂/किमी',
      cookingTableTitle: 'खाना पकाने से अतिरिक्त PM2.5 (अनुमान)',
      fuelHeader: 'ईंधन',
      pm25AddedHeader: 'अतिरिक्त µg/m³',
      activity: 'गतिविधि',
      hours: 'घंटे',
      concentration: 'प्रभावी PM2.5',
      exposure: 'कुल एक्सपोज़र',
      grams: 'ग्राम CO₂',
      perDay: 'प्रति दिन',
      noData: 'व्यक्तिगत प्रभाव देखने के लिए डैशबोर्ड से अपनी योजना बनाएं।',
      whatIfTitle: 'विकल्प आज़माएं (What-If)',
      whatIfSubtitle: 'अपना लाइव एक्सपोज़र और CO₂ बचत देखने के लिए नीचे विकल्प बदलें।',
      whatIfMaskLabel: 'यात्रा और बाहर मास्क चुनें',
      whatIfShiftLabel: '30 मिनट बाहर से अंदर शिफ्ट करें',
      whatIfVentilateLabel: 'खाना बनाते समय वेंटिलेशन चलाएं',
      whatIfPurifierLabel: 'घर पर HEPA एयर प्यूरिफायर चलाएं',
      whatIfMetroLabel: 'यात्रा को मेट्रो में बदलें',
      whatIfReset: 'डिफ़ॉल्ट पर रीसेट करें',
    },

    community: {
      title: 'समुदाय के साथ साझा करें',
      subtitle: 'परिवार, स्कूल या मोहल्ले के समूहों के लिए एक-टैप शेयर कार्ड।',
      shareCard: 'योजना कार्ड साझा / कॉपी करें',
      copied: 'योजना कार्ड कॉपी हो गया!',
      shareError: 'स्वतः कॉपी नहीं हो सका। ऊपर दिए कार्ड टेक्स्ट को कॉपी करें।',
    },

    chat: {
      title: 'फॉलो-अप सहायक',
      subtitle: 'आपके लाइव AQI और घर की प्रोफ़ाइल पर आधारित।',
      placeholder: 'मास्क, स्कूल यात्रा, खाना पकाने या प्यूरिफायर के बारे में पूछें...',
      send: 'भेजें',
      thinking: 'सोच रहा हूँ...',
      error: 'अभी उत्तर नहीं मिल सका। कृपया पुनः प्रयास करें।',
      greeting:
        'आज की वायु गुणवत्ता या अपनी योजना के बारे में कुछ भी पूछें। हर उत्तर आपके वर्तमान AQI और घर की जानकारी पर आधारित है।',
      quickPrompts: [
        'क्या आज बच्चों का बाहर खेलना सुरक्षित है?',
        'बिना प्यूरिफायर के घर की हवा कैसे साफ रखें?',
        'मेरी यात्रा के लिए कौन सा मास्क बेहतर है?',
      ],
    },

    common: {
      loading: 'लोड हो रहा है...',
      error: 'कुछ गलत हुआ',
      retry: 'पुनः प्रयास करें',
      disclaimer:
        'यह चिकित्सा सलाह नहीं है; सांस लेने में कठिनाई, सीने में दर्द या लगातार खांसी होने पर डॉक्टर से मिलें।',
      approximation: 'सभी एक्सपोज़र और CO₂ आंकड़े अनुमान हैं, सटीक माप नहीं।',
      poweredBy: 'Open-Meteo और Gemini द्वारा संचालित',
    },

    nav: {
      dashboard: 'डैशबोर्ड',
      plan: 'योजना',
      impact: 'प्रभाव',
      community: 'साझा करें',
      chat: 'चैट',
      settings: 'प्रोफ़ाइल बदलें',
    },
  },
} as const;

export type Language = 'en' | 'hi';
export type Translations = (typeof translations)[Language];

/**
 * Get the full localized strings dictionary for the chosen language.
 *
 * @param lang - 'en' or 'hi'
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
      return lang === 'hi'
        ? `${t.masks.n95} (~${pct}% फ़िल्ट्रेशन), ${hours} घंटे यात्रा और बाहर`
        : `${t.masks.n95} (~${pct}% filtration) over ${hours}h commute & outdoors`;
    }
    case 'outdoorShift': {
      const hours = meta.shiftHours ?? 0.5;
      const factor = meta.indoorFactor ?? ENVIRONMENT_FACTORS.indoorsNoPurifier;
      return lang === 'hi'
        ? `${hours} घंटे बाहर (${ENVIRONMENT_FACTORS.outdoors}×) से अंदर (${factor}×) शिफ्ट`
        : `Moving ${hours}h from outdoors (${ENVIRONMENT_FACTORS.outdoors}×) to indoors (${factor}×)`;
    }
    case 'cooking': {
      const fuelLabel = meta.cookingFuel ? t.cooking[meta.cookingFuel] : '';
      const added = Math.round(meta.cookingAdded ?? 0);
      return lang === 'hi'
        ? `एग्जॉस्ट/वेंटिलेशन ${fuelLabel} धुआं (+${added} µg/m³) को ${COOKING_HOURS} घंटे में ~50% कम करता है`
        : `Exhaust/ventilation cuts ${fuelLabel} spike (+${added} µg/m³) by ~50% over ${COOKING_HOURS}h`;
    }
    case 'purifier': {
      const hours = meta.purifierHours ?? 8;
      if (meta.hasPurifier) {
        return lang === 'hi'
          ? `${hours} घंटे की नींद में ${t.environments.indoorsWithPurifier} (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× बनाम ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×)`
          : `${t.environments.indoorsWithPurifier} (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× vs ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×) during ${hours}h sleep`;
      }
      return lang === 'hi'
        ? `वैकल्पिक परिदृश्य: ${hours} घंटे की नींद में HEPA प्यूरिफायर (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× बनाम ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×) जोड़ने पर`
        : `Optional scenario: adding a HEPA purifier (${ENVIRONMENT_FACTORS.indoorsWithPurifier}× vs ${ENVIRONMENT_FACTORS.indoorsNoPurifier}×) for ${hours}h sleep`;
    }
    case 'commute': {
      const mode = meta.commuteMode ?? 'car';
      const modeLabel = t.commute[mode];
      const oneWay = Math.round(meta.oneWayKm ?? 0);
      const roundTrip = Math.round(meta.roundTripKm ?? 0);
      if (choice.co2Saved > 0) {
        return lang === 'hi'
          ? `${oneWay} किमी एक तरफ़, ${roundTrip} किमी आना-जाना: ${modeLabel} (~${CO2_PER_KM[mode]} ग्रा/किमी) से ${t.commute.metro} (~${CO2_PER_KM.metro} ग्रा/किमी) में बदलाव`
          : `Switching ${oneWay} km each way, ${roundTrip} km round trip from ${modeLabel} (~${CO2_PER_KM[mode]}g/km) to ${t.commute.metro} (~${CO2_PER_KM.metro}g/km)`;
      }
      return lang === 'hi'
        ? `${oneWay} किमी एक तरफ़, ${roundTrip} किमी आना-जाना: ${modeLabel} (~${CO2_PER_KM[mode]} ग्राम CO₂/किमी)`
        : `${oneWay} km each way, ${roundTrip} km round trip via ${modeLabel} (~${CO2_PER_KM[mode]}g CO₂/km)`;
    }
  }
}

export default translations;
