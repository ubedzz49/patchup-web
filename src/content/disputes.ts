// one page per kind of disagreement (/help/<category>): what it usually looks like, how the panel
// helps, and a gentle first step. Written to sound like a wise elder, not a brochure
export interface DisputeStory {
  title: string;
  lead: string;
  signs: string[];
  howWeHelp: string[];
  example: { who: string; what: string; after: string };
  scholarNote: string;
}

export const DISPUTES: Record<string, DisputeStory> = {
  siblings: {
    title: "When brothers and sisters stop talking",
    lead: "You grew up sharing a room, a plate, a childhood. Now a property line, a parent's care or one careless word sits between you. It is never too late to talk.",
    signs: ["Eid, Diwali or a birthday went by in silence", "One of you feels the other was always the favourite", "Caring for ageing parents fell unevenly on one person", "A share of the house or shop became a matter of pride"],
    howWeHelp: ["Each of you first speaks alone with the panel, so nothing has to be said in anger", "In the family sittings, each person speaks while the other only listens", "Small steps between sittings, like a phone call just to ask how they are"],
    example: { who: "Imran and Salman, brothers in Pune", what: "Hadn't spoken for a year after their father's house was divided.", after: "Agreed to keep Abbu's room as it was, and to have dinner at Ammi's every Friday." },
    scholarNote: "Every tradition calls the bond between siblings sacred. A scholar of your faith can remind both of you of that, gently.",
  },
  parent_child: {
    title: "Parents and grown children, finding each other again",
    lead: "Love doesn't stop disagreements about careers, marriage, money or respect. It often makes them hurt more. A calm room helps both generations say what they really mean.",
    signs: ["A career or marriage choice became a battle", "Grown children feel unheard; parents feel disrespected", "Questions of who looks after ageing parents", "Words were said that neither side can take back alone"],
    howWeHelp: ["The psychologist helps each side hear the fear behind the anger", "A scholar can speak to duty and respect in a way both generations accept", "An understanding note writes down what you agreed, in plain words"],
    example: { who: "Priya and her father", what: "Had stopped speaking after she chose a career in Bengaluru.", after: "Agreed on a Sunday video call and a visit home every festival." },
    scholarNote: "Faith asks children to honour parents, and parents to be merciful. Hearing both from someone you trust can soften a hard line.",
  },
  husband_wife: {
    title: "Couples who want to understand each other again",
    lead: "Small things pile up: money, chores, in-laws, children, distance. Before the silence grows, sit with someone who listens to both of you equally.",
    signs: ["The same argument keeps coming back", "One of you feels alone in the marriage", "Decisions about money or children turn into fights", "Living with family has changed how you treat each other"],
    howWeHelp: ["Separate one-to-ones first, so each of you can speak freely", "Structured family sittings with simple tools to listen without interrupting", "Practical small steps you can try the same evening"],
    example: { who: "A couple in Lucknow", what: "Argued every week about household money.", after: "Agreed on a shared monthly budget and one evening a week without phones." },
    scholarNote: "Patch Up is not for violence or abuse. If you feel unsafe, please call 181 or 112. We will help you find the right support.",
  },
  in_laws: {
    title: "In-laws, under one roof or across the city",
    lead: "Two families become one, with different habits, expectations and ways of showing love. When it turns into hurt, a neutral room helps everyone feel respected.",
    signs: ["Saas and bahu barely speak at home", "A son or daughter feels torn between spouse and parents", "Questions about living together or separately", "Old taunts that never got resolved"],
    howWeHelp: ["The panel makes sure the quieter person in the family is heard too", "Ground rules in every sitting: no blaming, one person speaks at a time", "Clear agreements on the board, so nobody has to remember them alone"],
    example: { who: "A joint family in Indore", what: "Had daily friction between mother-in-law and daughter-in-law.", after: "Agreed on a shared kitchen plan and a weekly family dinner." },
    scholarNote: "Dowry demands, harassment or violence are not disputes to talk through. Please call 181 (women helpline) or 112.",
  },
  property: {
    title: "Property and inheritance, without losing each other",
    lead: "A house holds memories. A share of land holds a sense of fairness. When the two collide, families can lose far more than the property is worth.",
    signs: ["A will, or the lack of one, caused bitterness", "Ancestral property is used by one side", "Dividing a shop, land or flat feels unfair", "Talk of lawyers has already started"],
    howWeHelp: ["We separate the numbers from the hurt underneath", "A scholar can explain what your tradition says about inheritance and fairness", "If you reach an understanding, it's written down. Formal paperwork stays with your lawyer"],
    example: { who: "Two cousins in Hyderabad", what: "Disagreed about who runs their late grandfather's shop.", after: "Agreed to share the shop's accounts every month and meet each quarter." },
    scholarNote: "Patch Up is not legal mediation. If a matter is already in court, we can't take it, but we can help before it gets there.",
  },
  money: {
    title: "Money between family and friends",
    lead: "A loan given with love can become the reason two people stop meeting. Talking about it calmly, with someone neutral, is often all it takes.",
    signs: ["A loan wasn't repaid and nobody talks about it", "Shared expenses feel one-sided", "Support for a family member became a burden", "Money talk always turns into blame"],
    howWeHelp: ["A clear, calm space to say the numbers out loud", "The panel helps both sides agree on a plan that feels fair", "Small, realistic steps rather than one big promise"],
    example: { who: "Two school friends in Delhi", what: "Stopped speaking over a ₹2 lakh loan.", after: "Agreed on a monthly repayment and kept the friendship." },
    scholarNote: "Faith traditions speak often about debt, patience and generosity. A scholar can bring that wisdom to both sides.",
  },
  family_business: {
    title: "Family businesses that need a family conversation",
    lead: "Working together brings families closer, until roles, profits or someone leaving pulls them apart. The business and the bond can both survive.",
    signs: ["Unclear roles cause daily friction", "One partner feels under-valued", "Someone wants to leave the business", "Profits and salaries are a sore point"],
    howWeHelp: ["The psychologist keeps business talk from becoming personal attacks", "Agreed points on the board: who decides what, and how", "Room for the feelings underneath the numbers"],
    example: { who: "Brothers running a garment shop in Surat", what: "Argued over who controls purchasing.", after: "Agreed to split responsibilities and review together every month." },
    scholarNote: "We help you talk; we don't value businesses or give financial advice.",
  },
  relatives: {
    title: "Relatives, functions and old grudges",
    lead: "A wedding seating, a missed invitation, a comment at a function. Small things become long boycotts. Families are too short a story for that.",
    signs: ["One side of the family isn't invited anymore", "Cousins grew apart after a quarrel between elders", "A function turned into a scene", "Nobody remembers how it started, only that it hurts"],
    howWeHelp: ["Up to four people can sit together in one case", "Each person tells their side alone first", "A trusted elder can sit in as a mediator, for free"],
    example: { who: "Cousins in Jaipur", what: "Hadn't spoken since a wedding five years ago.", after: "Agreed to attend each other's family functions again." },
    scholarNote: "Keeping ties with relatives is valued in every faith. Sometimes it takes a gentle reminder from someone both sides respect.",
  },
  friends: {
    title: "Friendships worth saving",
    lead: "Some friends are family we chose. When trust breaks over money, business or a misunderstanding, it's worth one honest conversation.",
    signs: ["A misunderstanding grew because nobody talked", "Money or business came between you", "You miss each other but don't know how to start", "Pride is the only thing left in the way"],
    howWeHelp: ["A neutral place, so neither of you has to make the first awkward call alone", "The panel helps you say sorry, or hear it", "Sometimes one family sitting is enough"],
    example: { who: "Two friends from college", what: "Fell out over a failed business idea.", after: "Agreed to settle the costs and still meet on birthdays." },
    scholarNote: "Choosing a scholar is optional. Many friends only want a psychologist in the room.",
  },
  beliefs: {
    title: "When beliefs and lifestyles differ",
    lead: "Inter-faith marriages, different ways of practising, a generation that sees the world differently. Respect can be found without anyone giving up who they are.",
    signs: ["An inter-faith or inter-caste relationship divided the family", "Different levels of religious practice cause friction", "Parents and children see life very differently", "Both sides feel judged"],
    howWeHelp: ["Two scholars, one from each faith, when the family follows different faiths", "The psychologist keeps the room free of judgement", "Agreements focus on respect, not on changing anyone"],
    example: { who: "A family in Mumbai", what: "Struggled after their son married outside the community.", after: "Agreed on how to celebrate festivals together." },
    scholarNote: "Safety first: if anyone faces threats or violence over a relationship, please call 112.",
  },
  neighbours: {
    title: "Neighbours, walls and shared spaces",
    lead: "Parking, noise, a shared staircase or boundary. Living next to someone you're fighting with is exhausting. A calm conversation is usually cheaper than a long feud.",
    signs: ["Daily irritation over noise, parking or space", "A boundary or shared wall is disputed", "Complaints to the society haven't helped", "You avoid each other in the lift"],
    howWeHelp: ["Clear, practical agreements written on the board", "A neutral panel so it isn't one side against the other", "Short sittings, focused on what each side can live with"],
    example: { who: "Neighbours in a Chennai apartment", what: "Fought over parking for months.", after: "Agreed on a parking rota and a number to text instead of knocking." },
    scholarNote: "If a dispute involves threats or damage to property, please contact the police.",
  },
  other: {
    title: "Something else that's hard to talk about",
    lead: "Not every disagreement fits a category. If it's between people who once cared about each other, and it can still be solved by talking, we're here.",
    signs: ["You're not sure where to start", "It involves more than two people", "It's been going on for years", "You just want someone fair in the room"],
    howWeHelp: ["Tell us your story in your own words, or record a voice note", "Prefer to talk? Ask us to call you, and we'll set things up together", "Choose a psychologist, and if you wish, a scholar of your faith"],
    example: { who: "Many families", what: "Started without knowing what to call their problem.", after: "Found that talking with someone fair in the room was the first real step." },
    scholarNote: "Not sure if Patch Up is right for you? Book a free 10-minute call and we'll explain everything.",
  },
};
