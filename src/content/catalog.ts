// labels for the ids case-service and identity-service use (keep ids in step with both)
type L = { en: string; hi: string };

export const CATEGORIES: { id: string; label: L; icon: string; subs: { id: string; label: L }[] }[] = [
  {
    id: "siblings",
    icon: "Users",
    label: { en: "Siblings", hi: "भाई-बहन" },
    subs: [
      { id: "brothers", label: { en: "Brother & brother", hi: "भाई और भाई" } },
      { id: "sisters", label: { en: "Sister & sister", hi: "बहन और बहन" } },
      { id: "brother_sister", label: { en: "Brother & sister", hi: "भाई और बहन" } },
      { id: "parents_care", label: { en: "Caring for parents", hi: "माता-पिता की देखभाल" } },
      { id: "favouritism", label: { en: "Favouritism", hi: "पक्षपात" } },
      { id: "jealousy", label: { en: "Jealousy", hi: "जलन" } },
    ],
  },
  {
    id: "parent_child",
    icon: "HeartHandshake",
    label: { en: "Parent & child", hi: "माता-पिता और बच्चे" },
    subs: [
      { id: "father_son", label: { en: "Father & son", hi: "पिता और बेटा" } },
      { id: "father_daughter", label: { en: "Father & daughter", hi: "पिता और बेटी" } },
      { id: "mother_son", label: { en: "Mother & son", hi: "माँ और बेटा" } },
      { id: "mother_daughter", label: { en: "Mother & daughter", hi: "माँ और बेटी" } },
      { id: "career", label: { en: "Career or studies", hi: "करियर या पढ़ाई" } },
      { id: "marriage_choice", label: { en: "Marriage choice", hi: "शादी का फ़ैसला" } },
      { id: "respect", label: { en: "Respect and behaviour", hi: "इज़्ज़त और बर्ताव" } },
      { id: "elder_care", label: { en: "Care of elderly parents", hi: "बुज़ुर्ग माता-पिता की देखभाल" } },
    ],
  },
  {
    id: "husband_wife",
    icon: "Heart",
    label: { en: "Husband & wife", hi: "पति-पत्नी" },
    subs: [
      { id: "communication", label: { en: "Communication", hi: "बातचीत" } },
      { id: "trust", label: { en: "Trust", hi: "भरोसा" } },
      { id: "household", label: { en: "Household responsibilities", hi: "घर की ज़िम्मेदारियाँ" } },
      { id: "money_home", label: { en: "Money at home", hi: "घर का पैसा" } },
      { id: "children", label: { en: "Raising children", hi: "बच्चों की परवरिश" } },
      { id: "in_laws_living", label: { en: "Living with in-laws", hi: "ससुराल के साथ रहना" } },
      { id: "relocation", label: { en: "Moving city or home", hi: "शहर या घर बदलना" } },
    ],
  },
  {
    id: "in_laws",
    icon: "Home",
    label: { en: "In-laws", hi: "ससुराल" },
    subs: [
      { id: "mil_dil", label: { en: "Mother-in-law & daughter-in-law", hi: "सास और बहू" } },
      { id: "son_in_law", label: { en: "Son-in-law & in-laws", hi: "दामाद और ससुराल" } },
      { id: "joint_family", label: { en: "Joint or separate family", hi: "संयुक्त या अलग परिवार" } },
    ],
  },
  {
    id: "property",
    icon: "Landmark",
    label: { en: "Property & inheritance", hi: "जायदाद और विरासत" },
    subs: [
      { id: "ancestral_house", label: { en: "Ancestral house", hi: "पुश्तैनी घर" } },
      { id: "land", label: { en: "Land", hi: "ज़मीन" } },
      { id: "division", label: { en: "Dividing property", hi: "जायदाद का बँटवारा" } },
      { id: "will", label: { en: "A will", hi: "वसीयत" } },
      { id: "business_share", label: { en: "Shop or business share", hi: "दुकान या कारोबार में हिस्सा" } },
    ],
  },
  {
    id: "money",
    icon: "Wallet",
    label: { en: "Money", hi: "पैसा" },
    subs: [
      { id: "family_loan", label: { en: "Loan within family", hi: "परिवार में उधार" } },
      { id: "friend_loan", label: { en: "Loan between friends", hi: "दोस्तों में उधार" } },
      { id: "shared_expenses", label: { en: "Shared expenses", hi: "साझा खर्च" } },
      { id: "support", label: { en: "Financial support", hi: "आर्थिक मदद" } },
    ],
  },
  {
    id: "family_business",
    icon: "Store",
    label: { en: "Family business", hi: "पारिवारिक कारोबार" },
    subs: [
      { id: "partnership", label: { en: "Partnership share", hi: "साझेदारी का हिस्सा" } },
      { id: "roles", label: { en: "Roles and decisions", hi: "भूमिका और फ़ैसले" } },
      { id: "exit", label: { en: "Someone leaving", hi: "किसी का अलग होना" } },
    ],
  },
  {
    id: "relatives",
    icon: "Network",
    label: { en: "Relatives", hi: "रिश्तेदार" },
    subs: [
      { id: "cousins", label: { en: "Cousins", hi: "चचेरे/ममेरे भाई-बहन" } },
      { id: "uncles_aunts", label: { en: "Uncles and aunts", hi: "चाचा-चाची, मामा-मामी" } },
      { id: "extended", label: { en: "Extended family", hi: "बड़ा परिवार" } },
      { id: "functions", label: { en: "Family functions", hi: "पारिवारिक समारोह" } },
      { id: "boycott", label: { en: "Not speaking / boycott", hi: "बातचीत बंद" } },
    ],
  },
  {
    id: "friends",
    icon: "Smile",
    label: { en: "Friends", hi: "दोस्त" },
    subs: [
      { id: "trust", label: { en: "Broken trust", hi: "टूटा भरोसा" } },
      { id: "money", label: { en: "Money", hi: "पैसा" } },
      { id: "misunderstanding", label: { en: "A misunderstanding", hi: "ग़लतफ़हमी" } },
      { id: "business", label: { en: "Business between friends", hi: "दोस्तों का कारोबार" } },
    ],
  },
  {
    id: "beliefs",
    icon: "Sparkles",
    label: { en: "Beliefs & lifestyle", hi: "आस्था और जीवनशैली" },
    subs: [
      { id: "inter_faith", label: { en: "Inter-faith or inter-caste relationship", hi: "अंतर-धार्मिक या अंतर-जातीय रिश्ता" } },
      { id: "religious_practice", label: { en: "Religious practice", hi: "धार्मिक रीति" } },
      { id: "generation_gap", label: { en: "Generation gap", hi: "पीढ़ियों का फ़र्क" } },
    ],
  },
  {
    id: "neighbours",
    icon: "Building2",
    label: { en: "Neighbours", hi: "पड़ोसी" },
    subs: [
      { id: "shared_space", label: { en: "Shared space", hi: "साझी जगह" } },
      { id: "boundaries", label: { en: "Boundaries", hi: "सीमाएँ" } },
      { id: "noise", label: { en: "Noise", hi: "शोर" } },
    ],
  },
  { id: "other", icon: "MessageCircle", label: { en: "Something else", hi: "कुछ और" }, subs: [{ id: "other", label: { en: "Other", hi: "अन्य" } }] },
];

