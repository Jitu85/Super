/**
 * Part I — English Grammar (Chapters 1–16 across 4 Units)
 * Authored by Abhijit Kumar Misra (Student's English Grammar & Composition).
 * Structured for the 5-step rhythm (Learn -> See -> Try -> Remember -> Check)
 * and 7 interactive exercise types (tap-select, drag-sort, fill-blank,
 * error-spot, transform, match-columns, true-false).
 */

const PART_I_UNITS = [
  { id: 'unit-1', title: 'Unit 1: Building Blocks of Sentences', icon: '🧱', badge: 'Noun Ninja', chapters: [1, 2, 3, 16] },
  { id: 'unit-2', title: 'Unit 2: Verbs & Time (Tense Mastery)', icon: '⏳', badge: 'Tense Master', chapters: [4, 5, 6, 15] },
  { id: 'unit-3', title: 'Unit 3: Describing & Connecting Words', icon: '🎨', badge: 'Grammar Stylist', chapters: [7, 8, 9, 10] },
  { id: 'unit-4', title: 'Unit 4: Precision, Questions & Speech', icon: '💬', badge: 'Speech Wizard', chapters: [11, 12, 13, 14] }
];

const PART_I_CHAPTERS = [
  {
    id: 'ch-1',
    number: 1,
    unitId: 'unit-1',
    title: 'The Sentence',
    icon: '📝',
    badgeName: 'Sentence Architect',
    learn: {
      summary: 'A sentence is a group of words that makes complete sense. Every sentence starts with a capital letter and ends with a full stop (.), question mark (?), or exclamation mark (!). Every sentence has two parts: the Subject (who or what it is about) and the Predicate (what is said about the subject).',
      rule: 'Sentence = Subject + Predicate. In commands like "Sit down.", the subject "(You)" is understood.'
    },
    see: [
      { tokens: [{ text: 'Birds', pos: 'noun', role: 'Subject' }, { text: 'build', pos: 'verb', role: 'Predicate' }, { text: 'nests.', pos: 'noun', role: 'Predicate' }], note: 'Subject: Birds | Predicate: build nests.' },
      { tokens: [{ text: 'The sun', pos: 'noun', role: 'Subject' }, { text: 'rises', pos: 'verb', role: 'Predicate' }, { text: 'in', pos: 'prep' }, { text: 'the east.', pos: 'noun' }], note: 'Subject: The sun | Predicate: rises in the east.' },
      { tokens: [{ text: '(You)', pos: 'pron', role: 'Subject' }, { text: 'Look', pos: 'verb', role: 'Predicate' }, { text: 'at', pos: 'prep' }, { text: 'the blackboard.', pos: 'noun' }], note: 'Command: "(You)" is the understood subject.' }
    ],
    try: [
      { type: 'true-false', prompt: '"On the table." is a complete sentence.', answer: 'False', explanation: 'It does not make complete sense by itself, so it is only a phrase, not a sentence.' },
      { type: 'fill-blank', prompt: 'In "Sit down.", the understood subject is ____.', options: ['You', 'He', 'They', 'It'], answer: 'You', explanation: 'In commands and requests, the subject "you" is understood.' },
      { type: 'tap-select', prompt: 'Tap the Subject in: "Mohan is reading his book."', words: ['Mohan', 'is', 'reading', 'his', 'book.'], answer: 'Mohan', explanation: '"Mohan" is the person the sentence is about (the Subject).' }
    ],
    remember: {
      front: 'What are the two essential parts of every sentence?',
      back: '1. Subject (the person or thing the sentence is about)\n2. Predicate (what is said about the subject)\nRemember: Commands like "Sit down." have "(You)" as the understood subject.'
    },
    check: [
      { type: 'true-false', prompt: 'Every sentence must begin with a capital letter.', answer: 'True', explanation: 'A sentence always begins with a capital letter and ends with ., ?, or !.' },
      { type: 'fill-blank', prompt: 'The part that tells what the subject does is called the ____.', options: ['Predicate', 'Noun', 'Phrase', 'Comma'], answer: 'Predicate', explanation: 'The Predicate tells us what is said about the Subject.' },
      { type: 'drag-sort', prompt: 'Arrange the words to make a sensible sentence:', words: ['east.', 'in', 'rises', 'sun', 'The', 'the'], answer: 'The sun rises in the east.', explanation: '"The sun rises in the east." makes complete sense.' }
    ],
    test: [
      { type: 'true-false', prompt: '"Barking dogs." is a complete sentence.', answer: 'False', explanation: '"Barking dogs." has no finite verb and does not make complete sense.' },
      { type: 'true-false', prompt: '"She has a book." is a complete sentence.', answer: 'True', explanation: 'It has a Subject ("She") and a Predicate ("has a book").' },
      { type: 'tap-select', prompt: 'Tap the Subject in: "The cat ran after the rat."', words: ['The', 'cat', 'ran', 'after', 'the', 'rat.'], answer: 'cat', explanation: '"The cat" is the subject doing the action.' },
      { type: 'fill-blank', prompt: 'A group of words that makes complete sense is called a ____.', options: ['Sentence', 'Clause', 'Letter', 'Syllable'], answer: 'Sentence', explanation: 'By definition, a sentence makes complete sense.' },
      { type: 'drag-sort', prompt: 'Build a complete sentence from these words:', words: ['kites.', 'fly', 'Children'], answer: 'Children fly kites.', explanation: 'Subject "Children" + Predicate "fly kites."' },
      { type: 'error-spot', prompt: 'Tap the mistake in: "she is a good girl."', words: ['she', 'is', 'a', 'good', 'girl.'], wrongWord: 'she', correction: 'She', options: ['She', 'is', 'good', 'girl'], explanation: 'The first letter of a sentence must be a capital letter ("She").' },
      { type: 'match-columns', prompt: 'Match each Subject with its correct Predicate:', pairs: [{ left: 'The sun', right: 'shines in the sky.' }, { left: 'Birds', right: 'build nests.' }, { left: 'A crow', right: 'has two legs.' }], explanation: 'Each subject pairs with the predicate that makes true, complete sense.' },
      { type: 'transform', prompt: 'Which is a question sentence formed from "You are going to school."?', options: ['Are you going to school?', 'You going to school!', 'Going to school you.', 'School are you going?'], answer: 'Are you going to school?', explanation: 'Move "Are" before "you" and end with a question mark.' },
      { type: 'fill-blank', prompt: 'In "Get out of my room.", the understood subject is ____.', options: ['(You)', '(We)', '(They)', '(He)'], answer: '(You)', explanation: 'Imperative commands have "(You)" as the understood subject.' },
      { type: 'true-false', prompt: 'A sentence can end with a question mark (?) or an exclamation mark (!).', answer: 'True', explanation: 'Statements end with ".", questions with "?", and exclamations with "!".' }
    ]
  },
  {
    id: 'ch-2',
    number: 2,
    unitId: 'unit-1',
    title: 'Parts of Speech',
    icon: '🧩',
    badgeName: 'Speech Explorer',
    learn: {
      summary: 'Words are divided into eight classes called Parts of Speech according to the work they do in a sentence: Noun, Pronoun, Adjective, Verb, Adverb, Preposition, Conjunction, and Interjection.',
      rule: 'A word’s Part of Speech depends on how it is used in a sentence—not just the word itself!'
    },
    see: [
      { tokens: [{ text: 'Ashok', pos: 'noun' }, { text: 'runs', pos: 'verb' }, { text: 'very', pos: 'adv' }, { text: 'fast.', pos: 'adv' }], note: 'Blue = Noun | Red = Verb | Purple = Adverb' },
      { tokens: [{ text: 'She', pos: 'pron' }, { text: 'has', pos: 'verb' }, { text: 'a', pos: 'plain' }, { text: 'red', pos: 'adj' }, { text: 'pen', pos: 'noun' }, { text: 'on', pos: 'prep' }, { text: 'the desk.', pos: 'noun' }], note: 'Indigo = Pronoun | Green = Adjective | Orange = Preposition' },
      { tokens: [{ text: 'Hurrah!', pos: 'plain' }, { text: 'Ravi', pos: 'noun' }, { text: 'and', pos: 'conj' }, { text: 'Sita', pos: 'noun' }, { text: 'won.', pos: 'verb' }], note: 'Teal = Conjunction ("and") | "Hurrah!" = Interjection' }
    ],
    try: [
      { type: 'fill-blank', prompt: 'How many Parts of Speech are there in English?', options: ['6', '7', '8', '9'], answer: '8', explanation: 'There are 8 Parts of Speech: Noun, Pronoun, Adjective, Verb, Adverb, Preposition, Conjunction, Interjection.' },
      { type: 'tap-select', prompt: 'Tap the Adjective in: "This is a sweet mango."', words: ['This', 'is', 'a', 'sweet', 'mango.'], answer: 'sweet', explanation: '"sweet" describes the noun "mango", so it is an Adjective.' },
      { type: 'true-false', prompt: 'A Pronoun is used in place of a Noun.', answer: 'True', explanation: 'Pronouns (he, she, it, they) replace nouns to avoid repetition.' }
    ],
    remember: {
      front: 'Name all 8 Parts of Speech.',
      back: '1. Noun (naming word)\n2. Pronoun (replaces noun)\n3. Adjective (describes noun)\n4. Verb (action/state)\n5. Adverb (modifies verb/adj/adv)\n6. Preposition (shows relation)\n7. Conjunction (joining word)\n8. Interjection (sudden feeling)'
    },
    check: [
      { type: 'fill-blank', prompt: 'A word that joins two words or sentences is a ____.', options: ['Conjunction', 'Preposition', 'Adverb', 'Interjection'], answer: 'Conjunction', explanation: 'Conjunctions (and, but, because) join words or clauses.' },
      { type: 'tap-select', prompt: 'Tap the Verb in: "The sparrow is chirping."', words: ['The', 'sparrow', 'is', 'chirping.'], answer: 'chirping.', explanation: '"is chirping" expresses the action of the sparrow.' },
      { type: 'true-false', prompt: '"Alas!" and "Hurrah!" are Interjections.', answer: 'True', explanation: 'Interjections express sudden feelings of joy, sorrow, or surprise.' }
    ],
    test: [
      { type: 'tap-select', prompt: 'Tap the Noun in: "Delhi is the capital of India."', words: ['Delhi', 'is', 'the', 'capital', 'of', 'India.'], answer: 'Delhi', explanation: '"Delhi" is the name of a city (Proper Noun).' },
      { type: 'tap-select', prompt: 'Tap the Verb in: "The baby cried loudly."', words: ['The', 'baby', 'cried', 'loudly.'], answer: 'cried', explanation: '"cried" is the action word (Verb).' },
      { type: 'tap-select', prompt: 'Tap the Adverb in: "The baby cried loudly."', words: ['The', 'baby', 'cried', 'loudly.'], answer: 'loudly.', explanation: '"loudly" tells how the baby cried (Adverb).' },
      { type: 'fill-blank', prompt: 'A word that shows the relation of a noun to another word is a ____.', options: ['Preposition', 'Conjunction', 'Pronoun', 'Adjective'], answer: 'Preposition', explanation: 'Prepositions (in, on, under, at) show position or relation.' },
      { type: 'match-columns', prompt: 'Match each word to its Part of Speech:', pairs: [{ left: 'book', right: 'Noun' }, { left: 'brave', right: 'Adjective' }, { left: 'slowly', right: 'Adverb' }], explanation: 'book = naming word; brave = describing word; slowly = modifies a verb.' },
      { type: 'true-false', prompt: 'An Adjective describes a Verb.', answer: 'False', explanation: 'An Adjective describes a Noun or Pronoun; an Adverb modifies a Verb.' },
      { type: 'drag-sort', prompt: 'Arrange to form a sentence with Adjective + Noun:', words: ['dog.', 'faithful', 'a', 'is', 'It'], answer: 'It is a faithful dog.', explanation: '"faithful" is the adjective describing "dog".' },
      { type: 'error-spot', prompt: 'Tap the wrong word in: "He run very fast yesterday."', words: ['He', 'run', 'very', 'fast', 'yesterday.'], wrongWord: 'run', correction: 'ran', options: ['ran', 'runs', 'running', 'is run'], explanation: '"yesterday" shows past time, so the past verb "ran" is needed.' },
      { type: 'transform', prompt: 'Replace the repeated noun with a Pronoun: "Rina is a girl. Rina sings well."', options: ['Rina is a girl. She sings well.', 'Rina is a girl. He sings well.', 'Rina is a girl. They sings well.', 'Rina is a girl. It sings well.'], answer: 'Rina is a girl. She sings well.', explanation: '"She" replaces the singular feminine noun "Rina".' },
      { type: 'fill-blank', prompt: '"____! We have won the match." Choose the Interjection:', options: ['Hurrah', 'Because', 'Under', 'Quickly'], answer: 'Hurrah', explanation: '"Hurrah!" expresses sudden joy.' }
    ]
  },
  {
    id: 'ch-3',
    number: 3,
    unitId: 'unit-1',
    title: 'Nouns',
    icon: '🏷️',
    badgeName: 'Noun Ninja',
    learn: {
      summary: 'Nouns are naming words of five main kinds: Common (boy, river), Proper (James, Ganga — always capitalised), Collective (a flock of birds, a team), Material (gold, wood, water), and Abstract (honesty, courage, childhood).',
      rule: 'Proper Nouns always start with a capital letter. Abstract Nouns name qualities or feelings we cannot touch.'
    },
    see: [
      { tokens: [{ text: 'The Ganga', pos: 'noun' }, { text: 'is', pos: 'verb' }, { text: 'a sacred', pos: 'adj' }, { text: 'river.', pos: 'noun' }], note: 'Ganga = Proper Noun | river = Common Noun' },
      { tokens: [{ text: 'A', pos: 'plain' }, { text: 'flock', pos: 'noun' }, { text: 'of birds', pos: 'noun' }, { text: 'flew', pos: 'verb' }, { text: 'high.', pos: 'adv' }], note: 'flock = Collective Noun (group taken as one whole)' },
      { tokens: [{ text: 'Honesty', pos: 'noun' }, { text: 'is', pos: 'verb' }, { text: 'the best', pos: 'adj' }, { text: 'policy.', pos: 'noun' }], note: 'Honesty = Abstract Noun (quality)' }
    ],
    try: [
      { type: 'fill-blank', prompt: 'Which of these is a Proper Noun?', options: ['city', 'Ganga', 'river', 'boy'], answer: 'Ganga', explanation: '"Ganga" names one particular river and starts with a capital letter.' },
      { type: 'tap-select', prompt: 'Tap the Collective Noun in: "A pride of lions rested."', words: ['A', 'pride', 'of', 'lions', 'rested.'], answer: 'pride', explanation: '"pride" names a group of lions.' },
      { type: 'true-false', prompt: '"Gold" and "water" are Material Nouns.', answer: 'True', explanation: 'Material nouns name substances of which things are made.' }
    ],
    remember: {
      front: 'What are the 5 kinds of Nouns?',
      back: '1. Common (river, book)\n2. Proper (Ganga, London)\n3. Collective (flock, army, team)\n4. Material (gold, wood, water)\n5. Abstract (kindness, bravery, truth)'
    },
    check: [
      { type: 'fill-blank', prompt: 'Plural of "child" is ____.', options: ['childs', 'children', 'childrens', 'childes'], answer: 'children', explanation: '"child" has an irregular plural: "children".' },
      { type: 'true-false', prompt: 'Abstract nouns name things we can see and touch.', answer: 'False', explanation: 'Abstract nouns name qualities, feelings, or ideas (like honesty, joy).' },
      { type: 'fill-blank', prompt: 'A ____ of keys was found on the desk.', options: ['bunch', 'herd', 'flock', 'swarm'], answer: 'bunch', explanation: 'A group of keys is called a "bunch".' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match each Noun to its kind:', pairs: [{ left: 'Mumbai', right: 'Proper Noun' }, { left: 'army', right: 'Collective Noun' }, { left: 'bravery', right: 'Abstract Noun' }], explanation: 'Mumbai = particular city; army = group; bravery = quality.' },
      { type: 'tap-select', prompt: 'Tap the Abstract Noun in: "Wisdom is better than wealth."', words: ['Wisdom', 'is', 'better', 'than', 'wealth.'], answer: 'Wisdom', explanation: '"Wisdom" is a quality (Abstract Noun).' },
      { type: 'fill-blank', prompt: 'A ____ of bees flew over the garden.', options: ['swarm', 'flock', 'pack', 'herd'], answer: 'swarm', explanation: 'Bees in a group are called a "swarm".' },
      { type: 'error-spot', prompt: 'Tap the capitalisation error: "We visited delhi in January."', words: ['We', 'visited', 'delhi', 'in', 'January.'], wrongWord: 'delhi', correction: 'Delhi', options: ['Delhi', 'Visited', 'In', 'january'], explanation: 'Proper nouns like "Delhi" must begin with a capital letter.' },
      { type: 'fill-blank', prompt: 'The plural of "tooth" is ____.', options: ['tooths', 'teeth', 'teethes', 'toothes'], answer: 'teeth', explanation: '"tooth" changes internal vowels to form "teeth".' },
      { type: 'true-false', prompt: 'Feminine gender of "king" is "queen".', answer: 'True', explanation: 'King (Masculine) → Queen (Feminine).' },
      { type: 'drag-sort', prompt: 'Order the words to form a Collective Noun sentence:', words: ['playing.', 'team', 'The', 'is'], answer: 'The team is playing.', explanation: 'A collective noun takes a singular verb when acting as one unit.' },
      { type: 'transform', prompt: 'Change to Plural: "The leaf fell from the tree."', options: ['The leaves fell from the trees.', 'The leafs fell from the trees.', 'The leaves fell from the tree.', 'The leafes fell from the trees.'], answer: 'The leaves fell from the trees.', explanation: '"leaf" → "leaves" and "tree" → "trees".' },
      { type: 'fill-blank', prompt: '"This ring is made of ____." (Material Noun)', options: ['gold', 'beauty', 'pack', 'India'], answer: 'gold', explanation: '"gold" is a Material Noun.' },
      { type: 'true-false', prompt: '"Doctor" and "teacher" are Common Gender nouns.', answer: 'True', explanation: 'Common gender nouns apply to either male or female.' }
    ]
  },
  {
    id: 'ch-16',
    number: 16,
    unitId: 'unit-1',
    title: 'Personal Pronouns',
    icon: '👤',
    badgeName: 'Pronoun Pro',
    learn: {
      summary: 'A personal pronoun is used instead of a person’s name or noun to avoid repetition. Pronouns have three persons: 1st Person (the speaker: I, we), 2nd Person (the listener: you), and 3rd Person (spoken about: he, she, it, they).',
      rule: 'Use Subjective pronouns (I, he, she, we, they) as subjects, and Objective pronouns (me, him, her, us, them) after verbs or prepositions.'
    },
    see: [
      { tokens: [{ text: 'Rahul', pos: 'noun' }, { text: 'is absent.', pos: 'verb' }, { text: 'He', pos: 'pron' }, { text: 'is ill.', pos: 'verb' }], note: '"He" (3rd Person Singular) replaces "Rahul".' },
      { tokens: [{ text: 'We', pos: 'pron' }, { text: 'met', pos: 'verb' }, { text: 'them', pos: 'pron' }, { text: 'at', pos: 'prep' }, { text: 'school.', pos: 'noun' }], note: '"We" = 1st Person Subject | "them" = 3rd Person Object' }
    ],
    try: [
      { type: 'fill-blank', prompt: '____ am reading a good book. (1st person singular)', options: ['I', 'Me', 'My', 'Mine'], answer: 'I', explanation: '"I" is the 1st person singular subject pronoun.' },
      { type: 'true-false', prompt: '"You" belongs to the 2nd Person.', answer: 'True', explanation: 'The person spoken to is the 2nd Person ("you, your, yours").' },
      { type: 'tap-select', prompt: 'Tap the Pronoun in: "Give the pen to her."', words: ['Give', 'the', 'pen', 'to', 'her.'], answer: 'her.', explanation: '"her" is the objective personal pronoun.' }
    ],
    remember: {
      front: 'List the 3 Persons of Personal Pronouns.',
      back: '• 1st Person (Speaker): I, me, my, we, us, our\n• 2nd Person (Listener): you, your, yours\n• 3rd Person (Spoken about): he, him, she, her, it, they, them'
    },
    check: [
      { type: 'fill-blank', prompt: 'The teacher praised Ravi and ____.', options: ['I', 'me', 'we', 'he'], answer: 'me', explanation: 'After a verb ("praised"), use the objective form "me".' },
      { type: 'true-false', prompt: '"Mine" and "ours" are possessive pronouns.', answer: 'True', explanation: 'Possessive pronouns show ownership without a noun following them.' },
      { type: 'fill-blank', prompt: 'This book is ____.', options: ['my', 'mine', 'I', 'me'], answer: 'mine', explanation: 'At the end of a sentence without a noun after it, use "mine".' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match each Pronoun to its Person:', pairs: [{ left: 'we', right: '1st Person' }, { left: 'you', right: '2nd Person' }, { left: 'they', right: '3rd Person' }], explanation: 'we = 1st; you = 2nd; they = 3rd.' },
      { type: 'error-spot', prompt: 'Tap the wrong pronoun: "Me and Ravi went to the park."', words: ['Me', 'and', 'Ravi', 'went', 'to', 'the', 'park.'], wrongWord: 'Me', correction: 'I', options: ['I', 'My', 'Mine', 'Us'], explanation: 'As the subject of the verb "went", use "I" ("Ravi and I").' },
      { type: 'fill-blank', prompt: 'The dog wagged ____ tail.', options: ['it', 'its', "it's", 'his'], answer: 'its', explanation: '"its" (without apostrophe) is the possessive form of "it".' },
      { type: 'true-false', prompt: '"Themselves" is a 3rd Person plural pronoun form.', answer: 'True', explanation: '"themselves" refers back to "they".' },
      { type: 'tap-select', prompt: 'Tap the 3rd Person pronoun: "We told them the truth."', words: ['We', 'told', 'them', 'the', 'truth.'], answer: 'them', explanation: '"them" is 3rd Person plural.' },
      { type: 'transform', prompt: 'Replace the nouns: "Sita and Gita are sisters."', options: ['They are sisters.', 'She are sisters.', 'We are sisters.', 'It are sisters.'], answer: 'They are sisters.', explanation: 'Two people spoken about take "They".' },
      { type: 'fill-blank', prompt: 'Between you and ____, this secret is safe.', options: ['I', 'me', 'my', 'mine'], answer: 'me', explanation: 'After the preposition "Between", use the objective form "me".' },
      { type: 'drag-sort', prompt: 'Arrange the words correctly:', words: ['hers.', 'is', 'bag', 'This'], answer: 'This bag is hers.', explanation: '"hers" is a possessive pronoun.' },
      { type: 'true-false', prompt: '"Thou" and "thee" are old 2nd person forms.', answer: 'True', explanation: 'Thou/thy/thine/thee are archaic 2nd person pronouns.' },
      { type: 'fill-blank', prompt: '____ and I are classmates.', options: ['Him', 'He', 'Her', 'Them'], answer: 'He', explanation: 'Subject position requires "He".' }
    ]
  },
  {
    id: 'ch-4',
    number: 4,
    unitId: 'unit-2',
    title: 'Kinds of Verb',
    icon: '⚡',
    badgeName: 'Verb Virtuoso',
    learn: {
      summary: 'A verb shows action, state, or occurrence. A Transitive verb needs an object to complete its sense (The boy made a kite). An Intransitive verb makes sense by itself without an object (The boy laughed). Verbs also have Active and Passive voices.',
      rule: 'Ask "what?" or "whom?" after the verb. If you get an answer, the verb is Transitive!'
    },
    see: [
      { tokens: [{ text: 'The boy', pos: 'noun' }, { text: 'made', pos: 'verb' }, { text: 'a kite.', pos: 'noun' }], note: 'made what? → "a kite" (Object) → Transitive Verb' },
      { tokens: [{ text: 'The boy', pos: 'noun' }, { text: 'laughed', pos: 'verb' }, { text: 'loudly.', pos: 'adv' }], note: 'No object needed → Intransitive Verb' },
      { tokens: [{ text: 'A letter', pos: 'noun' }, { text: 'was written', pos: 'verb' }, { text: 'by', pos: 'prep' }, { text: 'Rama.', pos: 'noun' }], note: 'Passive Voice (subject receives the action)' }
    ],
    try: [
      { type: 'true-false', prompt: 'In "Birds fly.", the verb "fly" is Intransitive.', answer: 'True', explanation: '"fly" has no object and makes complete sense by itself.' },
      { type: 'tap-select', prompt: 'Tap the Object in: "She wrote a letter."', words: ['She', 'wrote', 'a', 'letter.'], answer: 'letter.', explanation: 'wrote what? → "a letter" (Object).' },
      { type: 'fill-blank', prompt: 'A verb that needs an object is called ____.', options: ['Transitive', 'Intransitive', 'Auxiliary', 'Abstract'], answer: 'Transitive', explanation: 'Transitive verbs pass their action to an object.' }
    ],
    remember: {
      front: 'Transitive vs. Intransitive & Active vs. Passive',
      back: '• Transitive: needs an Object ("He kicked the ball.")\n• Intransitive: no Object ("He slept.")\n• Active Voice: Subject does the action ("Rama wrote a letter.")\n• Passive Voice: Subject receives the action ("A letter was written by Rama.")'
    },
    check: [
      { type: 'fill-blank', prompt: 'In "The baby sleeps.", "sleeps" is ____.', options: ['Intransitive', 'Transitive', 'Passive', 'Helping'], answer: 'Intransitive', explanation: 'No object follows "sleeps".' },
      { type: 'true-false', prompt: 'Auxiliary verbs (is, am, are, have, will) help the main verb.', answer: 'True', explanation: 'They are called helping or auxiliary verbs.' },
      { type: 'transform', prompt: 'Change to Passive: "She sang a song."', options: ['A song was sung by her.', 'A song is sung by her.', 'She was singing a song.', 'A song sang by her.'], answer: 'A song was sung by her.', explanation: 'Past tense active "sang" → Passive "was sung".' }
    ],
    test: [
      { type: 'tap-select', prompt: 'Tap the Transitive Verb: "Mohan opened the door."', words: ['Mohan', 'opened', 'the', 'door.'], answer: 'opened', explanation: '"opened" takes the object "the door".' },
      { type: 'true-false', prompt: 'In "The glass broke.", "broke" is used Intransitively.', answer: 'True', explanation: 'There is no object after "broke".' },
      { type: 'transform', prompt: 'Active to Passive: "The cat chased the mouse."', options: ['The mouse was chased by the cat.', 'The mouse is chased by the cat.', 'The cat was chased by the mouse.', 'The mouse chased the cat.'], answer: 'The mouse was chased by the cat.', explanation: 'Object "the mouse" becomes the subject in Passive Voice.' },
      { type: 'transform', prompt: 'Passive to Active: "The letter was posted by Sita."', options: ['Sita posted the letter.', 'Sita posts the letter.', 'Sita will post the letter.', 'The letter posted Sita.'], answer: 'Sita posted the letter.', explanation: '"Sita" is the doer in Active Voice.' },
      { type: 'fill-blank', prompt: 'A verb that helps the main verb form a tense is an ____ verb.', options: ['Auxiliary', 'Intransitive', 'Proper', 'Abstract'], answer: 'Auxiliary', explanation: 'Auxiliary (helping) verbs form tenses, questions, and voices.' },
      { type: 'match-columns', prompt: 'Match sentence to verb type:', pairs: [{ left: 'He kicked the ball.', right: 'Transitive' }, { left: 'The baby cried.', right: 'Intransitive' }, { left: 'A song was sung.', right: 'Passive Voice' }], explanation: 'kicked + ball = Transitive; cried = Intransitive; was sung = Passive.' },
      { type: 'error-spot', prompt: 'Tap the error in Passive Voice: "The work were finished by him."', words: ['The', 'work', 'were', 'finished', 'by', 'him.'], wrongWord: 'were', correction: 'was', options: ['was', 'are', 'is', 'be'], explanation: '"The work" is singular, so use "was finished".' },
      { type: 'drag-sort', prompt: 'Build a Passive Voice sentence:', words: ['her.', 'by', 'written', 'was', 'poem', 'A'], answer: 'A poem was written by her.', explanation: 'Subject + was + past participle + by + agent.' },
      { type: 'fill-blank', prompt: '____ you finished your homework? (Auxiliary)', options: ['Have', 'Are', 'Was', 'Did'], answer: 'Have', explanation: '"Have" + past participle "finished" forms Present Perfect.' },
      { type: 'true-false', prompt: 'Only Transitive verbs can be changed into Passive Voice.', answer: 'True', explanation: 'Passive voice requires an object to become the new subject.' }
    ]
  },
  {
    id: 'ch-5',
    number: 5,
    unitId: 'unit-2',
    title: 'Tense',
    icon: '⏰',
    badgeName: 'Time Tracker',
    learn: {
      summary: 'Tense shows the time of an action and whether it is complete or ongoing. There are three main tenses: Present (now), Past (before now), and Future (later). Each has four forms: Indefinite (Simple), Continuous, Perfect, and Perfect Continuous.',
      rule: 'Present = action now | Past = finished before now | Future = will happen later.'
    },
    see: [
      { tokens: [{ text: 'The sun', pos: 'noun' }, { text: 'shines.', pos: 'verb' }], note: 'Simple Present (habit / universal truth)' },
      { tokens: [{ text: 'I', pos: 'pron' }, { text: 'am writing', pos: 'verb' }, { text: 'a letter.', pos: 'noun' }], note: 'Present Continuous (happening right now)' },
      { tokens: [{ text: 'She', pos: 'pron' }, { text: 'had finished', pos: 'verb' }, { text: 'her work.', pos: 'noun' }], note: 'Past Perfect (completed before another past time)' }
    ],
    try: [
      { type: 'fill-blank', prompt: '"I wrote this letter." is in the ____ Tense.', options: ['Present', 'Past', 'Future', 'Continuous'], answer: 'Past', explanation: '"wrote" is the past form of "write".' },
      { type: 'true-false', prompt: '"They are playing." is in Present Continuous tense.', answer: 'True', explanation: 'are + verb-ing indicates Present Continuous.' },
      { type: 'fill-blank', prompt: 'I ____ visit Delhi tomorrow.', options: ['shall', 'was', 'did', 'had'], answer: 'shall', explanation: 'Future time with "I/we" uses "shall/will".' }
    ],
    remember: {
      front: 'What are the 4 aspects of each Tense?',
      back: '1. Indefinite / Simple (writes, wrote, will write)\n2. Continuous (is/was/will be writing)\n3. Perfect (has/had/will have written)\n4. Perfect Continuous (has/had/will have been writing)'
    },
    check: [
      { type: 'fill-blank', prompt: 'The earth ____ round the sun.', options: ['moves', 'moved', 'moving', 'is move'], answer: 'moves', explanation: 'Universal truths always use Simple Present ("moves").' },
      { type: 'true-false', prompt: 'Past Continuous uses "was/were + verb-ing".', answer: 'True', explanation: 'Example: "He was reading a book."' },
      { type: 'fill-blank', prompt: 'She ____ already left before I arrived.', options: ['has', 'had', 'will', 'is'], answer: 'had', explanation: 'An action completed before another past action uses Past Perfect ("had").' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match each sentence to its Tense:', pairs: [{ left: 'He plays cricket.', right: 'Simple Present' }, { left: 'He was playing.', right: 'Past Continuous' }, { left: 'He has played.', right: 'Present Perfect' }], explanation: 'plays = Simple Present; was playing = Past Continuous; has played = Present Perfect.' },
      { type: 'error-spot', prompt: 'Tap the tense error: "She go to school every day."', words: ['She', 'go', 'to', 'school', 'every', 'day.'], wrongWord: 'go', correction: 'goes', options: ['goes', 'going', 'gone', 'went'], explanation: '3rd person singular ("She") in Simple Present takes "-es" ("goes").' },
      { type: 'fill-blank', prompt: 'We ____ living here since 2020.', options: ['have been', 'has been', 'are been', 'were been'], answer: 'have been', explanation: '"since 2020" requires Present Perfect Continuous ("have been living").' },
      { type: 'transform', prompt: 'Change to Past Tense: "The boy runs fast."', options: ['The boy ran fast.', 'The boy will run fast.', 'The boy is running fast.', 'The boy running fast.'], answer: 'The boy ran fast.', explanation: 'Past of "runs" is "ran".' },
      { type: 'transform', prompt: 'Change to Future Tense: "I write a poem."', options: ['I shall write a poem.', 'I wrote a poem.', 'I am writing a poem.', 'I have written a poem.'], answer: 'I shall write a poem.', explanation: 'Future Indefinite uses "shall/will + base verb".' },
      { type: 'true-false', prompt: 'With "since" or "for", we often use Perfect Continuous tenses.', answer: 'True', explanation: 'Example: "It has been raining since morning."' },
      { type: 'tap-select', prompt: 'Tap the helping verb in: "They were singing a song."', words: ['They', 'were', 'singing', 'a', 'song.'], answer: 'were', explanation: '"were" is the past auxiliary verb.' },
      { type: 'drag-sort', prompt: 'Arrange to form a Present Perfect sentence:', words: ['won.', 'have', 'We'], answer: 'We have won.', explanation: 'Subject + have + past participle.' },
      { type: 'fill-blank', prompt: 'Yesterday, I ____ a strange dream.', options: ['have', 'had', 'has', 'having'], answer: 'had', explanation: '"Yesterday" indicates Simple Past ("had").' },
      { type: 'true-false', prompt: '"She will be studying at 8 PM." is Future Continuous.', answer: 'True', explanation: 'will be + verb-ing = Future Continuous.' }
    ]
  },
  {
    id: 'ch-6',
    number: 6,
    unitId: 'unit-2',
    title: 'Principal Parts of the Verb',
    icon: '🔤',
    badgeName: 'Verb Master',
    learn: {
      summary: 'Every verb has three principal forms: V1 Present (base), V2 Past, and V3 Past Participle. Regular verbs add -ed or -d (walk, walked, walked). Irregular verbs change form in other ways (go, went, gone; write, wrote, written).',
      rule: 'Memorise irregular V1–V2–V3 triads! Use V3 after has, have, had, and in Passive Voice.'
    },
    see: [
      { tokens: [{ text: 'arise', pos: 'verb' }, { text: '→', pos: 'plain' }, { text: 'arose', pos: 'verb' }, { text: '→', pos: 'plain' }, { text: 'arisen', pos: 'verb' }], note: 'Irregular Verb Triad (V1 → V2 → V3)' },
      { tokens: [{ text: 'keep', pos: 'verb' }, { text: '→', pos: 'plain' }, { text: 'kept', pos: 'verb' }, { text: '→', pos: 'plain' }, { text: 'kept', pos: 'verb' }], note: 'V2 and V3 are identical ("kept")' }
    ],
    try: [
      { type: 'fill-blank', prompt: 'What is the Past Participle (V3) of "write"?', options: ['wrote', 'written', 'writed', 'writing'], answer: 'written', explanation: 'write – wrote – written.' },
      { type: 'true-false', prompt: 'Regular verbs form Past and Past Participle by adding "-ed" or "-d".', answer: 'True', explanation: 'Example: call – called – called.' },
      { type: 'fill-blank', prompt: 'begin – began – ____', options: ['begun', 'begined', 'began', 'begin'], answer: 'begun', explanation: 'The V3 form of "begin" is "begun".' }
    ],
    remember: {
      front: 'When do we use V2 vs V3?',
      back: '• V2 (Past): used alone in Simple Past ("He went home.")\n• V3 (Past Participle): used with has/have/had ("He has gone home.") and Passive Voice.'
    },
    check: [
      { type: 'fill-blank', prompt: 'She has ____ her lunch.', options: ['ate', 'eaten', 'eat', 'eating'], answer: 'eaten', explanation: 'After "has", always use V3 ("eaten").' },
      { type: 'fill-blank', prompt: 'fly – flew – ____', options: ['flew', 'flown', 'flied', 'flying'], answer: 'flown', explanation: 'fly – flew – flown.' },
      { type: 'true-false', prompt: 'The verb "cut" has the same form in V1, V2, and V3.', answer: 'True', explanation: 'cut – cut – cut.' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match each V1 verb to its V3 (Past Participle):', pairs: [{ left: 'break', right: 'broken' }, { left: 'choose', right: 'chosen' }, { left: 'drink', right: 'drunk' }], explanation: 'break–broke–broken; choose–chose–chosen; drink–drank–drunk.' },
      { type: 'error-spot', prompt: 'Tap the wrong verb form: "He has went to the market."', words: ['He', 'has', 'went', 'to', 'the', 'market.'], wrongWord: 'went', correction: 'gone', options: ['gone', 'go', 'going', 'goes'], explanation: 'After "has", use V3 "gone", not V2 "went".' },
      { type: 'fill-blank', prompt: 'awake – awoke – ____', options: ['awoken', 'awoke', 'awaked', 'awaking'], answer: 'awoken', explanation: 'awake – awoke – awoken.' },
      { type: 'fill-blank', prompt: 'speak – spoke – ____', options: ['spoken', 'speaked', 'spoke', 'speaking'], answer: 'spoken', explanation: 'speak – spoke – spoken.' },
      { type: 'true-false', prompt: 'Past tense of "hold" is "held".', answer: 'True', explanation: 'hold – held – held.' },
      { type: 'transform', prompt: 'Use Present Perfect (has + V3): "He wrote a poem."', options: ['He has written a poem.', 'He has wrote a poem.', 'He had wrote a poem.', 'He is written a poem.'], answer: 'He has written a poem.', explanation: 'V3 of "write" is "written".' },
      { type: 'drag-sort', prompt: 'Order the triad (V1, V2, V3) for "sing":', words: ['sung', 'sang', 'sing'], answer: 'sing sang sung', explanation: 'V1 = sing, V2 = sang, V3 = sung.' },
      { type: 'fill-blank', prompt: 'know – knew – ____', options: ['known', 'knew', 'knowed', 'knowing'], answer: 'known', explanation: 'know – knew – known.' },
      { type: 'true-false', prompt: 'The past tense of "hurt" is "hurted".', answer: 'False', explanation: 'hurt – hurt – hurt.' },
      { type: 'tap-select', prompt: 'Tap the Past Participle (V3): "The window was broken by wind."', words: ['The', 'window', 'was', 'broken', 'by', 'wind.'], answer: 'broken', explanation: '"broken" is V3 used in passive voice.' }
    ]
  },
  {
    id: 'ch-15',
    number: 15,
    unitId: 'unit-2',
    title: 'Tense Chart',
    icon: '📊',
    badgeName: 'Tense Master',
    learn: {
      summary: 'The Tense Chart shows all 12 tenses of a verb (such as "eat") across Present, Past, and Future, and across Indefinite, Continuous, Perfect, and Perfect Continuous aspects for every person (I, we, you, he/she, they).',
      rule: 'In Simple Present, 3rd person singular (he/she/it) adds -s/-es ("He eats"), while I/we/you/they use the base verb ("I eat").'
    },
    see: [
      { tokens: [{ text: 'He', pos: 'pron' }, { text: 'eats.', pos: 'verb' }, { text: 'He', pos: 'pron' }, { text: 'is eating.', pos: 'verb' }, { text: 'He', pos: 'pron' }, { text: 'has eaten.', pos: 'verb' }], note: 'Present: Simple → Continuous → Perfect' },
      { tokens: [{ text: 'They', pos: 'pron' }, { text: 'ate.', pos: 'verb' }, { text: 'They', pos: 'pron' }, { text: 'were eating.', pos: 'verb' }, { text: 'They', pos: 'pron' }, { text: 'had eaten.', pos: 'verb' }], note: 'Past: Simple → Continuous → Perfect' }
    ],
    try: [
      { type: 'fill-blank', prompt: 'Future Perfect of "eat" for "I": I ____ eaten.', options: ['shall have', 'shall be', 'have', 'had'], answer: 'shall have', explanation: 'Future Perfect = shall/will + have + V3.' },
      { type: 'true-false', prompt: 'There are 12 tense forms in the active voice Tense Chart.', answer: 'True', explanation: '3 times (Present, Past, Future) × 4 aspects = 12 forms.' },
      { type: 'fill-blank', prompt: 'Present Perfect Continuous for "He": He ____ been eating.', options: ['has', 'have', 'had', 'is'], answer: 'has', explanation: '3rd person singular takes "has been eating".' }
    ],
    remember: {
      front: 'Master Formula for All 12 Tenses',
      back: '• Simple: V1 / V2 / will V1\n• Continuous: is-am-are / was-were / will be + V-ing\n• Perfect: has-have / had / will have + V3\n• Perfect Cont.: has-have been / had been / will have been + V-ing'
    },
    check: [
      { type: 'fill-blank', prompt: 'Past Perfect Continuous: They ____ been eating.', options: ['had', 'have', 'has', 'were'], answer: 'had', explanation: 'Past Perfect Continuous always uses "had been + V-ing".' },
      { type: 'true-false', prompt: '"We shall be eating" is Future Continuous.', answer: 'True', explanation: 'shall/will + be + V-ing = Future Continuous.' },
      { type: 'fill-blank', prompt: 'He ____ an apple every morning.', options: ['eat', 'eats', 'eating', 'eaten'], answer: 'eats', explanation: '3rd person singular Simple Present takes "-s".' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match each form of "eat" to its tense:', pairs: [{ left: 'I am eating.', right: 'Present Continuous' }, { left: 'I had eaten.', right: 'Past Perfect' }, { left: 'I shall eat.', right: 'Simple Future' }], explanation: 'am eating = Present Cont.; had eaten = Past Perfect; shall eat = Simple Future.' },
      { type: 'error-spot', prompt: 'Tap the error: "He have eaten his breakfast."', words: ['He', 'have', 'eaten', 'his', 'breakfast.'], wrongWord: 'have', correction: 'has', options: ['has', 'had', 'is', 'was'], explanation: 'With "He", use "has", not "have".' },
      { type: 'fill-blank', prompt: 'By next week, she ____ finished the book.', options: ['will have', 'will be', 'has', 'had'], answer: 'will have', explanation: 'Future Perfect uses "will have + V3".' },
      { type: 'transform', prompt: 'Convert "I eat." to Past Continuous:', options: ['I was eating.', 'I am eating.', 'I had eaten.', 'I ate.'], answer: 'I was eating.', explanation: 'Past Continuous for "I" is "I was eating."' },
      { type: 'true-false', prompt: '"They had been eating" is Past Perfect Continuous.', answer: 'True', explanation: 'had been + V-ing = Past Perfect Continuous.' },
      { type: 'drag-sort', prompt: 'Build Future Perfect Continuous:', words: ['eating.', 'been', 'have', 'will', 'She'], answer: 'She will have been eating.', explanation: 'Subject + will + have + been + V-ing.' },
      { type: 'fill-blank', prompt: 'We ____ eating when the bell rang.', options: ['were', 'was', 'are', 'have'], answer: 'were', explanation: '"We" in Past Continuous takes "were".' },
      { type: 'tap-select', prompt: 'Tap the main participle in: "They have been playing."', words: ['They', 'have', 'been', 'playing.'], answer: 'playing.', explanation: '"playing" is the present participle.' },
      { type: 'true-false', prompt: 'In Simple Present, "You eats" is correct.', answer: 'False', explanation: '"You" always takes the base verb "eat".' },
      { type: 'fill-blank', prompt: 'She ____ been reading for two hours.', options: ['has', 'have', 'is', 'was'], answer: 'has', explanation: 'Present Perfect Continuous for "She" uses "has".' }
    ]
  },
  {
    id: 'ch-7',
    number: 7,
    unitId: 'unit-3',
    title: 'Comparison of Adjectives',
    icon: '📏',
    badgeName: 'Degree Explorer',
    learn: {
      summary: 'Adjectives have three degrees of comparison: Positive (tall — describes one), Comparative (taller — compares two, followed by "than"), and Superlative (tallest — compares three or more, preceded by "the").',
      rule: 'Short words add -er / -est (tall, taller, tallest). Long words use more / most (beautiful, more beautiful, most beautiful).'
    },
    see: [
      { tokens: [{ text: 'Ravi', pos: 'noun' }, { text: 'is', pos: 'verb' }, { text: 'taller', pos: 'adj' }, { text: 'than', pos: 'conj' }, { text: 'Mohan.', pos: 'noun' }], note: 'Comparative Degree ("taller than")' },
      { tokens: [{ text: 'Mount Everest', pos: 'noun' }, { text: 'is', pos: 'verb' }, { text: 'the highest', pos: 'adj' }, { text: 'peak.', pos: 'noun' }], note: 'Superlative Degree ("the highest")' }
    ],
    try: [
      { type: 'fill-blank', prompt: 'good – better – ____', options: ['goodest', 'best', 'betterest', 'most good'], answer: 'best', explanation: '"good" has irregular degrees: good – better – best.' },
      { type: 'true-false', prompt: 'We use "more" and "most" with long adjectives like "beautiful".', answer: 'True', explanation: 'beautiful – more beautiful – most beautiful.' },
      { type: 'fill-blank', prompt: 'Iron is ____ than wood.', options: ['heavy', 'heavier', 'heaviest', 'more heavy'], answer: 'heavier', explanation: 'Change -y to -i and add -er: "heavier".' }
    ],
    remember: {
      front: 'Key Rules for Degrees of Adjectives',
      back: '• Positive: no comparison (tall, wise, good)\n• Comparative: compare 2 things + "than" (taller, wiser, better)\n• Superlative: "the" + compare 3+ (tallest, wisest, best)'
    },
    check: [
      { type: 'fill-blank', prompt: 'bad – worse – ____', options: ['worst', 'baddest', 'worser', 'most bad'], answer: 'worst', explanation: 'bad – worse – worst.' },
      { type: 'true-false', prompt: 'Never use "more" together with "-er" (e.g. "more taller").', answer: 'True', explanation: 'Double comparatives like "more taller" are incorrect.' },
      { type: 'fill-blank', prompt: 'She is the ____ girl in the class.', options: ['wise', 'wiser', 'wisest', 'most wise'], answer: 'wisest', explanation: '"the" + Superlative ("wisest").' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match Positive to Superlative:', pairs: [{ left: 'big', right: 'biggest' }, { left: 'happy', right: 'happiest' }, { left: 'little', right: 'least' }], explanation: 'big→biggest; happy→happiest; little→less→least.' },
      { type: 'error-spot', prompt: 'Tap the error: "This book is more better than that one."', words: ['This', 'book', 'is', 'more', 'better', 'than', 'that', 'one.'], wrongWord: 'more', correction: '(remove more)', options: ['(remove more)', 'most', 'very', 'good'], explanation: '"better" is already comparative; never write "more better".' },
      { type: 'fill-blank', prompt: 'Gold is ____ precious than silver.', options: ['more', 'most', 'very', 'much'], answer: 'more', explanation: 'Long adjectives use "more" in Comparative degree.' },
      { type: 'true-false', prompt: 'Comparative of "big" doubles the "g" to form "bigger".', answer: 'True', explanation: 'Single consonant after a short vowel doubles: big → bigger → biggest.' },
      { type: 'tap-select', prompt: 'Tap the Superlative Adjective: "She is the most intelligent student."', words: ['She', 'is', 'the', 'most', 'intelligent', 'student.'], answer: 'most', explanation: '"most intelligent" is the Superlative degree.' },
      { type: 'drag-sort', prompt: 'Arrange the sentence properly:', words: ['class.', 'the', 'in', 'tallest', 'the', 'is', 'He'], answer: 'He is the tallest in the class.', explanation: 'Superlative uses "the" before "tallest".' },
      { type: 'transform', prompt: 'Use Comparative: "Ravi is as strong as Mohan." → "Mohan is not ____."', options: ['stronger than Ravi', 'strongest than Ravi', 'more strong than Ravi', 'as stronger as Ravi'], answer: 'stronger than Ravi', explanation: 'Comparative form uses "stronger than".' },
      { type: 'fill-blank', prompt: 'many – more – ____', options: ['most', 'maniest', 'much', 'less'], answer: 'most', explanation: 'many/much – more – most.' },
      { type: 'true-false', prompt: '"As tall as" uses the Positive degree.', answer: 'True', explanation: '"as + positive + as" compares equals.' },
      { type: 'fill-blank', prompt: 'December is the ____ month of the year.', options: ['cold', 'colder', 'coldest', 'more cold'], answer: 'coldest', explanation: 'Comparing all 12 months uses Superlative "coldest".' }
    ]
  },
  {
    id: 'ch-8',
    number: 8,
    unitId: 'unit-3',
    title: 'Comparison of Adverbs',
    icon: '🚀',
    badgeName: 'Adverb Ace',
    learn: {
      summary: 'Adverbs modify verbs, adjectives, or other adverbs, and also have Positive, Comparative, and Superlative degrees. Short adverbs add -er / -est (fast, faster, fastest), while -ly adverbs use more / most (bravely, more bravely, most bravely).',
      rule: 'Adverbs ending in -ly take "more" and "most". Irregular adverbs: well – better – best; badly/ill – worse – worst.'
    },
    see: [
      { tokens: [{ text: 'He', pos: 'pron' }, { text: 'ran', pos: 'verb' }, { text: 'faster', pos: 'adv' }, { text: 'than', pos: 'conj' }, { text: 'me.', pos: 'pron' }], note: 'Short adverb "fast" → "faster"' },
      { tokens: [{ text: 'The soldier', pos: 'noun' }, { text: 'fought', pos: 'verb' }, { text: 'most bravely.', pos: 'adv' }], note: '-ly adverb "bravely" → "most bravely"' }
    ],
    try: [
      { type: 'fill-blank', prompt: 'well – better – ____', options: ['best', 'wellest', 'goodest', 'most well'], answer: 'best', explanation: 'well – better – best.' },
      { type: 'true-false', prompt: 'Comparative of "slowly" is "slowlier".', answer: 'False', explanation: 'Adverbs ending in -ly take "more": "more slowly".' },
      { type: 'fill-blank', prompt: 'early – earlier – ____', options: ['earliest', 'most early', 'earlyest', 'earlier'], answer: 'earliest', explanation: 'early – earlier – earliest.' }
    ],
    remember: {
      front: 'How do -ly adverbs form comparisons?',
      back: 'Adverbs ending in -ly use "more" and "most" (carefully → more carefully → most carefully).\nIrregulars: well–better–best; ill–worse–worst; far–farther–farthest.'
    },
    check: [
      { type: 'fill-blank', prompt: 'She writes ____ neatly than her brother.', options: ['more', 'most', 'very', 'much'], answer: 'more', explanation: '"neatly" ends in -ly, so use "more neatly".' },
      { type: 'true-false', prompt: '"Soon – sooner – soonest" is correct.', answer: 'True', explanation: 'Short one-syllable adverbs add -er/-est.' },
      { type: 'fill-blank', prompt: 'little – less – ____', options: ['least', 'littlest', 'lesser', 'fewest'], answer: 'least', explanation: 'little – less – least.' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match Adverb to Comparative:', pairs: [{ left: 'fast', right: 'faster' }, { left: 'well', right: 'better' }, { left: 'wisely', right: 'more wisely' }], explanation: 'fast→faster; well→better; wisely→more wisely.' },
      { type: 'error-spot', prompt: 'Tap the mistake: "He spoke loudlier than his friend."', words: ['He', 'spoke', 'loudlier', 'than', 'his', 'friend.'], wrongWord: 'loudlier', correction: 'louder', options: ['louder', 'more loud', 'loudest', 'loud'], explanation: 'Comparative of "loud" is "louder".' },
      { type: 'fill-blank', prompt: 'Ravi arrived ____ of all.', options: ['early', 'earlier', 'earliest', 'more early'], answer: 'earliest', explanation: '"of all" requires Superlative "earliest".' },
      { type: 'true-false', prompt: '"Far – farther – farthest" refers to distance.', answer: 'True', explanation: 'Farther/farthest is used for physical distance.' },
      { type: 'tap-select', prompt: 'Tap the Adverb in: "She answered most politely."', words: ['She', 'answered', 'most', 'politely.'], answer: 'politely.', explanation: '"most politely" modifies the verb "answered".' },
      { type: 'drag-sort', prompt: 'Arrange into a correct sentence:', words: ['before.', 'than', 'better', 'plays', 'He'], answer: 'He plays better than before.', explanation: '"better" is the comparative adverb modifying "plays".' },
      { type: 'fill-blank', prompt: 'ill – ____ – worst', options: ['worse', 'iller', 'bad', 'less'], answer: 'worse', explanation: 'ill – worse – worst.' },
      { type: 'transform', prompt: 'Use Comparative: "She works hard." (compare with yesterday)', options: ['She works harder than yesterday.', 'She works hardest than yesterday.', 'She works more hard than yesterday.', 'She works hardly than yesterday.'], answer: 'She works harder than yesterday.', explanation: 'hard → harder → hardest.' },
      { type: 'true-false', prompt: '"Hardly" means "almost not", not the comparative of "hard".', answer: 'True', explanation: 'Hardly is a different adverb meaning "scarcely".' },
      { type: 'fill-blank', prompt: 'much – more – ____', options: ['most', 'muchest', 'best', 'many'], answer: 'most', explanation: 'much – more – most.' }
    ]
  },
  {
    id: 'ch-9',
    number: 9,
    unitId: 'unit-3',
    title: 'Prepositions',
    icon: '📍',
    badgeName: 'Position Pro',
    learn: {
      summary: 'A preposition is placed before a noun or pronoun to show its relation (place, time, or direction) to another word in the sentence. Common prepositions include in, on, at, under, behind, between, among, into, and by.',
      rule: 'Use "between" for two people/things, and "among" for more than two. Use "in" for rest, "into" for motion.'
    },
    see: [
      { tokens: [{ text: 'The book', pos: 'noun' }, { text: 'is', pos: 'verb' }, { text: 'on', pos: 'prep' }, { text: 'the table.', pos: 'noun' }], note: '"on" shows position.' },
      { tokens: [{ text: 'He', pos: 'pron' }, { text: 'jumped', pos: 'verb' }, { text: 'into', pos: 'prep' }, { text: 'the river.', pos: 'noun' }], note: '"into" shows motion inside.' }
    ],
    try: [
      { type: 'fill-blank', prompt: 'Divide the sweets ____ Ram and Shyam.', options: ['between', 'among', 'in', 'into'], answer: 'between', explanation: 'Use "between" for two persons.' },
      { type: 'fill-blank', prompt: 'The cat is hiding ____ the bed.', options: ['under', 'between', 'into', 'since'], answer: 'under', explanation: '"under" shows position below.' },
      { type: 'true-false', prompt: 'Use "at" for exact clock time (e.g. "at 7 o’clock").', answer: 'True', explanation: '"at" is used for exact points of time.' }
    ],
    remember: {
      front: 'Key Preposition Pairs',
      back: '• in (rest inside) vs. into (motion inside)\n• on (surface) vs. upon (motion onto)\n• between (2) vs. among (3+)\n• by (doer) vs. with (instrument: "cut with a knife")'
    },
    check: [
      { type: 'fill-blank', prompt: 'He cut the apple ____ a knife.', options: ['by', 'with', 'from', 'on'], answer: 'with', explanation: 'Use "with" for an instrument/tool.' },
      { type: 'fill-blank', prompt: 'She was born ____ Monday.', options: ['in', 'on', 'at', 'by'], answer: 'on', explanation: 'Days of the week take "on".' },
      { type: 'true-false', prompt: 'Months and years take "in" (e.g. "in July", "in 2026").', answer: 'True', explanation: 'Use "in" for months, seasons, and years.' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match each Preposition to its use:', pairs: [{ left: 'at 6 PM', right: 'Exact time' }, { left: 'on Sunday', right: 'Day of week' }, { left: 'in May', right: 'Month' }], explanation: 'at = clock time; on = days; in = months/years.' },
      { type: 'error-spot', prompt: 'Tap the wrong preposition: "Distribute the chocolates between all ten boys."', words: ['Distribute', 'the', 'chocolates', 'between', 'all', 'ten', 'boys.'], wrongWord: 'between', correction: 'among', options: ['among', 'in', 'with', 'to'], explanation: 'For more than two, use "among".' },
      { type: 'fill-blank', prompt: 'The frog jumped ____ the well.', options: ['in', 'into', 'on', 'at'], answer: 'into', explanation: 'Motion from outside to inside uses "into".' },
      { type: 'tap-select', prompt: 'Tap the Preposition: "The bird flew over the tree."', words: ['The', 'bird', 'flew', 'over', 'the', 'tree.'], answer: 'over', explanation: '"over" shows relation of flight above the tree.' },
      { type: 'true-false', prompt: '"I am fond of music." uses the correct preposition "of".', answer: 'True', explanation: '"fond" is always followed by "of".' },
      { type: 'drag-sort', prompt: 'Arrange to form a sentence:', words: ['school.', 'to', 'walks', 'She'], answer: 'She walks to school.', explanation: '"to" shows direction.' },
      { type: 'fill-blank', prompt: 'He has been absent ____ Monday.', options: ['since', 'for', 'from', 'by'], answer: 'since', explanation: 'Point of time in the past takes "since".' },
      { type: 'fill-blank', prompt: 'I am proud ____ my country.', options: ['of', 'on', 'at', 'with'], answer: 'of', explanation: '"proud of" is the fixed prepositional phrase.' },
      { type: 'true-false', prompt: '"Listen to me." is correct.', answer: 'True', explanation: '"listen" is followed by "to".' },
      { type: 'transform', prompt: 'Choose the correct sentence:', options: ['He is senior to me.', 'He is senior than me.', 'He is senior from me.', 'He is senior of me.'], answer: 'He is senior to me.', explanation: 'Senior/junior/prefer take "to", not "than".' }
    ]
  },
  {
    id: 'ch-10',
    number: 10,
    unitId: 'unit-3',
    title: 'Conjunctions',
    icon: '🔗',
    badgeName: 'Grammar Stylist',
    learn: {
      summary: 'A conjunction is a joining word that connects words, phrases, or clauses. Common conjunctions include and (adds), but (contrasts), or (choice), because (reason), so (result), although/though (contrast), and if (condition).',
      rule: 'Never use "but" after "although/though" ("Although he is poor, he is honest" — NOT "Although he is poor, but...").'
    },
    see: [
      { tokens: [{ text: 'Ram', pos: 'noun' }, { text: 'and', pos: 'conj' }, { text: 'Shyam', pos: 'noun' }, { text: 'are', pos: 'verb' }, { text: 'brothers.', pos: 'noun' }], note: '"and" joins two nouns.' },
      { tokens: [{ text: 'He', pos: 'pron' }, { text: 'worked', pos: 'verb' }, { text: 'hard,', pos: 'adv' }, { text: 'yet', pos: 'conj' }, { text: 'he', pos: 'pron' }, { text: 'failed.', pos: 'verb' }], note: '"yet / but" shows contrast.' }
    ],
    try: [
      { type: 'fill-blank', prompt: 'Work hard ____ you will fail.', options: ['or', 'and', 'because', 'if'], answer: 'or', explanation: '"or" shows a warning/alternative.' },
      { type: 'fill-blank', prompt: 'He did not come ____ he was ill.', options: ['because', 'but', 'or', 'unless'], answer: 'because', explanation: '"because" gives the reason.' },
      { type: 'true-false', prompt: '"Either ... or" and "Neither ... nor" are correlative conjunction pairs.', answer: 'True', explanation: 'They always work in pairs.' }
    ],
    remember: {
      front: 'Conjunction Pairs to Remember',
      back: '• either ... or | neither ... nor\n• both ... and | not only ... but also\n• although/though ... (no "but"!)\n• Do not use "unless" with "not" ("Unless you work hard...").'
    },
    check: [
      { type: 'fill-blank', prompt: 'Wait here ____ I return.', options: ['until', 'but', 'or', 'so'], answer: 'until', explanation: '"until" means up to the time when.' },
      { type: 'true-false', prompt: '"Neither Ram nor Shyam was present." is correct.', answer: 'True', explanation: 'Neither pairs with nor, and singular subjects take "was".' },
      { type: 'fill-blank', prompt: 'She is poor, ____ she is happy.', options: ['but', 'and', 'so', 'because'], answer: 'but', explanation: '"but" joins two contrasting ideas.' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match Conjunction to its meaning:', pairs: [{ left: 'because', right: 'Reason' }, { left: 'but', right: 'Contrast' }, { left: 'or', right: 'Choice' }], explanation: 'because = reason; but = contrast; or = choice.' },
      { type: 'error-spot', prompt: 'Tap the extra word: "Although he ran fast, but he missed the bus."', words: ['Although', 'he', 'ran', 'fast,', 'but', 'he', 'missed', 'the', 'bus.'], wrongWord: 'but', correction: '(remove but)', options: ['(remove but)', 'and', 'so', 'or'], explanation: 'Never use "but" after "Although".' },
      { type: 'fill-blank', prompt: 'Neither he ____ his brother came.', options: ['nor', 'or', 'and', 'but'], answer: 'nor', explanation: '"Neither" always pairs with "nor".' },
      { type: 'tap-select', prompt: 'Tap the Conjunction: "Strike while the iron is hot."', words: ['Strike', 'while', 'the', 'iron', 'is', 'hot.'], answer: 'while', explanation: '"while" joins two clauses in time.' },
      { type: 'true-false', prompt: '"Unless" means "if not".', answer: 'True', explanation: 'Example: "You will fail unless you study" = "if you do not study".' },
      { type: 'drag-sort', prompt: 'Join using "if":', words: ['pass.', 'will', 'you', 'study,', 'you', 'If'], answer: 'If you study, you will pass.', explanation: '"If" introduces a condition.' },
      { type: 'transform', prompt: 'Combine using "because": "He stayed home. It was raining."', options: ['He stayed home because it was raining.', 'He stayed home but it was raining.', 'He stayed home or it was raining.', 'Because he stayed home it was raining.'], answer: 'He stayed home because it was raining.', explanation: 'Rain is the reason he stayed home.' },
      { type: 'fill-blank', prompt: 'He is both wise ____ kind.', options: ['and', 'or', 'but', 'nor'], answer: 'and', explanation: '"both" always pairs with "and".' },
      { type: 'true-false', prompt: '"If" and "unless" are conjunctions of condition.', answer: 'True', explanation: 'Both introduce conditional clauses.' },
      { type: 'fill-blank', prompt: 'Walk carefully ____ you should fall.', options: ['lest', 'because', 'and', 'so'], answer: 'lest', explanation: '"lest ... should" means "so that ... not".' }
    ]
  },
  {
    id: 'ch-11',
    number: 11,
    unitId: 'unit-4',
    title: 'Confusing Words',
    icon: '🔍',
    badgeName: 'Word Detective',
    learn: {
      summary: 'Many English words sound alike or look similar (homophones and commonly confused pairs), such as accept/except, advice/advise, stationary/stationery, principal/principle, and quiet/quite.',
      rule: 'Check spelling and meaning carefully! "Advice" (noun) vs "Advise" (verb); "Stationery" (pens/paper) vs "Stationary" (not moving).'
    },
    see: [
      { tokens: [{ text: 'Please', pos: 'plain' }, { text: 'accept', pos: 'verb' }, { text: 'my gift;', pos: 'noun' }, { text: 'all came', pos: 'verb' }, { text: 'except', pos: 'prep' }, { text: 'Ravi.', pos: 'noun' }], note: 'accept (receive) vs. except (leaving out)' },
      { tokens: [{ text: 'The', pos: 'plain' }, { text: 'Principal', pos: 'noun' }, { text: 'teaches good', pos: 'verb' }, { text: 'principles.', pos: 'noun' }], note: 'Principal (head of school) vs. Principle (rule)' }
    ],
    try: [
      { type: 'fill-blank', prompt: 'I bought notebooks from the ____ shop.', options: ['stationery', 'stationary', 'station', 'stational'], answer: 'stationery', explanation: '"stationery" (with e) = writing materials; "stationary" (with a) = standing still.' },
      { type: 'fill-blank', prompt: 'The doctor ____ him to rest.', options: ['adviced', 'advised', 'advice', 'advise'], answer: 'advised', explanation: '"advise" is the verb; "advice" is the noun.' },
      { type: 'true-false', prompt: '"Hear" and "Here" are homophones (same sound, different meaning).', answer: 'True', explanation: 'hear (listen) vs. here (this place).' }
    ],
    remember: {
      front: 'Top 5 Confusing Word Pairs',
      back: '1. accept (take) / except (excluding)\n2. advice (noun) / advise (verb)\n3. stationary (still) / stationery (pens/paper)\n4. principal (head) / principle (rule)\n5. quiet (silent) / quite (completely)'
    },
    check: [
      { type: 'fill-blank', prompt: 'Please keep ____ in the library.', options: ['quiet', 'quite', 'quit', 'quilt'], answer: 'quiet', explanation: '"quiet" = silent.' },
      { type: 'fill-blank', prompt: 'The weather will ____ our plans.', options: ['affect', 'effect', 'effact', 'affact'], answer: 'affect', explanation: '"affect" is the verb (to influence); "effect" is usually the noun (result).' },
      { type: 'true-false', prompt: '"Loose" means not tight, while "lose" means to fail to keep.', answer: 'True', explanation: 'Double-o "loose" = not tight; single-o "lose" = misplace.' }
    ],
    test: [
      { type: 'match-columns', prompt: 'Match each word to its meaning:', pairs: [{ left: 'stationery', right: 'pens and paper' }, { left: 'stationary', right: 'not moving' }, { left: 'principal', right: 'head of a school' }], explanation: 'stationery = writing supplies; stationary = still; principal = school head.' },
      { type: 'error-spot', prompt: 'Tap the wrong word: "Do not loose your new pen."', words: ['Do', 'not', 'loose', 'your', 'new', 'pen.'], wrongWord: 'loose', correction: 'lose', options: ['lose', 'lost', 'losing', 'loosen'], explanation: 'To misplace something is "lose" (one o).' },
      { type: 'fill-blank', prompt: 'Everyone ____ Mohan was present.', options: ['accept', 'except', 'expect', 'aspect'], answer: 'except', explanation: '"except" means leaving out.' },
      { type: 'fill-blank', prompt: 'He gave me good ____.', options: ['advice', 'advise', 'advised', 'advising'], answer: 'advice', explanation: 'After adjective "good", we need the noun "advice".' },
      { type: 'true-false', prompt: '"Peace" means calm, while "piece" means a part of something.', answer: 'True', explanation: 'peace (calm) vs. piece (part/slice).' },
      { type: 'tap-select', prompt: 'Tap the word meaning "climate": "The weather is pleasant today."', words: ['The', 'weather', 'is', 'pleasant', 'today.'], answer: 'weather', explanation: '"weather" = climate; "whether" = if.' },
      { type: 'drag-sort', prompt: 'Arrange the words properly:', words: ['principles.', 'of', 'man', 'a', 'is', 'He'], answer: 'He is a man of principles.', explanation: '"principles" = moral rules.' },
      { type: 'fill-blank', prompt: 'My shoes are too ____.', options: ['lose', 'loose', 'loss', 'lost'], answer: 'loose', explanation: '"loose" = not tight.' },
      { type: 'true-false', prompt: '"Wait" and "weight" have the same meaning.', answer: 'False', explanation: 'wait = stay; weight = heaviness.' },
      { type: 'transform', prompt: 'Pick the sentence using "their" correctly:', options: ['They forgot their books.', 'They forgot there books.', 'They forgot they’re books.', 'Their is a book here.'], answer: 'They forgot their books.', explanation: '"their" shows possession by "they".' }
    ]
  },
  {
    id: 'ch-12',
    number: 12,
    unitId: 'unit-4',
    title: 'Common Mistakes and Corrections',
    icon: '🩺',
    badgeName: 'Error Healer',
    learn: {
      summary: 'Students often make avoidable grammar slips such as "I am having a pen" (instead of "I have a pen"), "cousin brother", "return back", "discuss about", or "he don’t". Spotting and fixing these makes your English crisp and natural.',
      rule: 'Say "cousin" (not cousin brother), "return" (not return back), "discuss" (not discuss about), and "he doesn’t" (not he don’t).'
    },
    see: [
      { tokens: [{ text: '✗ He', pos: 'pron' }, { text: "don't", pos: 'verb' }, { text: 'know.', pos: 'verb' }, { text: '→', pos: 'plain' }, { text: '✓ He', pos: 'pron' }, { text: "doesn't", pos: 'verb' }, { text: 'know.', pos: 'verb' }], note: '3rd person singular takes "doesn’t".' },
      { tokens: [{ text: '✗ Please', pos: 'plain' }, { text: 'return back', pos: 'verb' }, { text: 'my book.', pos: 'noun' }, { text: '→', pos: 'plain' }, { text: '✓ Please', pos: 'plain' }, { text: 'return', pos: 'verb' }, { text: 'my book.', pos: 'noun' }], note: '"return" already means "give back".' }
    ],
    try: [
      { type: 'error-spot', prompt: 'Tap the wrong word: "She is my cousin sister."', words: ['She', 'is', 'my', 'cousin', 'sister.'], wrongWord: 'sister.', correction: '(remove sister)', options: ['(remove sister)', 'cousin', 'my', 'is'], explanation: 'Say "She is my cousin." (never cousin brother/sister).' },
      { type: 'true-false', prompt: '"I prefer tea than coffee." is correct.', answer: 'False', explanation: 'Correct form: "I prefer tea to coffee."' },
      { type: 'fill-blank', prompt: 'The police ____ investigating the case.', options: ['is', 'are', 'was', 'has'], answer: 'are', explanation: '"police" is always plural and takes "are".' }
    ],
    remember: {
      front: '6 Classic Errors to Avoid',
      back: '1. "I have" (not "I am having")\n2. "cousin" (not "cousin brother/sister")\n3. "return" (not "return back")\n4. "discuss the plan" (not "discuss about")\n5. "He doesn’t" (not "He don’t")\n6. "prefer X to Y" (not "than Y")'
    },
    check: [
      { type: 'fill-blank', prompt: 'One of the boys ____ absent today.', options: ['is', 'are', 'were', 'have'], answer: 'is', explanation: '"One of the..." always takes a singular verb ("is").' },
      { type: 'true-false', prompt: '"The scenery of Kashmir is beautiful." is correct.', answer: 'True', explanation: '"scenery" is uncountable (never "sceneries").' },
      { type: 'fill-blank', prompt: 'He entered ____ the room.', options: ['(no word needed)', 'into', 'in', 'inside to'], answer: '(no word needed)', explanation: 'Say "entered the room" (without "into").' }
    ],
    test: [
      { type: 'error-spot', prompt: 'Tap the unnecessary word: "Let us discuss about the exam."', words: ['Let', 'us', 'discuss', 'about', 'the', 'exam.'], wrongWord: 'about', correction: '(remove about)', options: ['(remove about)', 'on', 'for', 'of'], explanation: '"discuss" does not take "about".' },
      { type: 'error-spot', prompt: 'Tap the error: "Each of the girls have a book."', words: ['Each', 'of', 'the', 'girls', 'have', 'a', 'book.'], wrongWord: 'have', correction: 'has', options: ['has', 'are', 'were', 'had'], explanation: '"Each" takes a singular verb ("has").' },
      { type: 'error-spot', prompt: 'Tap the error: "The sceneries of Darjeeling are charming."', words: ['The', 'sceneries', 'of', 'Darjeeling', 'are', 'charming.'], wrongWord: 'sceneries', correction: 'scenery', options: ['scenery', 'scene', 'views', 'scenerys'], explanation: '"scenery" has no plural form.' },
      { type: 'transform', prompt: 'Fix the sentence: "He told to me a story."', options: ['He told me a story.', 'He told at me a story.', 'He said me a story.', 'He told for me a story.'], answer: 'He told me a story.', explanation: '"told" is not followed by "to".' },
      { type: 'true-false', prompt: '"My hairs are black." is standard English.', answer: 'False', explanation: 'Hair as a whole is singular: "My hair is black."' },
      { type: 'fill-blank', prompt: 'I ____ him two years ago.', options: ['met', 'have met', 'had meet', 'meet'], answer: 'met', explanation: '"ago" always takes Simple Past ("met").' },
      { type: 'match-columns', prompt: 'Match the wrong phrase to its correction:', pairs: [{ left: 'return back', right: 'return' }, { left: 'prefer than', right: 'prefer to' }, { left: 'he don’t', right: 'he doesn’t' }], explanation: 'Each phrase is corrected to standard Current English.' },
      { type: 'drag-sort', prompt: 'Arrange the corrected sentence:', words: ['is', 'luggage', 'heavy.', 'My'], answer: 'My luggage is heavy.', explanation: '"luggage" is uncountable and singular (never "luggages").' },
      { type: 'fill-blank', prompt: 'Neither Ravi nor his friends ____ coming.', options: ['are', 'is', 'was', 'has'], answer: 'are', explanation: 'With "neither...nor", the verb agrees with the nearer subject ("friends" → "are").' },
      { type: 'true-false', prompt: '"He is good in English." should be "He is good at English."', answer: 'True', explanation: 'Use "good at" for subjects and skills.' }
    ]
  },
  {
    id: 'ch-13',
    number: 13,
    unitId: 'unit-4',
    title: 'Questions and Answers',
    icon: '❓',
    badgeName: 'Inquiry Master',
    learn: {
      summary: 'Questions are of two main types: Yes/No questions (beginning with helping verbs like Is, Are, Do, Does, Did, Can, Will) and Wh-questions (beginning with Who, What, Where, When, Why, Which, How).',
      rule: 'After Do, Does, or Did in a question, always use the base (V1) form of the verb ("Did he go?", NOT "Did he went?").'
    },
    see: [
      { tokens: [{ text: 'Does', pos: 'verb' }, { text: 'she', pos: 'pron' }, { text: 'play', pos: 'verb' }, { text: 'tennis?', pos: 'noun' }], note: 'Does + subject + base verb (V1)' },
      { tokens: [{ text: 'Where', pos: 'adv' }, { text: 'did', pos: 'verb' }, { text: 'you', pos: 'pron' }, { text: 'keep', pos: 'verb' }, { text: 'the key?', pos: 'noun' }], note: 'Wh-word + did + subject + base verb' }
    ],
    try: [
      { type: 'fill-blank', prompt: '____ did you buy this pen? (asking price/reason or place)', options: ['Where', 'Who', 'Which', 'Whom'], answer: 'Where', explanation: '"Where" asks about place.' },
      { type: 'error-spot', prompt: 'Tap the error: "Did she went to school?"', words: ['Did', 'she', 'went', 'to', 'school?'], wrongWord: 'went', correction: 'go', options: ['go', 'goes', 'going', 'gone'], explanation: 'After "Did", always use the base verb "go".' },
      { type: 'true-false', prompt: 'Question tags repeat the helping verb in opposite polarity (positive → negative).', answer: 'True', explanation: 'Example: "He is coming, isn’t he?"' }
    ],
    remember: {
      front: 'Golden Rule for Do / Does / Did Questions',
      back: '• Do / Does / Did + Subject + Base Verb (V1)\n• Never use V2 or -s after Does/Did!\n• Short answers: "Yes, I do." / "No, he didn’t."'
    },
    check: [
      { type: 'fill-blank', prompt: '____ is knocking at the door?', options: ['Who', 'What', 'Where', 'When'], answer: 'Who', explanation: '"Who" asks about a person.' },
      { type: 'fill-blank', prompt: 'She can swim, ____ she?', options: ["can't", 'can', "doesn't", "isn't"], answer: "can't", explanation: 'Positive "can" takes negative tag "can’t".' },
      { type: 'true-false', prompt: '"How many" is used for countable nouns and "How much" for uncountable nouns.', answer: 'True', explanation: 'How many books? vs. How much water?' }
    ],
    test: [
      { type: 'transform', prompt: 'Turn into a Yes/No question: "He likes mangoes."', options: ['Does he like mangoes?', 'Does he likes mangoes?', 'Do he like mangoes?', 'Is he like mangoes?'], answer: 'Does he like mangoes?', explanation: '"He" takes "Does" + base verb "like".' },
      { type: 'transform', prompt: 'Turn into a Yes/No question: "They played cricket."', options: ['Did they play cricket?', 'Did they played cricket?', 'Do they played cricket?', 'Were they play cricket?'], answer: 'Did they play cricket?', explanation: 'Simple Past uses "Did + subject + base verb".' },
      { type: 'error-spot', prompt: 'Tap the error: "Does Ravi plays football?"', words: ['Does', 'Ravi', 'plays', 'football?'], wrongWord: 'plays', correction: 'play', options: ['play', 'played', 'playing', 'is play'], explanation: 'After "Does", use base verb "play".' },
      { type: 'match-columns', prompt: 'Match Wh-word to what it asks:', pairs: [{ left: 'When', right: 'Time' }, { left: 'Where', right: 'Place' }, { left: 'Why', right: 'Reason' }], explanation: 'When = time; Where = place; Why = reason.' },
      { type: 'fill-blank', prompt: '____ much does this pen cost?', options: ['How', 'What', 'Which', 'Who'], answer: 'How', explanation: '"How much" asks about price/quantity.' },
      { type: 'fill-blank', prompt: 'You are ready, ____ you?', options: ["aren't", "isn't", "don't", 'are'], answer: "aren't", explanation: 'Tag for "You are" is "aren’t you?".' },
      { type: 'true-false', prompt: '"I am late, amn’t I?" is standard.', answer: 'False', explanation: 'Standard tag for "I am" is "aren’t I?".' },
      { type: 'drag-sort', prompt: 'Arrange into a proper question:', words: ['live?', 'you', 'do', 'Where'], answer: 'Where do you live?', explanation: 'Wh-word + do + subject + verb?' },
      { type: 'tap-select', prompt: 'Tap the helping verb: "Will you help me?"', words: ['Will', 'you', 'help', 'me?'], answer: 'Will', explanation: '"Will" is the modal helping verb.' },
      { type: 'fill-blank', prompt: '____ of these two books is yours?', options: ['Which', 'Who', 'When', 'Why'], answer: 'Which', explanation: 'Use "Which" when choosing from a limited set.' }
    ]
  },
  {
    id: 'ch-14',
    number: 14,
    unitId: 'unit-4',
    title: 'Direct and Indirect Speech',
    icon: '🗣️',
    badgeName: 'Speech Wizard',
    learn: {
      summary: 'In Direct Speech, we quote the speaker’s exact words inside quotation marks (“...”). In Indirect (Reported) Speech, we report what was said without quotes, adjusting pronouns, tenses, and time words (today → that day, tomorrow → the next day).',
      rule: 'When the reporting verb is in the Past ("He said"), Present tenses inside quotes shift back to Past (is → was, can → could, will → would), EXCEPT universal truths!'
    },
    see: [
      { tokens: [{ text: 'He said,', pos: 'verb' }, { text: '“I am busy.”', pos: 'plain' }, { text: '→', pos: 'plain' }, { text: 'He said', pos: 'verb' }, { text: 'that', pos: 'conj' }, { text: 'he was busy.', pos: 'plain' }], note: '"I" → "he"; "am" → "was"' },
      { tokens: [{ text: 'The teacher said,', pos: 'verb' }, { text: '“The sun rises in the east.”', pos: 'plain' }], note: 'Universal truth does NOT change tense: "...that the sun rises in the east."' }
    ],
    try: [
      { type: 'transform', prompt: 'Indirect: Ram said, "I am happy."', options: ['Ram said that he was happy.', 'Ram said that I am happy.', 'Ram said that he is happy.', 'Ram says he was happy.'], answer: 'Ram said that he was happy.', explanation: 'I → he; am → was.' },
      { type: 'fill-blank', prompt: 'In Indirect Speech, "tomorrow" changes to ____.', options: ['the next day', 'yesterday', 'that day', 'today'], answer: 'the next day', explanation: 'tomorrow → the next day (or the following day).' },
      { type: 'true-false', prompt: 'In Indirect Speech, universal truths keep their Present tense.', answer: 'True', explanation: 'General facts remain in Simple Present.' }
    ],
    remember: {
      front: 'Key Word Shifts in Indirect Speech',
      back: '• now → then | today → that day\n• yesterday → the previous day | tomorrow → the next day\n• this → that | here → there\n• said to → told | asked (for questions)'
    },
    check: [
      { type: 'fill-blank', prompt: 'He ____ me that he was tired.', options: ['told', 'said', 'asked', 'told to'], answer: 'told', explanation: 'Use "told" (not "said") when followed by an object ("me").' },
      { type: 'true-false', prompt: 'Yes/No questions in Indirect Speech use "if" or "whether".', answer: 'True', explanation: 'Example: He asked if I was ready.' },
      { type: 'fill-blank', prompt: 'In Indirect Speech, "can" becomes ____.', options: ['could', 'may', 'would', 'might'], answer: 'could', explanation: 'can → could; will → would; may → might.' }
    ],
    test: [
      { type: 'transform', prompt: 'Direct to Indirect: She said, "I will go tomorrow."', options: ['She said that she would go the next day.', 'She said that she will go tomorrow.', 'She said that I would go the next day.', 'She told that she would go tomorrow.'], answer: 'She said that she would go the next day.', explanation: 'I → she; will → would; tomorrow → the next day.' },
      { type: 'transform', prompt: 'Direct to Indirect: He said to me, "Are you ready?"', options: ['He asked me if I was ready.', 'He asked me that I was ready.', 'He told me if I am ready.', 'He asked me am I ready.'], answer: 'He asked me if I was ready.', explanation: 'Questions use "asked + if/whether" and statement word order.' },
      { type: 'transform', prompt: 'Direct to Indirect: The teacher said to us, "Work hard."', options: ['The teacher advised us to work hard.', 'The teacher said us to work hard.', 'The teacher asked us that work hard.', 'The teacher told us work hard.'], answer: 'The teacher advised us to work hard.', explanation: 'Commands/advice use "advised/ordered + object + to + verb".' },
      { type: 'match-columns', prompt: 'Match Direct time/place word to Indirect form:', pairs: [{ left: 'today', right: 'that day' }, { left: 'here', right: 'there' }, { left: 'yesterday', right: 'the previous day' }], explanation: 'Standard time and place backshifts in Reported Speech.' },
      { type: 'error-spot', prompt: 'Tap the error: "He said me that he was ill."', words: ['He', 'said', 'me', 'that', 'he', 'was', 'ill.'], wrongWord: 'said', correction: 'told', options: ['told', 'asked', 'spoke', 'talked'], explanation: 'Before an object ("me"), use "told" (or "said to").' },
      { type: 'true-false', prompt: 'If the reporting verb is "says" (Present), the tense inside does NOT shift to Past.', answer: 'True', explanation: 'Example: He says that he is busy.' },
      { type: 'fill-blank', prompt: 'He said, "Two and two make four." → He said that two and two ____ four.', options: ['make', 'made', 'making', 'will make'], answer: 'make', explanation: 'Mathematical facts do not change tense.' },
      { type: 'drag-sort', prompt: 'Arrange the Indirect Speech sentence:', words: ['home.', 'going', 'was', 'he', 'that', 'said', 'He'], answer: 'He said that he was going home.', explanation: 'He said that he was going home.' },
      { type: 'fill-blank', prompt: 'Indirect of "May I come in?": He asked if he ____ come in.', options: ['might', 'may', 'can', 'will'], answer: 'might', explanation: 'may → might in past reported speech.' },
      { type: 'true-false', prompt: 'Quotation marks are removed in Indirect Speech.', answer: 'True', explanation: 'Indirect speech reports the meaning without quotation marks.' }
    ]
  }
];

module.exports = { PART_I_UNITS, PART_I_CHAPTERS };
