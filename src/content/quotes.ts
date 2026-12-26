// comforting lines by faith (04_CONTENT_AND_THEMES.md section 3). original = the source text where it
// is short and certain; meaning = English rendering shown to everyone
export interface Quote {
  original?: string;
  dir?: "rtl";
  meaning: string;
  ref: string;
}

export const QUOTES: Record<"islam" | "hinduism" | "christianity" | "sikhism" | "humanity", Quote[]> = {
  islam: [
    { original: "إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ", dir: "rtl", meaning: "The believers are but brothers, so make peace between your brothers.", ref: "Qur'an 49:10" },
    { original: "وَالصُّلْحُ خَيْرٌ", dir: "rtl", meaning: "And reconciliation is best.", ref: "Qur'an 4:128" },
    { meaning: "If you fear a breach between the two, appoint an arbiter from his family and an arbiter from hers. If they both want to set things right, Allah will bring about harmony between them.", ref: "Qur'an 4:35" },
    { meaning: "So fear Allah and set right what is between you.", ref: "Qur'an 8:1" },
    { meaning: "Shall I not tell you of something better than the degree of fasting, prayer and charity? Putting things right between people.", ref: "Hadith · Abu Dawud 4919" },
    { meaning: "It is not lawful for a Muslim to keep away from his brother for more than three days. The better of the two is the one who greets first.", ref: "Hadith · Bukhari 6077" },
  ],
  hinduism: [
    { original: "सं गच्छध्वं सं वदध्वं सं वो मनांसि जानताम्", meaning: "Walk together, speak together, let your minds be of one accord.", ref: "Rig Veda 10.191.2" },
    { original: "सहृदयं सांमनस्यमविद्वेषं कृणोमि वः", meaning: "I make you one in heart and mind, free from hatred.", ref: "Atharva Veda 3.30.1" },
    { original: "मा भ्राता भ्रातरं द्विक्षन् मा स्वसारमुत स्वसा", meaning: "Let not brother hate brother, nor sister hate sister.", ref: "Atharva Veda 3.30.3" },
    { meaning: "One who bears ill will to no being, who is friendly and compassionate, free from pride, the same in joy and sorrow, and forgiving, is dear to Me.", ref: "Bhagavad Gita 12.13" },
    { meaning: "Fearlessness, purity of heart, gentleness, freedom from anger, forgiveness: these belong to the one born for a divine life.", ref: "Bhagavad Gita 16.1–3" },
  ],
  christianity: [
    { meaning: "Blessed are the peacemakers, for they will be called children of God.", ref: "Matthew 5:9" },
    { meaning: "Leave your gift there before the altar. First go and be reconciled to your brother, then come and offer your gift.", ref: "Matthew 5:24" },
    { meaning: "If it is possible, as far as it depends on you, live at peace with everyone.", ref: "Romans 12:18" },
    { meaning: "Do not let the sun go down while you are still angry.", ref: "Ephesians 4:26" },
    { meaning: "Bear with each other and forgive one another. Forgive as the Lord forgave you.", ref: "Colossians 3:13" },
    { meaning: "How good and pleasant it is when brothers live together in unity.", ref: "Psalm 133:1" },
  ],
  sikhism: [
    { original: "Na ko bairi nahi bigana, sagal sang hum kau ban aayi", meaning: "No one is my enemy, no one is a stranger; I get along with everyone.", ref: "Guru Granth Sahib · Ang 1299" },
    { original: "Ek pita ekas ke hum barik", meaning: "The One is the father of all; we are all His children.", ref: "Guru Granth Sahib · Ang 611" },
    { original: "Mithat neevi Nanaka gun changiaaiyan tat", meaning: "Sweetness and humility, O Nanak, are the essence of all goodness.", ref: "Guru Granth Sahib · Ang 470" },
    { original: "Sabh ko meet hum aapan keena, hum sabhna ke sajan", meaning: "I have made everyone my friend; I am a friend to all.", ref: "Guru Granth Sahib · Ang 671" },
  ],
  humanity: [
    { meaning: "The weak can never forgive. Forgiveness is the attribute of the strong.", ref: "Mahatma Gandhi" },
    { meaning: "Peace cannot be kept by force; it can only be achieved by understanding.", ref: "Albert Einstein" },
    { meaning: "Forgiveness is not an occasional act; it is a constant attitude.", ref: "Martin Luther King Jr." },
    { meaning: "Seek first to understand, then to be understood.", ref: "Stephen R. Covey" },
    { meaning: "Whatever is begun in anger ends in shame.", ref: "Benjamin Franklin" },
    { meaning: "The people we love are worth one more conversation.", ref: "Patch Up" },
    { meaning: "Being right matters less than being together.", ref: "Patch Up" },
  ],
};

export function quotesFor(religion?: string | null): Quote[] {
  if (religion === "islam" || religion === "hinduism" || religion === "christianity" || religion === "sikhism") return QUOTES[religion];
  return QUOTES.humanity;
}
