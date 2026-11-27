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
      cityPlaceholder: 'Type your city name (e.g. Delhi, Chennai, Lahore)...',
      quickCitiesLabel: 'Quick presets (live AQI):',
      cityHint: 'Please select a city from the autocomplete suggestions or quick presets.',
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
      clearCity: 'Clear city',
      saveAndView: 'Save & View Dashboard',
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
      memberRiskTitle: 'Member Risk Split (Today’s Baseline)',
      memberRiskSubtitle: 'Comparing today’s baseline exposure against each group’s allowance:',
      memberGroups: {
        adults: 'Adults',
        children: 'Children',
        elderly: 'Elderly',
      },
      viewPlan: 'Build My Daily Plan',
      refresh: 'Refresh AQI',
      refreshing: 'Refreshing AQI data...',
      lastUpdated: 'Reading time',
      location: 'Location',
      changeCity: 'Change city',
      cancelChangeCity: 'Cancel',
      statusSafe: 'Well within safe limits',
      statusModerate: 'Moderate — room for improvement',
      statusNearLimit: 'Near your daily limit — take precautions',
      statusOver: 'Over budget — reduce exposure urgently',
      forecastTitle: 'Today’s 24-Hour Air Windows',
      hourlyChartTitle: '24-Hour US AQI Trend (Hourly)',
      bestWindow: 'Cleanest outdoor window',
      peakWindow: 'Peak smog window (stay indoors)',
      avgAqiLabel: 'Avg US AQI',
      forecastNote: 'From today’s Open-Meteo 24h hourly forecast (local time).',
      cityMapTitle: 'City Location Map',
      showMap: 'Show Map',
      hideMap: 'Hide Map',
      openOsmLink: 'Open in OpenStreetMap',
      clarityTitle: 'Air Clarity Comparison (Visual)',
      claritySubtitle: 'Approximate particulate haze: ambient outdoor air vs. N95 / purifier protection.',
      clarityOutdoorLabel: 'Outdoor Air',
      clarityProtectedLabel: 'With N95 / Purifier',
    },

    guide: {
      title: 'What do AQI, PM2.5 & these signs mean?',
      subtitle: 'Quick beginner guide to every number and icon on your screen.',
      show: 'Show Guide',
      hide: 'Hide Guide',
      metricsHeading: 'Key Numbers & Units',
      metrics: [
        {
          term: 'US AQI (0–500)',
          meaning:
            'Overall outdoor air pollution score. Lower is cleaner; higher means more health risk.',
        },
        {
          term: 'PM2.5 (µg/m³)',
          meaning:
            'Tiny smoke & dust particles (<2.5 µm) that travel deep into lungs and blood. WHO 24h guideline is 15 µg/m³.',
        },
        {
          term: 'Daily Budget (µg·h/m³)',
          meaning:
            'Your household’s 24-hour safe PM2.5 allowance (360 for adults; lower if children or elderly live at home).',
        },
        {
          term: 'CO₂ Saved (g / kg)',
          meaning:
            'Tailpipe carbon emissions avoided by shifting to cleaner commutes like metro, bus, cycling, or walking.',
        },
      ],
      signsHeading: 'What Each AQI Sign & Color Means',
      signs: {
        Good: 'Clean air — safe for everyone outdoors.',
        Moderate: 'Acceptable air; unusually sensitive people should pay attention.',
        'Unhealthy for Sensitive Groups':
          'Children, elderly, and people with asthma or heart issues should cut outdoor effort or wear a mask.',
        Unhealthy:
          'Health effects can affect anyone; wear a fitted N95 outdoors and move exercise inside.',
        'Very Unhealthy':
          'Heavy smog alert — avoid outdoor activity and keep doors and windows sealed.',
        Hazardous: 'Emergency pollution level — stay indoors with clean or filtered air.',
      },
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
      downloadPng: 'Download PNG Card',
      downloaded: 'PNG card downloaded!',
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
      cityPlaceholder: 'शहर का नाम लिखें (जैसे Delhi, Chennai, Lucknow)...',
      quickCitiesLabel: 'त्वरित शहर चुनें (लाइव AQI):',
      cityHint: 'कृपया सुझाव सूची में से शहर चुनें या त्वरित बटन दबाएं।',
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
      clearCity: 'शहर हटाएं',
      saveAndView: 'सहेजें और डैशबोर्ड देखें',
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
      memberRiskTitle: 'सदस्य जोखिम विभाजन (आज का आधार)',
      memberRiskSubtitle: 'प्रत्येक समूह के बजट से आज के आधार एक्सपोज़र की तुलना:',
      memberGroups: {
        adults: 'वयस्क',
        children: 'बच्चे',
        elderly: 'बुज़ुर्ग',
      },
      viewPlan: 'मेरी दैनिक योजना बनाएं',
      refresh: 'AQI रिफ्रेश करें',
      refreshing: 'AQI डेटा लोड हो रहा है...',
      lastUpdated: 'रीडिंग समय',
      location: 'स्थान',
      changeCity: 'शहर बदलें',
      cancelChangeCity: 'रद्द करें',
      statusSafe: 'सुरक्षित सीमा के भीतर',
      statusModerate: 'मध्यम — सुधार की गुंजाइश',
      statusNearLimit: 'दैनिक सीमा के करीब — सावधानी बरतें',
      statusOver: 'बजट से अधिक — तुरंत एक्सपोज़र कम करें',
      forecastTitle: 'आज के 24-घंटे के एयर विंडो',
      hourlyChartTitle: '24-घंटे US AQI रुझान (प्रति घंटा)',
      bestWindow: 'बाहर जाने का सबसे साफ समय',
      peakWindow: 'सबसे अधिक स्मॉग समय (अंदर रहें)',
      avgAqiLabel: 'औसत US AQI',
      forecastNote: 'आज के Open-Meteo 24-घंटे के पूर्वानुमान पर आधारित (स्थानीय समय)।',
      cityMapTitle: 'शहर का नक्शा',
      showMap: 'नक्शा दिखाएं',
      hideMap: 'नक्शा छिपाएं',
      openOsmLink: 'OpenStreetMap में खोलें',
      clarityTitle: 'हवा की स्पष्टता तुलना (दृश्य)',
      claritySubtitle: 'लगभग कण धुंध: बाहरी हवा बनाम N95 / प्यूरिफायर सुरक्षा।',
      clarityOutdoorLabel: 'बाहरी हवा',
      clarityProtectedLabel: 'N95 / प्यूरिफायर के साथ',
    },

    guide: {
      title: 'AQI, PM2.5 और इन संकेतों का क्या अर्थ है?',
      subtitle: 'स्क्रीन पर दिखने वाले हर नंबर और आइकन की सरल मार्गदर्शिका।',
      show: 'गाइड दिखाएं',
      hide: 'गाइड छिपाएं',
      metricsHeading: 'मुख्य नंबर और इकाइयाँ',
      metrics: [
        {
          term: 'US AQI (0–500)',
          meaning:
            'बाहरी हवा में प्रदूषण का कुल स्कोर। जितना कम, हवा उतनी साफ; जितना अधिक, स्वास्थ्य जोखिम उतना ज़्यादा।',
        },
        {
          term: 'PM2.5 (µg/m³)',
          meaning:
            'बेहद महीन धुएं और धूल के कण (<2.5 µm) जो फेफड़ों व खून में पहुँच सकते हैं। WHO 24-घंटे की सीमा 15 µg/m³ है।',
        },
        {
          term: 'दैनिक बजट (µg·h/m³)',
          meaning:
            '24 घंटे में सुरक्षित PM2.5 की कुल सीमा (वयस्कों के लिए 360; बच्चों या बुज़ुर्गों होने पर कम)।',
        },
        {
          term: 'CO₂ बचत (ग्रा / किग्रा)',
          meaning:
            'मेट्रो, बस, साइकिल या पैदल जैसे साफ सफ़र से बचाया गया वाहन कार्बन उत्सर्जन।',
        },
      ],
      signsHeading: 'प्रत्येक AQI संकेत और रंग का अर्थ',
      signs: {
        Good: 'साफ हवा — सभी के बाहर जाने के लिए सुरक्षित।',
        Moderate: 'ठीक-ठाक हवा; अधिक संवेदनशील लोगों को सावधानी रखनी चाहिए।',
        'Unhealthy for Sensitive Groups':
          'बच्चों, बुज़ुर्गों और अस्थमा/हृदय रोगियों को बाहर कम समय बिताना चाहिए या मास्क पहनना चाहिए।',
        Unhealthy:
          'हर किसी पर असर हो सकता है; बाहर N95 मास्क पहनें और व्यायाम घर के अंदर करें।',
        'Very Unhealthy':
          'गंभीर स्मॉग चेतावनी — बाहर न निकलें और खिड़की-दरवाज़े बंद रखें।',
        Hazardous: 'आपातकालीन प्रदूषण स्तर — साफ या फ़िल्टर की गई हवा के साथ घर के अंदर रहें।',
      },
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
      downloadPng: 'PNG कार्ड डाउनलोड करें',
      downloaded: 'PNG कार्ड डाउनलोड हो गया!',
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
  ta: {
    appName: 'ஸ்மாக் பட்ஜெட்',
    tagline: 'தனிப்பயன் தினசரி காற்று வெளிப்பாடு திட்டத்துடன் மாசை எதிர்கொள்ளுங்கள்',
    skipToContent: 'முதன்மை உள்ளடக்கத்திற்குச் செல்லவும்',

    onboarding: {
      welcome: 'ஸ்மாக் பட்ஜெட்டிற்கு வரவேற்கிறோம்',
      subtitle: 'தனிப்பயன் திட்டத்தைப் பெற 5 எளிய படிகளில் உங்கள் விவரங்களைத் தேர்ந்தெடுக்கவும்.',
      cityLabel: 'உங்கள் நகரம்',
      cityPlaceholder: 'நகரத்தின் பெயரை உள்ளிடவும் (எ.கா. Chennai, Delhi)...',
      quickCitiesLabel: 'விரைவு நகரங்கள் (நேரலை AQI):',
      cityHint: 'பட்டியலிலிருந்து நகரத்தைத் தேர்வு செய்யவும் அல்லது விரைவு நகரத்தை அழுத்தவும்.',
      householdLabel: 'குடும்ப உறுப்பினர்கள்',
      adults: 'பெரியவர்கள்',
      children: 'குழந்தைகள் (14க்கு கீழ்)',
      elderly: 'முதியவர்கள் (65+)',
      commuteLabel: 'முதன்மை பயண முறை',
      commuteDistance: 'ஒரு வழி தூரம் (கி.மீ)',
      purifierLabel: 'வீட்டில் ஏர் ப்யூரிஃபையர் உள்ளதா?',
      yes: 'ஆம், உள்ளது',
      no: 'இல்லை',
      cookingLabel: 'சமையல் எரிபொருள்',
      languageLabel: 'விருப்பமான மொழி',
      next: 'அடுத்து',
      back: 'பின்னால்',
      getMyPlan: 'என் திட்டத்தை உருவாக்கு',
      step: 'படி',
      of: 'இல்',
      searchingCities: 'நகரங்கள் தேடப்படுகின்றன...',
      noCitiesFound: 'நகரம் கிடைக்கவில்லை. வேறு எழுத்துக்கூட்டலை முயற்சிக்கவும்.',
      clearCity: 'நகரத்தை அழி',
      saveAndView: 'சேமித்து டாஷ்போர்டுக்குச் செல்',
    },

    commute: {
      walk: 'நடை',
      cycle: 'சைக்கிள்',
      metro: 'மெட்ரோ / ரயில்',
      bus: 'பேருந்து',
      twoWheeler: 'இருசக்கர வாகனம்',
      car: 'கார்',
      auto: 'ஆட்டோ',
    },

    cooking: {
      lpg: 'எல்பிஜி சிலிண்டர்',
      electric: 'மின்சாரம் / இண்டக்ஷன்',
      biomass: 'விறகு / உயிரி எரிபொருள்',
      piped_gas: 'குழாய் இயற்கை எரிவாயு',
    },

    environments: {
      outdoors: 'வெளிப்புறம் (நேரடி காற்று)',
      vehicle: 'மூடிய காருக்குள்',
      indoorsNoPurifier: 'ப்யூரிஃபையர் இல்லாமல் வீட்டிற்குள்',
      indoorsWithPurifier: 'HEPA ப்யூரிஃபையருடன் வீட்டிற்குள்',
    },

    masks: {
      none: 'மாஸ்க் இல்லை',
      cloth: 'துணி மாஸ்க்',
      surgical: 'சர்ஜிக்கல் மாஸ்க்',
      n95: 'N95 முகக்கவசம்',
    },

    activities: {
      sleep: 'தூக்கம்',
      commute: 'பயணம்',
      commuteMasked: 'பயணம் (N95 மாஸ்க்குடன்)',
      outdoorActivities: 'வெளிப்புற செயல்பாடுகள்',
      outdoorActivitiesMasked: 'வெளிப்புற செயல்பாடுகள் (N95 மாஸ்க்குடன்)',
      movedIndoors: 'வீட்டிற்குள் மாற்றப்பட்ட நேரம்',
      workIndoors: 'வேலை / பள்ளி (உள்ளே)',
      cooking: 'சமையல்',
      cookingVentilated: 'சமையல் (காற்றோட்டத்துடன்)',
      homeOther: 'வீடு (பிற உள் நேரம்)',
    },

    dashboard: {
      title: 'தற்போதைய காற்றுத் தரம்',
      aqi: 'US AQI',
      pm25: 'PM2.5',
      ugm3: 'µg/m³',
      scale: 'பயன்படுத்தப்படும் அளவுகோல்: US EPA AQI (0–500)',
      scaleReferenceTitle: 'US EPA AQI அளவுகோல் குறிப்பு',
      budget: 'தினசரி வெளிப்பாடு பட்ஜெட்',
      budgetFormula:
        'WHO 24 மணி நேர வழிகாட்டுதல் (15 µg/m³ × 24h = 360 µg·h/m³) அடிப்படையில் குழந்தை/முதியவர்களுக்கு சரிசெய்யப்பட்டது.',
      budgetUnit: 'µg·h/m³',
      budgetUsed: 'தினசரி பட்ஜெட் பயன்பாடு (மாற்றமின்றி)',
      memberRiskTitle: 'உறுப்பினர் ஆபத்து பிரிவு (இன்றைய அடிப்படை)',
      memberRiskSubtitle: 'ஒவ்வொரு குழுவின் வரம்புடன் இன்றைய வெளிப்பாட்டை ஒப்பிடுக:',
      memberGroups: {
        adults: 'பெரியவர்கள்',
        children: 'குழந்தைகள்',
        elderly: 'முதியவர்கள்',
      },
      viewPlan: 'என் தினசரி திட்டத்தை உருவாக்கு',
      refresh: 'AQI புதுப்பி',
      refreshing: 'AQI தரவு ஏற்றப்படுகிறது...',
      lastUpdated: 'அளவீடு நேரம்',
      location: 'இடம்',
      changeCity: 'நகரத்தை மாற்று',
      cancelChangeCity: 'ரத்து செய்',
      statusSafe: 'பாதுகாப்பான வரம்பிற்குள் உள்ளது',
      statusModerate: 'மிதமானது — மேம்படுத்த வாய்ப்புள்ளது',
      statusNearLimit: 'தினசரி வரம்பிற்கு அருகில் — கவனமாக இருங்கள்',
      statusOver: 'பட்ஜெட்டை தாண்டியது — உடனடியாக வெளிப்பாட்டைக் குறைக்கவும்',
      forecastTitle: 'இன்றைய 24-மணி நேர காற்று நிலை',
      hourlyChartTitle: '24-மணி நேர US AQI போக்கு (மணிநேரத்திற்கு)',
      bestWindow: 'வெளியே செல்ல சிறந்த நேரம்',
      peakWindow: 'அதிக மாசு நேரம் (உள்ளே இருக்கவும்)',
      avgAqiLabel: 'சராசரி US AQI',
      forecastNote: 'இன்றைய Open-Meteo 24-மணி நேர கணிப்பிலிருந்து (உள்ளூர் நேரம்).',
      cityMapTitle: 'நகரத்தின் வரைபடம்',
      showMap: 'வரைபடம் காட்டு',
      hideMap: 'வரைபடம் மறை',
      openOsmLink: 'OpenStreetMap-இல் திற',
      clarityTitle: 'காற்றுத் தெளிவு ஒப்பீடு (காட்சி)',
      claritySubtitle: 'தோராய புகை அளவு: வெளிப்புறக் காற்று மற்றும் N95 / ப்யூரிஃபையர் பாதுகாப்பு.',
      clarityOutdoorLabel: 'வெளிப்புறக் காற்று',
      clarityProtectedLabel: 'N95 / ப்யூரிஃபையருடன்',
    },

    guide: {
      title: 'AQI, PM2.5 மற்றும் இந்த குறியீடுகள் என்றால் என்ன?',
      subtitle: 'திரையில் உள்ள எண்கள் மற்றும் சின்னங்களுக்கான எளிய விளக்கம்.',
      show: 'விளக்கம் காட்டு',
      hide: 'விளக்கம் மறை',
      metricsHeading: 'முக்கிய எண்கள் & அலகுகள்',
      metrics: [
        {
          term: 'US AQI (0–500)',
          meaning:
            'வெளிப்புறக் காற்று மாசின் ஒட்டுமொத்த மதிப்பெண். குறைந்தால் சுத்தமான காற்று; உயர்ந்தால் ஆபத்து அதிகம்.',
        },
        {
          term: 'PM2.5 (µg/m³)',
          meaning:
            'நுரையீரல் மற்றும் இரத்தத்தில் ஊடுருவும் மிக நுண்ணிய தூசு/புகை துகள்கள் (<2.5 µm). WHO 24-மணி வரம்பு 15 µg/m³.',
        },
        {
          term: 'தினசரி பட்ஜெட் (µg·h/m³)',
          meaning:
            '24 மணி நேரத்தில் பாதுகாப்பான PM2.5 அளவு (பெரியவர்களுக்கு 360; குழந்தைகள்/முதியவர்களுக்கு குறைவு).',
        },
        {
          term: 'CO₂ சேமிப்பு (கி / கிலோ)',
          meaning:
            'மெட்ரோ, பேருந்து, சைக்கிள் அல்லது நடை போன்ற தூய பயணத்தால் தவிர்க்கப்பட்ட கார்பன் உமிழ்வு.',
        },
      ],
      signsHeading: 'ஒவ்வொரு AQI குறியீடு மற்றும் நிறத்தின் பொருள்',
      signs: {
        Good: 'சுத்தமான காற்று — அனைவரும் வெளியே செல்ல பாதுகாப்பானது.',
        Moderate: 'ஏற்கத்தக்க காற்று; அதிக உணர்திறன் கொண்டவர்கள் கவனமாக இருக்க வேண்டும்.',
        'Unhealthy for Sensitive Groups':
          'குழந்தைகள், முதியவர்கள் மற்றும் ஆஸ்துமா உள்ளவர்கள் வெளிப்புற நேரத்தைக் குறைக்கவும் அல்லது மாஸ்க் அணியவும்.',
        Unhealthy:
          'அனைவரையும் பாதிக்கலாம்; வெளியே N95 மாஸ்க் அணிந்து உடற்பயிற்சியை உள்ளே செய்யவும்.',
        'Very Unhealthy':
          'கடுமையான புகைப்பனி எச்சரிக்கை — வெளியே செல்ல வேண்டாம்; ஜன்னல்களை மூடி வைக்கவும்.',
        Hazardous: 'அவசர மாசு நிலை — சுத்தமான/வடிகட்டிய காற்றுடன் வீட்டிற்குள் இருக்கவும்.',
      },
    },

    plan: {
      title: 'உங்கள் தனிப்பயன் திட்டம்',
      morning: 'காலை நடைமுறை',
      daytime: 'பகல் நேரம்',
      evening: 'மாலை நேரம்',
      indoorHacks: 'குறைந்த செலவு உள் காற்று வழிகள்',
      sustainable: 'நிலையான மாற்று வழிகள்',
      kidElderly: 'குழந்தைகள் & முதியோருக்கான சிறப்பு கவனம்',
      aiSummaryTitle: 'உங்கள் எண்களின் எளிய விளக்கம்',
      effort: 'முயற்சி',
      why: 'ஏன் உதவுகிறது',
      directImpactLabel: 'மதிப்பிடப்பட்ட நேரடி தாக்கம்',
      optionalScenarioBadge: 'விருப்பத் தேர்வு',
      viewImpact: 'தாக்கம் & காலவரிசையைப் பார்',
      generateNow: 'திட்டத்தை உருவாக்கு',
      generating: 'உங்கள் திட்டம் உருவாக்கப்படுகிறது...',
      fallbackNotice: 'நேரலை AI கிடைக்கவில்லை — பாதுகாப்பான பரிந்துரைகள் காட்டப்படுகின்றன.',
      low: 'குறைந்த முயற்சி',
      medium: 'நடுத்தர முயற்சி',
      high: 'அதிக முயற்சி',
    },

    impact: {
      title: 'நேரடி தாக்கம் & காலவரிசை',
      withoutPlan: 'மாற்றங்கள் இல்லாமல் உங்கள் நாள்',
      withPlan: 'இந்தத் திட்டத்துடன் உங்கள் நாள்',
      saved: 'சேமிக்கப்பட்ட வெளிப்பாடு',
      co2Saved: 'CO₂ சேமிப்பு',
      dailyLabel: 'ஒரு நாளுக்கு',
      weeklyExposureLabel: 'ஒரு வாரத்திற்கு (7 நாட்கள்)',
      weeklyCo2Label: 'ஒரு வாரத்திற்கு (5 பயண நாட்கள்)',
      budgetUsed: 'தினசரி பட்ஜெட் பயன்பாடு',
      perChoiceTitle: 'ஒவ்வொரு தேர்வின் சேமிப்பு (குறியீட்டில் கணக்கீடு)',
      timelineTitle: 'திட்டத்துடன் / இல்லாமல் காலவரிசை',
      optionalScenarioTag: 'விருப்பத் தேர்வு (சேர்த்தால்)',
      choiceTitles: {
        mask: 'பயணம் மற்றும் வெளியே N95 மாஸ்க் அணியவும்',
        outdoorShift: '30 நிமிட வெளிப்புற நேரத்தை உள்ளே மாற்றவும்',
        cooking: 'சமையலறை காற்றோட்டத்தை மேம்படுத்தவும்',
        purifier: 'தூக்கத்தில் HEPA ஏர் ப்யூரிஃபையர்',
        commute: 'மெட்ரோ பயணத்திற்கு மாறி மாசை குறைக்கவும்',
      },
      periods: {
        morning: 'காலை (பயணம்)',
        daytime: 'பகல் (வேலை, வெளி & உள் மாற்றம்)',
        evening: 'மாலை (சமையல் & வீடு)',
        night: 'இரவு (தூக்கம்)',
      },
      assumptions: 'கணக்கீட்டு அனுமானங்களைப் பார் (தோராய மதிப்புகள்)',
      assumptionsTitle: 'கணக்கீட்டு அனுமானங்கள்',
      assumptionsNote:
        'கீழே உள்ள காரணிகள் அனைத்தும் சராசரி தோராய மதிப்புகள்; நேரடி அளவீடுகள் அல்ல.',
      envTableTitle: 'சுற்றுச்சூழல் காரணிகள் (தோராயம்)',
      envHeader: 'சுற்றுச்சூழல்',
      factorHeader: 'காரணி',
      maskTableTitle: 'மாஸ்க் வடிகட்டுதல் (தோராயம்)',
      maskHeader: 'மாஸ்க் வகை',
      filtrationHeader: 'வடிகட்டுதல்',
      co2TableTitle: 'கி.மீ-க்கு CO₂ (தோராயம்)',
      modeHeader: 'பயண முறை',
      co2Header: 'கிராம் CO₂/கி.மீ',
      cookingTableTitle: 'சமையல் PM2.5 சேர்க்கை (தோராயம்)',
      fuelHeader: 'எரிபொருள்',
      pm25AddedHeader: 'கூடுதல் µg/m³',
      activity: 'செயல்பாடு',
      hours: 'மணி',
      concentration: 'பயனுள்ள PM2.5',
      exposure: 'மொத்த வெளிப்பாடு',
      grams: 'கிராம் CO₂',
      perDay: 'ஒரு நாளுக்கு',
      noData: 'உங்கள் தாக்கத்தைப் பார்க்க டாஷ்போர்டில் திட்டத்தை உருவாக்கவும்.',
      whatIfTitle: 'மாற்றுத் தேர்வுகளை சோதிக்கவும் (What-If)',
      whatIfSubtitle: 'நேரலை சேமிப்பைப் பார்க்க கீழே உள்ள தேர்வுகளை மாற்றவும்.',
      whatIfMaskLabel: 'பயணம் & வெளிப்புற மாஸ்க்',
      whatIfShiftLabel: '30 நிமிடம் வெளியே இருந்து உள்ளே மாற்றவும்',
      whatIfVentilateLabel: 'சமைக்கும் போது காற்றோட்டத்தை இயக்கவும்',
      whatIfPurifierLabel: 'வீட்டில் HEPA ப்யூரிஃபையர் இயக்கவும்',
      whatIfMetroLabel: 'மெட்ரோவுக்கு மாறவும்',
      whatIfReset: 'இயல்புநிலைக்கு மீட்டமை',
    },

    community: {
      title: 'சமூகத்துடன் பகிரவும்',
      subtitle: 'குடும்பம், பள்ளி அல்லது அண்டை வீட்டார் குழுக்களுக்கான ஒரு-தட்டல் அட்டை.',
      shareCard: 'திட்ட அட்டையைப் பகிர் / நகலெடு',
      downloadPng: 'PNG அட்டையைப் பதிவிறக்கு',
      downloaded: 'PNG அட்டை பதிவிறக்கப்பட்டது!',
      copied: 'திட்ட அட்டை நகலெடுக்கப்பட்டது!',
      shareError: 'தானாக நகலெடுக்க முடியவில்லை. மேலுள்ள உரையை நகலெடுக்கவும்.',
    },

    chat: {
      title: 'தொடர் உதவியாளர்',
      subtitle: 'உங்கள் நேரலை AQI மற்றும் குடும்ப விவரங்களின் அடிப்படையில்.',
      placeholder: 'மாஸ்க், பள்ளி பயணம், சமையல் அல்லது ப்யூரிஃபையர் பற்றி கேளுங்கள்...',
      send: 'அனுப்பு',
      thinking: 'சிந்திக்கிறது...',
      error: 'தற்போது பதில் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
      greeting:
        'இன்றைய காற்றுத் தரம் அல்லது உங்கள் திட்டம் பற்றி எதையும் கேளுங்கள். எல்லா பதில்களும் உங்கள் நேரலை AQI மற்றும் குடும்ப பட்ஜெட்டை அடிப்படையாகக் கொண்டவை.',
      quickPrompts: [
        'இன்று குழந்தைகள் வெளியே விளையாடுவது பாதுகாப்பானதா?',
        'ப்யூரிஃபையர் இல்லாமல் வீட்டுக் காற்றை எப்படி சுத்தமாக வைப்பது?',
        'என் பயணத்திற்கு எந்த மாஸ்க் சிறந்தது?',
      ],
    },

    common: {
      loading: 'ஏற்றுகிறது...',
      error: 'ஏதோ தவறு நடந்தது',
      retry: 'மீண்டும் முயற்சிக்கவும்',
      disclaimer:
        'இது மருத்துவ ஆலோசனை அல்ல; மூச்சுத்திணறல், நெஞ்சு வலி அல்லது தொடர் இருமல் போன்ற அறிகுறிகளுக்கு மருத்துவரை அணுகவும்.',
      approximation: 'அனைத்து வெளிப்பாடு மற்றும் CO₂ எண்களும் தோராய மதிப்புகள், அளவீடுகள் அல்ல.',
      poweredBy: 'Open-Meteo நேரலை AQI • Gemini வழிகாட்டுதல்',
    },

    nav: {
      dashboard: 'டாஷ்போர்டு',
      plan: 'திட்டம்',
      impact: 'தாக்கம்',
      community: 'பகிர்',
      chat: 'உரையாடல்',
      settings: 'சுயவிவரம் மாற்று',
    },
  },
} as const;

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
