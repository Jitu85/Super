/**
 * Part II — English Writing & Composition (Chapters 17–21)
 * Part IV — Appendices A–E & Free Random Quiz Generator
 * Authored by Abhijit Kumar Misra (Student's English Grammar & Composition).
 */

const PART_II_CHAPTERS = [
  {
    id: 'ch-17',
    number: 17,
    title: 'Paragraph Writing',
    icon: '📄',
    summary: 'A paragraph is a group of sentences about one subject. It begins with a topic sentence, develops the idea in sensible order, and ends with a concluding sentence.',
    rules: [
      'Begin with a clear sentence that names the topic.',
      'Keep to one subject and put the sentences in a sensible order.',
      'Use simple, correct words and short sentences.',
      'End with a sentence that sums up your idea.'
    ],
    models: [
      {
        title: 'The Cow',
        text: 'The cow is a useful domestic animal. She has four legs, two horns, two eyes and a long tail. She eats grass, hay and oil-cake. The cow gives us sweet, nourishing milk. Butter, ghee, curd and cheese are made from milk. Her calves grow up to pull ploughs and carts in the fields. We should treat cows kindly and take good care of them.'
      },
      {
        title: 'Morning Walk',
        text: 'A morning walk is the best exercise for both body and mind. The air in the early morning is fresh, cool and free from dust and smoke. Birds sing sweetly in the trees, and the rising sun fills the sky with golden light. Walking briskly for half an hour keeps us active, cheerful and healthy throughout the day.'
      },
      {
        title: 'My Favourite Book',
        text: 'Books are our best friends because they give us knowledge and joy. My favourite book is a collection of moral stories that teaches honesty, courage and kindness. Whenever I have free time, I read a chapter and note down new words in my notebook. Good books shape our character and make us wiser.'
      }
    ],
    exercise: [
      { type: 'drag-sort', prompt: 'Arrange these 4 parts of a paragraph in logical order:', words: ['Conclusion', 'Supporting Details', 'Topic Sentence'], answer: 'Topic Sentence Supporting Details Conclusion', explanation: 'A good paragraph always flows: Topic Sentence → Supporting Details → Conclusion.' },
      { type: 'true-false', prompt: 'A single paragraph should discuss many unrelated subjects.', answer: 'False', explanation: 'A paragraph must keep to one central subject.' },
      { type: 'fill-blank', prompt: 'The opening sentence that names the subject is the ____ sentence.', options: ['Topic', 'Closing', 'Silent', 'Question'], answer: 'Topic', explanation: 'The Topic Sentence introduces the main idea.' }
    ]
  },
  {
    id: 'ch-18',
    number: 18,
    title: 'Applications and Letters',
    icon: '✉️',
    summary: 'Applications and letters follow a clean 7-part layout: (1) Sender’s address & date, (2) Receiver’s address (formal), (3) Subject line, (4) Salutation, (5) Body, (6) Subscription (complimentary close), and (7) Signature.',
    rules: [
      'Formal letters & school applications include Receiver’s address and a clear Subject line.',
      'Use "Yours obediently," for school applications to the Principal/Headmaster.',
      'Use "Yours affectionately," for parents/relatives and "Yours sincerely," for friends.'
    ],
    models: [
      {
        title: 'Application for Sick Leave (To the Principal)',
        text: 'To\nThe Principal,\nKendriya Vidyalaya, Guwahati.\n\nDate: 10 December 2026\n\nSubject: Application for two days’ sick leave.\n\nSir,\nMost respectfully, I beg to state that I have been suffering from fever since last night. The doctor has advised me complete rest for two days. Therefore, I am unable to attend school today and tomorrow.\n\nKindly grant me leave of absence for two days (10th and 11th December). I shall be highly obliged to you for this act of kindness.\n\nYours obediently,\nMohan Sharma\nClass V, Roll No. 12'
      },
      {
        title: 'Letter to Father Asking for Money to Buy Books',
        text: 'Hostel Room No. 8,\nBhubaneswar\n10 December 2026\n\nMy dear Father,\nI received your affectionate letter yesterday and was glad to know that everyone at home is keeping well. My new academic session has started, and I need to purchase a set of English grammar and Olympiad reference books.\n\nPlease send me Rs. 600 at your earliest convenience so that I can buy them this week. Please convey my regards to Mother and love to younger sister.\n\nYours affectionately,\nRavi'
      }
    ],
    exercise: [
      { type: 'fill-blank', prompt: 'Which closing is best for a school application to the Principal?', options: ['Yours obediently,', 'Yours lovingly,', 'Your buddy,', 'See you soon,'], answer: 'Yours obediently,', explanation: 'School applications traditionally close with "Yours obediently,".' },
      { type: 'true-false', prompt: 'A Subject line is included in formal letters and applications.', answer: 'True', explanation: 'The Subject line states the purpose briefly before the salutation.' },
      { type: 'drag-sort', prompt: 'Put the parts of a formal application in order:', words: ['Body', 'Salutation', 'Subject'], answer: 'Subject Salutation Body', explanation: 'Order: Subject → Salutation (Sir/Madam) → Body.' }
    ]
  },
  {
    id: 'ch-19',
    number: 19,
    title: 'Short Stories',
    icon: '📖',
    summary: 'Stories are an enjoyable way to learn English. Every story below teaches a clear lesson (moral) at the end. Read each story carefully and test your comprehension.',
    rules: [
      'Follow the sequence of events: Beginning → Problem → Climax → Moral.',
      'Use Simple Past tense when narrating stories.',
      'Always summarize the moral clearly in one sentence.'
    ],
    models: [
      {
        title: '1. A Greedy Dog',
        text: 'Once a dog found a piece of meat. While he was crossing the bridge over a river, he saw his reflection in the water. He thought it was another dog with a piece of meat. He was very greedy, and he wanted that piece too. So he began to bark at the other dog. As soon as he opened his mouth, his own piece fell into the water and was lost. The dog cried over his loss, but it was all in vain.\n\nMoral: Do not be greedy.'
      },
      {
        title: '2. A Clever Crow',
        text: 'One hot summer day, a thirsty crow flew here and there in search of water. At last he saw a pitcher with very little water at the bottom. His beak could not reach the water. The clever crow saw some pebbles lying nearby. He picked them up one by one and dropped them into the pitcher. Slowly the water rose to the brim. The crow drank the water happily and flew away.\n\nMoral: Where there is a will, there is a way.'
      }
    ],
    exercise: [
      { type: 'fill-blank', prompt: 'Why did the greedy dog lose his piece of meat?', options: ['He barked at his own reflection', 'A bird snatched it', 'He gave it to a friend', 'He dropped it in the forest'], answer: 'He barked at his own reflection', explanation: 'Opening his mouth to bark made the meat fall into the river.' },
      { type: 'fill-blank', prompt: 'What did the clever crow drop into the pitcher?', options: ['Pebbles', 'Leaves', 'Twigs', 'Sand'], answer: 'Pebbles', explanation: 'Dropping pebbles raised the water level.' },
      { type: 'true-false', prompt: 'The moral of "A Clever Crow" is "Where there is a will, there is a way."', answer: 'True', explanation: 'Patience and clever thinking solved the problem.' }
    ]
  },
  {
    id: 'ch-20',
    number: 20,
    title: 'Dialogues',
    icon: '🎭',
    summary: 'A dialogue is a conversation between two or more people. In writing, the name of the speaker comes first, followed by the exact words spoken.',
    rules: [
      'Write the speaker’s name on the left before their line.',
      'Keep replies natural, polite, and clear.',
      'Use polite greetings ("Good morning", "Please", "Thank you").'
    ],
    models: [
      {
        title: 'A Conversation Between Two Friends About Their Schools',
        text: 'Mohan: Good morning, friend. In which school do you study?\nSohan: I study in Kendriya Vidyalaya, Guwahati, Assam.\nMohan: What kind of building does your school have?\nSohan: It has a grand building with a large playground.\nMohan: Where is it situated?\nSohan: It is situated by the roadside, in a healthy place.\nMohan: In which class are you studying?\nSohan: I am studying in Class V. What about you?\nMohan: I am also in Class V. Let us study together!'
      },
      {
        title: 'At the Bookshop',
        text: 'Customer: Good afternoon. Do you have "Student’s English Grammar and Composition"?\nShopkeeper: Yes, we have the latest Revised Edition.\nCustomer: Please give me one copy. How much does it cost?\nShopkeeper: Here it is. Thank you for visiting!'
      }
    ],
    exercise: [
      { type: 'fill-blank', prompt: 'Sohan: "____! How are you today?" (Polite morning greeting)', options: ['Good morning', 'Goodbye', 'Good night', 'Go away'], answer: 'Good morning', explanation: 'Morning conversations open with "Good morning".' },
      { type: 'true-false', prompt: 'In written dialogues, the speaker’s name comes first before their words.', answer: 'True', explanation: 'Example: Mohan: Good morning, friend.' },
      { type: 'fill-blank', prompt: 'Customer: "____ give me one copy." (Polite request)', options: ['Please', 'Never', 'Quick', 'Must'], answer: 'Please', explanation: 'Use "Please" for polite requests.' }
    ]
  },
  {
    id: 'ch-21',
    number: 21,
    title: 'General English on Structural Pattern',
    icon: '🧩',
    summary: 'Master spelling patterns (-ant/-ent, -al/-el/-le, -ery/-ary/-ory) and build fluent English sentences using structural substitution patterns.',
    rules: [
      'Notice word endings carefully: assistant (-ant) vs. excellent (-ent); castle (-le) vs. central (-al).',
      'Practise reading substitution patterns aloud to build sentence rhythm.'
    ],
    models: [
      {
        title: 'Spelling Pattern Games (From Chapter 21)',
        text: 'Game 1 (-ant / -ent): Absent, Accident, Assistant, Excellent, Intelligent, Important, Merchant, Obedient, Pleasant, Servant.\n\nGame 2 (-al / -el / -le): Article, Castle, Central, Handle, Jungle, Naval, Nickel, Single, Tunnel, Uncle.\n\nGame 3 (-ery / -ary / -ory): Bravery, Dictionary, Factory, History, Library, Memory, Mystery, Necessary, Victory.'
      }
    ],
    exercise: [
      { type: 'fill-blank', prompt: 'Choose the correct ending: Excell____', options: ['ent', 'ant', 'int', 'unt'], answer: 'ent', explanation: 'Correct spelling: Excellent.' },
      { type: 'fill-blank', prompt: 'Choose the correct ending: Assist____', options: ['ant', 'ent', 'int', 'ont'], answer: 'ant', explanation: 'Correct spelling: Assistant.' },
      { type: 'fill-blank', prompt: 'Choose the correct ending: Cast____', options: ['le', 'el', 'al', 'ol'], answer: 'le', explanation: 'Correct spelling: Castle.' },
      { type: 'fill-blank', prompt: 'Choose the correct ending: Tunn____', options: ['el', 'le', 'al', 'il'], answer: 'el', explanation: 'Correct spelling: Tunnel.' },
      { type: 'fill-blank', prompt: 'Choose the correct ending: Libr____', options: ['ary', 'ery', 'ory', 'ury'], answer: 'ary', explanation: 'Correct spelling: Library.' }
    ]
  }
];

