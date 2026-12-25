// The texts printed in the PDF. The reading on screen has its own file (interpretations.ts), which is not changed.
export interface NumberInterpretation {
  title: string;
  keywords: string[];
  shortDesc: string;
  fullText: string;
}

export const lifePathInterpretations: Record<number, NumberInterpretation> = {
  1: {
    title: "The Pioneer",
    keywords: ["Independence", "Leadership", "Innovation", "Courage"],
    shortDesc: "A born leader who forges their own path with fierce independence and raw creative courage.",
    fullText: `You carry the energy of the trailblazer — the one who goes first. Your soul resonates with new beginnings, original ideas, and the courage to stand alone. Where others see dead ends, you see doorways. Your presence commands attention not through force, but through the magnetism of someone who knows exactly who they are.

Your shadow is stubbornness and isolation. Your fierce independence can push away the connections that would enrich your journey. The lesson: lead with compassion, not just conviction. You're not meant to blend in — you're meant to light the way. You do not need to be first at everything — only honest about where you want to lead.`,
  },
  2: {
    title: "The Peacemaker",
    keywords: ["Diplomacy", "Partnership", "Sensitivity", "Harmony"],
    shortDesc: "A natural mediator with profound empathy and the rare gift of uniting opposing forces.",
    fullText: `Your greatest power lies in subtlety. You read the emotional currents in a room quickly, and often sense tensions that others miss. People trust you instinctively because you genuinely care — and they can feel it. Your patience, your talent for seeing both sides, and your ability to create beauty and harmony make you extraordinary.

Your shadow is self-erasure. You may suppress your own needs to maintain peace, but this breeds resentment. True harmony includes your voice. Being a peacemaker doesn't mean being a doormat. You're here to demonstrate that working together is a strength of its own, and that connection matters more than winning.`,
  },
  3: {
    title: "The Creative Spirit",
    keywords: ["Expression", "Joy", "Communication", "Artistry"],
    shortDesc: "A radiant creative force born to inspire through self-expression, joy, and artistic vision.",
    fullText: `Creativity isn't something you do — it's who you are. Your mind generates ideas at a dizzying pace. You see beauty in unexpected places, find humor in absurdity, and carry a charisma that makes you unforgettable. Communication flows through you effortlessly — stories, poems, laughter. You bring lightness into rooms that have forgotten it.

Your shadow is scattered energy and hidden self-doubt beneath the cheerful exterior. Unexpressed feelings lead to moodiness or escapism. Your mission: use your creative gifts to inspire and connect. You're here to remind humanity that joy is not frivolous — it is essential.`,
  },
  4: {
    title: "The Builder",
    keywords: ["Structure", "Discipline", "Stability", "Dedication"],
    shortDesc: "A steady builder who turns plans into real things through discipline and dedication.",
    fullText: `While others dream and drift, you dig in and build things that endure. You value integrity above all — when you give your word, it is absolute. Your exceptional organizational skills, patience with detail, and ability to see projects through from start to finish give you a stamina others envy. Where they burn out, you persist.

Your shadow is rigidity. Your love of structure can become a prison. You may resist necessary change, clinging to routines that no longer serve you. The lesson: the strongest structures are those that can bend. Your work is to leave behind something solid — to see that good ideas do not remain only ideas.`,
  },
  5: {
    title: "The Freedom Seeker",
    keywords: ["Adventure", "Change", "Freedom", "Versatility"],
    shortDesc: "An eternal adventurer driven by insatiable curiosity and a deep need for freedom.",
    fullText: `Routine is your kryptonite; the unknown is your playground. You possess extraordinary versatility — the chameleon of the numerological world, able to reinvent yourself and connect with people from wildly different backgrounds. Your natural charm and quick wit make you good company. Your progressive thinking often places you ahead of your time.

Your shadow is excess and commitment-phobia. Your hunger for stimulation can lead to overindulgence or spreading yourself too thin. The profound lesson: true freedom includes the freedom to commit. You're the bridge between worlds — gathering wisdom through diverse experiences and sharing those insights so others can expand their own boundaries.`,
  },
  6: {
    title: "The Nurturer",
    keywords: ["Responsibility", "Love", "Care", "Home"],
    shortDesc: "A natural caretaker, devoted to love, family, and beauty in all relationships.",
    fullText: `Your heart is vast, your compassion seemingly limitless. You possess a remarkable aesthetic sense and infuse everything with grace and warmth — decorating a home, counseling a friend, simply arranging flowers. People are drawn to your loving presence because with you, they feel safe and understood in a way that's increasingly rare.

Your shadow is martyrdom. Your desire to help can become controlling. You sacrifice your wellbeing and feel bitter when it's not reciprocated. The essential lesson: you cannot pour from an empty cup. Sometimes the most loving thing is allowing others to struggle and grow. You teach love by example — by making places where people can rest and be themselves.`,
  },
  7: {
    title: "The Seeker",
    keywords: ["Wisdom", "Introspection", "Mystery", "Spirituality"],
    shortDesc: "A mystic philosopher driven by an unquenchable thirst for truth and inner wisdom.",
    fullText: `While others accept surface-level explanations, you must go deeper. You need to understand the why behind the what. Your mind is extraordinary — analytical yet intuitive, scientific yet spiritual. You hold seemingly contradictory truths simultaneously, understanding that reality is far more nuanced and mysterious than most acknowledge.

Your shadow is isolation and cynicism. Your need for solitude can become excessive, cutting you off from connections that nourish your growth. Perfectionism can paralyze you. Your mission: bridge the seen and unseen worlds. Dive deep into mysteries, then surface with pearls of insight that illuminate the path for others.`,
  },
  8: {
    title: "The Powerhouse",
    keywords: ["Authority", "Organization", "Achievement", "Practical Skill"],
    shortDesc: "A strategist drawn to responsibility, achievement, and the practical use of power.",
    fullText: `You think in terms of results. Numerology reads the 8 as the number of authority, achievement, and practical leadership. Unlike other Life Paths, yours is not asked to rise above material concerns — it is asked to handle them well. Strategy, organization, and drive tend to come naturally, and you are often the person others expect to decide.

Your shadow is workaholism and measuring your worth by your bank account. There is more to a full life than what can be counted. Your lesson: ambition and integrity can live in the same person. Build things that are useful to others, and let power be something you look after rather than something you win.`,
  },
  9: {
    title: "The Humanitarian",
    keywords: ["Compassion", "Wisdom", "Completion", "Universal Love"],
    shortDesc: "An old soul driven by universal love and a mission to serve the greater good.",
    fullText: `Nine is the last of the single digits, and tradition reads it as the widest view. Your perspective is remarkably broad — while others focus on personal concerns, you naturally see the interconnectedness of all things, the patterns connecting seemingly unrelated events. This gives you patience and tolerance, and it draws people from all walks of life.

Your shadow is clinging. Despite being the number of completion, you may struggle fiercely with release — holding onto relationships and identities past their expiration. The most important lesson: endings are sacred, creating space for new beginnings. Your work is to practice compassion at a human scale — and to include yourself in it.`,
  },
  11: {
    title: "The Illuminator",
    keywords: ["Intuition", "Inspiration", "Spiritual Messenger", "Visionary"],
    shortDesc: "A Master Number — traditionally the number of intuition, inspiration, and heightened sensitivity.",
    fullText: `Numerology describes the 11 as a bridge between the everyday and the unseen. You notice a great deal: moods, meanings, small signals that other people walk past. You may have vivid dreams, strong first impressions, and a persistent feeling that you are here for something that matters.

Your shadow is nervous tension and self-doubt. The distance between what you can imagine and what you can do on an ordinary Tuesday is hard to live with. Without grounding, the sensitivity turns against you. Your lesson: bring the inspiration down to earth — one idea at a time, in a form other people can use. This is not described as an easy path, but it is a meaningful one.`,
  },
  22: {
    title: "The Master Builder",
    keywords: ["Mastery", "Vision", "Legacy", "Transformation"],
    shortDesc: "The most powerful Master Number — often associated with building something of lasting significance for others.",
    fullText: `Numerology describes the 22 as a rare combination of large vision and practical skill: the wish to turn an ambitious idea into something that actually stands. While others think in terms of personal success, you instinctively think in terms of legacy — structures and systems that serve humanity across generations.

Your shadow is crushing self-pressure. The weight of your potential can become paralyzing if you interpret it as obligation rather than invitation. Burnout is real. Your lesson: build bridges — literal or not — between people, ideas, and possibilities, and build them in stages. Quick wins will not satisfy you for long. Something lasting might.`,
  },
  33: {
    title: "The Master Teacher",
    keywords: ["Unconditional Love", "Teaching", "Care", "Devotion"],
    shortDesc: "The rarest Master Number — traditionally the teacher who leads through care.",
    fullText: `The 33 is the rarest number in this system, and tradition reads it as love put to work. You do not only feel for individuals; you feel for people in general, including the ones you will never meet. When that empathy has a direction, others learn from the way you treat them.

Your shadow is depletion. Living for others can consume you when there are no firm limits. You may attract relationships in which you do all the carrying, or lose yourself in someone else's pain. The key lesson: your own needs belong on the list. Your work is to teach by example — to show that love and limits can exist in the same person.`,
  },
};

