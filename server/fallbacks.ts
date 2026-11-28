import { MEDICAL_DISCLAIMER } from '../src/lib/config.js';
import type { ChatResponse, DailyPlan } from '../src/lib/schema.js';
import type { SupportedLanguage } from './prompts.js';

/** Static safe fallback daily plans keyed by UI language. */
export const FALLBACK_PLANS: Record<SupportedLanguage, DailyPlan> = {
  en: {
    morning: [
      {
        action:
          'Check live AQI before morning errands or school drop-off; wear a snug N95 mask outdoors.',
        why: 'Morning winter inversions often trap smog close to the ground, and N95 filtration cuts particle intake.',
        effort: 'low',
      },
      {
        action: 'Delay outdoor exercise until midday or shift workouts indoors.',
        why: 'Deep breathing during exercise increases particle dose significantly.',
        effort: 'low',
      },
    ],
    daytime: [
      {
        action: 'Keep exterior doors and windows closed during peak traffic hours.',
        why: 'Reduces infiltration of outdoor PM2.5 into living spaces.',
        effort: 'low',
      },
      {
        action: 'Use metro or bus instead of personal car/two-wheeler when practical.',
        why: 'Lowers community emissions while avoiding direct roadside exhaust.',
        effort: 'medium',
      },
    ],
    evening: [
      {
        action: 'Run kitchen exhaust or open a window briefly while cooking, then seal again.',
        why: 'Prevents cooking smoke from lingering in bedrooms overnight.',
        effort: 'low',
      },
      {
        action: 'Sleep in the best-sealed room (with HEPA purifier running if available).',
        why: 'Sleep accounts for ~8 hours of your daily budget.',
        effort: 'low',
      },
    ],
    indoorHacks: [
      {
        action: 'Damp-mop floors and wipe surfaces instead of dry sweeping.',
        why: 'Zero-cost habit that traps settled dust instead of kicking it back into the air.',
        effort: 'low',
      },
      {
        action: 'Place rolled damp towels along leaky door and window gaps.',
        why: 'Inexpensive draft seal that slows outdoor smog entry.',
        effort: 'low',
      },
    ],
    sustainableAlternatives: [
      {
        action: 'Combine errands into one metro/bus trip or carpool with neighbors.',
        why: 'Cuts per-person CO2 and tailpipe PM2.5.',
        effort: 'medium',
      },
      {
        action: 'Shift simmer/boil tasks to electric kettle or induction when possible.',
        why: 'Electric cooking produces zero indoor combustion particles.',
        effort: 'medium',
      },
    ],
    kidElderlyPrecautions: [
      {
        action:
          'Keep children’s play indoors and ensure elderly members avoid brisk outdoor walks when AQI > 150.',
        why: 'Children and older adults have higher sensitivity to fine particulate matter.',
        effort: 'low',
      },
    ],
    impactExplanation:
      'These calculated estimates compare your typical routine against wearing an N95 outdoors, trimming peak outdoor time, and venting cooking smoke.',
    disclaimer: MEDICAL_DISCLAIMER,
  },
  hi: {
    morning: [
      {
        action: 'सुबह बाहर निकलने से पहले AQI देखें और बाहर N95 मास्क पहनें।',
        why: 'सर्दियों की सुबह धुंध जमीन के करीब रहती है और N95 मास्क कणों को रोकता है।',
        effort: 'low',
      },
    ],
    daytime: [
      {
        action: 'पीक ट्रैफिक के समय खिड़कियां और दरवाजे बंद रखें।',
        why: 'बाहरी PM2.5 को घर के अंदर आने से रोकता है।',
        effort: 'low',
      },
    ],
    evening: [
      {
        action: 'खाना बनाते समय एग्जॉस्ट फैन चलाएं और रात को कमरा बंद रखें।',
        why: 'रसोई का धुआं कम करता है और नींद के 8 घंटों में हवा साफ रखता है।',
        effort: 'low',
      },
    ],
    indoorHacks: [
      {
        action: 'सूखी झाड़ू की जगह गीला पोंछा लगाएं।',
        why: 'धूल को हवा में उड़ने से रोकने का सबसे सस्ता तरीका।',
        effort: 'low',
      },
      {
        action: 'दरवाजों की दरारों पर गीला तौलिया रखें।',
        why: 'कम खर्च में बाहरी धुएं का प्रवेश कम करता है।',
        effort: 'low',
      },
    ],
    sustainableAlternatives: [
      {
        action: 'व्यक्तिगत वाहन की जगह मेट्रो या बस का उपयोग करें।',
        why: 'CO2 उत्सर्जन और सड़क के प्रदूषण को कम करता है।',
        effort: 'medium',
      },
    ],
    kidElderlyPrecautions: [
      {
        action: 'AQI 150 से अधिक होने पर बच्चों का खेल और बुज़ुर्गों की सैर घर के अंदर रखें।',
        why: 'बच्चों और बुज़ुर्गों पर बारीक कणों का असर अधिक होता है।',
        effort: 'low',
      },
    ],
    impactExplanation:
      'ये गणना किए गए अनुमान आपकी सामान्य दिनचर्या की तुलना मास्क, कम बाहरी समय और रसोई वेंटिलेशन से करते हैं।',
    disclaimer:
      'यह चिकित्सा सलाह नहीं है; सांस लेने में कठिनाई या लगातार खांसी जैसे लक्षणों के लिए डॉक्टर से मिलें।',
  },
  ta: {
    morning: [
      {
        action: 'காலை வெளியே செல்வதற்கு முன் AQI சரிபார்த்து N95 மாஸ்க் அணியுங்கள்.',
        why: 'காலைப் பொழுதில் மாசு நிலத்திற்கு அருகில் இருக்கும்; N95 மாஸ்க் துகள்களைத் தடுக்கிறது.',
        effort: 'low',
      },
    ],
    daytime: [
      {
        action: 'அதிக போக்குவரத்து நேரங்களில் கதவு மற்றும் ஜன்னல்களை மூடி வைக்கவும்.',
        why: 'வெளிப்புற PM2.5 வீட்டிற்குள் நுழைவதைக் குறைக்கிறது.',
        effort: 'low',
      },
    ],
    evening: [
      {
        action: 'சமைக்கும் போது காற்றோட்ட விசிறியை இயக்கி, இரவில் படுக்கையறையை மூடி வைக்கவும்.',
        why: 'சமையல் புகையைக் குறைத்து தூங்கும் 8 மணி நேரத்தில் காற்றை சுத்தமாக வைத்திருக்கும்.',
        effort: 'low',
      },
    ],
    indoorHacks: [
      {
        action: 'உலர் துடைப்பத்திற்கு பதிலாக ஈரத் துணியால் தரையைத் துடைக்கவும்.',
        why: 'தூசி மீண்டும் காற்றில் பறப்பதைத் தடுக்கும் குறைந்த செலவு வழி.',
        effort: 'low',
      },
      {
        action: 'கதவு இடைவெளிகளில் ஈரத் துண்டை வைக்கவும்.',
        why: 'வெளிப்புறப் புகை உள்ளே வருவதை மெதுவாக்கும் எளிய வழி.',
        effort: 'low',
      },
    ],
    sustainableAlternatives: [
      {
        action: 'தனிப்பட்ட வாகனத்திற்கு பதிலாக மெட்ரோ அல்லது பேருந்தைப் பயன்படுத்துங்கள்.',
        why: 'CO2 மற்றும் சாலை மாசை குறைக்கிறது.',
        effort: 'medium',
      },
    ],
    kidElderlyPrecautions: [
      {
        action: 'AQI 150-க்கு மேல் இருக்கும்போது குழந்தைகள் மற்றும் முதியவர்கள் உள்ளேயே இருக்கவும்.',
        why: 'குழந்தைகளும் முதியவர்களும் நுண்ணிய மாசு துகள்களால் அதிகம் பாதிக்கப்படுவார்கள்.',
        effort: 'low',
      },
    ],
    impactExplanation:
      'இந்தக் கணக்கீடுகள் N95 மாஸ்க், குறைந்த வெளிப்புற நேரம் மற்றும் சமையலறை காற்றோட்டத்துடன் உங்கள் வழக்கமான நாளை ஒப்பிடுகின்றன.',
    disclaimer:
      'இது மருத்துவ ஆலோசனை அல்ல; மூச்சுத்திணறல் அல்லது தொடர் இருமல் போன்ற அறிகுறிகளுக்கு மருத்துவரை அணுகவும்.',
  },
};

