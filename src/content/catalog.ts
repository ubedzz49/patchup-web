// labels for the ids case-service and identity-service use (keep ids in step with both)
// the app speaks six languages; a case runs in the one its registering person uses
export type Lang = "en" | "hi" | "ur" | "ta" | "te" | "ml";
export const SITE_LANGS: { id: Lang; short: string; label: string }[] = [
  { id: "en", short: "EN", label: "English" },
  { id: "hi", short: "हि", label: "हिन्दी" },
  { id: "ur", short: "اردو", label: "اردو" },
  { id: "ta", short: "த", label: "தமிழ்" },
  { id: "te", short: "తె", label: "తెలుగు" },
  { id: "ml", short: "മ", label: "മലയാളം" },
];
export const isLang = (l: unknown): l is Lang => SITE_LANGS.some((x) => x.id === l);
type L = { en: string; hi: string; ur: string; ta?: string; te?: string; ml?: string };
// a label in the chosen language, English when a translation is missing
export const tr = (l: Partial<Record<Lang, string>> & { en: string }, lang: Lang) => l[lang] ?? l.en;

export const CATEGORIES: { id: string; label: L; icon: string; subs: { id: string; label: L }[] }[] = [
  {
    id: "siblings",
    icon: "Users",
    label: { en: "Siblings", hi: "भाई-बहन", ur: "بہن بھائی", ta: "உடன்பிறந்தவர்கள்", te: "తోబుట్టువులు", ml: "സഹോദരങ്ങൾ" },
    subs: [
      { id: "brothers", label: { en: "Brother & brother", hi: "भाई और भाई", ur: "بھائی اور بھائی", ta: "அண்ணன் தம்பி", te: "అన్నదమ్ములు", ml: "സഹോദരന്മാർ" } },
      { id: "sisters", label: { en: "Sister & sister", hi: "बहन और बहन", ur: "بہن اور بہن", ta: "அக்கா தங்கை", te: "అక్కాచెల్లెళ్లు", ml: "സഹോദരിമാർ" } },
      { id: "brother_sister", label: { en: "Brother & sister", hi: "भाई और बहन", ur: "بھائی اور بہن", ta: "சகோதரன் சகோதரி", te: "అన్నాచెల్లెలు", ml: "സഹോദരനും സഹോദരിയും" } },
      { id: "parents_care", label: { en: "Caring for parents", hi: "माता-पिता की देखभाल", ur: "والدین کی دیکھ بھال", ta: "பெற்றோரைப் பராமரித்தல்", te: "తల్లిదండ్రుల సంరక్షణ", ml: "മാതാപിതാക്കളുടെ പരിചരണം" } },
      { id: "favouritism", label: { en: "Favouritism", hi: "पक्षपात", ur: "جانبداری", ta: "பாரபட்சம்", te: "పక్షపాతం", ml: "പക്ഷപാതം" } },
      { id: "jealousy", label: { en: "Jealousy", hi: "जलन", ur: "حسد", ta: "பொறாமை", te: "అసూయ", ml: "അസൂയ" } },
    ],
  },
  {
    id: "parent_child",
    icon: "HeartHandshake",
    label: { en: "Parent & child", hi: "माता-पिता और बच्चे", ur: "والدین اور اولاد", ta: "பெற்றோர் பிள்ளை", te: "తల్లిదండ్రులు, పిల్లలు", ml: "മാതാപിതാക്കളും മക്കളും" },
    subs: [
      { id: "father_son", label: { en: "Father & son", hi: "पिता और बेटा", ur: "باپ اور بیٹا", ta: "அப்பா மகன்", te: "తండ్రీకొడుకులు", ml: "അച്ഛനും മകനും" } },
      { id: "father_daughter", label: { en: "Father & daughter", hi: "पिता और बेटी", ur: "باپ اور بیٹی", ta: "அப்பா மகள்", te: "తండ్రీకూతుళ్లు", ml: "അച്ഛനും മകളും" } },
      { id: "mother_son", label: { en: "Mother & son", hi: "माँ और बेटा", ur: "ماں اور بیٹا", ta: "அம்மா மகன்", te: "తల్లీకొడుకులు", ml: "അമ്മയും മകനും" } },
      { id: "mother_daughter", label: { en: "Mother & daughter", hi: "माँ और बेटी", ur: "ماں اور بیٹی", ta: "அம்மா மகள்", te: "తల్లీకూతుళ్లు", ml: "അമ്മയും മകളും" } },
      { id: "career", label: { en: "Career or studies", hi: "करियर या पढ़ाई", ur: "کیریئر یا پڑھائی", ta: "வேலை அல்லது படிப்பு", te: "ఉద్యోగం లేదా చదువు", ml: "ജോലി അല്ലെങ്കിൽ പഠനം" } },
      { id: "marriage_choice", label: { en: "Marriage choice", hi: "शादी का फ़ैसला", ur: "شادی کا فیصلہ", ta: "திருமணத் தேர்வு", te: "పెళ్లి నిర్ణయం", ml: "വിവാഹ തീരുമാനം" } },
      { id: "respect", label: { en: "Respect and behaviour", hi: "इज़्ज़त और बर्ताव", ur: "عزت اور برتاؤ", ta: "மரியாதை மற்றும் நடத்தை", te: "గౌరవం, ప్రవర్తన", ml: "ബഹുമാനവും പെരുമാറ്റവും" } },
      { id: "elder_care", label: { en: "Care of elderly parents", hi: "बुज़ुर्ग माता-पिता की देखभाल", ur: "بزرگ والدین کی دیکھ بھال", ta: "வயதான பெற்றோர் பராமரிப்பு", te: "వృద్ధ తల్లిదండ్రుల సంరక్షణ", ml: "പ്രായമായ മാതാപിതാക്കളുടെ പരിചരണം" } },
    ],
  },
  {
    id: "husband_wife",
    icon: "Heart",
    label: { en: "Husband & wife", hi: "पति-पत्नी", ur: "میاں بیوی", ta: "கணவன் மனைவி", te: "భార్యాభర్తలు", ml: "ഭാര്യയും ഭർത്താവും" },
    subs: [
      { id: "communication", label: { en: "Communication", hi: "बातचीत", ur: "بات چیت", ta: "பேச்சுவார்த்தை", te: "సంభాషణ", ml: "ആശയവിനിമയം" } },
      { id: "trust", label: { en: "Trust", hi: "भरोसा", ur: "بھروسا", ta: "நம்பிக்கை", te: "నమ్మకం", ml: "വിശ്വാസം" } },
      { id: "household", label: { en: "Household responsibilities", hi: "घर की ज़िम्मेदारियाँ", ur: "گھر کی ذمہ داریاں", ta: "வீட்டுப் பொறுப்புகள்", te: "ఇంటి బాధ్యతలు", ml: "വീട്ടുത്തരവാദിത്തങ്ങൾ" } },
      { id: "money_home", label: { en: "Money at home", hi: "घर का पैसा", ur: "گھر کا پیسہ", ta: "வீட்டுப் பணம்", te: "ఇంటి డబ్బు", ml: "വീട്ടിലെ പണം" } },
      { id: "children", label: { en: "Raising children", hi: "बच्चों की परवरिश", ur: "بچوں کی پرورش", ta: "குழந்தை வளர்ப்பு", te: "పిల్లల పెంపకం", ml: "കുട്ടികളെ വളർത്തൽ" } },
      { id: "in_laws_living", label: { en: "Living with in-laws", hi: "ससुराल के साथ रहना", ur: "سسرال کے ساتھ رہنا", ta: "மாமியார் வீட்டில் வாழ்வது", te: "అత్తమామలతో కలిసి ఉండటం", ml: "ഭർതൃവീട്ടുകാരോടൊപ്പം താമസം" } },
      { id: "relocation", label: { en: "Moving city or home", hi: "शहर या घर बदलना", ur: "شہر یا گھر بدلنا", ta: "நகரம் அல்லது வீடு மாறுதல்", te: "ఊరు లేదా ఇల్లు మారడం", ml: "നഗരം അല്ലെങ്കിൽ വീട് മാറൽ" } },
    ],
  },
  {
    id: "in_laws",
    icon: "Home",
    label: { en: "In-laws", hi: "ससुराल", ur: "سسرال", ta: "மாமனார் மாமியார்", te: "అత్తమామలు", ml: "ഭർതൃവീട്ടുകാർ" },
    subs: [
      { id: "mil_dil", label: { en: "Mother-in-law & daughter-in-law", hi: "सास और बहू", ur: "ساس اور بہو", ta: "மாமியார் மருமகள்", te: "అత్తాకోడళ్లు", ml: "അമ്മായിയമ്മയും മരുമകളും" } },
      { id: "son_in_law", label: { en: "Son-in-law & in-laws", hi: "दामाद और ससुराल", ur: "داماد اور سسرال", ta: "மருமகன் மற்றும் மாமனார் வீடு", te: "అల్లుడు, అత్తమామలు", ml: "മരുമകനും ഭാര്യവീട്ടുകാരും" } },
      { id: "joint_family", label: { en: "Joint or separate family", hi: "संयुक्त या अलग परिवार", ur: "مشترکہ یا الگ خاندان", ta: "கூட்டுக் குடும்பமா தனிக் குடும்பமா", te: "ఉమ్మడి లేదా వేరు కుటుంబం", ml: "കൂട്ടുകുടുംബമോ അണുകുടുംബമോ" } },
    ],
  },
  {
    id: "property",
    icon: "Landmark",
    label: { en: "Property & inheritance", hi: "जायदाद और विरासत", ur: "جائیداد اور وراثت", ta: "சொத்து மற்றும் வாரிசுரிமை", te: "ఆస్తి, వారసత్వం", ml: "സ്വത്തും പിന്തുടർച്ചാവകാശവും" },
    subs: [
      { id: "ancestral_house", label: { en: "Ancestral house", hi: "पुश्तैनी घर", ur: "آبائی گھر", ta: "பூர்வீக வீடு", te: "పూర్వీకుల ఇల్లు", ml: "തറവാട് വീട്" } },
      { id: "land", label: { en: "Land", hi: "ज़मीन", ur: "زمین", ta: "நிலம்", te: "భూమి", ml: "ഭൂമി" } },
      { id: "division", label: { en: "Dividing property", hi: "जायदाद का बँटवारा", ur: "جائیداد کی تقسیم", ta: "சொத்துப் பிரிவினை", te: "ఆస్తి పంపకం", ml: "സ്വത്ത് ഭാഗം വെക്കൽ" } },
      { id: "will", label: { en: "A will", hi: "वसीयत", ur: "وصیت", ta: "உயில்", te: "వీలునామా", ml: "വിൽപത്രം" } },
      { id: "business_share", label: { en: "Shop or business share", hi: "दुकान या कारोबार में हिस्सा", ur: "دکان یا کاروبار میں حصہ", ta: "கடை அல்லது வியாபாரப் பங்கு", te: "దుకాణం లేదా వ్యాపార వాటా", ml: "കടയിലോ ബിസിനസിലോ പങ്ക്" } },
    ],
  },
  {
    id: "money",
    icon: "Wallet",
    label: { en: "Money", hi: "पैसा", ur: "پیسہ", ta: "பணம்", te: "డబ్బు", ml: "പണം" },
    subs: [
      { id: "family_loan", label: { en: "Loan within family", hi: "परिवार में उधार", ur: "خاندان میں قرض", ta: "குடும்பத்துக்குள் கடன்", te: "కుటుంబంలో అప్పు", ml: "കുടുംബത്തിനുള്ളിലെ കടം" } },
      { id: "friend_loan", label: { en: "Loan between friends", hi: "दोस्तों में उधार", ur: "دوستوں میں قرض", ta: "நண்பர்களுக்கிடையே கடன்", te: "స్నేహితుల మధ్య అప్పు", ml: "സുഹൃത്തുക്കൾ തമ്മിലുള്ള കടം" } },
      { id: "shared_expenses", label: { en: "Shared expenses", hi: "साझा खर्च", ur: "مشترکہ اخراجات", ta: "பகிர்ந்த செலவுகள்", te: "పంచుకున్న ఖర్చులు", ml: "പങ്കിട്ട ചെലവുകൾ" } },
      { id: "support", label: { en: "Financial support", hi: "आर्थिक मदद", ur: "مالی مدد", ta: "பண உதவி", te: "ఆర్థిక సహాయం", ml: "സാമ്പത്തിക സഹായം" } },
    ],
  },
  {
    id: "family_business",
    icon: "Store",
    label: { en: "Family business", hi: "पारिवारिक कारोबार", ur: "خاندانی کاروبار", ta: "குடும்ப வியாபாரம்", te: "కుటుంబ వ్యాపారం", ml: "കുടുംബ ബിസിനസ്" },
    subs: [
      { id: "partnership", label: { en: "Partnership share", hi: "साझेदारी का हिस्सा", ur: "شراکت کا حصہ", ta: "கூட்டுப் பங்கு", te: "భాగస్వామ్య వాటా", ml: "പങ്കാളിത്ത വിഹിതം" } },
      { id: "roles", label: { en: "Roles and decisions", hi: "भूमिका और फ़ैसले", ur: "ذمہ داریاں اور فیصلے", ta: "பொறுப்புகள் மற்றும் முடிவுகள்", te: "బాధ్యతలు, నిర్ణయాలు", ml: "ചുമതലകളും തീരുമാനങ്ങളും" } },
      { id: "exit", label: { en: "Someone leaving", hi: "किसी का अलग होना", ur: "کسی کا الگ ہونا", ta: "ஒருவர் விலகுதல்", te: "ఎవరైనా వైదొలగడం", ml: "ഒരാൾ പിരിഞ്ഞുപോകൽ" } },
    ],
  },
  {
    id: "relatives",
    icon: "Network",
    label: { en: "Relatives", hi: "रिश्तेदार", ur: "رشتہ دار", ta: "உறவினர்கள்", te: "బంధువులు", ml: "ബന്ധുക്കൾ" },
    subs: [
      { id: "cousins", label: { en: "Cousins", hi: "चचेरे/ममेरे भाई-बहन", ur: "کزن", ta: "ஒன்றுவிட்ட உடன்பிறந்தோர்", te: "కజిన్లు", ml: "കസിൻസ്" } },
      { id: "uncles_aunts", label: { en: "Uncles and aunts", hi: "चाचा-चाची, मामा-मामी", ur: "چچا، ماموں، خالہ، پھوپھی", ta: "மாமா, சித்தப்பா, அத்தை", te: "మామలు, అత్తలు", ml: "അമ്മാവന്മാരും അമ്മായിമാരും" } },
      { id: "extended", label: { en: "Extended family", hi: "बड़ा परिवार", ur: "بڑا خاندان", ta: "பெரிய குடும்பம்", te: "పెద్ద కుటుంబం", ml: "വലിയ കുടുംബം" } },
      { id: "functions", label: { en: "Family functions", hi: "पारिवारिक समारोह", ur: "خاندانی تقریبات", ta: "குடும்ப விழாக்கள்", te: "కుటుంబ వేడుకలు", ml: "കുടുംബ ചടങ്ങുകൾ" } },
      { id: "boycott", label: { en: "Not speaking / boycott", hi: "बातचीत बंद", ur: "بات چیت بند / بائیکاٹ", ta: "பேசாமல் இருப்பது", te: "మాటలు బంద్", ml: "മിണ്ടാതിരിക്കൽ / ബഹിഷ്കരണം" } },
    ],
  },
  {
    id: "friends",
    icon: "Smile",
    label: { en: "Friends", hi: "दोस्त", ur: "دوست", ta: "நண்பர்கள்", te: "స్నేహితులు", ml: "സുഹൃത്തുക്കൾ" },
    subs: [
      { id: "trust", label: { en: "Broken trust", hi: "टूटा भरोसा", ur: "ٹوٹا ہوا بھروسا", ta: "உடைந்த நம்பிக்கை", te: "దెబ్బతిన్న నమ్మకం", ml: "തകർന്ന വിശ്വാസം" } },
      { id: "money", label: { en: "Money", hi: "पैसा", ur: "پیسہ", ta: "பணம்", te: "డబ్బు", ml: "പണം" } },
      { id: "misunderstanding", label: { en: "A misunderstanding", hi: "ग़लतफ़हमी", ur: "ایک غلط فہمی", ta: "ஒரு தவறான புரிதல்", te: "ఒక అపార్థం", ml: "ഒരു തെറ്റിദ്ധാരണ" } },
      { id: "business", label: { en: "Business between friends", hi: "दोस्तों का कारोबार", ur: "دوستوں میں کاروبار", ta: "நண்பர்களின் வியாபாரம்", te: "స్నేహితుల మధ్య వ్యాపారం", ml: "സുഹൃത്തുക്കൾ തമ്മിലുള്ള ബിസിനസ്" } },
    ],
  },
  {
    id: "beliefs",
    icon: "Sparkles",
    label: { en: "Beliefs & lifestyle", hi: "आस्था और जीवनशैली", ur: "عقائد اور طرزِ زندگی", ta: "நம்பிக்கை மற்றும் வாழ்க்கை முறை", te: "విశ్వాసాలు, జీవనశైలి", ml: "വിശ്വാസവും ജീവിതശൈലിയും" },
    subs: [
      { id: "inter_faith", label: { en: "Inter-faith or inter-caste relationship", hi: "अंतर-धार्मिक या अंतर-जातीय रिश्ता", ur: "بین المذاہب یا بین الذات رشتہ", ta: "மதம் அல்லது சாதி கடந்த உறவு", te: "మతాంతర లేదా కులాంతర సంబంధం", ml: "മതാന്തര അല്ലെങ്കിൽ ജാതിമാറിയ ബന്ധം" } },
      { id: "religious_practice", label: { en: "Religious practice", hi: "धार्मिक रीति", ur: "مذہبی عمل", ta: "மத வழிபாடு", te: "మత ఆచారం", ml: "മതാചാരം" } },
      { id: "generation_gap", label: { en: "Generation gap", hi: "पीढ़ियों का फ़र्क", ur: "نسلوں کا فرق", ta: "தலைமுறை இடைவெளி", te: "తరాల అంతరం", ml: "തലമുറ വിടവ്" } },
    ],
  },
  {
    id: "neighbours",
    icon: "Building2",
    label: { en: "Neighbours", hi: "पड़ोसी", ur: "پڑوسی", ta: "அண்டை வீட்டார்", te: "ఇరుగుపొరుగు", ml: "അയൽക്കാർ" },
    subs: [
      { id: "shared_space", label: { en: "Shared space", hi: "साझी जगह", ur: "مشترکہ جگہ", ta: "பகிர்ந்த இடம்", te: "ఉమ్మడి స్థలం", ml: "പങ്കിട്ട സ്ഥലം" } },
      { id: "boundaries", label: { en: "Boundaries", hi: "सीमाएँ", ur: "حدود", ta: "எல்லைகள்", te: "హద్దులు", ml: "അതിരുകൾ" } },
      { id: "noise", label: { en: "Noise", hi: "शोर", ur: "شور", ta: "சத்தம்", te: "శబ్దం", ml: "ശബ്ദം" } },
    ],
  },
  { id: "other", icon: "MessageCircle", label: { en: "Something else", hi: "कुछ और", ur: "کچھ اور", ta: "வேறு ஏதாவது", te: "ఇంకేదైనా", ml: "മറ്റെന്തെങ്കിലും" }, subs: [{ id: "other", label: { en: "Other", hi: "अन्य", ur: "دیگر", ta: "மற்றவை", te: "ఇతర", ml: "മറ്റുള്ളവ" } }] },
];