export const expressionInterpretations: Record<number, NumberInterpretation> = {
  1: { title: "The Original Thinker", keywords: ["Innovation", "Self-reliance", "Ambition"], shortDesc: "Your name points to original thought and independent achievement — a leaning toward pioneering leadership.", fullText: `Your name carries the vibration of the innovator. Numerology reads in it a taste for original thinking and self-directed work. You possess latent talents for entrepreneurship, creative problem-solving, and inspiring others through conviction.\n\nTo fulfill this vibration, trust your ideas even when they contradict popular opinion. Initiate rather than follow. The more you practice leading, the more natural the role becomes.` },
  2: { title: "The Harmonizer", keywords: ["Cooperation", "Intuition", "Sensitivity"], shortDesc: "Your name encodes partnership and diplomacy — a leaning toward uniting and harmonizing.", fullText: `Your name vibrates with the energy of the peacemaker. Your talents include emotional intelligence, reading between the lines, and finding agreement where others see only conflict. You are often the glue that holds a team together.\n\nEmbrace your receptive nature as strength, not passivity. You do your best work in roles that make other people better at theirs.` },
  3: { title: "The Communicator", keywords: ["Creativity", "Expression", "Joy"], shortDesc: "Your name blazes with creative fire — a leaning toward inspiring and uplifting through artistic vision.", fullText: `Your name is a vessel for artistic expression and infectious joy. You have natural charisma that makes people want to listen, and a way with words that moves hearts. Humor comes naturally, and you understand what laughter does for a room.\n\nResist scattering your energy across too many projects. Choose your medium and develop true mastery. Focus makes your creative work easier to recognize as yours.` },
  4: { title: "The Organizer", keywords: ["Structure", "Reliability", "Hard Work"], shortDesc: "Your name carries the vibration of the organizer — a leaning toward creating enduring structures.", fullText: `Your name vibrates with reliability, hard work, and practical wisdom that turns chaos into order. You possess an instinctive understanding of how things fit together — structures, systems, organizations. People trust you because your word is your bond.\n\nEmbrace your role as the foundation-builder. Your path isn't glamorous, but every great achievement rests on the kind of solid foundation people like you create.` },
  5: { title: "The Adventurer", keywords: ["Freedom", "Versatility", "Change"], shortDesc: "Your name encodes freedom and versatile experience — a leaning toward bridging different worlds.", fullText: `Your name vibrates with freedom, adaptability, and insatiable curiosity. You possess a magnetic personality effective in any field requiring quick thinking. Your versatility is remarkable, and you can reinvent yourself when life asks for it.\n\nChannel your love of freedom into constructive paths. Your task: gather wisdom through diverse experiences, then serve as a bridge between different cultures, ideas, and perspectives.` },
  6: { title: "The Caretaker", keywords: ["Service", "Beauty", "Responsibility"], shortDesc: "Your name carries love, service, and aesthetic beauty — a leaning toward nurturing and care.", fullText: `Your name resonates with the caretaker — someone whose fulfillment comes through service to family, community, and ideals of beauty. You have an extraordinary aesthetic sense and can create harmony in spaces, relationships, and communities.\n\nBalance giving with receiving. Create places of beauty and safety where others can rest — but not at your own expense. Care lasts longer when it includes you.` },
  7: { title: "The Analyst", keywords: ["Wisdom", "Research", "Spirituality"], shortDesc: "Your name vibrates with deep analysis and spiritual seeking — a leaning toward uncovering hidden truths.", fullText: `Your name carries the vibration of the truth-seeker. You possess a mind that naturally goes deeper than surface appearances — brilliant at investigation, scientific inquiry, and philosophical contemplation. Your intuition is worth listening to, and worth checking.\n\nHonor both your need for solitude and your responsibility to share insights. Become a vessel for wisdom — gathering it through study and experience, then distilling it for others.` },
  8: { title: "The Executive", keywords: ["Power", "Achievement", "Material Mastery"], shortDesc: "Your name resonates with authority and material achievement — a leaning toward powerful leadership.", fullText: `Your name vibrates with executive energy — a natural command that suits the places where decisions are made. You possess business acumen, strategic thinking, and instinctive understanding of power dynamics.\n\nWield power with wisdom and generosity. Treat achievement as a means, not an end, and put your drive behind something larger than yourself.` },
  9: { title: "The Philanthropist", keywords: ["Compassion", "Global Vision", "Completion"], shortDesc: "Your name carries the highest single-digit vibration — a leaning toward universal service and artistic mastery.", fullText: `Your name resonates with the humanitarian and the artist whose vision extends beyond personal concerns. Your creative abilities are significant, and your work often carries a message of universal truth. You possess natural wisdom from seeing interconnectedness.\n\nLearn the art of letting go — releasing attachment to outcomes while maintaining passionate engagement. Your number is about completion: ending cycles well and making space for new beginnings.` },
  11: { title: "The Visionary Messenger", keywords: ["Inspiration", "Insight", "Sensitivity"], shortDesc: "A Master vibration, traditionally linked with inspiration and with sharing what you see.", fullText: `Numerology reads this name as the messenger: someone who picks up ideas and impressions early and feels the need to put them into words. Your sensitivity is a real tool, and like any tool it needs a steady hand.\n\nFind the courage to share your ideas even when they seem impractical, then ask someone practical what is missing. Inspiration becomes useful when other people can understand it and act on it.` },
  22: { title: "The Architect", keywords: ["Large Vision", "Practical Mastery", "Service"], shortDesc: "The Master Builder vibration — traditionally the number of large plans carried out with patience.", fullText: `Your name resonates with the Master Builder: imagination combined with practical skill. You tend to see possibilities where others see limits, and you enjoy the work of making them real.\n\nChoose a scale that is honest. A large plan built in stages, with other people, for a purpose beyond pride, suits this number better than one heroic effort. Build structures and systems that stay useful after you leave the room.` },
  33: { title: "The Teacher of Love", keywords: ["Service", "Compassion", "Teaching"], shortDesc: "The highest Master Number — traditionally a rare talent for teaching through kindness.", fullText: `Your name is read as the caring teacher, someone whose kindness reaches past their own circle. People often relax around you, and tell you more than they planned to.\n\nOffer that warmth while keeping your own limits. You are not responsible for how other people feel. You teach best when they can see that you also look after yourself.` },
};

