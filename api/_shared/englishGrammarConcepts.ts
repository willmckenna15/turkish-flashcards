import type { GrammarConcept } from "../../src/types";

// The English grammar syllabus, for Turkish speakers learning English
// (roughly A1–B2). Ids start with "en-" so they can share user settings and
// concept stats with the Turkish syllabus without colliding. As with the
// Turkish list, an existing id must never change or be removed.
const c = (
  id: string,
  name: string,
  nameTr: string,
  category: string,
  description: string,
  pervasive = false
): GrammarConcept => ({ id: `en-${id}`, name, nameTr, category, description, ...(pervasive ? { pervasive } : {}) });

export const englishGrammarConcepts: GrammarConcept[] = [
  // Tenses
  c("present-simple", "Present simple", "Geniş zaman (Present simple)", "Tenses",
    "Habits, facts and routines, with third-person -s, e.g. She works in a bank. Water boils at 100 degrees."),
  c("present-continuous", "Present continuous", "Şimdiki zaman (Present continuous)", "Tenses",
    "be + -ing for actions happening now or around now, e.g. I am reading. They're staying with friends this week."),
  c("past-simple", "Past simple", "Geçmiş zaman (Past simple)", "Tenses",
    "Finished past actions, regular -ed and irregular forms, e.g. We visited Izmir. She went home early."),
  c("past-continuous", "Past continuous", "Geçmişte süreklilik (Past continuous)", "Tenses",
    "was/were + -ing for an action in progress in the past, often interrupted, e.g. I was cooking when you called."),
  c("present-perfect", "Present perfect", "Present perfect (have + V3)", "Tenses",
    "have/has + past participle for experience, recent events and unfinished time, e.g. I have never been to London. She has just left."),
  c("present-perfect-continuous", "Present perfect continuous", "Present perfect continuous", "Tenses",
    "have/has been + -ing for an activity continuing up to now, e.g. I have been waiting for an hour."),
  c("past-perfect", "Past perfect", "Past perfect (had + V3)", "Tenses",
    "had + past participle for an earlier past, e.g. The film had started when we arrived."),
  c("future-will", "Future with will", "Gelecek zaman: will", "Tenses",
    "will + verb for predictions, offers and instant decisions, e.g. I'll help you. It will rain tomorrow."),
  c("future-going-to", "Future with going to", "Gelecek zaman: going to", "Tenses",
    "be going to + verb for plans and evidence-based predictions, e.g. We're going to move. Look, it's going to fall."),
  c("future-present-continuous", "Present continuous for arrangements", "Planlanmış gelecek (Present continuous)", "Tenses",
    "Fixed future arrangements, e.g. I'm meeting Ali on Friday."),
  c("used-to", "Used to", "Eskiden yapılanlar: used to", "Tenses",
    "Past habits and states that are no longer true, e.g. I used to live in Ankara. Did you use to play football?"),

  // Verb basics
  c("to-be", "Verb 'to be'", "'To be' fiili (am/is/are)", "Verb basics",
    "am/is/are and was/were for identity, description and location, e.g. She is a teacher. We were tired.", true),
  c("there-is", "There is / there are", "Var/yok: there is / there are", "Verb basics",
    "Saying something exists, e.g. There is a cat in the garden. There aren't any shops here."),
  c("have-got", "Have / have got", "Sahiplik: have / have got", "Verb basics",
    "Possession, e.g. I have two brothers. She's got a new car."),
  c("questions-do", "Questions with do/does/did", "Soru: do/does/did", "Verb basics",
    "Auxiliary do in questions, e.g. Do you like tea? Where did she go?"),
  c("negatives", "Negatives (don't, didn't, isn't)", "Olumsuz cümleler (don't, didn't, isn't)", "Verb basics",
    "Making verbs negative with auxiliaries, e.g. I don't know. He didn't come. It isn't cold."),
  c("wh-questions", "Wh- questions", "Soru kelimeleri (what, where, why…)", "Verb basics",
    "Questions with what, where, when, why, who, how, which, e.g. Why are you laughing? How long did it take?"),
  c("question-tags", "Question tags", "Onay soruları (isn't it?, don't you?)", "Verb basics",
    "Short tags that check or invite agreement, e.g. It's cold, isn't it? You live here, don't you?"),
  c("imperatives", "Imperatives", "Emir kipi", "Verb basics",
    "Instructions and requests, e.g. Close the door. Don't be late. Let's go."),

  // Modals
  c("can-could", "Can / could (ability, requests)", "Yetenek ve rica: can / could", "Modals",
    "Ability and polite requests, e.g. I can swim. Could you open the window?"),
  c("must-have-to", "Must / have to", "Zorunluluk: must / have to", "Modals",
    "Obligation and its absence, e.g. You must wear a seatbelt. I have to work. You don't have to come."),
  c("should", "Should (advice)", "Tavsiye: should", "Modals",
    "Advice and recommendations, e.g. You should see a doctor. Should I call her?"),
  c("may-might", "May / might (possibility)", "Olasılık: may / might", "Modals",
    "Possibility, e.g. It might rain. She may be at home."),
  c("deduction", "Must / can't (deduction)", "Çıkarım: must be / can't be", "Modals",
    "Logical conclusions, e.g. He must be tired. That can't be true. They must have left."),
  c("would-like", "Would like / would rather", "İstek: would like / would rather", "Modals",
    "Polite wants and preferences, e.g. I'd like a coffee. I'd rather stay home."),

  // Nouns & determiners
  c("articles", "Articles (a/an/the)", "Tanımlıklar (a/an/the)", "Nouns & determiners",
    "Indefinite and definite articles and when to omit them, e.g. I saw a dog. The dog was big. I like music."),
  c("plurals", "Plurals", "Çoğul isimler", "Nouns & determiners",
    "Regular and irregular plurals, e.g. books, boxes, children, people, women."),
  c("countable-uncountable", "Countable and uncountable nouns", "Sayılabilen ve sayılamayan isimler", "Nouns & determiners",
    "much/many, a lot of, some/any, a few/a little, e.g. How much water? How many apples? I need some advice."),
  c("possessives", "Possessives ('s, my, mine)", "İyelik ('s, my, mine)", "Nouns & determiners",
    "Possessive 's and possessive adjectives/pronouns, e.g. Ayşe's bag. This is my book; that one is yours."),
  c("demonstratives", "This / that / these / those", "İşaret sıfatları (this/that/these/those)", "Nouns & determiners",
    "Pointing to near and far things, e.g. This coffee is hot. Those shoes are expensive."),
  c("quantifiers", "Quantifiers (all, both, each, every, none)", "Miktar belirteçleri (all, both, every…)", "Nouns & determiners",
    "e.g. Both of my parents work. Every student passed. None of them came."),

  // Pronouns
  c("subject-object-pronouns", "Subject and object pronouns", "Özne ve nesne zamirleri (I/me, he/him…)", "Pronouns",
    "I/me, he/him, she/her, we/us, they/them, e.g. She called me. We saw them.", true),
  c("reflexive-pronouns", "Reflexive pronouns", "Dönüşlü zamirler (myself, yourself…)", "Pronouns",
    "e.g. I hurt myself. They did it themselves."),
  c("indefinite-pronouns", "Indefinite pronouns (someone, anything…)", "Belgisiz zamirler (someone, anything…)", "Pronouns",
    "someone/anyone/no one, something/anything/nothing, e.g. Is anyone there? I didn't buy anything."),

  // Adjectives & adverbs
  c("comparatives", "Comparatives", "Karşılaştırma (-er / more)", "Adjectives & adverbs",
    "-er / more ... than, e.g. Istanbul is bigger than Ankara. This is more interesting."),
  c("superlatives", "Superlatives", "Üstünlük (the -est / the most)", "Adjectives & adverbs",
    "the -est / the most, e.g. It's the tallest building. She's the most patient person I know."),
  c("as-as", "As ... as", "Eşitlik: as ... as", "Adjectives & adverbs",
    "Equal and unequal comparison, e.g. He's as tall as his father. It's not as easy as it looks."),
  c("adverbs-manner", "Adverbs of manner (-ly)", "Durum zarfları (-ly)", "Adjectives & adverbs",
    "How something is done, e.g. She speaks slowly. He drives carefully. You did it well."),
  c("adverbs-frequency", "Adverbs of frequency", "Sıklık zarfları (always, never…)", "Adjectives & adverbs",
    "always, usually, often, sometimes, never and their position, e.g. I usually walk to work. She is never late."),
  c("too-enough", "Too / enough", "Too / enough", "Adjectives & adverbs",
    "e.g. It's too hot to sleep. He isn't old enough to drive."),
  c("ed-ing-adjectives", "-ed / -ing adjectives", "-ed / -ing sıfatları (bored/boring)", "Adjectives & adverbs",
    "Feelings vs causes, e.g. I'm bored. The film was boring."),

  // Prepositions
  c("prepositions-place", "Prepositions of place", "Yer edatları (in, on, at, under…)", "Prepositions",
    "in, on, at, under, next to, between, e.g. The keys are on the table. She's at work."),
  c("prepositions-time", "Prepositions of time", "Zaman edatları (in, on, at, for, since…)", "Prepositions",
    "in/on/at, for/since, during, until, e.g. on Monday, at 6 o'clock, in June, for two years, since 2020."),
  c("prepositions-movement", "Prepositions of movement", "Hareket edatları (to, into, through…)", "Prepositions",
    "to, into, out of, through, across, along, e.g. She walked into the room. We drove across the bridge."),

  // Verb patterns
  c("gerund-infinitive", "Gerunds and infinitives", "Fiil + -ing / to + fiil", "Verb patterns",
    "Verbs followed by -ing or to + verb, e.g. I enjoy swimming. I want to leave. She stopped smoking."),
  c("phrasal-verbs", "Phrasal verbs", "Deyimsel fiiller (phrasal verbs)", "Verb patterns",
    "Verb + particle with its own meaning, e.g. get up, look for, give up, turn off, find out."),
  c("passive", "Passive voice", "Edilgen çatı (passive)", "Verb patterns",
    "be + past participle, e.g. The bridge was built in 1973. English is spoken here."),
  c("causative", "Causative (have/get something done)", "Ettirgen: have/get something done", "Verb patterns",
    "Arranging for someone else to do something, e.g. I had my hair cut. We're getting the car repaired."),
  c("make-let", "Make / let + verb", "Make / let + fiil", "Verb patterns",
    "e.g. My boss made me stay late. My parents let me go."),

  // Clauses & sentences
  c("conjunctions", "Conjunctions (and, but, because, so)", "Bağlaçlar (and, but, because, so)", "Clauses & sentences",
    "Joining clauses, e.g. I was tired, so I went to bed. I stayed because it was raining."),
  c("relative-clauses", "Relative clauses (who, which, that)", "İlgi cümleleri (who, which, that)", "Clauses & sentences",
    "e.g. The man who called is my uncle. The book that I bought is great. My sister, who lives in Bursa, is a nurse."),
  c("conditional-zero-first", "Zero and first conditional", "Koşul cümleleri: 0 ve 1. tip", "Clauses & sentences",
    "Real conditions, e.g. If you heat ice, it melts. If it rains, we'll stay home."),
  c("conditional-second", "Second conditional", "Koşul cümleleri: 2. tip", "Clauses & sentences",
    "Unreal present/future, e.g. If I had more time, I would learn the piano."),
  c("conditional-third", "Third conditional", "Koşul cümleleri: 3. tip", "Clauses & sentences",
    "Unreal past, e.g. If we had left earlier, we would have caught the train."),
  c("wish", "Wish / if only", "Dilek: wish / if only", "Clauses & sentences",
    "Regrets and wishes, e.g. I wish I knew the answer. I wish I hadn't said that."),
  c("time-clauses", "Time clauses (when, while, before, after, until)", "Zaman cümleleri (when, while, before…)", "Clauses & sentences",
    "e.g. Call me when you arrive. I'll wait until you finish. While I was walking, it started to rain."),
  c("purpose-clauses", "Purpose (to, so that, in order to)", "Amaç (to, so that, in order to)", "Clauses & sentences",
    "e.g. I went out to buy bread. Speak slowly so that everyone understands."),
  c("contrast", "Contrast (although, however, despite)", "Karşıtlık (although, however, despite)", "Clauses & sentences",
    "e.g. Although it was late, we kept working. Despite the rain, we went out."),
  c("reported-speech", "Reported speech", "Dolaylı anlatım (reported speech)", "Clauses & sentences",
    "Reporting statements and questions with backshift, e.g. She said she was tired. He asked where I lived."),
  c("embedded-questions", "Indirect questions", "Dolaylı sorular (Do you know where…?)", "Clauses & sentences",
    "Questions inside sentences, e.g. Do you know where the station is? I wonder what time it is."),
  c("word-order", "Basic word order (S-V-O)", "Temel söz dizimi (özne-yüklem-nesne)", "Clauses & sentences",
    "English puts the verb before the object, unlike Turkish, e.g. I read a book (not I a book read).", true),
];

export const englishGrammarConceptCategories = Array.from(
  new Set(englishGrammarConcepts.map((c) => c.category))
);