/** Safe fallback chat responses keyed by UI language. */
export const CHAT_FALLBACKS: Record<SupportedLanguage, ChatResponse> = {
  en: {
    message:
      'I could not reach the AI service right now. When AQI is elevated, wear a snug N95 mask outdoors and keep windows closed. (Not medical advice; see a doctor for symptoms.)',
    suggestions: ['Which mask should I wear?', 'How do I improve indoor air?'],
  },
  hi: {
    message:
      'क्षमा करें, अभी उत्तर प्राप्त नहीं हो सका। यदि AQI अधिक है तो बाहर N95 मास्क पहनें और खिड़कियां बंद रखें। (यह चिकित्सा सलाह नहीं है; लक्षणों के लिए डॉक्टर से मिलें।)',
    suggestions: ['कौन सा मास्क पहनें?', 'घर की हवा कैसे साफ रखें?'],
  },
  ta: {
    message:
      'மன்னிக்கவும், இப்போது AI சேவையை அணுக முடியவில்லை. AQI அதிகமாக இருக்கும்போது வெளியே N95 மாஸ்க் அணிந்து ஜன்னல்களை மூடி வைக்கவும். (இது மருத்துவ ஆலோசனை அல்ல; அறிகுறிகளுக்கு மருத்துவரை அணுகவும்.)',
    suggestions: ['எந்த மாஸ்க் அணிய வேண்டும்?', 'வீட்டுக் காற்றை எப்படி சுத்தமாக வைப்பது?'],
  },
};