export const soulUrgeInterpretations: Record<number, NumberInterpretation> = {
  1: { title: "The Independent Heart", keywords: ["Autonomy", "Self-direction", "Originality"], shortDesc: "Deep inside, you crave complete independence and the freedom to follow your own unique path.", fullText: `Beneath everything you show the world, your deepest desire is for independence and the freedom to be completely, authentically yourself. You feel most fulfilled when pioneering something new, leading by your own vision, proving your unique approach has value.\n\nThis drive makes you restless in environments demanding conformity. Stop apologizing for your need to be an individual — start treating it as a real need.` },
  2: { title: "The Loving Heart", keywords: ["Connection", "Peace", "Partnership"], shortDesc: "Your deepest desire is for profound emotional connection that makes you feel truly seen.", fullText: `More than success, recognition, or adventure, what your soul craves is to love and be loved in a way that feels genuinely reciprocal. Harmony around you is not a luxury; it is a need. Discord stays with you longer than it stays with most people.\n\nYour sensitivity is your gift, but it makes you vulnerable to losing yourself in relationships. The deepest connection begins with connection to yourself — know and love who you are before merging with another.` },
  3: { title: "The Joyful Heart", keywords: ["Self-expression", "Creativity", "Recognition"], shortDesc: "At your core, you long to express yourself fully and be appreciated for your unique creative gifts.", fullText: `You do not only want to create — you need to. Without an outlet for your creative energy, ordinary days feel too small. Recognition matters not because you're vain, but because it confirms your inner world has value.\n\nNotice what a week without making anything does to your mood. Keep a small space for creativity in most days, and protect it from being useful.` },
  4: { title: "The Grounded Heart", keywords: ["Security", "Order", "Achievement"], shortDesc: "Deep within, you crave stability and the satisfaction of building something lasting.", fullText: `Your soul seeks the profound satisfaction of creating enduring value. You feel most fulfilled with a clear plan, solid routine, and tangible evidence your efforts produce lasting results. There's a craftsman quality to your nature — deep satisfaction from mastering skills and doing things properly.\n\nUncertainty bothers you more than you like to admit. Honor your need for structure while allowing room for growth — both are essential.` },
  5: { title: "The Free Heart", keywords: ["Freedom", "Experience", "Stimulation"], shortDesc: "Your soul burns with desire for freedom, variety, and experiencing everything life offers.", fullText: `You feel most alive experiencing something new — a new place, idea, person, sensation. Routine wears you down. You need variety the way others need stability, and without it you feel like a caged bird.\n\nTrue freedom isn't about running away — it's having the courage to run toward your deepest truth. That difference is worth writing about.` },
  6: { title: "The Devoted Heart", keywords: ["Love", "Family", "Beauty"], shortDesc: "Your soul yearns to love completely and create a life filled with beauty and harmony.", fullText: `More than anything, your soul longs to create a sanctuary where those you care about feel safe, valued, and nourished. Aesthetic harmony isn't superficial — it reflects the inner harmony your soul craves. Ugliness, discord, and injustice bother you more than you show.\n\nYour desire to help can cross into codependency. Extend the same loving devotion to yourself that you so naturally offer to others.` },
  7: { title: "The Seeking Heart", keywords: ["Truth", "Solitude", "Understanding"], shortDesc: "Deep within, your soul craves spiritual understanding and the revelation of hidden truths.", fullText: `Your soul hungers for genuine wisdom — authentic understanding of life's mysteries, and the peace that comes from knowing rather than merely believing. Solitude isn't lonely for you — it's luxurious. In silence, you hear answers to questions most haven't thought to ask.\n\nYour need for privacy and discomfort with small talk makes perfect sense once you understand this drive. Structure your life to honor depth while maintaining essential human connections.` },
  8: { title: "The Ambitious Heart", keywords: ["Power", "Success", "Recognition"], shortDesc: "You are drawn to achievement, authority, and work that earns respect.", fullText: `This isn't shallow ambition — it is a wish to be trusted with decisions that matter. Financial security stands for freedom and influence in your mind, and for the ability to carry out what you plan.\n\nDon't let drive for achievement overshadow emotional connections. Deep down, you value relationships just as much as worldly accomplishments.` },
  9: { title: "The Compassionate Heart", keywords: ["Service", "Compassion", "Universal Love"], shortDesc: "Your soul yearns to serve humanity and contribute something meaningful to the world.", fullText: `Your soul operates on a universal frequency, feeling other people's joy and pain almost as your own. Material pursuits feel empty unless connected to a larger purpose. You feel most fulfilled when making a difference — through art, teaching, helping, or simply being kind.\n\nChannel your compassion effectively rather than burning out trying to save everyone. Serve without losing yourself in the process.` },
  11: { title: "The Inspired Heart", keywords: ["Meaning", "Intuition", "Higher Purpose"], shortDesc: "Deep within, you long for meaning, inspiration, and moments that feel larger than daily life.", fullText: `Your deepest desire is for meaning. You feel most yourself in moments of clarity — in music, in nature, in prayer, or in a conversation that suddenly goes deep. Those moments matter to you, and it is worth making room for them.\n\nThen bring them back down to earth. Live what you believe in practical, ordinary ways that other people can see.` },
  22: { title: "The Visionary Heart", keywords: ["Grand Purpose", "World-building", "Legacy"], shortDesc: "You are driven to build something large, useful, and lasting.", fullText: `Small thinking suffocates your soul. You need goals that stretch you, and you feel most alive when you work on something bigger than one person can finish.\n\nPace yourself. Build systematically. A big wish becomes a real thing one solid step at a time, and usually with help.` },
  33: { title: "The Caring Heart", keywords: ["Unconditional Love", "Kindness", "Sacrifice"], shortDesc: "You long to love without conditions and to be of real use to others.", fullText: `Your deepest drive is toward kindness and service. You feel most fulfilled when your care makes someone's day lighter, and you rarely need anyone to notice.\n\nKeep the intention, and add limits. Care that consumes you does not last, and the people you love would rather have you rested.` },
};