export const catLabel = (id: string, lang: Lang = "en") => {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? tr(c.label, lang) : id;
};
export const subLabel = (cat: string, sub: string, lang: Lang = "en") => {
  const x = CATEGORIES.find((c) => c.id === cat)?.subs.find((s) => s.id === sub);
  return x ? tr(x.label, lang) : sub;
};

export const RELIGIONS: { id: string; label: L }[] = [
  { id: "islam", label: { en: "Islam", hi: "इस्लाम", ur: "اسلام", ta: "இஸ்லாம்", te: "ఇస్లాం", ml: "ഇസ്ലാം" } },
  { id: "hinduism", label: { en: "Hinduism", hi: "हिंदू धर्म", ur: "ہندو دھرم", ta: "இந்து மதம்", te: "హిందూ మతం", ml: "ഹിന്ദുമതം" } },
  { id: "christianity", label: { en: "Christianity", hi: "ईसाई धर्म", ur: "عیسائیت", ta: "கிறிஸ்தவம்", te: "క్రైస్తవం", ml: "ക്രിസ്തുമതം" } },
  { id: "sikhism", label: { en: "Sikhism", hi: "सिख धर्म", ur: "سکھ مت", ta: "சீக்கியம்", te: "సిక్కు మతం", ml: "സിഖ് മതം" } },
  { id: "other", label: { en: "Another faith", hi: "कोई और धर्म", ur: "کوئی اور مذہب", ta: "வேறு மதம்", te: "మరో మతం", ml: "മറ്റൊരു മതം" } },
  { id: "none", label: { en: "No religion", hi: "कोई धर्म नहीं", ur: "کوئی مذہب نہیں", ta: "மதம் இல்லை", te: "మతం లేదు", ml: "മതമില്ല" } },
  { id: "unsaid", label: { en: "Prefer not to say", hi: "नहीं बताना चाहते", ur: "بتانا نہیں چاہتے", ta: "சொல்ல விரும்பவில்லை", te: "చెప్పదలచుకోలేదు", ml: "പറയാൻ ആഗ്രഹിക്കുന്നില്ല" } },
];
export const SCHOLAR_RELIGIONS = RELIGIONS.slice(0, 4);
export const religionLabel = (id?: string | null) => RELIGIONS.find((r) => r.id === id)?.label.en ?? "";
// what a scholar of each faith is usually called, for warmer copy
export const SCHOLAR_TITLE: Record<string, string> = { islam: "Maulana / Alima", hinduism: "Pandit / Acharya", christianity: "Father / Pastor", sikhism: "Granthi / Gyani" };