const PART_IV_APPENDICES = {
  A: {
    id: 'appendix-a',
    code: 'Appendix A',
    title: 'Punctuation Marks',
    icon: '✒️',
    items: [
      { mark: 'Full stop ( . )', use: 'Ends a statement; marks an abbreviation', example: 'I like mangoes. Dr. Rao is here.' },
      { mark: 'Comma ( , )', use: 'Separates items in a list, or short pauses in a sentence', example: 'I bought pens, books and bags.' },
      { mark: 'Question mark ( ? )', use: 'Ends a direct question', example: 'Where are you going?' },
      { mark: 'Exclamation mark ( ! )', use: 'Shows strong feeling, a command or an interjection', example: 'What a beautiful sight!' },
      { mark: 'Apostrophe ( ’ )', use: 'Shows possession or a missing letter', example: 'Ravi’s book; don’t' },
      { mark: 'Quotation marks ( “ ” )', use: 'Enclose the exact words of a speaker', example: 'He said, “I am busy.”' },
      { mark: 'Colon ( : )', use: 'Introduces a list or an explanation', example: 'Bring these: a pen, a ruler and a book.' },
      { mark: 'Semicolon ( ; )', use: 'Joins two closely related sentences', example: 'It was late; we went home.' },
      { mark: 'Hyphen ( - )', use: 'Joins words or parts of words', example: 'well-known, mother-in-law' },
      { mark: 'Dash ( – )', use: 'Shows a sudden break or an added remark', example: 'He came late – as usual.' },
      { mark: 'Brackets ( )', use: 'Enclose extra information', example: 'Mumbai (formerly Bombay) is a big city.' }
    ],
    capitalRules: [
      'The first word of every sentence: The sun is hot.',
      'The pronoun I, and names of people, places, days, months and festivals: Sita, Delhi, Monday, Diwali.',
      'The first word of a direct quotation: He said, “Come here.”',
      'The important words in titles: The Fox and the Crow.'
    ]
  },
  B: {
    id: 'appendix-b',
    code: 'Appendix B',
    title: 'Idioms and Phrases',
    icon: '💬',
    items: [
      { idiom: 'a piece of cake', meaning: 'very easy', example: 'The test was a piece of cake.' },
      { idiom: 'once in a blue moon', meaning: 'very rarely', example: 'He visits us once in a blue moon.' },
      { idiom: 'under the weather', meaning: 'slightly ill', example: 'I am under the weather today.' },
      { idiom: 'break the ice', meaning: 'begin a conversation', example: 'A joke helped to break the ice.' },
      { idiom: 'hit the nail on the head', meaning: 'say exactly the right thing', example: 'You hit the nail on the head.' },
      { idiom: 'let the cat out of the bag', meaning: 'reveal a secret', example: 'Meena let the cat out of the bag.' },
      { idiom: 'cost an arm and a leg', meaning: 'be very expensive', example: 'That car costs an arm and a leg.' },
      { idiom: 'call it a day', meaning: 'stop working for the day', example: 'We were tired and called it a day.' },
      { idiom: 'burn the midnight oil', meaning: 'work late at night', example: 'He burnt the midnight oil before the exam.' },
      { idiom: 'cry over spilt milk', meaning: 'regret what cannot be changed', example: 'It is no use crying over spilt milk.' },
      { idiom: 'add fuel to the fire', meaning: 'make a bad situation worse', example: 'Do not add fuel to the fire.' },
      { idiom: 'at the eleventh hour', meaning: 'at the last moment', example: 'He paid the fees at the eleventh hour.' },
      { idiom: 'a blessing in disguise', meaning: 'a good thing that seemed bad at first', example: 'The delay was a blessing in disguise.' },
      { idiom: 'beat about the bush', meaning: 'avoid the main point', example: 'Please do not beat about the bush.' },
      { idiom: 'by hook or by crook', meaning: 'by any means', example: 'He will win by hook or by crook.' },
      { idiom: 'a bolt from the blue', meaning: 'a complete surprise', example: 'The news came like a bolt from the blue.' },
      { idiom: 'apple of one’s eye', meaning: 'a much-loved person', example: 'She is the apple of her father’s eye.' },
      { idiom: 'turn over a new leaf', meaning: 'begin a better way of life', example: 'He decided to turn over a new leaf.' },
      { idiom: 'rain cats and dogs', meaning: 'rain very heavily', example: 'It was raining cats and dogs.' },
      { idiom: 'face the music', meaning: 'accept the punishment', example: 'You must face the music now.' },
      { idiom: 'in a nutshell', meaning: 'in a few words', example: 'Tell me the story in a nutshell.' },
      { idiom: 'pull someone’s leg', meaning: 'tease someone', example: 'I was only pulling your leg.' },
      { idiom: 'bury the hatchet', meaning: 'end a quarrel', example: 'The two friends buried the hatchet.' },
      { idiom: 'spick and span', meaning: 'neat and clean', example: 'She kept the house spick and span.' },
      { idiom: 'tooth and nail', meaning: 'with all one’s strength', example: 'They fought tooth and nail.' },
      { idiom: 'a white elephant', meaning: 'a costly but useless possession', example: 'The big hall proved a white elephant.' }
    ]
  },
  C: {
    id: 'appendix-c',
    code: 'Appendix C',
    title: 'One-Word Substitutes',
    icon: '🎯',
    items: [
      { meaning: 'One who knows everything', word: 'omniscient' },
      { meaning: 'One who is present everywhere', word: 'omnipresent' },
      { meaning: 'One who loves books', word: 'bibliophile' },
      { meaning: 'One who does not believe in God', word: 'atheist' },
      { meaning: 'One who eats too much', word: 'glutton' },
      { meaning: 'One who walks in sleep', word: 'somnambulist' },
      { meaning: 'One who speaks many languages', word: 'polyglot' },
      { meaning: 'One who can use both hands equally well', word: 'ambidextrous' },
      { meaning: 'One who is new to a subject or skill', word: 'novice' },
      { meaning: 'A person who works without pay', word: 'volunteer' },
      { meaning: 'A doctor who treats children', word: 'paediatrician' },
      { meaning: 'A place where birds are kept', word: 'aviary' },
      { meaning: 'A place where books are kept', word: 'library' },
      { meaning: 'A place where bees are kept', word: 'apiary' },
      { meaning: 'A collection of poems', word: 'anthology' },
      { meaning: 'A story of a person’s life written by himself or herself', word: 'autobiography' },
      { meaning: 'Government by the people', word: 'democracy' },
      { meaning: 'Government by one person with absolute power', word: 'autocracy' },
      { meaning: 'The study of birds', word: 'ornithology' },
      { meaning: 'The study of the stars', word: 'astronomy' },
      { meaning: 'A speech made without preparation', word: 'extempore' },
      { meaning: 'A thing that cannot be read', word: 'illegible' },
      { meaning: 'A sound that cannot be heard', word: 'inaudible' },
      { meaning: 'A thing that cannot be believed', word: 'incredible' },
      { meaning: 'A thing that cannot be avoided', word: 'inevitable' },
      { meaning: 'A thing that can be eaten', word: 'edible' },
      { meaning: 'Stealing another person’s writings as one’s own', word: 'plagiarism' },
      { meaning: 'Leaving one’s country to settle in another', word: 'emigration' }
    ]
  },
  D: {
    id: 'appendix-d',
    code: 'Appendix D',
    title: 'Commonly Misspelt Words',
    icon: '✍️',
    items: [
      { correct: 'accommodation', trap: 'acommodation' },
      { correct: 'achieve', trap: 'acheive' },
      { correct: 'beginning', trap: 'begining' },
      { correct: 'believe', trap: 'beleive' },
      { correct: 'business', trap: 'buisness' },
      { correct: 'calendar', trap: 'calender' },
      { correct: 'cemetery', trap: 'cemetary' },
      { correct: 'committee', trap: 'comittee' },
      { correct: 'definitely', trap: 'definately' },
      { correct: 'different', trap: 'diffrent' },
      { correct: 'disappoint', trap: 'dissapoint' },
      { correct: 'embarrass', trap: 'embarass' },
      { correct: 'environment', trap: 'enviroment' },
      { correct: 'exaggerate', trap: 'exagerate' },
      { correct: 'February', trap: 'Febuary' },
      { correct: 'foreign', trap: 'foriegn' },
      { correct: 'government', trap: 'goverment' },
      { correct: 'guarantee', trap: 'garantee' },
      { correct: 'immediately', trap: 'immediatly' },
      { correct: 'independent', trap: 'independant' },
      { correct: 'knowledge', trap: 'knowlege' },
      { correct: 'necessary', trap: 'neccessary' },
      { correct: 'occasion', trap: 'ocassion' },
      { correct: 'occurrence', trap: 'occurence' },
      { correct: 'parallel', trap: 'paralell' },
      { correct: 'privilege', trap: 'privelege' },
      { correct: 'pronunciation', trap: 'pronounciation' },
      { correct: 'receive', trap: 'recieve' },
      { correct: 'recommend', trap: 'recomend' },
      { correct: 'restaurant', trap: 'restaraunt' },
      { correct: 'rhythm', trap: 'rythm' },
      { correct: 'separate', trap: 'seperate' },
      { correct: 'successful', trap: 'succesful' },
      { correct: 'surprise', trap: 'suprise' },
      { correct: 'tomorrow', trap: 'tommorow' },
      { correct: 'truly', trap: 'truely' },
      { correct: 'unnecessary', trap: 'unecessary' },
      { correct: 'until', trap: 'untill' },
      { correct: 'weird', trap: 'wierd' },
      { correct: 'Wednesday', trap: 'Wensday' },
      { correct: 'vacuum', trap: 'vaccum' }
    ]
  },
  E: {
    id: 'appendix-e',
    code: 'Appendix E',
    title: 'Glossary of Grammatical Terms',
    icon: '📚',
    items: [
      { term: 'Abstract noun', meaning: 'the name of a quality, state, action or feeling' },
      { term: 'Active voice', meaning: 'the form of a verb in which the subject does the action' },
      { term: 'Adjective', meaning: 'a word that describes a noun or pronoun' },
      { term: 'Adverb', meaning: 'a word that tells more about a verb, adjective or another adverb' },
      { term: 'Article', meaning: 'the words a, an and the, used before a noun' },
      { term: 'Clause', meaning: 'a group of words with its own subject and verb' },
      { term: 'Collective noun', meaning: 'the name of a group taken as a whole' },
      { term: 'Conjunction', meaning: 'a word that joins words, phrases or clauses' },
      { term: 'Gender', meaning: 'the classification of nouns as masculine, feminine, neuter or common' },
      { term: 'Interjection', meaning: 'a word that expresses a sudden feeling' },
      { term: 'Noun', meaning: 'the name of a person, place, thing or idea' },
      { term: 'Object', meaning: 'the person or thing that receives the action of a verb' },
      { term: 'Passive voice', meaning: 'the form of a verb in which the subject receives the action' },
      { term: 'Phrase', meaning: 'a group of words without a subject and verb of its own' },
      { term: 'Preposition', meaning: 'a word that shows the relation of a noun or pronoun to another word' },
      { term: 'Pronoun', meaning: 'a word used in place of a noun' },
      { term: 'Subject', meaning: 'the person or thing about which something is said' },
      { term: 'Tense', meaning: 'the form of a verb that shows the time of an action' },
      { term: 'Verb', meaning: 'a word that shows an action, a state or an occurrence' }
    ]
  }
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a fresh randomized free quiz from Part IV (Appendices A–E)
 */
function generateAppendixRandomQuiz(count = 10) {
  const pool = [];

  // From Appendix A (Punctuation)
  for (const item of PART_IV_APPENDICES.A.items) {
    const distractors = shuffle(PART_IV_APPENDICES.A.items.filter(x => x.mark !== item.mark)).slice(0, 3).map(x => x.mark);
    pool.push({
      appendix: 'Appendix A (Punctuation)',
      prompt: `Which punctuation mark "${item.use.toLowerCase()}"? (Example: ${item.example})`,
      options: shuffle([item.mark, ...distractors]),
      answer: item.mark,
      explanation: `${item.mark}: ${item.use}.`
    });
  }

  // From Appendix B (Idioms)
  for (const item of PART_IV_APPENDICES.B.items) {
    const distractors = shuffle(PART_IV_APPENDICES.B.items.filter(x => x.idiom !== item.idiom)).slice(0, 3).map(x => x.meaning);
    pool.push({
      appendix: 'Appendix B (Idioms)',
      prompt: `What is the meaning of the idiom "${item.idiom}"?`,
      options: shuffle([item.meaning, ...distractors]),
      answer: item.meaning,
      explanation: `"${item.idiom}" means "${item.meaning}". Example: ${item.example}`
    });
  }

  // From Appendix C (One-Word Substitutes)
  for (const item of PART_IV_APPENDICES.C.items) {
    const distractors = shuffle(PART_IV_APPENDICES.C.items.filter(x => x.word !== item.word)).slice(0, 3).map(x => x.word);
    pool.push({
      appendix: 'Appendix C (One-Word Substitutes)',
      prompt: `One word for: "${item.meaning}"`,
      options: shuffle([item.word, ...distractors]),
      answer: item.word,
      explanation: `"${item.word}" means "${item.meaning}".`
    });
  }

  // From Appendix D (Misspelt Words)
  for (const item of PART_IV_APPENDICES.D.items) {
    const other = shuffle(PART_IV_APPENDICES.D.items.filter(x => x.correct !== item.correct)).slice(0, 2).map(x => x.trap);
    pool.push({
      appendix: 'Appendix D (Spelling)',
      prompt: `Choose the correctly spelt word:`,
      options: shuffle([item.correct, item.trap, ...other]),
      answer: item.correct,
      explanation: `The correct spelling is "${item.correct}".`
    });
  }

  // From Appendix E (Glossary)
  for (const item of PART_IV_APPENDICES.E.items) {
    const distractors = shuffle(PART_IV_APPENDICES.E.items.filter(x => x.term !== item.term)).slice(0, 3).map(x => x.term);
    pool.push({
      appendix: 'Appendix E (Glossary)',
      prompt: `Which grammatical term means "${item.meaning}"?`,
      options: shuffle([item.term, ...distractors]),
      answer: item.term,
      explanation: `${item.term}: ${item.meaning}.`
    });
  }

  return shuffle(pool).slice(0, count);
}

function getDailyChallenges() {
  const dayIndex = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
  const idioms = PART_IV_APPENDICES.B.items;
  const subs = PART_IV_APPENDICES.C.items;
  const wordItem = subs[dayIndex % subs.length];
  const idiomItem = idioms[dayIndex % idioms.length];

  const sentenceFixes = [
    { wrong: "He don't know the answer.", right: "He doesn't know the answer.", hint: '3rd person singular takes "doesn’t".' },
    { wrong: 'Please return back my book.', right: 'Please return my book.', hint: '"return" already means "give back".' },
    { wrong: 'She is my cousin sister.', right: 'She is my cousin.', hint: 'Never add "brother" or "sister" after "cousin".' },
    { wrong: 'I prefer tea than coffee.', right: 'I prefer tea to coffee.', hint: '"prefer" is always followed by "to".' },
    { wrong: 'Let us discuss about the plan.', right: 'Let us discuss the plan.', hint: '"discuss" is not followed by "about".' },
    { wrong: 'He is good in English.', right: 'He is good at English.', hint: 'Use "good at" for subjects and skills.' }
  ];
  const fixItem = sentenceFixes[dayIndex % sentenceFixes.length];

  return {
    word_of_the_day: {
      word: wordItem.word,
      meaning: wordItem.meaning,
      idiom: idiomItem.idiom,
      idiom_meaning: idiomItem.meaning,
      idiom_example: idiomItem.example
    },
    sentence_fix: fixItem
  };
}

module.exports = {
  PART_II_CHAPTERS,
  PART_IV_APPENDICES,
  generateAppendixRandomQuiz,
  getDailyChallenges
};