export const personalityInterpretations: Record<number, NumberInterpretation> = {
  1: { title: "The Commanding Presence", keywords: ["Strong", "Confident", "Direct"], shortDesc: "Others perceive you as a natural leader with confidence and the assertiveness to make things happen.", fullText: `You project an aura of confidence and self-assurance that commands immediate attention. People perceive you as someone who knows what they want and isn't afraid to pursue it. Your energy communicates "I can handle this."\n\nBe aware this can create distance — people may assume you don't need help or support. Showing vulnerability selectively deepens connections without sacrificing respect.` },
  2: { title: "The Gentle Presence", keywords: ["Approachable", "Warm", "Tactful"], shortDesc: "Others see you as warm, approachable, and naturally diplomatic — putting everyone at ease.", fullText: `People perceive you as someone who genuinely listens and cares about their feelings. You radiate quiet grace that puts others at ease. Your outward energy says "I'm here for you" — drawing people to confide in you quickly.\n\nSome may mistake softness for weakness. Displaying your inner steel occasionally reminds others that kindness and strength aren't mutually exclusive.` },
  3: { title: "The Charismatic Presence", keywords: ["Charming", "Expressive", "Entertaining"], shortDesc: "The world sees you as charismatic and entertaining — someone whose charm lights up every room.", fullText: `When you enter a room, people notice. Not because you're loud, but because you have a natural charisma. Others see you as witty, creative, and genuinely fun to be around. You dress with flair and express yourself with natural dramatic timing.\n\nOthers may not always take you seriously. When you need to convey depth, consciously modulating your expressiveness helps them see the substance beneath the sparkle.` },
  4: { title: "The Reliable Presence", keywords: ["Dependable", "Practical", "Organized"], shortDesc: "Others perceive you as solid and dependable — someone who can be trusted completely.", fullText: `People perceive you as someone who has their life together and whose word is as solid as bedrock. You radiate stability. Your appearance communicates professional respect and methodical competence.\n\nOthers may see you as rigid or overly serious. Occasionally showing your lighter, more spontaneous side prevents typecasting as all work and no play.` },
  5: { title: "The Magnetic Presence", keywords: ["Dynamic", "Exciting", "Versatile"], shortDesc: "The world sees you as dynamic and irresistibly magnetic — bringing energy wherever you go.", fullText: `People perceive you as someone who lives life at full volume — adventurous, daring, impossible to ignore. Your energy communicates freedom and delicious unpredictability. Your body language is open and invites adventure.\n\nSome may wonder if your exciting exterior masks lack of depth. Demonstrating follow-through on important matters helps others trust your substance as much as they enjoy your sparkle.` },
  6: { title: "The Nurturing Presence", keywords: ["Caring", "Responsible", "Beautiful"], shortDesc: "Others see you as caring and aesthetically refined — creating beauty and warmth wherever you go.", fullText: `People perceive you as someone who genuinely cares about others' wellbeing with a natural eye for beauty. You radiate domestic grace and emotional availability. Others find it easy to trust you.\n\nOthers may take your caretaking for granted. Setting clear boundaries while maintaining warmth teaches others to reciprocate the care you so generously offer.` },
  7: { title: "The Mysterious Presence", keywords: ["Enigmatic", "Intelligent", "Reserved"], shortDesc: "Others perceive you as intriguingly mysterious — an intellectual with hidden depths worth discovering.", fullText: `You project an aura of quiet intelligence and self-contained mystery. People sense depth in you and are intrigued by what lies beneath your composed exterior. Your energy says "there's much more here than meets the eye."\n\nThis reserve can be misread as coldness or arrogance. Offering small windows into your inner world rewards those who take the time to know you and prevents isolation.` },
  8: { title: "The Powerful Presence", keywords: ["Authoritative", "Successful", "Commanding"], shortDesc: "Others see you as powerful, successful, and naturally authoritative — someone who gets things done.", fullText: `You project an image of competence, authority, and material success. People perceive you as a natural boss — someone who can handle complex situations and make tough decisions without flinching. Your presence communicates "I mean business."\n\nThis can intimidate people who might otherwise become allies. Balancing your powerful exterior with moments of warmth and accessibility creates loyal relationships that amplify your influence.` },
  9: { title: "The Worldly Presence", keywords: ["Sophisticated", "Compassionate", "Refined"], shortDesc: "The world sees you as wise, compassionate, and sophisticated — someone with a universal quality.", fullText: `People perceive you as someone who has seen and understood much of life. You project a quality of worldly wisdom, tolerance, and refinement that makes you seem approachable regardless of background. Your energy communicates universal acceptance.\n\nOthers may place you on a pedestal, expecting perfection. Showing your human side — including struggles and imperfections — creates more authentic connections.` },
  11: { title: "The Luminous Presence", keywords: ["Inspiring", "Ethereal", "Magnetic"], shortDesc: "Others sense something unusual about you — an inspiring quality they can't quite name.", fullText: `People perceive an unusual quality in you — something bright and slightly different that they can't quite put into words. You project depth and enthusiasm, and that can move others, sometimes without a word.\n\nThis can make practical conversations harder. Plain, down-to-earth behavior helps others connect with you as a person, not just a presence.` },
  22: { title: "The Visionary Leader", keywords: ["Commanding", "Inspiring", "Formidable"], shortDesc: "Others perceive you as a capable visionary — someone who thinks big and knows how to plan.", fullText: `People see both imagination and practical skill in you, and that combination makes ambitious plans sound possible.\n\nThis perception can create isolation if others feel they can't relate to your intensity. Making your grand vision accessible through storytelling and genuine connection helps you find the people the plan needs.` },
  33: { title: "The Warm Presence", keywords: ["Loving", "Wise", "Gentle"], shortDesc: "Others experience you as warm and generous — someone who is easy to be near.", fullText: `People notice an unusual kindness in you. You listen without hurry, and many will feel at ease with you sooner than they expect to.\n\nThis can also attract people who want you to solve things they have not tried to solve themselves. Warm, clear limits keep your care where it is welcome and useful.` },
};