export const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "hi", label: "हिन्दी Hindi" },
  { id: "ur", label: "اردو Urdu" },
  { id: "bn", label: "বাংলা Bengali" },
  { id: "mr", label: "मराठी Marathi" },
  { id: "gu", label: "ગુજરાતી Gujarati" },
  { id: "pa", label: "ਪੰਜਾਬੀ Punjabi" },
  { id: "ta", label: "தமிழ் Tamil" },
  { id: "te", label: "తెలుగు Telugu" },
  { id: "kn", label: "ಕನ್ನಡ Kannada" },
  { id: "ml", label: "മലയാളം Malayalam" },
];
export const langLabel = (id: string) => LANGUAGES.find((l) => l.id === id)?.label ?? id;

export const HELP_NUMBERS = [
  { n: "112", what: { en: "Emergency (police, ambulance)", hi: "आपातकाल (पुलिस, एम्बुलेंस)", ur: "ایمرجنسی (پولیس، ایمبولینس)", ta: "அவசரம் (காவல், ஆம்புலன்ஸ்)", te: "అత్యవసరం (పోలీసు, అంబులెన్స్)", ml: "അടിയന്തരം (പോലീസ്, ആംബുലൻസ്)" } },
  { n: "181", what: { en: "Women helpline", hi: "महिला हेल्पलाइन", ur: "خواتین ہیلپ لائن", ta: "பெண்கள் உதவி எண்", te: "మహిళా హెల్ప్‌లైన్", ml: "വനിതാ ഹെൽപ്‌ലൈൻ" } },
  { n: "1098", what: { en: "Child helpline", hi: "चाइल्ड हेल्पलाइन", ur: "بچوں کی ہیلپ لائن", ta: "குழந்தைகள் உதவி எண்", te: "చైల్డ్ హెల్ప్‌లైన్", ml: "ചൈൽഡ് ഹെൽപ്‌ലൈൻ" } },
  { n: "14416", what: { en: "Tele-MANAS mental health support", hi: "टेली-मानस मानसिक स्वास्थ्य", ur: "ٹیلی مانس ذہنی صحت مدد", ta: "டெலி-மனஸ் மனநல உதவி", te: "టెలి-మానస్ మానసిక ఆరోగ్య సహాయం", ml: "ടെലി-മനസ് മാനസികാരോഗ്യ സഹായം" } },
];

// same rule as case-service's plan: family sittings run 60 minutes for two people, 15 more per extra person
export const jointMinutes = (people: number) => 60 + 15 * Math.max(0, people - 2);