export const catLabel = (id: string, lang: "en" | "hi" = "en") => CATEGORIES.find((c) => c.id === id)?.label[lang] ?? id;
export const subLabel = (cat: string, sub: string, lang: "en" | "hi" = "en") => CATEGORIES.find((c) => c.id === cat)?.subs.find((s) => s.id === sub)?.label[lang] ?? sub;

export const RELIGIONS: { id: string; label: L }[] = [
  { id: "islam", label: { en: "Islam", hi: "इस्लाम" } },
  { id: "hinduism", label: { en: "Hinduism", hi: "हिंदू धर्म" } },
  { id: "christianity", label: { en: "Christianity", hi: "ईसाई धर्म" } },
  { id: "sikhism", label: { en: "Sikhism", hi: "सिख धर्म" } },
  { id: "other", label: { en: "Another faith", hi: "कोई और धर्म" } },
  { id: "none", label: { en: "No religion", hi: "कोई धर्म नहीं" } },
  { id: "unsaid", label: { en: "Prefer not to say", hi: "नहीं बताना चाहते" } },
];
export const SCHOLAR_RELIGIONS = RELIGIONS.slice(0, 4);
export const religionLabel = (id?: string | null) => RELIGIONS.find((r) => r.id === id)?.label.en ?? "";
// what a scholar of each faith is usually called, for warmer copy
export const SCHOLAR_TITLE: Record<string, string> = { islam: "Maulana / Alima", hinduism: "Pandit / Acharya", christianity: "Father / Pastor", sikhism: "Granthi / Gyani" };

export const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "hi", label: "हिन्दी Hindi" },
  { id: "ur", label: "اردو Urdu" },
];
export const langLabel = (id: string) => LANGUAGES.find((l) => l.id === id)?.label ?? id;

export const HELP_NUMBERS = [
  { n: "112", what: { en: "Emergency (police, ambulance)", hi: "आपातकाल (पुलिस, एम्बुलेंस)" } },
  { n: "181", what: { en: "Women helpline", hi: "महिला हेल्पलाइन" } },
  { n: "1098", what: { en: "Child helpline", hi: "चाइल्ड हेल्पलाइन" } },
  { n: "14416", what: { en: "Tele-MANAS mental health support", hi: "टेली-मानस मानसिक स्वास्थ्य" } },
];