export const personalYearInterpretations: Record<number, NumberInterpretation> = {
  1: { title: "Year of New Beginnings", keywords: ["Fresh Start", "Initiative", "Independence"], shortDesc: "In numerology, the first year of a new nine-year cycle: a time for starting.", fullText: `Tradition reads this as a reset year — the start of a new nine-year cycle. The theme is initiative: making decisions, beginning things, and choosing projects that fit who you are now rather than who you were nine years ago.\n\nUse it as a question. If this were the first page of a new chapter, what would you want it to say? Pick one beginning, make it small enough to start this month, and give it a date.` },
  2: { title: "Year of Partnership", keywords: ["Patience", "Cooperation", "Relationships"], shortDesc: "A year for relationships, patience, and letting things develop at their own pace.", fullText: `After the push of a 1 year, tradition reads a 2 year as slower. The theme is cooperation: listening, supporting, and giving what you started time to grow.\n\nPay attention to partnerships, personal and professional. Ask where you are forcing something that needs patience, and where you are waiting for something that needs a conversation.` },
  3: { title: "Year of Expression", keywords: ["Creativity", "Social Life", "Joy"], shortDesc: "A year for creative expression, company, and joy.", fullText: `Tradition reads this as the most sociable year of the cycle. The theme is expression: making things, speaking up, and enjoying the people around you.\n\nThe usual difficulty of a 3 year is scattering your energy. Choose one or two creative projects and let the rest wait. Finished and imperfect is a better aim than started and brilliant.` },
  4: { title: "Year of Foundation", keywords: ["Hard Work", "Structure", "Discipline"], shortDesc: "A year for steady building, order, and practical foundations.", fullText: `Tradition reads this as the working year of the cycle. The theme is structure: routines, plans, paperwork, and the practical side of life that is easy to postpone.\n\nIt can feel demanding. Choose the one foundation that would make the most difference, work on it a little each week, and plan your rest as carefully as your effort.` },
  5: { title: "Year of Freedom", keywords: ["Change", "Adventure", "Liberation"], shortDesc: "A year for change, movement, and trying something new.", fullText: `Tradition reads this as the turning point of the cycle. The theme is freedom: new places, new people, new ways of doing familiar things. Plans may move, and flexibility helps.\n\nYou do not have to change everything. Choose one change on purpose, see it through, and notice which routines you miss and which you do not.` },
  6: { title: "Year of Responsibility", keywords: ["Family", "Home", "Service"], shortDesc: "A year for home, family, love, and responsibility.", fullText: `Tradition reads this as the family year. The theme is care: for the people close to you, for your home, and for the promises you have made.\n\nThe question of a 6 year is balance. Which responsibilities did you choose, and which did you only inherit? Give generously to the first kind, and put your own name on the list of people you look after.` },
  7: { title: "Year of Inner Growth", keywords: ["Reflection", "Wisdom", "Solitude"], shortDesc: "A quieter year for reflection, study, and time alone.", fullText: `Tradition reads this as the inward year. The theme is understanding: reading, learning, thinking, and being alone without being lonely.\n\nProgress in a 7 year is hard to show to others. Keep notes, so that you can see it yourself. And tell the people who matter when you are going quiet, so that they do not have to guess.` },
  8: { title: "Year of Achievement", keywords: ["Ambition", "Authority", "Results"], shortDesc: "A year for ambition, responsibility, and practical results.", fullText: `Tradition reads this as the year of authority. The theme is effort with a purpose: work, money, leadership, and the decisions that adults tend to postpone.\n\nNumerology cannot tell you whether a deal is good. Use the theme to look clearly at your own numbers, ask for what your work is worth, and get proper advice before any large financial decision.` },
  9: { title: "Year of Completion", keywords: ["Release", "Transformation", "Endings"], shortDesc: "A year for finishing, letting go, and making room.", fullText: `Tradition reads this as the last year of the nine-year cycle. The theme is completion: finishing what is nearly finished, and letting go of what no longer fits.\n\nThis need not be dramatic. Clear a drawer, close a project, thank someone, forgive a small debt. Then write down what you want to carry into the next beginning.` },
  11: { title: "Year of Inspiration", keywords: ["Intuition", "Sensitivity", "Inspiration"], shortDesc: "A Master Number year, read as a sensitive and inspired version of the 2 year.", fullText: `Tradition reads an 11 year as a 2 year with the volume turned up. The theme is intuition: noticing more, feeling more, and looking for meaning.\n\nThat can be tiring as well as inspiring. Keep a notebook for ideas, choose one to work on, and keep your ordinary anchors: sleep, walks, regular meals, people who know you well.` },
  22: { title: "Year of Building", keywords: ["Building", "Legacy", "Planning"], shortDesc: "A Master Builder year, read as a larger version of the 4 year.", fullText: `Tradition reads a 22 year as a 4 year on a bigger scale. The theme is building something useful that outlasts the moment.\n\nThink big, then plan small. Divide the idea into stages, decide what the first stage looks like, and find the people who are good at what you are not. A 22 year is not a reason to take risks you cannot afford.` },
  33: { title: "Year of Care", keywords: ["Care", "Teaching", "Kindness"], shortDesc: "A very rare Master Number year, read as a deeper version of the 6 year.", fullText: `Tradition reads a 33 year as a 6 year with a wider circle. The theme is care: teaching, supporting, and being kind on purpose.\n\nThe difficulty is doing too much. Decide in advance how much you can give, and to whom. Kindness that has a limit usually lasts longer.` },
};

