// labels for the ids case-service and identity-service use (keep ids in step with both)
export type Lang = "en" | "hi" | "ur";
type L = { en: string; hi: string; ur: string };

export const CATEGORIES: { id: string; label: L; icon: string; subs: { id: string; label: L }[] }[] = [
  {
    id: "siblings",
    icon: "Users",
    label: { en: "Siblings", hi: "भाई-बहन", ur: "بہن بھائی" },
    subs: [
      { id: "brothers", label: { en: "Brother & brother", hi: "भाई और भाई", ur: "بھائی اور بھائی" } },
      { id: "sisters", label: { en: "Sister & sister", hi: "बहन और बहन", ur: "بہن اور بہن" } },
      { id: "brother_sister", label: { en: "Brother & sister", hi: "भाई और बहन", ur: "بھائی اور بہن" } },
      { id: "parents_care", label: { en: "Caring for parents", hi: "माता-पिता की देखभाल", ur: "والدین کی دیکھ بھال" } },
      { id: "favouritism", label: { en: "Favouritism", hi: "पक्षपात", ur: "جانبداری" } },
      { id: "jealousy", label: { en: "Jealousy", hi: "जलन", ur: "حسد" } },
    ],
  },
  {
    id: "parent_child",
    icon: "HeartHandshake",
    label: { en: "Parent & child", hi: "माता-पिता और बच्चे", ur: "والدین اور اولاد" },
    subs: [
      { id: "father_son", label: { en: "Father & son", hi: "पिता और बेटा", ur: "باپ اور بیٹا" } },
      { id: "father_daughter", label: { en: "Father & daughter", hi: "पिता और बेटी", ur: "باپ اور بیٹی" } },
      { id: "mother_son", label: { en: "Mother & son", hi: "माँ और बेटा", ur: "ماں اور بیٹا" } },
      { id: "mother_daughter", label: { en: "Mother & daughter", hi: "माँ और बेटी", ur: "ماں اور بیٹی" } },
      { id: "career", label: { en: "Career or studies", hi: "करियर या पढ़ाई", ur: "کیریئر یا پڑھائی" } },
      { id: "marriage_choice", label: { en: "Marriage choice", hi: "शादी का फ़ैसला", ur: "شادی کا فیصلہ" } },
      { id: "respect", label: { en: "Respect and behaviour", hi: "इज़्ज़त और बर्ताव", ur: "عزت اور برتاؤ" } },
      { id: "elder_care", label: { en: "Care of elderly parents", hi: "बुज़ुर्ग माता-पिता की देखभाल", ur: "بزرگ والدین کی دیکھ بھال" } },
    ],
  },
  {
    id: "husband_wife",
    icon: "Heart",
    label: { en: "Husband & wife", hi: "पति-पत्नी", ur: "میاں بیوی" },
    subs: [
      { id: "communication", label: { en: "Communication", hi: "बातचीत", ur: "بات چیت" } },
      { id: "trust", label: { en: "Trust", hi: "भरोसा", ur: "بھروسا" } },
      { id: "household", label: { en: "Household responsibilities", hi: "घर की ज़िम्मेदारियाँ", ur: "گھر کی ذمہ داریاں" } },
      { id: "money_home", label: { en: "Money at home", hi: "घर का पैसा", ur: "گھر کا پیسہ" } },
      { id: "children", label: { en: "Raising children", hi: "बच्चों की परवरिश", ur: "بچوں کی پرورش" } },
      { id: "in_laws_living", label: { en: "Living with in-laws", hi: "ससुराल के साथ रहना", ur: "سسرال کے ساتھ رہنا" } },
      { id: "relocation", label: { en: "Moving city or home", hi: "शहर या घर बदलना", ur: "شہر یا گھر بدلنا" } },
    ],
  },
  {
    id: "in_laws",
    icon: "Home",
    label: { en: "In-laws", hi: "ससुराल", ur: "سسرال" },
    subs: [
      { id: "mil_dil", label: { en: "Mother-in-law & daughter-in-law", hi: "सास और बहू", ur: "ساس اور بہو" } },
      { id: "son_in_law", label: { en: "Son-in-law & in-laws", hi: "दामाद और ससुराल", ur: "داماد اور سسرال" } },
      { id: "joint_family", label: { en: "Joint or separate family", hi: "संयुक्त या अलग परिवार", ur: "مشترکہ یا الگ خاندان" } },
    ],
  },
  {
    id: "property",
    icon: "Landmark",
    label: { en: "Property & inheritance", hi: "जायदाद और विरासत", ur: "جائیداد اور وراثت" },
    subs: [
      { id: "ancestral_house", label: { en: "Ancestral house", hi: "पुश्तैनी घर", ur: "آبائی گھر" } },
      { id: "land", label: { en: "Land", hi: "ज़मीन", ur: "زمین" } },
      { id: "division", label: { en: "Dividing property", hi: "जायदाद का बँटवारा", ur: "جائیداد کی تقسیم" } },
      { id: "will", label: { en: "A will", hi: "वसीयत", ur: "وصیت" } },
      { id: "business_share", label: { en: "Shop or business share", hi: "दुकान या कारोबार में हिस्सा", ur: "دکان یا کاروبار میں حصہ" } },
    ],
  },
  {
    id: "money",
    icon: "Wallet",
    label: { en: "Money", hi: "पैसा", ur: "پیسہ" },
    subs: [
      { id: "family_loan", label: { en: "Loan within family", hi: "परिवार में उधार", ur: "خاندان میں قرض" } },
      { id: "friend_loan", label: { en: "Loan between friends", hi: "दोस्तों में उधार", ur: "دوستوں میں قرض" } },
      { id: "shared_expenses", label: { en: "Shared expenses", hi: "साझा खर्च", ur: "مشترکہ اخراجات" } },
      { id: "support", label: { en: "Financial support", hi: "आर्थिक मदद", ur: "مالی مدد" } },
    ],
  },
  {
    id: "family_business",
    icon: "Store",
    label: { en: "Family business", hi: "पारिवारिक कारोबार", ur: "خاندانی کاروبار" },
    subs: [
      { id: "partnership", label: { en: "Partnership share", hi: "साझेदारी का हिस्सा", ur: "شراکت کا حصہ" } },
      { id: "roles", label: { en: "Roles and decisions", hi: "भूमिका और फ़ैसले", ur: "ذمہ داریاں اور فیصلے" } },
      { id: "exit", label: { en: "Someone leaving", hi: "किसी का अलग होना", ur: "کسی کا الگ ہونا" } },
    ],
  },
  {
    id: "relatives",
    icon: "Network",
    label: { en: "Relatives", hi: "रिश्तेदार", ur: "رشتہ دار" },
    subs: [
      { id: "cousins", label: { en: "Cousins", hi: "चचेरे/ममेरे भाई-बहन", ur: "کزن" } },
      { id: "uncles_aunts", label: { en: "Uncles and aunts", hi: "चाचा-चाची, मामा-मामी", ur: "چچا، ماموں، خالہ، پھوپھی" } },
      { id: "extended", label: { en: "Extended family", hi: "बड़ा परिवार", ur: "بڑا خاندان" } },
      { id: "functions", label: { en: "Family functions", hi: "पारिवारिक समारोह", ur: "خاندانی تقریبات" } },
      { id: "boycott", label: { en: "Not speaking / boycott", hi: "बातचीत बंद", ur: "بات چیت بند / بائیکاٹ" } },
    ],
  },
  {
    id: "friends",
    icon: "Smile",
    label: { en: "Friends", hi: "दोस्त", ur: "دوست" },
    subs: [
      { id: "trust", label: { en: "Broken trust", hi: "टूटा भरोसा", ur: "ٹوٹا ہوا بھروسا" } },
      { id: "money", label: { en: "Money", hi: "पैसा", ur: "پیسہ" } },
      { id: "misunderstanding", label: { en: "A misunderstanding", hi: "ग़लतफ़हमी", ur: "ایک غلط فہمی" } },
      { id: "business", label: { en: "Business between friends", hi: "दोस्तों का कारोबार", ur: "دوستوں میں کاروبار" } },
    ],
  },
  {
    id: "beliefs",
    icon: "Sparkles",
    label: { en: "Beliefs & lifestyle", hi: "आस्था और जीवनशैली", ur: "عقائد اور طرزِ زندگی" },
    subs: [
      { id: "inter_faith", label: { en: "Inter-faith or inter-caste relationship", hi: "अंतर-धार्मिक या अंतर-जातीय रिश्ता", ur: "بین المذاہب یا بین الذات رشتہ" } },
      { id: "religious_practice", label: { en: "Religious practice", hi: "धार्मिक रीति", ur: "مذہبی عمل" } },
      { id: "generation_gap", label: { en: "Generation gap", hi: "पीढ़ियों का फ़र्क", ur: "نسلوں کا فرق" } },
    ],
  },
  {
    id: "neighbours",
    icon: "Building2",
    label: { en: "Neighbours", hi: "पड़ोसी", ur: "پڑوسی" },
    subs: [
      { id: "shared_space", label: { en: "Shared space", hi: "साझी जगह", ur: "مشترکہ جگہ" } },
      { id: "boundaries", label: { en: "Boundaries", hi: "सीमाएँ", ur: "حدود" } },
      { id: "noise", label: { en: "Noise", hi: "शोर", ur: "شور" } },
    ],
  },
  { id: "other", icon: "MessageCircle", label: { en: "Something else", hi: "कुछ और", ur: "کچھ اور" }, subs: [{ id: "other", label: { en: "Other", hi: "अन्य", ur: "دیگر" } }] },
];

