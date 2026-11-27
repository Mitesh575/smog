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

    dashboard: {
      title: 'Air Quality Now',
      aqi: 'US AQI',
      pm25: 'PM2.5',
      ugm3: 'µg/m³',
      scale: 'Scale used: US EPA AQI (0–500)',
      scaleReferenceTitle: 'US EPA AQI Scale Reference',
      budget: 'Daily Exposure Budget',
      budgetFormula: 'Based on WHO 24h guideline (15 µg/m³ × 24h = 360 µg·h/m³), adjusted for children/elderly.',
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
      budgetUsed: 'of daily budget used',
      perChoiceTitle: 'Per-Choice Savings (Calculated in Code)',
      timelineTitle: 'With / Without Plan Timeline',
      choiceTitles: {
        mask: 'Wear N95 Mask Outdoors',
        outdoorShift: 'Shift 30 min Outdoors to Indoors',
        cooking: 'Improve Kitchen Ventilation',
        purifier: 'HEPA Air Purifier During Sleep',
        commute: 'Switch High-Emission Commute to Metro',
      },
      periods: {
        morning: 'Morning (Commute)',
        daytime: 'Daytime (Work & Outdoors)',
        evening: 'Evening (Cooking & Home)',
        night: 'Night (Sleep)',
      },
      assumptions: 'View Calculation Assumptions (Approximations)',
      assumptionsTitle: 'Calculation Assumptions',
      assumptionsNote:
        'All factors below are population-average approximations, not measurements for your home, mask fit, or vehicle.',
      activity: 'Activity',
      hours: 'Hours',
      concentration: 'Effective PM2.5',
      exposure: 'Total Exposure',
      grams: 'g CO₂',
      perDay: 'per day',
      noData: 'Open your Dashboard and build a plan to see your personalized impact.',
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

    dashboard: {
      title: 'अभी वायु गुणवत्ता',
      aqi: 'US AQI',
      pm25: 'PM2.5',
      ugm3: 'µg/m³',
      scale: 'प्रयुक्त पैमाना: US EPA AQI (0–500)',
      scaleReferenceTitle: 'US EPA AQI स्केल संदर्भ',
      budget: 'दैनिक एक्सपोज़र बजट',
      budgetFormula: 'WHO 24 घंटे दिशानिर्देश (15 µg/m³ × 24h = 360 µg·h/m³) पर आधारित, बच्चों/बुज़ुर्गों के लिए समायोजित।',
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
      budgetUsed: 'दैनिक बजट उपयोग',
      perChoiceTitle: 'प्रत्येक विकल्प की बचत (कोड में गणना)',
      timelineTitle: 'योजना के साथ / बिना टाइमलाइन',
      choiceTitles: {
        mask: 'बाहर N95 मास्क पहनें',
        outdoorShift: '30 मिनट बाहर से अंदर शिफ्ट करें',
        cooking: 'रसोई वेंटिलेशन सुधारें',
        purifier: 'नींद में HEPA एयर प्यूरिफायर',
        commute: 'मेट्रो अपनाकर उत्सर्जन घटाएं',
      },
      periods: {
        morning: 'सुबह (यात्रा)',
        daytime: 'दिन (काम और बाहर)',
        evening: 'शाम (रसोई और घर)',
        night: 'रात (नींद)',
      },
      assumptions: 'गणना के अनुमान देखें (लगभग मान)',
      assumptionsTitle: 'गणना के अनुमान',
      assumptionsNote:
        'नीचे दिए गए सभी कारक जनसंख्या-औसत अनुमान हैं, सटीक माप नहीं।',
      activity: 'गतिविधि',
      hours: 'घंटे',
      concentration: 'प्रभावी PM2.5',
      exposure: 'कुल एक्सपोज़र',
      grams: 'ग्राम CO₂',
      perDay: 'प्रति दिन',
      noData: 'व्यक्तिगत प्रभाव देखने के लिए डैशबोर्ड से अपनी योजना बनाएं।',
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

export default translations;