// Keyed by the day of the month (1-31), not by the reduced Birthday Number.
export const birthdayInterpretations: Record<number, string> = {
  1: "Born on the 1st: You carry the gift of original leadership. Your special talent is the ability to initiate — to see what needs to exist and bring it into being through will and creativity.",
  2: "Born on the 2nd: You carry the gift of intuitive diplomacy. Your special talent is reading the unspoken — sensing what others need before they know it themselves.",
  3: "Born on the 3rd: You carry the gift of joyful expression. Your special talent is the ability to transform any idea into something that moves, inspires, or delights others.",
  4: "Born on the 4th: You carry the gift of practical mastery. Your special talent is turning chaos into order and dreams into tangible, lasting structures.",
  5: "Born on the 5th: You carry the gift of dynamic adaptability. Your special talent is thriving in change — seeing opportunity where others see only disruption.",
  6: "Born on the 6th: You carry the gift of nurturing wisdom. Your special talent is creating environments where people feel safe enough to rest and grow.",
  7: "Born on the 7th: You carry the gift of penetrating insight. Your special talent is seeing through surface appearances to the hidden truth beneath.",
  8: "Born on the 8th: You carry the gift of practical ambition. Your special talent is understanding the flow of resources and directing them toward meaningful achievement.",
  9: "Born on the 9th: You carry the gift of universal compassion. Your special talent is the ability to see the best in people and inspire them toward their highest potential.",
  10: "Born on the 10th: You carry the amplified gift of the pioneer with added sensitivity. Your leadership is both visionary and deeply attuned to others' needs.",
  11: "Born on the 11th: You carry the Master Number gift of spiritual illumination. Your special talent is picking up inspired ideas early and helping others see them.",
  12: "Born on the 12th: You carry the gift of creative communication. Your special talent is synthesizing complex ideas into forms that are both beautiful and universally accessible.",
  13: "Born on the 13th: You carry the gift of transformative building. Your special talent is taking what's broken and rebuilding it stronger — turning obstacles into cornerstones.",
  14: "Born on the 14th: You carry the gift of grounded freedom. Your special talent is finding adventure and growth within structure — freedom through mastery rather than escape.",
  15: "Born on the 15th: You carry the gift of magnetic nurturing. Your special talent is combining personal magnetism with genuine care, so people tend to stay close to you.",
  16: "Born on the 16th: You carry the gift of spiritual depth. Your special talent is accessing profound inner wisdom in periods of solitude and introspection.",
  17: "Born on the 17th: You carry the gift of spiritual authority. Your special talent is wielding influence with integrity, and wanting success that agrees with your values.",
  18: "Born on the 18th: You carry the gift of powerful compassion. Your special talent is combining material strength with humanitarian vision to create meaningful change.",
  19: "Born on the 19th: You carry the gift of independent wisdom. Your special talent is pioneering new paths while carrying the accumulated wisdom of past experiences.",
  20: "Born on the 20th: You carry the gift of heightened sensitivity. Your special talent is perceiving the subtle currents of emotion and energy that shape every interaction.",
  21: "Born on the 21st: You carry the gift of creative charm. Your special talent is communicating with such warmth and creativity that people remember the conversation.",
  22: "Born on the 22nd: You carry the Master Builder gift. Your special talent is envisioning grand possibilities and having the practical sense to work on them.",
  23: "Born on the 23rd: You carry the gift of versatile communication. Your special talent is adapting your message to any audience while maintaining authenticity and spark.",
  24: "Born on the 24th: You carry the gift of devoted service. Your special talent is combining practical skills with genuine love to create lasting value for others.",
  25: "Born on the 25th: You carry the gift of intuitive analysis. Your special talent is combining sharp intellect with deep intuition to notice what others miss.",
  26: "Born on the 26th: You carry the gift of responsible power. Your special talent is managing resources and people with both authority and genuine care for their wellbeing.",
  27: "Born on the 27th: You carry the gift of compassionate leadership. Your special talent is leading through inspiration and universal understanding rather than force.",
  28: "Born on the 28th: You carry the gift of independent partnership. Your special talent is maintaining strong individuality while building powerful collaborative relationships.",
  29: "Born on the 29th: You carry the gift of visionary sensitivity. Your special talent is sensing what matters early and putting it into words others can use.",
  30: "Born on the 30th: You carry the gift of amplified expression. Your special talent is communicating with such power and creativity that your words leave lasting impressions.",
  31: "Born on the 31st: You carry the gift of creative discipline. Your special talent is combining artistic vision with methodical execution — imagination grounded in reality.",
};