export const catLabel = (id: string, lang: Lang = "en") => CATEGORIES.find((c) => c.id === id)?.label[lang] ?? id;
export const subLabel = (cat: string, sub: string, lang: Lang = "en") => CATEGORIES.find((c) => c.id === cat)?.subs.find((s) => s.id === sub)?.label[lang] ?? sub;

export const RELIGIONS: { id: string; label: L }[] = [
  { id: "islam", label: { en: "Islam", hi: "इस्लाम", ur: "اسلام" } },
  { id: "hinduism", label: { en: "Hinduism", hi: "हिंदू धर्म", ur: "ہندو دھرم" } },
  { id: "christianity", label: { en: "Christianity", hi: "ईसाई धर्म", ur: "عیسائیت" } },
  { id: "sikhism", label: { en: "Sikhism", hi: "सिख धर्म", ur: "سکھ مت" } },
  { id: "other", label: { en: "Another faith", hi: "कोई और धर्म", ur: "کوئی اور مذہب" } },
  { id: "none", label: { en: "No religion", hi: "कोई धर्म नहीं", ur: "کوئی مذہب نہیں" } },
  { id: "unsaid", label: { en: "Prefer not to say", hi: "नहीं बताना चाहते", ur: "بتانا نہیں چاہتے" } },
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
  { n: "112", what: { en: "Emergency (police, ambulance)", hi: "आपातकाल (पुलिस, एम्बुलेंस)", ur: "ایمرجنسی (پولیس، ایمبولینس)" } },
  { n: "181", what: { en: "Women helpline", hi: "महिला हेल्पलाइन", ur: "خواتین ہیلپ لائن" } },
  { n: "1098", what: { en: "Child helpline", hi: "चाइल्ड हेल्पलाइन", ur: "بچوں کی ہیلپ لائن" } },
  { n: "14416", what: { en: "Tele-MANAS mental health support", hi: "टेली-मानस मानसिक स्वास्थ्य", ur: "ٹیلی مانس ذہنی صحت مدد" } },
];

// same rule as case-service's plan: family sittings run 60 minutes for two people, 15 more per extra person
export const jointMinutes = (people: number) => 60 + 15 * Math.max(0, people - 2);