export function getInterpretation(type: string, number: number): NumberInterpretation | undefined {
  switch (type) {
    case "lifePath": return lifePathInterpretations[number];
    case "expression": return expressionInterpretations[number];
    case "soulUrge": return soulUrgeInterpretations[number];
    case "personality": return personalityInterpretations[number];
    case "personalYear": return personalYearInterpretations[number];
    default: return undefined;
  }
}

/**
 * The Pythagorean tables only cover 1-9 plus the master numbers 11/22/33.
 * Three calculators can legitimately fall outside that set:
 *
 *   calculateSoulUrge()     -> 0 when the name has no A/E/I/O/U ("Lynn Smyth")
 *   calculatePersonality()  -> 0 when the name has no consonants ("Aoi")
 *   calculateExpression()   -> 0 when the name has no Latin letters at all
 *                              (Cyrillic, Chinese, Arabic, digits, empty)
 *
 * Previously the results screen used `getInterpretation(...)!`, so any of
 * those inputs returned undefined, <NumerologySection> threw on
 * `interpretation.fullText`, and — with no error boundary — the entire app
 * unmounted into a blank page. This accessor always returns something
 * renderable, and says plainly why the number is missing instead of
 * inventing a value.
 */
export function getInterpretationSafe(type: string, number: number): NumberInterpretation {
  const found = getInterpretation(type, number);
  if (found) return found;

  const reason =
    type === "soulUrge"
      ? "Your birth name contains no vowels (A, E, I, O, U), so the vowel sum is zero and this number cannot be derived."
      : type === "personality"
        ? "Your birth name contains no consonants, so this number cannot be derived."
        : type === "expression"
          ? "Your birth name contains no Latin letters (A-Z), so this number cannot be derived."
          : "This number could not be derived from the name and birth date provided.";

  return {
    title: "Not derivable from this name",
    keywords: ["Data Incomplete", "Latin Alphabet"],
    shortDesc: reason,
    fullText: `${reason}

This is not a flaw in your chart — it is a limit of the Pythagorean method, which maps the letters A to Z onto the numbers 1 to 9. Names written in another script, or names that happen to lack a whole class of letters, simply fall outside the system for this particular number.

Everything else on this page is still calculated normally from your birth date and any letters that were readable. Treat this card as a blank rather than a warning.

To fill it in, reload this page and enter your full birth name exactly as it appears on your birth certificate, using Latin letters. If your name is not written in Latin script, a transliteration (for example a passport spelling) will give you a complete chart.`,
  };
}
