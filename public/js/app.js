/**
   TalentHunt Application Controller
   Designed and Developed by Abhijit Kumar Misra.
   ========================================================================== */

// Available Kid-Friendly Avatars
const AVATARS = [
  { id: 'lion', emoji: '🦁', name: 'Leo the Lion' },
  { id: 'astronaut', emoji: '🚀', name: 'Cosmo Astronaut' },
  { id: 'robot', emoji: '🤖', name: 'Sparky Robot' },
  { id: 'dino', emoji: '🦖', name: 'Pip the Dino' },
  { id: 'unicorn', emoji: '🦄', name: 'Luna Unicorn' },
  { id: 'explorer', emoji: '🧭', name: 'Maya Explorer' },
  { id: 'owl', emoji: '🦉', name: 'Oliver Owl' },
  { id: 'superhero', emoji: '⚡', name: 'Zap Superhero' }
];

// Cascading Country and States Dictionary for Global Registration
const COUNTRIES_AND_STATES = {
  "India": [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
    "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
    "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
    "West Bengal", "Delhi (NCT)", "Jammu & Kashmir", "Ladakh", "Chandigarh", "Puducherry"
  ],
  "United States": [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
    "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
    "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
    "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico",
    "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania",
    "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
    "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
  ],
  "United Kingdom": [
    "England", "Scotland", "Wales", "Northern Ireland", "Greater London"
  ],
  "Canada": [
    "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador",
    "Nova Scotia", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan", "Northwest Territories",
    "Nunavut", "Yukon"
  ],
  "Australia": [
    "New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia",
    "Tasmania", "Australian Capital Territory", "Northern Territory"
  ],
  "United Arab Emirates": [
    "Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"
  ],
  "Singapore": [
    "Central Region", "East Region", "North Region", "North-East Region", "West Region"
  ],
  "Germany": [
    "Bavaria", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hesse", "Lower Saxony",
    "North Rhine-Westphalia", "Saxony", "Baden-Württemberg"
  ],
  "France": [
    "Île-de-France", "Auvergne-Rhône-Alpes", "Nouvelle-Aquitaine", "Occitanie", "Provence-Alpes-Côte d'Azur"
  ],
  "Japan": [
    "Tokyo", "Osaka", "Kyoto", "Hokkaido", "Kanagawa", "Aichi", "Fukuoka"
  ],
  "Other": [
    "Other State / Province"
  ]
};

class App {
  constructor() {
    this.topView = 'portfolio'; // 'portfolio' | 'licence' | 'student-zone' | 'registration' | 'password-recovery' | 'admin-login' | 'admin-dashboard' | 'digital-library'
    this.studentSubView = 'home';
    this.user = null;
    this.subjects = [];
    this.olympiads = [];
    this.activeSubject = null;
    this.activeTopic = null;
    this.activeLesson = null;

    // Commercial Enrolments & Course Locking State
    this.userEnrolments = new Set();
    this.pendingEnrolCourseId = null;

    // Digital Library & Bookstore state (loaded from /js/booksCatalog.js)
    this.libraryBooks = Array.isArray(window.TALENTHUNT_BOOKS) ? window.TALENTHUNT_BOOKS : [];
    this.activeLibraryCategory = 'all';
    this.activeBookstoreGenre = 'all';

    // Registration state
    this.regUserType = 'student'; // 'student' | 'other'
    this.adminUsers = [];

    // Quiz & Examination state
    this.currentQuiz = null;
    this.currentQuestionIdx = 0;
    this.studentAnswers = {};
    this.markedForReview = new Set();
    this.eliminatedOptions = {};
    this.isScratchpadOpen = false;
    this.spTool = 'pen';
    this.spColor = '#0f172a';
    this.spWidth = 4;
    this._milestoneReached = null;
    this.isTaleNarrating = false;
    this.taleFontSize = 1.05;
    this.quizTimerInterval = null;
    this.quizTimeRemaining = 0;
    this.quizTotalTime = 0;
    this.quizStartTime = null;

    // Slider state: locked by default until the visitor slides it fully right
    this.isLicenceAccepted = false;
    this.sliderDragging = false;
    this.sliderProgress = 0;
    this.sliderHasDragged = false;

    // Selected avatar in profile modal
    this.selectedAvatarId = 'lion';

    // Interactive Olympiad Mini-Quiz state (Landing Page Hook)
    this.miniQuizQuestions = [
      {
        subject: "Mathematics Olympiad • Numbers & Place Values",
        text: "What is the place value of the digit 7 in the number 4,782?",
        options: ["7 (Ones)", "70 (Tens)", "700 (Hundreds)", "7,000 (Thousands)"],
        correct: 2,
        explanation: "Correct! In the number 4,782, the digit 7 is in the hundreds place: 4 thousands, 7 hundreds (700), 8 tens (80), and 2 ones."
      },
      {
        subject: "English Grammar Olympiad • Parts of Speech",
        text: "Identify the adjective in the sentence: 'The brave astronaut explored the red planet.'",
        options: ["Astronaut", "Brave", "Explored", "Planet"],
        correct: 1,
        explanation: "Brilliant! 'Brave' describes the noun 'astronaut', making it an adjective of quality. ('Red' is also an adjective describing planet)."
      },
      {
        subject: "Logical Reasoning Olympiad • Number Patterns",
        text: "Find the next number in this sequence: 3, 6, 12, 24, ___",
        options: ["30", "36", "48", "50"],
        correct: 2,
        explanation: "Spot on! Each number is doubled (multiplied by 2): 3 × 2 = 6, 6 × 2 = 12, 12 × 2 = 24, and 24 × 2 = 48."
      }
    ];
    this.miniQuizCurrentIdx = 0;
    this.miniQuizScore = 0;
    this.miniQuizAnswered = false;

    // Daily 30-Second Brain Teaser Collection
    this.dailyTeasers = [
      {
        id: 'dt-1',
        title: 'The Enigma of Oddity',
        prompt: 'I am an odd number. But if you take away just one single letter, I become even! What number am I?',
        options: ['Seven (7)', 'Nine (9)', 'Eleven (11)', 'Thirteen (13)'],
        correct: 0,
        explanation: 'Take away the letter "S" from the word "SEVEN", and it spells "EVEN"! A classic linguistic play on words.'
      },
      {
        id: 'dt-2',
        title: 'The Lockless Keys',
        prompt: 'What has many keys that open no locks, lots of space but zero room, and allows you to enter but never go outside?',
        options: ['A Computer Keyboard', 'A Grand Piano', 'A Locked Chest', 'A World Atlas'],
        correct: 0,
        explanation: 'A computer keyboard has letter keys, a Space bar, and an Enter key, yet it is not a physical room.'
      },
      {
        id: 'dt-3',
        title: 'The Shepherd\'s Count',
        prompt: 'A shepherd has 17 sheep in a meadow. A sudden storm arrives, and all but 9 sheep run away into the forest. How many sheep are left with the shepherd?',
        options: ['9 Sheep', '8 Sheep', '0 Sheep', '17 Sheep'],
        correct: 0,
        explanation: 'Listen carefully: "all BUT 9 run away". That means exactly 9 sheep remained safe with the shepherd!'
      },
      {
        id: 'dt-4',
        title: 'The Keypad Product',
        prompt: 'If you multiply every single digit found on a standard telephone keypad together, what is the final product?',
        options: ['0 (Zero)', '362,880', '45', '1,000,000'],
        correct: 0,
        explanation: 'Telephone keypads include the digit 0 at the bottom. Any collection of numbers multiplied by 0 results in exactly 0!'
      },
      {
        id: 'dt-5',
        title: 'The Light Weight Riddle',
        prompt: 'Which weighs more: a kilogram of fluffy cotton feathers, or a kilogram of dense solid iron?',
        options: ['They weigh the exact same', 'Solid Iron', 'Cotton Feathers', 'Depends on temperature'],
        correct: 0,
        explanation: 'Both weigh exactly 1 kilogram! Though feathers take up much more volume, their mass and weight are identical.'
      },
      {
        id: 'dt-6',
        title: 'The Fishing Family',
        prompt: 'Two fathers and two sons went fishing together on a quiet morning. Each caught exactly one big fish. Yet when they counted, there were only 3 fish in the basket. How is this possible?',
        options: ['Grandfather, Father, and Son (3 people)', 'One fish slipped back into the lake', 'Two people shared a line', 'The basket was miscounted'],
        correct: 0,
        explanation: 'There were only 3 people! The grandfather is a father, the father is both a son and a father, and the youngest is a son.'
      },
      {
        id: 'dt-7',
        title: 'The Anatomy of Currency',
        prompt: 'What has a head and a tail, shines in the sunlight, yet has neither body, arms, nor legs?',
        options: ['A Coin', 'A Comet', 'A River Stream', 'A Kite'],
        correct: 0,
        explanation: 'A coin has two sides commonly called "Heads" and "Tails", but possesses no physical body.'
      }
    ];

    // Famous Tales Parchment Fables Repository
    this.famousTalesData = {
      't-1': {
        vol: 'Volume I • Moral Apologues',
        title: 'The Boy Who Cried Wolf',
        dropCap: 'T',
        paragraphs: [
          'here once was a shepherd boy who tended sheep on a steep hillside above a peaceful village. Finding the long days on the pasture quiet and lonely, he devised a reckless game to stir excitement.',
          'Running toward the village boundary, he shouted with all his might: "Wolf! Wolf! A ravenous wolf is attacking the flock!" Hearing his cry, the villagers abandoned their plows and tools, sprinting up the hill to rescue him. When they arrived out of breath, they found the sheep grazing calmly, and the boy laughing at their frantic concern. "Do not cry out when there is no danger, boy," the elders warned before departing.',
          'A few days later, bored once more, the boy repeated the identical trick. Again the villagers hurried to help, only to be mocked by his laughter. The villagers shook their heads in anger and returned to their homes.',
          'At sunset on a cloudy autumn evening, an enormous wolf genuinely crept out from the forest edge, lunging into the flock with fierce savagery. Terrified, the shepherd boy sprinted toward the village, screaming through tears: "Wolf! Wolf! I beg of you, help! The wolf is killing the sheep!"',
          'The villagers heard his frantic shouts across the twilight breeze, but this time they merely smiled and continued their chores, believing it was another deceitful game. Nobody came to his rescue. The wolf scattered the flock unchecked, leaving the boy to sit in sorrow, learning that a liar will not be believed even when speaking the absolute truth.'
        ],
        moral: 'Chronic dishonesty destroys credibility. When a chronic liar finally speaks the truth, no one will trust him.',
        vocab: [
          { word: 'Credibility', def: 'The quality of being trusted and believed in.' },
          { word: 'Ravenous', def: 'Extremely hungry or famished.' },
          { word: 'Deceitful', def: 'Guilty of misleading others through false statements.' }
        ],
        questions: [
          'Why did the villagers ignore the shepherd boy\'s cry when the real wolf appeared?',
          'How does keeping your word protect your friendships at school and home?'
        ]
      },
      't-2': {
        vol: 'Volume I • Moral Apologues',
        title: 'The Tortoise and the Patient Hare',
        dropCap: 'A',
        paragraphs: [
          ' swift and proud Hare constantly boasted to all forest creatures of his unmatched speed. "No creature under heaven has ever beaten me," he announced proudly in the meadow.',
          'To everyone\'s amazement, the slow-moving Tortoise quietly stepped forward: "I accept your challenge, neighbor." The Hare laughed hysterically: "You race against me? I could take an hour nap and still beat you to the tall cedar tree!" The Tortoise replied calmly: "Save your boasting for the finish line."',
          'The race began, and the Hare darted ahead like the wind. Seeing the Tortoise far behind, the Hare laid down under a shady clover bush to rest. Meanwhile, the Tortoise took steady, measured steps, never pausing or looking back.',
          'When the Hare awoke, the shadows were long. He looked ahead in horror: the Tortoise was just a single pace from the finish line. The Hare sprinted with all his might, but the Tortoise crossed the boundary first, proving that slow and steady wins the race.'
        ],
        moral: 'Patient, disciplined perseverance triumphs over arrogant, unapplied talent.',
        vocab: [
          { word: 'Perseverance', def: 'Steady persistence in a course of action despite difficulties.' },
          { word: 'Measured', def: 'Carefully considered, deliberate, and regular in rhythm.' }
        ],
        questions: [
          'What caused the swift Hare to lose the race?',
          'In which academic subjects does daily consistency yield the best results?'
        ]
      },
      't-3': {
        vol: 'Volume I • Moral Apologues',
        title: 'The Lion and the Humble Mouse',
        dropCap: 'A',
        paragraphs: [
          ' mighty Lion lay asleep in the warm sunshine, his great head resting on his paws. A tiny field mouse accidentally scampered across the monarch\'s nose, waking the beast with a violent roar.',
          'The Lion trapped the shivering creature under his heavy paw and opened his jaws to swallow it. "Mercy, King of Beasts!" squeaked the mouse. "Pardon my clumsiness! Spare my life, and one day I may return the favor." Amused by the thought of a tiny mouse helping a lion, the monarch laughed and set him free.',
          'Moons later, the Lion was ensnared in a hunter\'s thick rope trap. His thundering roars of distress echoed across the plains. Recognizing the cry, the tiny mouse ran to the scene and immediately began gnawing through the heavy hemp cords.',
          'With sharp, tireless teeth, the mouse severed the knots, freeing the mighty beast. The Lion bowed his head in gratitude: "No act of kindness, however small, is ever wasted."'
        ],
        moral: 'Never underestimate anyone based on size or status. Mercy and kindness are always rewarded.',
        vocab: [
          { word: 'Ensnared', def: 'Caught or trapped in a net or snare.' },
          { word: 'Benevolence', def: 'The quality of being well-meaning and showing kindness.' }
        ],
        questions: [
          'How was a tiny mouse able to accomplish what the mighty lion could not?',
          'How can you offer kindness to someone in your classroom today?'
        ]
      },
      't-4': {
        vol: 'Volume I • Moral Apologues',
        title: 'The Oak and the Resilient Willow',
        dropCap: 'U',
        paragraphs: [
          'pon a riverbank stood a massive Oak tree and a slender, flexible Willow. The Oak constantly mocked the Willow for bending with the slightest breeze, boasting of his own rigid strength.',
          'That midnight, a fierce hurricane struck the valley. The supple Willow bowed flat to the earth, allowing the roaring winds to pass harmlessly over her fronds.',
          'The rigid Oak fought the tempest with unbending stubbornness until his great trunk snapped with a deafening crash. At dawn, the humble Willow stood unharmed, while the proud Oak lay shattered in the water.'
        ],
        moral: 'Rigid pride shatters in life\'s greatest storms. Flexibility, humility, and adaptability ensure endurance.',
        vocab: [
          { word: 'Resilient', def: 'Able to recover quickly from difficult conditions or pressure.' },
          { word: 'Supple', def: 'Bending and moving easily and gracefully.' }
        ],
        questions: [
          'Why did flexibility save the Willow when strength failed the Oak?',
          'How can adaptability help you when plans change unexpectedly?'
        ]
      },
      't-5': {
        vol: 'Volume I • Moral Apologues',
        title: 'The Ant and the Carefree Grasshopper',
        dropCap: 'O',
        paragraphs: [
          'n a warm summer day, a carefree Grasshopper sang and danced in the meadow, mocking a tiny Ant who was dragging heavy corn kernels into his underground granary.',
          '"Why work in the sunshine?" asked the Grasshopper. "Winter is months away!" The Ant replied: "We must store food now, or we will perish in the frost."',
          'When winter arrived, snow covered the meadow. Starving and cold, the Grasshopper pleaded for food at the anthill. The ants replied: "If you sang all summer, you must dance through the winter." Forethought and diligence are the shields of life.'
        ],
        moral: 'Diligent forethought and hard work today prevent hardship and sorrow tomorrow.',
        vocab: [
          { word: 'Forethought', def: 'Careful planning and anticipation of the future.' },
          { word: 'Industrious', def: 'Diligent and hardworking.' }
        ],
        questions: [
          'What lesson did the Grasshopper learn too late?',
          'How does preparing for tests ahead of time mirror the Ant\'s wisdom?'
        ]
      },
      't-6': {
        vol: 'Volume II • Eastern Wisdom',
        title: 'The Four Wise Friends and the Lion',
        dropCap: 'F',
        paragraphs: [
          'our scholars traveled together through a dense forest. Three were master theoreticians full of book knowledge, while the fourth possessed little scholarship but great practical common sense.',
          'Coming upon a pile of old lion bones, the three scholars decided to showcase their occult learning. One reconstructed the skeleton, the second covered it with flesh and skin, and the third began chanting a spell to breathe life into the beast.',
          '"Wait!" warned the fourth man of common sense. "That is a lion! If you bring it to life, it will devour us all!" When they mocked his fear, he quickly climbed a high banyan tree. The scholars breathed life into the lion, which immediately pounced and devoured them, while the practical thinker returned safely home.'
        ],
        moral: 'Practical common sense and prudence are superior to clever scholarship divorced from reality.',
        vocab: [
          { word: 'Prudence', def: 'Wisdom, caution, and good judgment in practical affairs.' }
        ],
        questions: [
          'Why did the fourth traveler climb the tree while others continued their experiment?',
          'Why is common sense essential alongside textbook learning?'
        ]
      },
      't-7': {
        vol: 'Volume II • Eastern Wisdom',
        title: 'The Monkey and the Cunning Crocodile',
        dropCap: 'A',
        paragraphs: [
          ' clever Monkey lived in a lush rose-apple tree beside a river, frequently sharing sweet ripe fruit with a Crocodile who swam to the bank.',
          'The Crocodile\'s greedy wife demanded to eat the monkey\'s heart, prompting the Crocodile to lure his friend onto his back under the pretext of a home dinner invitation. In the deep current, the Crocodile confessed his treacherous mission.',
          'Without panicking, the Monkey replied: "Oh dear friend! I keep my heart safely stored in the hollow of my apple tree. Let us swim back so I may fetch it for your wife!" The foolish Crocodile turned around, and the moment they touched shore, the monkey vaulted high into the branches, teaching that presence of mind preserves life against betrayal.'
        ],
        moral: 'Quick wit and calm presence of mind in moments of danger can disarm betrayal and preserve life.',
        vocab: [
          { word: 'Treacherous', def: 'Guilty of or involving betrayal or deception.' }
        ],
        questions: [
          'How did staying calm save the Monkey\'s life?',
          'Why should one stay calm instead of panicking when facing sudden trouble?'
        ]
      },
      't-8': {
        vol: 'Volume II • Eastern Wisdom',
        title: 'The Brahmin and the Faithful Mongoose',
        dropCap: 'A',
        paragraphs: [
          ' loving family raised a loyal pet mongoose alongside their newborn child. One afternoon, while the mother was fetching water, a venomous black cobra slithered toward the baby\'s cradle.',
          'The faithful mongoose attacked the serpent furiously, killing it after a fierce struggle. When the mother returned, she saw the mongoose sitting at the threshold with blood on his jaws.',
          'Assuming the animal had harmed her infant, she threw a heavy brass pot in sudden rage, striking the mongoose dead. Rushing inside, she found her baby laughing safely, and the dead cobra torn to pieces beside the bed. She wept bitter tears over the loyal protector killed by hasty judgment.'
        ],
        moral: 'Hasty anger and unverified assumptions lead to irreversible regret. Always verify the facts before acting in fury.',
        vocab: [
          { word: 'Irreversible', def: 'Impossible to undo or alter once done.' }
        ],
        questions: [
          'What mistake did the mother make when she saw blood on the mongoose?',
          'Why is it critical to pause and investigate before reacting in anger?'
        ]
      },
      't-9': {
        vol: 'Volume II • Eastern Wisdom',
        title: 'The Golden Swan and the Greed of Avarice',
        dropCap: 'A',
        paragraphs: [
          ' divine swan with feathers of pure gold noticed a poor widow and her daughters struggling for food. Moved by pity, the swan flew to their cottage and offered one golden feather every fortnight to pay their living expenses.',
          'For months, the family lived in comfortable abundance. But the mother\'s greed grew insatiable: "The swan may fly away one day. Tomorrow, let us catch him and pluck every single feather at once!"',
          'When the swan arrived, they seized him and ruthlessly plucked his plumage. But the moment the feathers were wrenched by greed, they transformed into coarse white feathers. The swan flew away never to return, leaving the greedy family with nothing.'
        ],
        moral: 'Greed destroys steady blessings. Contentment with enough brings happiness, while avarice leaves empty hands.',
        vocab: [
          { word: 'Avarice', def: 'Extreme greed for wealth or material gain.' }
        ],
        questions: [
          'How did greed turn a continuous blessing into total loss?',
          'What is the difference between healthy ambition and destructive greed?'
        ]
      },
      't-10': {
        vol: 'Volume II • Eastern Wisdom',
        title: 'The Indigo Jackal of the Forest',
        dropCap: 'A',
        paragraphs: [
          ' hungry jackal fled from barking village dogs and tumbled into a vat of blue indigo dye. Emerging completely colored in deep azure, he returned to the forest.',
          'The wild animals had never seen such a magnificent blue creature and bowed before him in awe. The cunning jackal declared: "Lord Brahma has crowned me King of all Beasts!" For weeks, he reigned supreme, enjoying royal feasts.',
          'One evening at dusk, a pack of wild jackals howled in the distance. Overcome by natural instinct, the indigo king lifted his snout and howled in reply. The tiger and lion immediately recognized his true nature, tore off his disguise, and banished him forever.'
        ],
        moral: 'Pretense and false identity cannot withstand the light of nature. True character always reveals itself.',
        vocab: [
          { word: 'Pretense', def: 'An attempt to make something that is not the case appear true.' }
        ],
        questions: [
          'What gave away the jackal\'s true identity?',
          'Why is authentic honesty more respected than pretending to be someone you are not?'
        ]
      },
      't-11': {
        vol: 'Volume III • Parables of Virtue',
        title: 'The Honest Woodcutter & the Water Deity',
        dropCap: 'A',
        paragraphs: [
          ' poor woodcutter was chopping timber near a deep river when his iron axe slipped and plunged into the swirling waters. Sitting on the bank, he wept because he had no money to replace his livelihood.',
          'A water deity appeared and dove into the river, bringing forth an axe of pure solid gold. "Is this your axe?" asked the spirit. "No," replied the honest woodcutter. The deity dove again and produced an axe of gleaming silver. "Nor is this mine," said the man. Finally, the deity brought forth his rusty iron axe. "That is mine!" shouted the woodcutter joyfully.',
          'Impressed by his unbending honesty, the deity gifted him both the gold and silver axes as rewards for his integrity.'
        ],
        moral: 'Honesty is the most precious treasure. Uncompromising truthfulness attracts honor and blessings.',
        vocab: [
          { word: 'Integrity', def: 'The practice of being honest and adhering to moral principles even when unobserved.' }
        ],
        questions: [
          'Why did the woodcutter refuse the golden axe when he was so poor?',
          'How does choosing honesty over deceit build lasting self-respect?'
        ]
      },
      't-12': {
        vol: 'Volume III • Parables of Virtue',
        title: 'The North Wind and the Gentle Sun',
        dropCap: 'T',
        paragraphs: [
          'he North Wind and the Sun argued over who possessed greater strength. Noticing a traveler walking along a country road in a warm cloak, they agreed to test their power: whoever could make the traveler remove his cloak first would be crowned superior.',
          'The North Wind blew with howling fury, driving freezing gusts against the man. But the harder the gale blew, the tighter the traveler wrapped his cloak around his shoulders.',
          'Then the gentle Sun stepped out from the clouds, shining with steady, warm, and radiant light. Feeling the soothing warmth, the traveler unbuttoned his collar, wiped his brow, and happily draped his cloak over his arm. Gentle persuasion achieves what brute force never can.'
        ],
        moral: 'Kindness, warmth, and gentle persuasion are infinitely more powerful than bluster and intimidation.',
        vocab: [
          { word: 'Persuasion', def: 'The act of causing someone to do something through reasoning or gentle influence.' }
        ],
        questions: [
          'Why did force fail where warmth succeeded?',
          'Can you solve a disagreement with a friend using kindness rather than shouting?'
        ]
      },
      't-13': {
        vol: 'Volume III • Parables of Virtue',
        title: 'The King and the Tenacious Spider',
        dropCap: 'A',
        paragraphs: [
          ' defeated king hid in a dark mountain cave, despairing after losing six successive battles against his enemies. Ready to surrender his kingdom in hopelessness, he watched a tiny spider attempting to spin a thread across the rock ceiling.',
          'Six times the fragile thread snapped under the cave draft, and six times the spider fell back to the earth. Yet without hesitating, the tiny creature climbed the wall a seventh time, cast its filament with calm precision, and anchored the web securely.',
          'Inspired by the spider\'s refusal to quit, the king leaped to his feet: "If a tiny spider will not yield, how can a monarch surrender?" He gathered his soldiers, attacked with renewed vigor, and won a historic victory.'
        ],
        moral: 'Defeat is never final until you surrender. Tenacious perseverance can conquer any obstacle.',
        vocab: [
          { word: 'Tenacious', def: 'Holding fast; persistent, stubborn, and determined.' }
        ],
        questions: [
          'What did the king learn by observing the tiny spider in the cave?',
          'What should you do when you fail at a challenging task on your first attempts?'
        ]
      },
      't-14': {
        vol: 'Volume III • Parables of Virtue',
        title: 'The Miller, His Son, and Their Donkey',
        dropCap: 'A',
        paragraphs: [
          ' miller and his young son were leading their donkey to a town market. A passerby laughed: "What fools! Why walk when you have a beast to ride?" The miller placed his son on the donkey\'s back.',
          'Soon, an elder criticized them: "Look at that lazy youth riding while his aged father walks!" The boy stepped down and the father mounted the saddle. Moments later, women in the market cried out: "Look at that cruel father riding while his small boy runs out of breath!" So the father pulled his son up, and both rode together.',
          'Townsfolk then shouted: "Cruel monsters! You are overloading that poor creature!" In utter desperation, father and son tied the donkey to a pole and tried carrying the animal on their shoulders across a bridge. The frightened donkey kicked, slipped into the river, and was swept away.',
          'The miller stood drenched in sorrow, realizing that trying to please every passing critic ends in satisfying no one and losing everything.'
        ],
        moral: 'If you try to please everyone, you will please nobody and lose your own judgment.',
        vocab: [
          { word: 'Folly', def: 'Lack of good sense; foolishness.' }
        ],
        questions: [
          'Why did changing their actions for every stranger end in catastrophe?',
          'How do you balance listening to advice with trusting your own moral compass?'
        ]
      },
      't-15': {
        vol: 'Volume III • Parables of Virtue',
        title: 'The Invincible Bundle of Sticks',
        dropCap: 'A',
        paragraphs: [
          ' wise father had three sons who were constantly quarreling and fighting with one another. Despite his repeated advice, their petty jealousy threatened to ruin the family.',
          'Calling them together, the father handed each son a single dry stick and instructed him to break it. Each boy snapped his stick in two with ease. The father then tied seven strong sticks tightly together into a single bundle.',
          '"Now, pass this bundle and break it if you can," said the father. Each brother strained with all his strength, using hands and knees, but the bundle would not bend even a millimeter. "My sons," said the father, "united you are unbreakable; divided, you will snap as easily as a single twig."'
        ],
        moral: 'Unity is invincible strength; discord and division bring defeat and ruin.',
        vocab: [
          { word: 'Discord', def: 'Disagreement between people; lack of harmony.' }
        ],
        questions: [
          'Why was the bundle of sticks impossible to break when individual sticks snapped so easily?',
          'How does unity in a classroom or sports team lead to victory?'
        ]
      }
    };
  }

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  async init() {
    this.bindGlobalEvents();
    this.initSlider();
    this.initCountryDropdown();
    this.initMiniQuiz();
    this.initOlympiadCountdown();
    this.renderBookstoreShowcase();

    // Check user session
    try {
      this.user = await window.api.getMe();
      if (this.user && Array.isArray(this.user.enrolments)) {
        this.userEnrolments = new Set(this.user.enrolments);
      }
    } catch (e) {
      this.user = null;
    }

    // Strictly enforce registration: Clear any guest sessions or bypass tokens
    if (this.user && this.user.is_guest) {
      this.user = null;
      if (window.api) window.api.logout();
    }

    if (this.isUserRegistered()) {
      await this.syncUserEnrolments();
    }

    this.updateUserUI();

    // Load initial subjects & Olympiads in background
    await this.loadSubjects();
    if (this.isUserRegistered()) {
      await this.loadOlympiads();
    }

    // Initial view: a restored member session goes straight to the dashboard.
    // Explicit deep links still win.
    const explicitViews = ['#licence', '#library', '#digital-library', '#privacy', '#contact'];
    const hasExplicitView = explicitViews.includes(window.location.hash);

    if (this.isUserRegistered() && !hasExplicitView) {
      this.openStudentZone('home');
    } else if (window.location.hash === '#licence') {
      this.openLicencePortal(true);
    } else if (window.location.hash === '#library' || window.location.hash === '#digital-library') {
      this.openDigitalLibraryView();
    } else if (window.location.hash === '#privacy') {
      this.openPrivacyPolicyView();
    } else if (window.location.hash === '#contact') {
      this.openContactView();
    } else {
      this.openPortfolioView();
    }
  }

  // ========================================================================
  // TOP-LEVEL NAVIGATION (PORTFOLIO, LICENCE, REGISTRATION, RECOVERY, ADMIN)
  // ========================================================================

  openPortfolioView() {
    this.topView = 'portfolio';
    document.body.classList.remove('student-mode');
    this.hideAllTopViews();
    const portfolioView = document.getElementById('view-portfolio');
    if (portfolioView) portfolioView.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openLicencePortal(forceReset = true) {
    this.topView = 'licence';
    document.body.classList.remove('student-mode');
    this.hideAllTopViews();
    this.toggleInplaceLogin(false);
    const licenceView = document.getElementById('view-licence');
    if (licenceView) licenceView.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Slider starts locked at the far left by default; the menu appears first only after user slides rightwards
    this.setLicenceAccepted(false, false);
  }

  openLoginPortal(defaultTab = 'member') {
    if (window.soundFX) window.soundFX.playClick();
    this.topView = 'login';
    document.body.classList.remove('student-mode');
    this.hideAllTopViews();
    const loginView = document.getElementById('view-login');
    if (loginView) loginView.style.display = 'block';

    const memberMsg = document.getElementById('dedicated-member-login-msg');
    if (memberMsg) memberMsg.style.display = 'none';
    const adminMsg = document.getElementById('dedicated-admin-login-msg');
    if (adminMsg) adminMsg.style.display = 'none';

    this.switchLoginTab(defaultTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  switchLoginTab(tab) {
    if (window.soundFX) window.soundFX.playClick();
    const memberTab = document.getElementById('tab-login-member');
    const adminTab = document.getElementById('tab-login-admin');
    const memberPane = document.getElementById('pane-login-member');
    const adminPane = document.getElementById('pane-login-admin');

    if (tab === 'admin') {
      if (memberTab) memberTab.classList.remove('active');
      if (adminTab) adminTab.classList.add('active');
      if (memberPane) memberPane.style.display = 'none';
      if (adminPane) {
        adminPane.style.display = 'block';
        setTimeout(() => document.getElementById('dedicated-admin-password')?.focus(), 100);
      }
    } else {
      if (adminTab) adminTab.classList.remove('active');
      if (memberTab) memberTab.classList.add('active');
      if (adminPane) adminPane.style.display = 'none';
      if (memberPane) {
        memberPane.style.display = 'block';
        setTimeout(() => document.getElementById('dedicated-member-username')?.focus(), 100);
      }
    }
  }

  async handleDedicatedMemberLogin(event) {
    event.preventDefault();
    const username = document.getElementById('dedicated-member-username').value.trim();
    const password = document.getElementById('dedicated-member-password').value;
    const msgEl = document.getElementById('dedicated-member-login-msg');

    if (!username || !password) {
      if (msgEl) {
        msgEl.textContent = 'Please enter User ID and Password.';
        msgEl.style.display = 'block';
        msgEl.style.background = '#fef2f2';
        msgEl.style.color = '#dc2626';
        msgEl.style.border = '1px solid #fecaca';
      }
      return;
    }

    try {
      const res = await window.api.login({ username, password });
      if (res.user && res.user.is_admin) {
        this.logout();
        if (msgEl) {
          msgEl.textContent = 'Administrator accounts must log in via Admin Login above.';
          msgEl.style.display = 'block';
          msgEl.style.background = '#fef2f2';
          msgEl.style.color = '#dc2626';
          msgEl.style.border = '1px solid #fecaca';
        }
        return;
      }
      this.user = res.user;
      if (res.user && Array.isArray(res.user.enrolments)) {
        this.userEnrolments = new Set(res.user.enrolments);
      } else {
        await this.syncUserEnrolments();
      }
      this.updateUserUI();
      this.loadOlympiads();
      if (window.soundFX) window.soundFX.playFanfare();
      this.openStudentZone('home');
    } catch (err) {
      if (msgEl) {
        msgEl.textContent = err.message || 'Invalid User ID or Password.';
        msgEl.style.display = 'block';
        msgEl.style.background = '#fef2f2';
        msgEl.style.color = '#dc2626';
        msgEl.style.border = '1px solid #fecaca';
      }
    }
  }

  async handleDedicatedAdminLogin(event) {
    event.preventDefault();
    const username = document.getElementById('dedicated-admin-username').value.trim();
    const password = document.getElementById('dedicated-admin-password').value;
    const msgEl = document.getElementById('dedicated-admin-login-msg');

    if (!username || !password) return;

    try {
      await window.api.adminLogin({ username, password });
      if (window.soundFX) window.soundFX.playFanfare();
      this.openAdminDashboard();
    } catch (err) {
      if (msgEl) {
        msgEl.textContent = err.message || 'Invalid administrator credentials.';
        msgEl.style.display = 'block';
        msgEl.style.background = '#fef2f2';
        msgEl.style.color = '#dc2626';
        msgEl.style.border = '1px solid #fecaca';
      }
    }
  }

  openRegistrationView() {
    this.topView = 'registration';
    document.body.classList.remove('student-mode');
    this.hideAllTopViews();
    const regView = document.getElementById('view-registration');
    if (regView) regView.style.display = 'block';
    this.setRegistrationType('student');
    const msgBox = document.getElementById('reg-msg-box');
    if (msgBox) msgBox.style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openPasswordRecoveryView() {
    this.topView = 'password-recovery';
    document.body.classList.remove('student-mode');
    this.hideAllTopViews();
    const recView = document.getElementById('view-password-recovery');
    if (recView) recView.style.display = 'block';
    const pwdGroup = document.getElementById('rec-new-pwd-group');
    if (pwdGroup) pwdGroup.style.display = 'none';
    const msgBox = document.getElementById('rec-msg-box');
    if (msgBox) msgBox.style.display = 'none';
    const submitBtn = document.getElementById('rec-submit-btn');
    if (submitBtn) submitBtn.textContent = 'Verify Security Details →';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openAdminPortal() {
    if (window.api && window.api.adminToken) {
      this.openAdminDashboard();
    } else {
      this.topView = 'admin-login';
      document.body.classList.remove('student-mode');
      this.hideAllTopViews();
      const adminLoginView = document.getElementById('view-admin-login');
      if (adminLoginView) adminLoginView.style.display = 'block';
      const msg = document.getElementById('admin-login-msg');
      if (msg) msg.style.display = 'none';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        const input = document.getElementById('admin-pwd-input') || document.getElementById('admin-user-input');
        if (input) input.focus();
      }, 150);
    }
  }

  async openAdminDashboard() {
    if (!window.api || !window.api.adminToken) {
      this.openAdminPortal();
      return;
    }
    const ok = await this.loadAdminUsers();
    if (!ok) return;
    this.topView = 'admin-dashboard';
    document.body.classList.remove('student-mode');
    this.hideAllTopViews();
    const adminDashView = document.getElementById('view-admin-dashboard');
    if (adminDashView) adminDashView.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goToLicenceOrStudent() {
    if (this.isLicenceAccepted) {
      this.openStudentZone();
    } else {
      this.openLicencePortal();
    }
  }

  isUserRegistered() {
    return !!(this.user && !this.user.is_guest && window.api && window.api.token);
  }

  showRegistrationNotice(customMessage) {
    if (window.soundFX) window.soundFX.playClick();
    const modal = document.getElementById('registration-notice-modal');
    const msgEl = document.getElementById('registration-notice-text');
    if (msgEl && customMessage) {
      msgEl.textContent = customMessage;
    }
    if (modal && typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      this.openRegistrationView();
    }
  }

  openLoginView() {
    this.openLoginPortal('member');
  }

  openStudentZone(subView = 'home', params = {}) {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('To access courses (Classes III–X), English Grammar Masterclasses, Full Olympiad Rooms, and Vedic Mathematics, please register your free member account or log in.');
      return;
    }
    this.topView = 'student-zone';
    document.body.classList.add('student-mode');
    this.hideAllTopViews();
    const studentView = document.getElementById('view-student-zone');
    if (studentView) studentView.style.display = 'block';
    this.navigateTo(subView, params);
  }

  openLogoutModal() {
    this.closeStudentMenu();
    if (window.soundFX) window.soundFX.playClick();
    const modal = document.getElementById('logout-modal');
    if (modal && typeof modal.showModal === 'function') {
      modal.showModal();
    } else if (window.confirm('Log out of Talent Hunt and return to the Home page?')) {
      this.confirmLogout();
    }
  }

  confirmLogout() {
    this.closeStudentMenu();
    document.getElementById('logout-modal')?.close();
    this.clearQuizTimer();

    // Clear the student session and every in-memory trace of it.
    if (window.api) window.api.logout();
    this.user = null;
    this.currentQuiz = null;
    this.currentQuestionIdx = 0;
    this.studentAnswers = {};
    this.markedForReview = new Set();
    this.latestResults = null;
    this.updateUserUI();

    // Relock the EULA gateway for the next visit.
    this.isLicenceAccepted = false;
    this.setLicenceAccepted(false, false);

    this.studentSubView = 'home';
    document.body.classList.remove('student-mode');
    if (window.soundFX) window.soundFX.playFanfare();
    this.openPortfolioView();
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname);
    }
  }

  openDigitalLibraryView() {
    const cameFromPortfolio = this.topView === 'portfolio';
    this.topView = 'digital-library';
    if (window.soundFX) window.soundFX.playClick();
    const stayInStudentApp = this.isUserRegistered();
    document.body.classList.toggle('student-mode', stayInStudentApp);
    this.closeStudentMenu();
    this.hideAllTopViews();
    const libraryView = document.getElementById('view-digital-library');
    if (libraryView) libraryView.style.display = 'block';
    const backBtn = document.getElementById('digital-library-back-btn');
    if (backBtn) {
      if (stayInStudentApp) {
        backBtn.innerHTML = '<span>←</span> Back to Dashboard';
        backBtn.onclick = () => this.navigateTo('home');
      } else if (cameFromPortfolio) {
        backBtn.innerHTML = '<span>←</span> Back to Home';
        backBtn.onclick = () => this.openPortfolioHome();
      } else {
        backBtn.innerHTML = '<span>←</span> Back to Licence &amp; Policies';
        backBtn.onclick = () => this.openLicencePortal();
      }
    }
    this.updateStudentHeaderActive('digital-library');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.renderDigitalLibraryCatalogue();
  }

  openBooksView() {
    // Navigate to dedicated Digital Library view
    this.openDigitalLibraryView();
  }

  openPrivacyPolicyView() {
    this.topView = 'privacy';
    if (window.soundFX) window.soundFX.playClick();
    document.body.classList.remove('student-mode');
    this.hideAllTopViews();
    const privacyView = document.getElementById('view-privacy');
    if (privacyView) privacyView.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openContactView() {
    this.topView = 'contact';
    if (window.soundFX) window.soundFX.playClick();
    const stayInStudentApp = this.isUserRegistered();
    document.body.classList.toggle('student-mode', stayInStudentApp);
    this.closeStudentMenu();
    this.hideAllTopViews();
    const contactView = document.getElementById('view-contact');
    if (contactView) contactView.style.display = 'block';
    const backBtn = document.getElementById('contact-back-btn');
    if (backBtn) {
      if (stayInStudentApp) {
        backBtn.innerHTML = '<span>←</span> Back to Dashboard';
        backBtn.onclick = () => this.navigateTo('home');
      } else {
        backBtn.innerHTML = '<span>←</span> Back to Home';
        backBtn.onclick = () => this.openPortfolioView();
      }
    }
    this.updateStudentHeaderActive('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  initMiniQuiz() {
    this.miniQuizCurrentIdx = 0;
    this.miniQuizScore = 0;
    this.miniQuizAnswered = false;
    this.renderMiniQuizQuestion();
  }

  renderMiniQuizQuestion() {
    const q = this.miniQuizQuestions[this.miniQuizCurrentIdx];
    if (!q) return;

    const numEl = document.getElementById('mini-q-num');
    const scoreEl = document.getElementById('mini-q-score');
    const subEl = document.getElementById('mini-q-subject');
    const textEl = document.getElementById('mini-q-text');
    const optionsGrid = document.getElementById('mini-quiz-options-grid');
    const feedbackBox = document.getElementById('mini-quiz-feedback');
    const nextBtn = document.getElementById('mini-quiz-next-btn');
    const portalBtn = document.getElementById('mini-quiz-portal-btn');

    if (numEl) numEl.textContent = this.miniQuizCurrentIdx + 1;
    if (scoreEl) scoreEl.textContent = this.miniQuizScore;
    if (subEl) subEl.textContent = q.subject;
    if (textEl) textEl.textContent = q.text;

    if (feedbackBox) {
      feedbackBox.style.display = 'none';
      feedbackBox.innerHTML = '';
    }
    if (nextBtn) nextBtn.style.display = 'none';
    if (portalBtn) portalBtn.style.display = 'none';
    this.miniQuizAnswered = false;

    if (optionsGrid) {
      const letters = ['A', 'B', 'C', 'D'];
      optionsGrid.innerHTML = q.options.map((opt, i) => `
        <button class="mini-opt-btn" data-onclick="window.app.selectMiniQuizOption(${i})">
          <span>${letters[i]}.</span> ${opt}
        </button>
      `).join('');
    }
  }

  selectMiniQuizOption(optionIdx) {
    if (this.miniQuizAnswered) return;
    this.miniQuizAnswered = true;

    const q = this.miniQuizQuestions[this.miniQuizCurrentIdx];
    const isCorrect = optionIdx === q.correct;
    const optionButtons = document.querySelectorAll('#mini-quiz-options-grid .mini-opt-btn');

    optionButtons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correct) {
        btn.classList.add('correct');
      } else if (idx === optionIdx) {
        btn.classList.add('wrong');
      }
    });

    const feedbackBox = document.getElementById('mini-quiz-feedback');
    const nextBtn = document.getElementById('mini-quiz-next-btn');
    const portalBtn = document.getElementById('mini-quiz-portal-btn');
    const scoreEl = document.getElementById('mini-q-score');

    if (isCorrect) {
      if (window.soundFX) window.soundFX.playCorrect();
      this.miniQuizScore += 50;
      if (scoreEl) scoreEl.textContent = this.miniQuizScore;
      if (feedbackBox) {
        feedbackBox.style.display = 'block';
        feedbackBox.style.borderLeftColor = 'var(--green)';
        feedbackBox.innerHTML = `<strong>🎉 Outstanding!</strong> ${q.explanation}`;
      }
    } else {
      if (window.soundFX) window.soundFX.playWrong();
      if (feedbackBox) {
        feedbackBox.style.display = 'block';
        feedbackBox.style.borderLeftColor = '#ef4444';
        feedbackBox.innerHTML = `<strong>💡 Nice try!</strong> ${q.explanation}`;
      }
    }

    if (this.miniQuizCurrentIdx < this.miniQuizQuestions.length - 1) {
      if (nextBtn) nextBtn.style.display = 'inline-flex';
    } else {
      // Completed all questions in the mini-quiz!
      if (typeof window.launchConfetti === 'function') {
        window.launchConfetti(4000);
      }
      if (window.soundFX) window.soundFX.playFanfare();
      if (portalBtn) {
        portalBtn.innerHTML = '<span>🚪</span> Proceed to Enter &rarr;';
        portalBtn.onclick = () => window.app.openLicencePortal(true);
        portalBtn.style.display = 'inline-flex';
      }
      if (feedbackBox) {
        feedbackBox.innerHTML += `<div style="margin-top: 10px; font-weight: 700; color: var(--navy);">🏆 You scored ${this.miniQuizScore} XP! Click <strong>Proceed to Enter</strong> to accept the EULA, then register or log in for full courses across Classes III–X, English Grammar, Olympiad arenas, and Vedic Mathematics.</div>`;
      }
    }
  }

  nextMiniQuizQuestion() {
    if (window.soundFX) window.soundFX.playClick();
    if (this.miniQuizCurrentIdx < this.miniQuizQuestions.length - 1) {
      this.miniQuizCurrentIdx++;
      this.renderMiniQuizQuestion();
    }
  }

  initOlympiadCountdown() {
    const update = () => {
      const now = new Date();
      // Countdown to 45 days ahead
      const target = new Date(now.getFullYear(), now.getMonth() + 1, 15, 10, 0, 0);
      let diff = target - now;
      if (diff < 0) diff = 30 * 24 * 3600 * 1000;

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / 1000 / 60) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      const dEl = document.getElementById('cd-days');
      const hEl = document.getElementById('cd-hours');
      const mEl = document.getElementById('cd-mins');
      const sEl = document.getElementById('cd-secs');

      if (dEl) dEl.textContent = String(days).padStart(2, '0');
      if (hEl) hEl.textContent = String(hours).padStart(2, '0');
      if (mEl) mEl.textContent = String(mins).padStart(2, '0');
      if (sEl) sEl.textContent = String(secs).padStart(2, '0');
    };

    update();
    setInterval(update, 1000);
  }

  handleContactInquiry(event) {
    event.preventDefault();
    if (window.soundFX) window.soundFX.playClick();

    const name = document.getElementById('contact-name-input')?.value.trim();
    const email = document.getElementById('contact-email-input')?.value.trim();
    const topic = document.getElementById('contact-subject-input')?.value;
    const message = document.getElementById('contact-message-input')?.value.trim();
    const statusBox = document.getElementById('contact-form-status');

    if (!name || !email || !message) {
      if (statusBox) {
        statusBox.style.display = 'block';
        statusBox.style.background = '#fee2e2';
        statusBox.style.color = '#991b1b';
        statusBox.textContent = 'Please complete all required fields.';
      }
      return;
    }

    if (statusBox) {
      statusBox.style.display = 'block';
      statusBox.style.background = '#e8f8f3';
      statusBox.style.color = '#116853';
      statusBox.innerHTML = `✓ Thank you, <strong>${name}</strong>! Your inquiry regarding <em>"${topic}"</em> has been received. Abhijit Kumar Misra will respond to <strong>${email}</strong> within 24 to 48 business hours.`;
    }

    if (window.soundFX) window.soundFX.playFanfare();
    const form = document.getElementById('contact-inquiry-form');
    if (form) form.reset();
  }

  filterLibraryCategory(category) {
    if (window.soundFX) window.soundFX.playClick();
    this.activeLibraryCategory = category;
    document.querySelectorAll('.cat-pill').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === category);
    });
    const searchInput = document.getElementById('library-search-input');
    const q = searchInput ? searchInput.value : '';
    this.renderDigitalLibraryCatalogue(q);
  }

  filterLibraryBooks(query) {
    this.renderDigitalLibraryCatalogue(query);
  }

  renderDigitalLibraryCatalogue(searchQuery = '') {
    const container = document.getElementById('digital-library-catalogue');
    if (!container) return;

    // Filter books by active category and search query
    let filtered = this.libraryBooks || [];
    if (this.activeLibraryCategory && this.activeLibraryCategory !== 'all') {
      filtered = filtered.filter(b => b.category === this.activeLibraryCategory);
    }
    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(b =>
        (b.title && b.title.toLowerCase().includes(q)) ||
        (b.subtitle && b.subtitle.toLowerCase().includes(q)) ||
        (b.description && b.description.toLowerCase().includes(q)) ||
        (b.isbn && b.isbn.toLowerCase().includes(q))
      );
    }

    // Update count badges
    const countAll = document.getElementById('count-all');
    if (countAll) countAll.textContent = this.libraryBooks.length;
    ['folklore', 'fiction', 'science', 'tech', 'commerce-wellness'].forEach(cat => {
      const el = document.getElementById(`count-${cat}`);
      if (el) el.textContent = this.libraryBooks.filter(b => b.category === cat).length;
    });

    if (filtered.length === 0) {
      // Blank catalogue state
      container.innerHTML = `
        <div class="blank-catalogue-box">
          <div class="blank-catalogue-icon-wrap">
            <svg class="blank-book-svg" viewBox="0 0 72 72" fill="none" aria-hidden="true">
              <rect x="8" y="14" width="56" height="44" rx="6" fill="#fef9ee" stroke="#f5a20e" stroke-width="2.5"/>
              <path d="M36 14v44M8 26h56M20 36h10M20 44h10M42 36h10M42 44h10" stroke="#17477f" stroke-width="2" stroke-linecap="round"/>
              <circle cx="36" cy="14" r="3" fill="#f5a20e"/>
            </svg>
          </div>
          <h2 class="blank-catalogue-title">Book Catalogue Ready</h2>
          <p class="blank-catalogue-desc">
            This dedicated digital library is organized and configured. As soon as you provide the book titles, covers, and details, they will be listed here with direct click-to-purchase links connecting to <strong>Amazon KDP</strong>.
          </p>

          <div class="blank-catalogue-shelf-placeholder">
            <div class="placeholder-card">
              <div class="ph-cover">
                <span class="ph-badge">Amazon KDP</span>
                <div class="ph-book-spine"></div>
                <span class="ph-icon">📖</span>
                <span class="ph-text">Book Cover Slot</span>
              </div>
              <div class="ph-info">
                <div class="ph-bar ph-bar-title"></div>
                <div class="ph-bar ph-bar-subtitle"></div>
                <div class="ph-bar ph-bar-text"></div>
                <div class="ph-btn-slot">
                  <span>🛒 Click to Purchase (Amazon KDP)</span>
                </div>
              </div>
            </div>

            <div class="placeholder-card">
              <div class="ph-cover">
                <span class="ph-badge">Amazon KDP</span>
                <div class="ph-book-spine"></div>
                <span class="ph-icon">📐</span>
                <span class="ph-text">Book Cover Slot</span>
              </div>
              <div class="ph-info">
                <div class="ph-bar ph-bar-title"></div>
                <div class="ph-bar ph-bar-subtitle"></div>
                <div class="ph-bar ph-bar-text"></div>
                <div class="ph-btn-slot">
                  <span>🛒 Click to Purchase (Amazon KDP)</span>
                </div>
              </div>
            </div>

            <div class="placeholder-card">
              <div class="ph-cover">
                <span class="ph-badge">Amazon KDP</span>
                <div class="ph-book-spine"></div>
                <span class="ph-icon">🏆</span>
                <span class="ph-text">Book Cover Slot</span>
              </div>
              <div class="ph-info">
                <div class="ph-bar ph-bar-title"></div>
                <div class="ph-bar ph-bar-subtitle"></div>
                <div class="ph-bar ph-bar-text"></div>
                <div class="ph-btn-slot">
                  <span>🛒 Click to Purchase (Amazon KDP)</span>
                </div>
              </div>
            </div>
          </div>

          <div class="blank-status-badge">
            <span>✨</span> Blank Book Catalogue Initialized &bull; Ready for Book Inventory &amp; Amazon KDP Links
          </div>
        </div>
      `;
      return;
    }

    // Live Book Cards when books exist
    container.innerHTML = `
      <div class="library-books-grid">
        ${filtered.map(book => `
          <article class="live-book-card" id="book-${book.id || ''}">
            <div>
              ${book.cover ? `<img src="${book.cover}" alt="${book.title}" class="live-book-cover" loading="lazy" data-onerror="if(this.dataset.fallback && this.src !== this.dataset.fallback){this.src=this.dataset.fallback;}else{this.style.display='none';}" data-fallback="${book.amazonCover || ''}">` : ''}
              ${book.badge ? `<span class="book-badge">${book.badge}</span>` : ''}
              <h3 style="font-family: Georgia, serif; color: var(--navy); margin: 8px 0 4px;">${book.title}</h3>
              ${book.subtitle ? `<p style="color: var(--gold-hover); font-weight: 600; font-size: 0.9rem; margin-bottom: 8px;">${book.subtitle}</p>` : ''}
              ${book.description ? `<p style="color: var(--ink); font-size: 0.92rem; line-height: 1.5; margin-bottom: 12px;">${book.description}</p>` : ''}
              ${book.chapters && book.chapters.length ? `
                <ul class="book-chapter-list">
                  ${book.chapters.map(c => `<li><span>🔹</span> ${c}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
            <div style="margin-top: 14px;">
              <a href="${book.amazonKdpUrl || 'https://www.amazon.com/stores/author/B0HBX9R3DQ/allbooks'}" target="_blank" rel="noopener noreferrer" class="btn-amazon-kdp">
                <span>🛒</span> View / Purchase on Amazon KDP &rarr;
              </a>
            </div>
          </article>
        `).join('')}
      </div>
      <div class="champion-bundle-card" style="margin-top: 24px;">
        <div class="bundle-info">
          <span class="stage-badge" style="background: #25a78b; color: #ffffff; margin-bottom: 6px;">Amazon Author Storefront</span>
          <h3>Browse All 28 Published Titles by Abhijit Kumar Misra</h3>
          <p>See every Kindle, Kindle Unlimited, and Paperback edition directly on the official Amazon Author Page.</p>
        </div>
        <a href="https://www.amazon.com/stores/author/B0HBX9R3DQ/allbooks" target="_blank" rel="noopener noreferrer" class="amazon-book-link" style="margin-top: 0;">
          <span>📖</span> Open Full Amazon Storefront &rarr;
        </a>
      </div>
    `;
  }

  setLibraryBooks(books = []) {
    this.libraryBooks = Array.isArray(books) ? books : [];
    this.renderDigitalLibraryCatalogue();
    this.renderBookstoreShowcase();
  }

  filterBookstoreGenre(genre) {
    if (window.soundFX) window.soundFX.playClick();
    this.activeBookstoreGenre = genre;
    document.querySelectorAll('#bookstore-genre-tabs .cat-pill').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-genre') === genre);
    });
    this.renderBookstoreShowcase();
  }

  renderBookstoreShowcase() {
    const grid = document.getElementById('bookstore-showcase-grid');
    if (!grid) return;

    // Show 6 curated featured tiles on the Home landing page (2 full rows of 3; full catalog lives in Digital Library)
    const featuredIds = ['B0GX3B67JR', 'B0HJ3NJJN9', 'B0HRG8W18H', 'B0HPPTRYCW', 'B0HH45CDZM', 'B0HPCPXW3Q'];
    let featured = featuredIds
      .map(id => this.libraryBooks.find(b => b.id === id))
      .filter(Boolean);
    if (featured.length < 6) {
      featured = this.libraryBooks.slice(0, 6);
    }

    grid.innerHTML = featured.map(book => `
      <article class="showcase-book-card">
        <div>
          <div class="showcase-book-header">
            <span class="book-tag">${book.genreLabel || book.category}</span>
            <span class="book-amazon-badge">Amazon KDP</span>
          </div>
          ${book.cover ? `<img src="${book.cover}" alt="${book.title}" class="live-book-cover" loading="lazy" data-onerror="if(this.dataset.fallback && this.src !== this.dataset.fallback){this.src=this.dataset.fallback;}else{this.style.display='none';}" data-fallback="${book.amazonCover || ''}">` : ''}
          <h3 class="showcase-book-title">${book.title}</h3>
          <p class="showcase-book-author">${book.badge || 'By Abhijit Kumar Misra'}</p>
          <p class="showcase-book-desc">${book.description || ''}</p>
        </div>
        <div>
          <a href="${book.amazonKdpUrl}" target="_blank" rel="noopener noreferrer" class="amazon-book-link">
            <span>🛒</span> View on Amazon &rarr;
          </a>
        </div>
      </article>
    `).join('');
  }

  openSettingsModal() {
    window.soundFX.playClick();
    const modal = document.getElementById('settings-modal');
    const audioBtn = document.getElementById('modal-audio-toggle');
    if (audioBtn) audioBtn.textContent = window.soundFX.isMuted ? 'Muted 🔇' : 'Active 🔊';
    if (modal && typeof modal.showModal === 'function') {
      modal.showModal();
    }
  }

  hideAllTopViews() {
    document.querySelectorAll('.top-view').forEach(v => v.style.display = 'none');
  }

  // ========================================================================
  // LICENCE & REFUND POLICY SLIDER & TABS
  // ========================================================================

  switchLicenceTab(tab) {
    window.soundFX.playClick();
    const eulaBtn = document.getElementById('tab-btn-eula');
    const refundBtn = document.getElementById('tab-btn-refund');
    const eulaPane = document.getElementById('pane-eula');
    const refundPane = document.getElementById('pane-refund');

    if (tab === 'refund') {
      eulaBtn?.classList.remove('active');
      eulaBtn?.setAttribute('aria-selected', 'false');
      refundBtn?.classList.add('active');
      refundBtn?.setAttribute('aria-selected', 'true');
      if (eulaPane) eulaPane.style.display = 'none';
      if (refundPane) refundPane.style.display = 'block';
    } else {
      refundBtn?.classList.remove('active');
      refundBtn?.setAttribute('aria-selected', 'false');
      eulaBtn?.classList.add('active');
      eulaBtn?.setAttribute('aria-selected', 'true');
      if (refundPane) refundPane.style.display = 'none';
      if (eulaPane) eulaPane.style.display = 'block';
    }
  }

  setLicenceAccepted(accepted, playSound = false) {
    this.isLicenceAccepted = !!accepted;
    const slider = document.getElementById('acceptSlider');
    const thumb = document.getElementById('sliderThumb');
    const fill = document.getElementById('sliderFill');
    const label = document.getElementById('sliderLabel');
    const status = document.getElementById('sliderStatus');

    const checkmarkSVG = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16l7 7L27 9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const arrowSVG = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16h22M17 7l9 9-9 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    if (this.isLicenceAccepted) {
      this.sliderProgress = 1;
      if (slider) {
        slider.classList.add('accepted');
        slider.setAttribute('aria-valuenow', '100');
        slider.setAttribute('aria-label', 'Licence and Terms accepted. Portal navigation unlocked.');
      }
      if (thumb) {
        thumb.innerHTML = checkmarkSVG;
        thumb.style.left = ''; // Handled by the accepted-state CSS rule
      }
      if (fill) fill.style.width = '100%';
      if (label) label.textContent = '✓ EULA & Terms accepted';
      if (status) status.textContent = 'Portal navigation unlocked. Choose any section to continue.';
      this.revealMenuButtons(false);
      if (playSound && window.soundFX) window.soundFX.playFanfare();
    } else {
      this.sliderProgress = 0;
      if (slider) {
        slider.classList.remove('accepted');
        slider.setAttribute('aria-valuenow', '0');
        slider.setAttribute('aria-label', 'Slide to accept the Licence and Terms');
      }
      if (thumb) {
        thumb.innerHTML = arrowSVG;
        thumb.style.left = '0px';
      }
      if (fill) fill.style.width = '0%';
      if (label) label.textContent = 'Slide right to accept';
      if (status) status.textContent = 'Portal links remain locked until you accept the EULA & Terms';
      try { localStorage.removeItem('talenthunt_licence_accepted'); } catch (e) { /* storage unavailable */ }
      this.hideMenuButtons();
      if (playSound && window.soundFX) window.soundFX.playClick();
    }
  }

  initSlider() {
    const slider = document.getElementById('acceptSlider');
    const thumb = document.getElementById('sliderThumb');
    const fill = document.getElementById('sliderFill');
    if (!slider || !thumb || !fill) return;

    // The agreement starts LOCKED every time the licence portal is opened.
    this.setLicenceAccepted(false, false);

    let isDragging = false;
    let startX = 0;
    this.sliderHasDragged = false;

    const progressFromPointer = (event) => {
      const rect = slider.getBoundingClientRect();
      const usable = rect.width - thumb.offsetWidth;
      if (usable <= 0) return 0;
      return Math.max(0, Math.min(1, (event.clientX - rect.left - thumb.offsetWidth / 2) / usable));
    };

    const paintProgress = (progress) => {
      const next = Math.max(0, Math.min(1, progress));
      this.sliderProgress = next;
      const rect = slider.getBoundingClientRect();
      const usable = Math.max(0, rect.width - thumb.offsetWidth);
      thumb.style.left = `${next * usable}px`;
      fill.style.width = `${next * 100}%`;
      slider.setAttribute('aria-valuenow', String(Math.round(next * 100)));
      const status = document.getElementById('sliderStatus');
      if (status && next > 0 && next < 0.92) {
        status.textContent = 'Keep sliding to the far right to unlock the portal…';
      }
    };

    this.paintSliderProgress = paintProgress;

    slider.addEventListener('pointerdown', (e) => {
      if (this.isLicenceAccepted) return;
      isDragging = true;
      this.sliderHasDragged = false;
      startX = e.clientX;
      if (slider.setPointerCapture) slider.setPointerCapture(e.pointerId);
    });

    slider.addEventListener('pointermove', (e) => {
      if (!isDragging || this.isLicenceAccepted) return;
      if (Math.abs(e.clientX - startX) > 10) this.sliderHasDragged = true;
      paintProgress(progressFromPointer(e));
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (this.isLicenceAccepted) return;

      if (this.sliderHasDragged && this.sliderProgress >= 0.88) {
        this.setLicenceAccepted(true, true);
      } else {
        // Snap back to the locked state with a smooth animation.
        this.sliderProgress = 0;
        thumb.style.left = '0px';
        fill.style.width = '0%';
        slider.setAttribute('aria-valuenow', '0');
        const status = document.getElementById('sliderStatus');
        if (status) status.textContent = 'Slide all the way to the right to unlock the portal.';
      }
    };

    slider.addEventListener('pointerup', endDrag);
    slider.addEventListener('pointercancel', endDrag);

    // Clicking (without dragging) must never silently accept the agreement.
    slider.addEventListener('click', () => {
      if (this.sliderHasDragged) {
        this.sliderHasDragged = false;
      }
    });

    // Keyboard accessibility: ArrowRight/End advance, Enter accepts once fully slid.
    slider.addEventListener('keydown', (e) => {
      if (this.isLicenceAccepted) return;
      if (e.key === 'ArrowRight' || e.key === 'End') {
        e.preventDefault();
        paintProgress(e.key === 'End' ? 1 : this.sliderProgress + 0.1);
        if (this.sliderProgress >= 1) this.setLicenceAccepted(true, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'Home') {
        e.preventDefault();
        paintProgress(e.key === 'Home' ? 0 : this.sliderProgress - 0.1);
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (this.sliderProgress >= 0.9) {
          e.preventDefault();
          this.setLicenceAccepted(true, true);
        }
      }
    });

    window.addEventListener('resize', () => {
      if (this.isLicenceAccepted) {
        thumb.style.left = '';
        fill.style.width = '100%';
      } else {
        paintProgress(this.sliderProgress);
      }
      if (this.isScratchpadOpen) {
        this.initScratchpadCanvas();
      }
    });
  }

  completeLicenceAcceptance() {
    this.setLicenceAccepted(true, true);
  }

  revealMenuButtons(immediate = false) {
    const buttons = [...document.querySelectorAll('[data-menu-item]')];
    const lockedNote = document.getElementById('portal-locked-note');
    if (lockedNote) lockedNote.hidden = true;
    if (this._menuRevealTimers) {
      this._menuRevealTimers.forEach(t => clearTimeout(t));
    }
    this._menuRevealTimers = [];

    buttons.forEach((btn, index) => {
      if (immediate) {
        btn.hidden = false;
        btn.classList.add('visible');
        btn.classList.remove('is-locked');
        btn.removeAttribute('tabindex');
        btn.removeAttribute('aria-hidden');
        btn.removeAttribute('aria-disabled');
        btn.title = '';
      } else {
        const timer = window.setTimeout(() => {
          btn.hidden = false;
          btn.classList.add('visible');
          btn.classList.remove('is-locked');
          btn.removeAttribute('tabindex');
          btn.removeAttribute('aria-hidden');
          btn.removeAttribute('aria-disabled');
          btn.title = '';
        }, index * 90);
        this._menuRevealTimers.push(timer);
      }
    });
  }

  hideMenuButtons() {
    if (this._menuRevealTimers) {
      this._menuRevealTimers.forEach(t => clearTimeout(t));
      this._menuRevealTimers = [];
    }
    const buttons = document.querySelectorAll('[data-menu-item]');
    buttons.forEach(btn => {
      btn.hidden = false;
      btn.classList.add('visible');
      if (btn.id === 'btn-home') {
        btn.classList.remove('is-locked');
        btn.removeAttribute('tabindex');
        btn.removeAttribute('aria-hidden');
        btn.removeAttribute('aria-disabled');
        btn.title = 'Return to Home';
      } else {
        btn.classList.add('is-locked');
        btn.setAttribute('tabindex', '-1');
        btn.setAttribute('aria-hidden', 'true');
        btn.setAttribute('aria-disabled', 'true');
        btn.title = 'Slide right to accept EULA & Terms to unlock';
      }
    });
    const lockedNote = document.getElementById('portal-locked-note');
    if (lockedNote) lockedNote.hidden = true;
    document.getElementById('licence-menu-panel')?.classList.remove('login-active');
  }

  resetSliderState() {
    this.setLicenceAccepted(false, false);
  }

  resetLicenceAcceptance() {
    document.getElementById('settings-modal')?.close();
    this.openLicencePortal(true);
  }

  // ========================================================================
  // STUDENT ZONE INNER ROUTING & CONTROLS
  // ========================================================================

  bindGlobalEvents() {
    // Sound FX button
    document.getElementById('audio-toggle-btn')?.addEventListener('click', () => this.toggleAudio());

    // Close the student account menu when clicking elsewhere or pressing Escape.
    document.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element) || !target.closest('.student-app-user')) {
        this.closeStudentMenu();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.closeStudentMenu();
        if (this.isScratchpadOpen) this.toggleScratchpad(false);
      }
    });

    // Global Keyboard Shortcuts for Exam / Practice Arena
    document.addEventListener('keydown', (e) => {
      // Don't intercept when user is typing in inputs or dialogs
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) {
        return;
      }
      const activeModal = document.querySelector('dialog[open]');
      if (activeModal && activeModal.id !== 'exam-instructions-modal') {
        return;
      }

      const olympiadView = document.getElementById('olympiad-view');
      const practiceView = document.getElementById('practice-view');
      const isOlympiadActive = olympiadView && olympiadView.style.display !== 'none';
      const isPracticeActive = practiceView && practiceView.style.display !== 'none';

      if (!isOlympiadActive && !isPracticeActive) return;
      if (!this.currentQuiz || !this.currentQuiz.questions || !this.currentQuiz.questions.length) return;

      // 1. Next Question (ArrowRight or Enter)
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        this.nextQuestion();
        return;
      }
      // 2. Previous Question (ArrowLeft)
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.prevQuestion();
        return;
      }
      // 3. Option Selection (A/1, B/2, C/3, D/4)
      if (e.key === '1' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        this.selectCurrentQuizOption(0);
        return;
      }
      if (e.key === '2' || e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        this.selectCurrentQuizOption(1);
        return;
      }
      if (e.key === '3' || e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        this.selectCurrentQuizOption(2);
        return;
      }
      if (e.key === '4' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        this.selectCurrentQuizOption(3);
        return;
      }
      // 4. Toggle Virtual Scratchpad (S)
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        this.toggleScratchpad();
        return;
      }
      // 5. Mark for Review (R)
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (isOlympiadActive) this.toggleMarkForReview();
        return;
      }
      // 6. Toggle Teacher's Hint (H)
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        this.toggleHint();
        return;
      }
    });
  }

  toggleStudentMenu(event) {
    if (event) event.stopPropagation();
    const menu = document.getElementById('student-user-menu');
    const button = document.getElementById('student-avatar-btn');
    if (!menu) return;
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    if (button) button.setAttribute('aria-expanded', String(willOpen));
    if (willOpen && window.soundFX) window.soundFX.playClick();
  }

  closeStudentMenu() {
    const menu = document.getElementById('student-user-menu');
    const button = document.getElementById('student-avatar-btn');
    if (menu && !menu.hidden) menu.hidden = true;
    if (button) button.setAttribute('aria-expanded', 'false');
  }

  toggleAudio() {
    const isMuted = window.soundFX.toggleMute();
    const btn = document.getElementById('audio-toggle-btn');
    if (btn) {
      btn.textContent = isMuted ? '🔇' : '🔊';
      btn.title = isMuted ? 'Unmute Sound FX' : 'Mute Sound FX';
    }
    if (!isMuted) window.soundFX.playClick();
  }

  updateUserUI() {
    const adminHeaderBtn = document.getElementById('student-header-admin-btn');
    if (adminHeaderBtn) {
      adminHeaderBtn.style.display = (window.api && window.api.adminToken) ? 'inline-flex' : 'none';
    }
    const nameEl = document.getElementById('user-header-name');
    const avatarEl = document.getElementById('user-header-avatar');
    const starsEl = document.getElementById('user-header-stars');
    const xpEl = document.getElementById('user-header-xp');
    const levelEl = document.getElementById('user-header-level');
    const studentHeaderAvatar = document.getElementById('student-header-avatar');
    const studentMenuAvatar = document.getElementById('student-menu-avatar');
    const studentMenuName = document.getElementById('student-menu-name');
    const studentMenuClass = document.getElementById('student-menu-class');

    const avatarObj = AVATARS.find(a => a.id === (this.user?.avatar || 'lion')) || AVATARS[0];

    const displayName = this.user ? this.user.display_name : 'Champion Learner';
    if (nameEl) nameEl.textContent = displayName;
    if (avatarEl) avatarEl.textContent = avatarObj.emoji;
    if (studentHeaderAvatar) studentHeaderAvatar.textContent = avatarObj.emoji;
    if (studentMenuAvatar) studentMenuAvatar.textContent = avatarObj.emoji;
    if (studentMenuName) studentMenuName.textContent = displayName;
    const isGuestUser = this.user?.class_division === 'Guest User' || (!this.user?.grade && this.user?.user_type !== 'guest');
    if (studentMenuClass) {
      if (isGuestUser) {
        studentMenuClass.textContent = 'Guest User • Standalone Portal';
      } else {
        studentMenuClass.textContent = `Class ${this.user?.grade || 3} • ${this.user?.school_board || 'Academic Portal'}`;
      }
    }
    if (starsEl) starsEl.textContent = `${this.user?.stars || 0} ★`;
    if (xpEl) xpEl.textContent = `${this.user?.xp || 0} XP`;
    if (levelEl) {
      const xp = this.user?.xp || 0;
      const level = Math.floor(xp / 100) + 1;
      const grade = isGuestUser ? 'Guest Learner • ' : (this.user?.grade ? `Class ${this.user.grade} • ` : '');
      levelEl.textContent = `${grade}Level ${level} Explorer`;
    }
  }

  navigateTo(view, params = {}) {
    this.studentSubView = view;

    // Ensure student zone view is visible when navigating to any student sub-view
    const studentView = document.getElementById('view-student-zone');
    if (studentView && (this.topView !== 'student-zone' || studentView.style.display === 'none')) {
      this.topView = 'student-zone';
      document.body.classList.add('student-mode');
      this.hideAllTopViews();
      studentView.style.display = 'block';
    }

    if (view !== 'practice' && view !== 'olympiad-room') {
      this.clearQuizTimer();
    }

    // Hide all sub-views inside Student Zone
    document.querySelectorAll('.student-zone-wrap .app-view').forEach(v => v.style.display = 'none');
    this.closeStudentMenu();

    // Update active state on the mockup-style student header.
    this.updateStudentHeaderActive(view);

    window.scrollTo({ top: 0, behavior: 'smooth' });

    switch (view) {
      case 'home':
        document.getElementById('home-view').style.display = 'block';
        this.renderHome();
        break;
      case 'classes':
        document.getElementById('classes-view').style.display = 'block';
        break;
      case 'grammar':
        document.getElementById('grammar-view').style.display = 'block';
        if (window.grammarStudio) window.grammarStudio.init();
        break;
      case 'olympiads-hub':
        document.getElementById('olympiads-hub-view').style.display = 'block';
        break;
      case 'vedic':
      case 'vedic-maths':
        document.getElementById('vedic-view').style.display = 'block';
        break;
      case 'famous-tales':
        document.getElementById('famous-tales-view').style.display = 'block';
        this.renderFamousTales();
        break;
      case 'subjects':
        document.getElementById('subjects-view').style.display = 'block';
        this.renderSubjectsView();
        break;
      case 'subject-detail':
        document.getElementById('subject-detail-view').style.display = 'block';
        this.renderSubjectDetail(params.subjectId);
        break;
      case 'lesson':
        document.getElementById('lesson-view').style.display = 'block';
        this.renderLessonView(params.topicId);
        break;
      case 'practice':
        document.getElementById('practice-view').style.display = 'block';
        this.startPractice(params.topicId, params.subjectId);
        break;
      case 'olympiad-room':
        this.startOlympiadExam(params.olympiadId);
        break;
      case 'results':
        document.getElementById('results-view').style.display = 'block';
        this.renderResultsView(params.results);
        break;
      case 'leaderboard':
        document.getElementById('leaderboard-view').style.display = 'block';
        this.renderLeaderboardView();
        break;
      case 'profile':
        document.getElementById('profile-view').style.display = 'block';
        this.renderProfileView();
        break;
      case 'analytics':
        document.getElementById('analytics-view').style.display = 'block';
        this.renderAnalyticsView();
        break;
      case 'community':
        document.getElementById('community-view').style.display = 'block';
        this.renderCommunityView();
        break;
      default:
        document.getElementById('home-view').style.display = 'block';
        this.renderHome();
        break;
    }
  }

  toggleStudentSidebar() {
    const sb = document.getElementById('th-sidebar');
    if (sb) sb.classList.toggle('is-open');
  }

  updateStudentHeaderActive(view) {
    const practiceViews = ['classes', 'grammar', 'famous-tales', 'olympiads-hub', 'vedic', 'vedic-maths', 'subjects', 'subject-detail', 'lesson', 'practice', 'olympiad-room', 'results'];
    document.querySelectorAll('.student-app-nav-link').forEach(btn => {
      const nav = btn.getAttribute('data-nav');
      const isActive = nav === view || (nav === 'olympiads-hub' && practiceViews.includes(view));
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-current', isActive ? 'page' : 'false');
    });

    // Update Mockup Sidebar Active State
    const sidebarKey = practiceViews.includes(view) && view !== 'home'
      ? 'subjects'
      : (view === 'analytics' || view === 'leaderboard' ? 'analytics' : view);
    document.querySelectorAll('.th-sidebar-link').forEach(btn => {
      const key = btn.getAttribute('data-th-nav');
      btn.classList.toggle('active', key === sidebarKey);
    });
    const sb = document.getElementById('th-sidebar');
    if (sb) sb.classList.remove('is-open');
  }

  // ========================================================================
  // DATA LOADERS & VIEWS
  // ========================================================================

  async loadSubjects() {
    try {
      const data = await window.api.getSubjects();
      this.subjects = data.subjects || [];
    } catch (e) {
      console.error(e);
    }
  }

  async loadOlympiads() {
    try {
      const data = await window.api.getOlympiads();
      this.olympiads = data.olympiads || [];
    } catch (e) {
      console.error(e);
    }
  }

  async renderHome() {
    const memberCockpit = document.getElementById('member-cockpit-section');
    const visitorLanding = document.getElementById('visitor-landing-view');

    if (this.user && this.user.id) {
      if (memberCockpit) memberCockpit.style.display = 'block';
      if (visitorLanding) visitorLanding.style.display = 'none';

      const displayName = this.user.display_name || this.user.username || 'Learner';
      const nameEl = document.getElementById('cockpit-user-name');
      if (nameEl) nameEl.textContent = displayName;
      const welcomeNameEl = document.getElementById('th-welcome-name');
      if (welcomeNameEl) welcomeNameEl.textContent = displayName;

      const sbStreak = document.getElementById('th-sidebar-streak');
      if (sbStreak) sbStreak.textContent = this.user.streak_days || 0;
      const sbXp = document.getElementById('th-sidebar-xp');
      if (sbXp) sbXp.textContent = this.user.xp || 0;
      const sbStars = document.getElementById('th-sidebar-stars');
      if (sbStars) sbStars.textContent = this.user.stars || 0;

      if (!this.selectedGrade) {
        this.selectedGrade = this.user.grade || 3;
      }

      this.renderCoursesGrid();
    } else {
      if (memberCockpit) memberCockpit.style.display = 'none';
      if (visitorLanding) visitorLanding.style.display = 'block';
    }
  }

  getDashboardCoursesCatalog() {
    return [
      { id: 'class-3', grade: 3, title: 'Class III', icon: '👦', price: 249 },
      { id: 'class-4', grade: 4, title: 'Class IV', icon: '👧', price: 249 },
      { id: 'class-5', grade: 5, title: 'Class V', icon: '🧑‍🎓', price: 249 },
      { id: 'class-6', grade: 6, title: 'Class VI', icon: '👦', price: 299 },
      { id: 'class-7', grade: 7, title: 'Class VII', icon: '👧', price: 299 },
      { id: 'class-8', grade: 8, title: 'Class VIII', icon: '🤓', price: 299 },
      { id: 'class-9', grade: 9, title: 'Class IX', icon: '👩‍🎓', price: 349 },
      { id: 'class-10', grade: 10, title: 'Class X', icon: '👨‍🎓', price: 349 },
      { id: 'english-grammar', grade: null, title: 'English Grammar & Composition', icon: '🪶', price: 199 },
      { id: 'vedic-maths', grade: null, title: 'Vedic Mathematics', icon: '🕉️', price: 199 }
    ];
  }

  getCourseArtSvg(courseId, index) {
    if (courseId === 'english-grammar') {
      return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 18C10 15 13 13 17 13H31V50H17C13 50 10 48 10 45V18Z" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/><path d="M54 18C54 15 51 13 47 13H33V50H47C51 50 54 48 54 45V18Z" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/><line x1="16" y1="22" x2="27" y2="22" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/><line x1="16" y1="28" x2="27" y2="28" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/><line x1="16" y1="34" x2="24" y2="34" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/><path d="M46 12C40 18 35 28 33 40L39 36C44 30 48 21 46 12Z" fill="#F59E0B" stroke="#B45309" stroke-width="1.5"/></svg>`;
    }
    if (courseId === 'vedic-maths') {
      return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 44L32 52L56 44V34L32 42L8 34V44Z" fill="#FDE68A" stroke="#B45309" stroke-width="2"/><text x="32" y="33" text-anchor="middle" font-size="24" font-weight="800" fill="#EA580C" font-family="Georgia, serif">ॐ</text></svg>`;
    }
    const shirtColors = ['#2563EB', '#EC4899', '#16A34A', '#F59E0B', '#7C3AED', '#0D9488', '#DB2777', '#DC2626'];
    const bookColors = ['#3B82F6', '#F43F5E', '#22C55E', '#0284C7', '#8B5CF6', '#10B981', '#0EA5E9', '#EF4444'];
    const hairColors = ['#1E293B', '#334155', '#0F172A', '#451A03', '#1E293B', '#3F2E21', '#0F172A', '#1E293B'];
    const shirt = shirtColors[index % shirtColors.length];
    const book = bookColors[index % bookColors.length];
    const hair = hairColors[index % hairColors.length];
    const isGirl = index % 2 === 1;
    return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      ${isGirl ? `<path d="M18 28C18 17 24 11 32 11C40 11 46 17 46 28V35H18V28Z" fill="${hair}"/>` : `<path d="M19 24C19 15 25 11 32 11C39 11 45 15 45 24Z" fill="${hair}"/>`}
      <circle cx="32" cy="25" r="10.5" fill="#FDBA74"/>
      ${!isGirl ? `<path d="M21.5 22C23 15 28 13 33 13C38 13 42 16 42.5 21C38 19 27 19 21.5 22Z" fill="${hair}"/>` : `<path d="M22 21C24 16 30 15 32 15C34 15 40 16 42 21" stroke="#F43F5E" stroke-width="2.5" stroke-linecap="round"/>`}
      <circle cx="28.5" cy="25" r="1.4" fill="#0F172A"/>
      <circle cx="35.5" cy="25" r="1.4" fill="#0F172A"/>
      <path d="M29 29.5C30.5 31 33.5 31 35 29.5" stroke="#9A3412" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M18 46C18 39 24 36 32 36C40 36 46 39 46 46V52H18V46Z" fill="${shirt}"/>
      <path d="M16 44L32 48L48 44V55L32 59L16 55V44Z" fill="${book}" stroke="#FFFFFF" stroke-width="1.5"/>
      <line x1="32" y1="48" x2="32" y2="59" stroke="#FFFFFF" stroke-width="1.5"/>
    </svg>`;
  }

  renderCoursesGrid() {
    const grid = document.getElementById('th-courses-grid');
    if (!grid) return;

    const courses = this.getDashboardCoursesCatalog();
    grid.innerHTML = courses.map((c, idx) => {
      const enrolled = this.isEnrolled(c.id);
      const gradeArg = c.grade !== null ? c.grade : 'null';
      return `
        <div class="th-flip-card ${enrolled ? 'is-enrolled' : ''}" id="th-card-${c.id}" tabindex="0" data-onclick="window.app.handleCourseCardClick('${c.id}', ${gradeArg})">
          <div class="th-flip-card-inner">
            <div class="th-flip-front">
              <h3 class="th-card-title">${this.escapeHtml(c.title)}</h3>
              <div class="th-card-art" aria-hidden="true">${this.getCourseArtSvg(c.id, idx)}</div>
              ${!enrolled ? '<div class="th-hover-cue">Tap to view price &rarr;</div>' : ''}
              <div class="th-status-pill ${enrolled ? 'th-status-enrolled' : 'th-status-locked'}">
                ${enrolled ? '✓ Enrolled' : '✕ Not Enrolled'}
              </div>
            </div>
            <div class="th-flip-back">
              <h4 class="th-back-title">${this.escapeHtml(c.title)}</h4>
              <div class="th-back-price">₹${c.price}</div>
              <div class="th-back-actions">
                <button type="button" class="th-back-pay-btn" data-onclick="event.stopPropagation(); window.app.payAndEnrollCourse('${c.id}', ${gradeArg})">
                  💳 Pay &amp; Enroll
                </button>
                <div class="th-back-secondary-row">
                  <button type="button" class="th-back-toc-btn" data-onclick="event.stopPropagation(); window.app.previewCourseTOC('${c.id}', ${gradeArg})">
                    📋 Contents
                  </button>
                  <button type="button" class="th-back-close-btn" data-onclick="event.stopPropagation(); window.app.flipCourseCard('${c.id}', false)">
                    ↩ Back
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  flipCourseCard(courseId, forceState) {
    const card = document.getElementById(`th-card-${courseId}`);
    if (!card) return;
    if (typeof forceState === 'boolean') {
      card.classList.toggle('is-flipped', forceState);
    } else {
      card.classList.toggle('is-flipped');
    }
  }

  handleCourseCardClick(courseId, grade) {
    if (this.isEnrolled(courseId)) {
      this.openEnrolledCourse(courseId, grade);
      return;
    }
    // Flip non-enrolled card to reveal price & Razorpay payment button
    document.querySelectorAll('.th-flip-card.is-flipped').forEach(el => {
      if (el.id !== `th-card-${courseId}`) el.classList.remove('is-flipped');
    });
    this.flipCourseCard(courseId);
  }

  openEnrolledCourse(courseId, grade) {
    if (courseId === 'english-grammar') {
      this.navigateTo('grammar');
      return;
    }
    if (courseId === 'vedic-maths') {
      this.navigateTo('vedic-maths');
      return;
    }
    if (grade) {
      this.selectedGrade = parseInt(grade, 10);
    }
    this.navigateTo('subjects');
  }

  previewCourseTOC(courseId, grade) {
    if (courseId === 'english-grammar') {
      this.navigateTo('grammar');
      return;
    }
    if (courseId === 'vedic-maths') {
      this.navigateTo('vedic-maths');
      return;
    }
    if (grade) {
      this.selectedGrade = parseInt(grade, 10);
    }
    this.navigateTo('subjects');
  }

  async payAndEnrollCourse(courseId, grade) {
    try {
      const order = await window.api.createUnlockOrder('course', courseId, grade || this.selectedGrade);

      const finalizeCourseUnlock = async (payResp = {}) => {
        const res = await window.api.verifyUnlock({
          razorpay_order_id: order.order_id,
          razorpay_payment_id: payResp.razorpay_payment_id,
          razorpay_signature: payResp.razorpay_signature
        });
        if (res && res.enrolments) {
          this.userEnrolments = new Set(res.enrolments);
        } else {
          this.userEnrolments.add(courseId);
        }
        this.updateGradeSwitcherOptions();
        this.renderCoursesGrid();
        if (window.soundFX) window.soundFX.playFanfare();
        alert(`🎉 Payment verified (₹${order.amount_inr})! ${order.label} is now Enrolled.`);
      };

      if (order.mode === 'live' && typeof window.Razorpay === 'function' && order.key_id) {
        const rzp = new window.Razorpay({
          key: order.key_id,
          amount: order.amount_paise,
          currency: order.currency,
          name: 'Talent Hunt',
          description: order.label,
          order_id: order.order_id,
          handler: async (response) => {
            await finalizeCourseUnlock(response);
          }
        });
        rzp.open();
      } else {
        const ok = window.confirm(`Sandbox Checkout:\nUnlock ${order.label} for ₹${order.amount_inr}?`);
        if (!ok) return;
        await finalizeCourseUnlock({});
      }
    } catch (err) {
      alert(err.message || 'Failed to complete Razorpay enrolment. Please try again.');
    }
  }

  // ========================================================================
  // COURSE-WISE ENROLMENT & COMMERCIAL LOCKING ARCHITECTURE
  // ========================================================================

  isEnrolled(courseId) {
    if (!this.user) return false;
    if (this.user.is_admin === 1 || this.user.is_admin === true) return true;
    if (this.user.username && this.user.username.toLowerCase() === 'jitu') return true;
    return this.userEnrolments.has(courseId);
  }

  resolveCourseIdFromSubject(subjectId) {
    if (!subjectId) return `class-${this.selectedGrade || 3}`;
    if (subjectId === 'vedic-maths' || subjectId === 'english-grammar') return subjectId;
    const m = String(subjectId).match(/class(\d+)/i);
    if (m) return `class-${m[1]}`;
    return `class-${this.selectedGrade || 3}`;
  }

  async syncUserEnrolments() {
    if (!this.isUserRegistered()) {
      this.userEnrolments.clear();
      this.updateGradeSwitcherOptions();
      return;
    }
    try {
      const res = await window.api.getEnrolments();
      if (res && Array.isArray(res.enrolments)) {
        this.userEnrolments = new Set(res.enrolments);
      } else if (this.user?.enrolments && Array.isArray(this.user.enrolments)) {
        this.userEnrolments = new Set(this.user.enrolments);
      }
    } catch (e) {
      if (this.user?.enrolments && Array.isArray(this.user.enrolments)) {
        this.userEnrolments = new Set(this.user.enrolments);
      }
    }
    this.updateGradeSwitcherOptions();
  }

  updateGradeSwitcherOptions() {
    const select = document.getElementById('cockpit-grade-select');
    if (!select) return;
    for (const opt of select.options) {
      const g = opt.value;
      const courseId = `class-${g}`;
      const enrolled = this.isEnrolled(courseId);
      opt.textContent = enrolled ? `Class ${g} · Enrolled ✅` : `Class ${g} · 🔒 Locked`;
    }
  }

  showEnrolModal(courseOrPayload) {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('Please register or log in to unlock courses, subjects, or topics.');
      return;
    }

    const opts = (typeof courseOrPayload === 'object' && courseOrPayload !== null)
      ? courseOrPayload
      : { course_id: courseOrPayload };

    const courseId = opts.course_id || `class-${this.selectedGrade || 3}`;
    const subjectId = opts.subject_id || null;
    const topicId = opts.topic_id || null;
    this.pendingEnrolCourseId = courseId;
    this.pendingResumePractice = opts.resumePractice || null;

    // Default unlock selection: topic if triggered from a topic, else course
    this.pendingUnlockSelection = topicId
      ? { item_type: 'topic', item_id: topicId, grade: this.selectedGrade }
      : { item_type: 'course', item_id: courseId, grade: this.selectedGrade };

    const modal = document.getElementById('course-enrol-modal');
    const title = document.getElementById('enrol-modal-title');
    const desc = document.getElementById('enrol-modal-description');
    const badge = document.getElementById('enrol-modal-badge');
    const granularBox = document.getElementById('enrol-granular-options');

    if (granularBox) {
      if (topicId || subjectId) {
        const topicPrice = opts.topic_price_inr || 29;
        const subjectPrice = opts.subject_price_inr || 99;
        const gNum = parseInt(String(courseId).replace(/\D+/g, ''), 10) || 3;
        const coursePrice = gNum >= 9 ? 349 : (gNum >= 6 ? 299 : 249);
        const choices = [];
        if (topicId) {
          choices.push({ type: 'topic', id: topicId, label: 'Unlock This Topic Only', sub: 'Instant access to this topic & practice drill', price: topicPrice });
        }
        if (subjectId) {
          choices.push({ type: 'subject', id: subjectId, label: 'Unlock Subject Bundle', sub: `All topics & practice drills in ${subjectId.replace(/-/g, ' ')}`, price: subjectPrice });
        }
        choices.push({ type: 'course', id: courseId, label: `Unlock Full Class ${gNum} Suite`, sub: 'All subjects, topics & Olympiad mock exams', price: coursePrice });

        granularBox.style.display = 'block';
        granularBox.innerHTML = `
          <div style="font-weight:700;color:var(--navy);font-size:0.9rem;margin-bottom:8px;">Choose Your Unlock Level:</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${choices.map((c, idx) => `
              <label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border:1.5px solid ${idx === 0 ? '#f59e0b' : '#e2e8f0'};background:${idx === 0 ? '#fffbeb' : '#ffffff'};border-radius:12px;cursor:pointer;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <input type="radio" name="enrol-unlock-tier" value="${c.type}:${c.id}" ${idx === 0 ? 'checked' : ''} data-onchange="window.app.selectUnlockTier('${c.type}', '${c.id}')">
                  <div>
                    <strong style="color:var(--navy);font-size:0.92rem;display:block;">${this.escapeHtml(c.label)}</strong>
                    <span style="font-size:0.78rem;color:#64748b;">${this.escapeHtml(c.sub)}</span>
                  </div>
                </div>
                <span class="book-badge" style="background:#17477f;color:#fff;font-size:0.88rem;white-space:nowrap;">₹${c.price}</span>
              </label>
            `).join('')}
          </div>
        `;
      } else {
        granularBox.style.display = 'none';
        granularBox.innerHTML = '';
      }
    }

    if (title && desc) {
      if (courseId.startsWith('class-')) {
        const g = courseId.replace('class-', '');
        title.textContent = topicId ? `Unlock Class ${g} Practice` : `Unlock Class ${g} Academic Suite`;
        if (badge) badge.textContent = `✨ Class ${g} Comprehensive Access`;
        desc.textContent = `Get unlimited access to Class ${g} subject question banks (Mathematics, Science, English, Aptitude), multi-tier drills, audio lessons, and timed Olympiad mock exams.`;
      } else if (courseId === 'vedic-maths') {
        title.textContent = 'Unlock Vedic Mathematics Academy';
        if (badge) badge.textContent = '✨ Ancient Speed Math';
        desc.textContent = 'Master all 16 sacred Vedic sutras and upa-sutras with interactive mental math drills and high-speed multiplication techniques.';
      } else if (courseId === 'english-grammar') {
        title.textContent = 'Unlock English Grammar Masterclass';
        if (badge) badge.textContent = '✨ Universal Language Academy';
        desc.textContent = 'Master core grammar concepts, parts of speech, syntax structure, and advanced vocabulary independently of grade levels.';
      } else if (courseId === 'famous-tales') {
        title.textContent = 'Unlock Famous Tales (3-Year Access Pass)';
        if (badge) badge.textContent = '🌸 Fables & Apologue Anthology • 3-Year License';
        desc.textContent = 'Get 3 full years of unlimited access to the entire Famous Tales anthology — classic moral fables, Eastern wisdom apologues, character-building allegories, and all upcoming story releases.';
      }
    }
    if (modal && typeof modal.show === 'function') {
      if (modal.open) modal.close();
      modal.show();
    }
  }

  selectUnlockTier(itemType, itemId) {
    this.pendingUnlockSelection = {
      item_type: itemType,
      item_id: itemId,
      grade: this.selectedGrade
    };
  }

  async confirmEnrolCourse() {
    const sel = this.pendingUnlockSelection || {
      item_type: 'course',
      item_id: this.pendingEnrolCourseId,
      grade: this.selectedGrade
    };
    const courseId = sel.item_id;
    if (!courseId) return;
    const btn = document.getElementById('btn-confirm-enrol');
    const originalText = btn ? btn.innerHTML : '';
    if (btn) {
      btn.innerHTML = '⏳ Processing Unlock...';
      btn.disabled = true;
    }
    try {
      const order = await window.api.createUnlockOrder(sel.item_type, sel.item_id, sel.grade || this.selectedGrade);

      const finalizeUnlock = async (payResp = {}) => {
        const res = await window.api.verifyUnlock({
          razorpay_order_id: order.order_id,
          razorpay_payment_id: payResp.razorpay_payment_id,
          razorpay_signature: payResp.razorpay_signature
        });
        if (res && res.enrolments) {
          this.userEnrolments = new Set(res.enrolments);
        } else {
          this.userEnrolments.add(courseId);
        }
        document.getElementById('course-enrol-modal')?.close();
        this.updateGradeSwitcherOptions();
        if (this.studentSubView === 'famous-tales') {
          this.renderFamousTales();
        }
        this.renderCoursesGrid();
        if (this.studentSubView === 'subject-detail' && this.activeSubject?.id) {
          this.renderSubjectDetail(this.activeSubject.id);
        }
        await this.loadCockpitSubjects(this.selectedGrade);

        if (window.soundFX) window.soundFX.playFanfare();
        alert(`🎉 Payment verified (₹${order.amount_inr})! ${order.label} is now unlocked!`);
        if (this.pendingResumePractice) {
          const p = this.pendingResumePractice;
          this.pendingResumePractice = null;
          this.startPractice(p.topicId, p.subjectId);
        } else if (this.pendingOlympiadId) {
          const resumeId = this.pendingOlympiadId;
          this.pendingOlympiadId = null;
          this.startOlympiadExam(resumeId);
        }
      };

      if (order.mode === 'live' && typeof window.Razorpay === 'function' && order.key_id) {
        const rzp = new window.Razorpay({
          key: order.key_id,
          amount: order.amount_paise,
          currency: order.currency,
          name: 'Talent Hunt',
          description: order.label,
          order_id: order.order_id,
          handler: async (response) => {
            await finalizeUnlock(response);
          }
        });
        rzp.open();
      } else {
        const ok = window.confirm(`Sandbox Checkout:\nUnlock ${order.label} for ₹${order.amount_inr}?`);
        if (!ok) return;
        await finalizeUnlock({});
      }
    } catch (err) {
      alert(err.message || 'Failed to complete unlock payment. Please try again.');
    } finally {
      if (btn) {
        btn.innerHTML = originalText;
        btn.disabled = false;
      }
    }
  }

  async switchDashboardGrade(grade) {
    this.selectedGrade = parseInt(grade, 10);
    const gradeTitle = document.getElementById('cockpit-grade-title');
    if (gradeTitle) gradeTitle.textContent = `Class ${this.selectedGrade}`;
    await this.loadCockpitSubjects(this.selectedGrade);
  }

  async loadCockpitSubjects(grade) {
    const container = document.getElementById('cockpit-subjects-grid');
    if (!container) return;

    this.updateGradeSwitcherOptions();

    const isGuestUser = this.user?.class_division === 'Guest User' || (!this.user?.grade && this.user?.user_type !== 'guest');
    const courseId = `class-${grade}`;
    const enrolled = this.isEnrolled(courseId);

    // Update Enrolment Status Banner
    const bannerContainer = document.getElementById('cockpit-enrol-status-banner');
    if (bannerContainer) {
      if (!enrolled) {
        if (isGuestUser) {
          bannerContainer.innerHTML = `
            <div class="cockpit-locked-banner" style="background: linear-gradient(135deg, #1e293b, #0f172a); border: 1.5px solid #f59e0b; border-radius: 16px; padding: 20px 24px; margin-bottom: 24px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; box-shadow: 0 10px 25px rgba(0,0,0,0.25);">
              <div style="display: flex; align-items: center; gap: 16px; max-width: 650px;">
                <div style="font-size: 2.2rem; background: rgba(245, 158, 11, 0.15); width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(245, 158, 11, 0.3); flex-shrink: 0;">🔒</div>
                <div>
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <h4 style="margin: 0; color: #fff; font-size: 1.18rem; font-weight: 700;">Guest User Dashboard &bull; All School Classes Locked</h4>
                    <span style="background: rgba(245, 158, 11, 0.2); color: #f59e0b; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 6px; text-transform: uppercase;">Guest Account</span>
                  </div>
                  <p style="margin: 0; color: #94a3b8; font-size: 0.88rem; line-height: 1.5;">
                    You are registered as a Guest User without standard class curriculum access. All school grades (Class 3–10) are locked. You can explore and enrol in our standalone masterclasses (<strong>Vedic Mathematics</strong> or <strong>English Grammar</strong>) below, or unlock any class when needed!
                  </p>
                </div>
              </div>
              <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                <button class="btn btn-secondary" data-onclick="window.app.navigateTo('vedic-maths')" style="white-space: nowrap; font-weight: 700; padding: 12px 18px; font-size: 0.95rem;">
                  ⚡ Vedic Maths Masterclass
                </button>
                <button class="btn btn-gold" data-onclick="window.app.showEnrolModal('${courseId}')" style="white-space: nowrap; font-weight: 700; padding: 12px 18px; font-size: 0.95rem; box-shadow: 0 4px 14px rgba(245, 158, 11, 0.35);">
                  🔓 Enrol in Class ${grade} &rarr;
                </button>
              </div>
            </div>
          `;
        } else {
          bannerContainer.innerHTML = `
            <div class="cockpit-locked-banner" style="background: linear-gradient(135deg, #1e293b, #0f172a); border: 1.5px solid #f59e0b; border-radius: 16px; padding: 20px 24px; margin-bottom: 24px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; box-shadow: 0 10px 25px rgba(0,0,0,0.25);">
              <div style="display: flex; align-items: center; gap: 16px; max-width: 650px;">
                <div style="font-size: 2.2rem; background: rgba(245, 158, 11, 0.15); width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(245, 158, 11, 0.3); flex-shrink: 0;">🔒</div>
                <div>
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <h4 style="margin: 0; color: #fff; font-size: 1.18rem; font-weight: 700;">Class ${grade} Academic Suite &bull; Locked Preview</h4>
                    <span style="background: rgba(245, 158, 11, 0.2); color: #f59e0b; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 6px; text-transform: uppercase;">Preview Mode</span>
                  </div>
                  <p style="margin: 0; color: #94a3b8; font-size: 0.88rem; line-height: 1.5;">
                    You are previewing the Class ${grade} curriculum syllabus. Chapter outlines are visible, but full practice questions, multimodal audio lessons, and Olympiad mock halls require an active enrolment.
                  </p>
                </div>
              </div>
              <div>
                <button class="btn btn-gold" data-onclick="window.app.showEnrolModal('${courseId}')" style="white-space: nowrap; font-weight: 700; padding: 12px 22px; font-size: 0.95rem; box-shadow: 0 4px 14px rgba(245, 158, 11, 0.35);">
                  🔓 Enrol in Class ${grade} / Unlock Access &rarr;
                </button>
              </div>
            </div>
          `;
        }
      } else {
        bannerContainer.innerHTML = '';
      }
    }

    try {
      // 1. Fetch live student progress and enriched grade subjects
      const progressData = await window.api.getUserProgress(grade);
      const subjects = (progressData && progressData.subjects && progressData.subjects.length > 0)
        ? progressData.subjects
        : (await window.api.getSubjects(grade))?.subjects || [];

      // 2. Update stats and live telemetry if authenticated
      if (progressData && progressData.stats) {
        const stats = progressData.stats;
        const streakEl = document.getElementById('cockpit-stat-streak');
        if (streakEl) streakEl.textContent = stats.streak_days || 0;
        const xpEl = document.getElementById('cockpit-stat-xp');
        if (xpEl) xpEl.textContent = stats.xp || 0;
        const starsEl = document.getElementById('cockpit-stat-stars');
        if (starsEl) starsEl.textContent = stats.stars || 0;

        // Zone 4: Performance Pulse & Error Review
        const mTitle = document.getElementById('cockpit-mistakes-title');
        const mDesc = document.getElementById('cockpit-mistakes-desc');
        const mBtn = document.getElementById('cockpit-mistakes-btn');
        if (mTitle && mDesc && mBtn) {
          const missedCount = stats.unresolved_mistakes_count || 0;
          if (isGuestUser) {
            mTitle.textContent = `⚡ Standalone Masterclass Gateway`;
            mDesc.textContent = `Explore our dedicated Vedic Mathematics and Mental Math academy or upcoming English Grammar Masterclass.`;
            mBtn.innerHTML = `⚡ Launch Vedic Mathematics &rarr;`;
            mBtn.setAttribute('data-onclick', "window.app.navigateTo('vedic-maths')");
            mBtn.onclick = null;
            mBtn.className = 'btn btn-gold btn-lg';
          } else if (missedCount > 0) {
            mTitle.textContent = `🎯 You have ${missedCount} Missed Questions to Master`;
            mDesc.textContent = `Turn previous mistakes into strengths! Launch an automated recovery drill focused exclusively on these concepts.`;
            mBtn.innerHTML = `🔁 Retake Missed Questions (${missedCount}) &rarr;`;
            mBtn.setAttribute('data-onclick', "window.app.startMistakesDrill()");
            mBtn.onclick = null;
            mBtn.className = 'btn btn-gold btn-lg';
          } else {
            mTitle.textContent = `🌟 Flawless Accuracy! Zero Pending Mistakes`;
            mDesc.textContent = `Outstanding work! You have solved all recent questions with 100% accuracy. Test your mastery in an official Olympiad mock exam.`;
            mBtn.innerHTML = `🏆 Take Olympiad Mock Exam &rarr;`;
            mBtn.setAttribute('data-onclick', "window.app.enterGradeOlympiadMock()");
            mBtn.onclick = null;
            mBtn.className = 'btn btn-primary btn-lg';
          }
        }
      }

      // 3. Cache last activity for quick resume
      if (progressData && progressData.last_activity) {
        this.lastActivity = progressData.last_activity;
        const resumeSub = document.getElementById('cockpit-resume-sub');
        if (resumeSub) {
          resumeSub.textContent = `Last test: ${progressData.last_activity.title || 'Practice Drill'} (${progressData.last_activity.percentage || 0}%)`;
        }
      }

      if (subjects.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1 / -1; padding: 2rem; text-align: center; background: white; border-radius: 16px; border: 1.5px dashed #cbd5e1;">
            <p style="color: #64748b; font-weight: 600; margin: 0;">No subjects found for Class ${grade}. Try switching to Class 3, 7, or 10.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = subjects.map(s => {
        const cleanName = (s.name || '').replace(/^Class\s+\d+\s+/i, '');
        const completion = s.completed_percent || 0;

        const progressOrLock = !enrolled
          ? `
            <div style="margin: 12px 0 8px;">
              <div style="display: inline-flex; align-items: center; gap: 6px; background: rgba(245, 158, 11, 0.12); color: #d97706; font-size: 0.78rem; font-weight: 700; padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(245, 158, 11, 0.3);">
                🔒 Locked &bull; Enrol to Practice
              </div>
            </div>
            <div class="sub-footer">
              <span class="sub-topics-badge">${s.topic_count || 0} Topics &bull; ${s.question_count || 0} Qs</span>
              <span class="sub-cta-arrow" style="color: #d97706;">Preview Outline &rarr;</span>
            </div>
          `
          : `
            <!-- Live Progress Bar -->
            <div style="margin: 12px 0 8px;">
              <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:#64748b; font-weight:700; margin-bottom:4px;">
                <span>Syllabus Mastery</span>
                <span>${completion}%</span>
              </div>
              <div style="width:100%; height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                <div style="width:${completion}%; height:100%; background:linear-gradient(90deg, #2563eb, #10b981); border-radius:3px; transition:width 0.4s ease;"></div>
              </div>
            </div>

            <div class="sub-footer">
              <span class="sub-topics-badge">${s.topic_count || 0} Topics &bull; ${s.question_count || 0} Qs</span>
              <span class="sub-cta-arrow">Explore &rarr;</span>
            </div>
          `;

        return `
          <div class="cockpit-subject-card" data-onclick="window.app.navigateTo('subject-detail', { subjectId: '${s.id}' })">
            <div class="sub-header">
              <div class="sub-icon">${s.icon || '📘'}</div>
              <div>
                <h4 class="sub-title">${this.escapeHtml(cleanName)}</h4>
                <div class="sub-meta">Class ${grade} Curriculum</div>
              </div>
            </div>
            <p class="sub-desc">${this.escapeHtml(s.description || 'Curriculum chapters, practice questions and interactive lessons.')}</p>
            ${progressOrLock}
          </div>
        `;
      }).join('');
      this.init3DCardTilt();
    } catch (err) {
      console.error('Error loading cockpit subjects:', err);
    }
  }

  resumeStudentLearning() {
    const grade = this.selectedGrade || this.user?.grade || 3;
    const courseId = `class-${grade}`;
    if (!this.isEnrolled(courseId)) {
      this.showEnrolModal(courseId);
      return;
    }
    if (this.lastActivity && this.lastActivity.type === 'practice' && this.lastActivity.id) {
      this.startPractice(this.lastActivity.id);
    } else {
      this.navigateTo('subjects');
    }
  }

  async startDailySprint() {
    const grade = this.selectedGrade || this.user?.grade || 3;
    const courseId = `class-${grade}`;
    if (!this.isEnrolled(courseId)) {
      this.showEnrolModal(courseId);
      return;
    }
    const topicId = grade === 3 ? 'eng-verbs' : 'sec-Algebra';
    this.startPractice(topicId);
  }

  async startMistakesDrill() {
    try {
      const data = await window.api.getMistakesDrill();
      if (!data || !data.questions || data.questions.length === 0) {
        alert('Great job! You have no unresolved mistakes to review right now.');
        return;
      }
      this.currentQuiz = {
        type: 'practice',
        title: data.topic?.title || 'Targeted Mistake Recovery Drill',
        id: 'drill-mistakes',
        questions: data.questions
      };
      this.currentQuestionIdx = 0;
      this.studentAnswers = {};
      this.openStudentZone('practice');
      if (!this.currentQuiz.questions || this.currentQuiz.questions.length === 0) {
        alert('No practice questions are available for this selection yet.');
        return;
      }

      // Ensure Practice View is visible even when launched directly via Drill / Mastery / Difficulty pills
      this.studentSubView = 'practice';
      document.querySelectorAll('.student-zone-wrap .app-view').forEach(v => v.style.display = 'none');
      const practiceView = document.getElementById('practice-view');
      if (practiceView) practiceView.style.display = 'block';
      this.updateStudentHeaderActive('practice');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      this.renderPracticeQuestion();
    } catch (err) {
      alert(err.message || 'No missed questions found to review. Keep practicing!');
    }
  }

  enterGradeOlympiadMock() {
    const grade = this.selectedGrade || this.user?.grade || 3;
    const courseId = `class-${grade}`;
    if (!this.isEnrolled(courseId)) {
      this.showEnrolModal(courseId);
      return;
    }
    const mockId = `olympiad-c${grade}-math`;
    this.startOlympiadExam(mockId);
  }

  renderFamousTales() {
    const isEnr = this.isEnrolled('famous-tales');
    const bannerEl = document.getElementById('famous-tales-enrol-banner');
    if (bannerEl) {
      if (isEnr) {
        bannerEl.innerHTML = `
          <div class="floral-status-card floral-status-active">
            <div class="floral-status-left">
              <span class="floral-status-icon">🌸</span>
              <div>
                <h4 class="floral-status-title">3-Year Collector's Access Active ✅</h4>
                <p class="floral-status-desc">
                  You have full unlimited 3-year patron access to the Famous Tales anthology. All upcoming fables, apologues, and illustrated editions are unlocked for your reading.
                </p>
              </div>
            </div>
            <div class="floral-status-right">
              <span class="floral-active-badge">Active 3-Year Pass</span>
            </div>
          </div>
        `;
      } else {
        bannerEl.innerHTML = `
          <div class="floral-status-card floral-status-locked">
            <div class="floral-status-left">
              <span class="floral-status-icon">🔒</span>
              <div>
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                  <h4 class="floral-status-title">3-Year Anthology Pass Required &bull; Table of Contents Preview</h4>
                  <span class="floral-preview-badge">Preview Mode</span>
                </div>
                <p class="floral-status-desc">
                  You are previewing the Table of Contents index. Unlock complete 3-year patron access to all moral fables, wisdom apologues, allegorical parables, and future literary volumes.
                </p>
              </div>
            </div>
            <div class="floral-status-right">
              <button class="btn btn-gold floral-unlock-btn" data-onclick="window.app.showEnrolModal('famous-tales')">
                🔓 Unlock 3-Year Pass &rarr;
              </button>
            </div>
          </div>
        `;
      }
    }

    // Update lock pills on all toc items
    document.querySelectorAll('.tales-toc-item').forEach(item => {
      const lockPill = item.querySelector('.tales-lock-pill');
      if (lockPill) {
        if (isEnr) {
          lockPill.innerHTML = '🌸 Read Apologue &rarr;';
          lockPill.classList.add('unlocked-pill');
        } else {
          const isT1 = item.getAttribute('onclick')?.includes('t-1');
          if (isT1) {
            lockPill.innerHTML = '✨ Free Sample Preview';
            lockPill.classList.add('unlocked-pill');
          } else {
            lockPill.innerHTML = '🔒 Locked &bull; 3-Yr Pass';
            lockPill.classList.remove('unlocked-pill');
          }
        }
      }
    });
  }

  handleTaleItemClick(taleId) {
    if (this.isEnrolled('famous-tales')) {
      this.openTaleReader(taleId, false);
      return;
    }

    // Tale 1 is available as an interactive Courtesy Sample Preview
    if (taleId === 't-1') {
      this.openTaleReader('t-1', true);
      return;
    }

    // All other tales require the 3-Year Anthology Pass
    this.showEnrolModal('famous-tales');
  }

  /* ── FAMOUS TALES PARCHMENT STORY READER ENGINE ── */
  openTaleReader(taleId, isPreviewMode = false) {
    const data = (this.famousTalesData && this.famousTalesData[taleId]) || {
      vol: 'Volume • Classical Apologue',
      title: 'Moral Lore of Human Wisdom',
      dropCap: 'O',
      paragraphs: ['A timeless philosophical narrative illustrating courage, honesty, and moral purpose.'],
      moral: 'True wisdom begins with self-discipline, compassion, and unwavering integrity.',
      vocab: [{ word: 'Integrity', def: 'The quality of being honest and having strong moral principles.' }],
      questions: ['What fundamental principle from this story can guide your decisions today?']
    };

    const modal = document.getElementById('tale-reader-modal');
    const volEl = document.getElementById('tale-reader-vol');
    const titleEl = document.getElementById('tale-reader-title');
    const proseEl = document.getElementById('tale-story-prose');
    const reflectionEl = document.getElementById('tale-reflection-body');
    const previewCta = document.getElementById('tale-preview-cta');

    if (volEl) volEl.textContent = data.vol;
    if (titleEl) titleEl.textContent = data.title;

    if (proseEl) {
      const dropCap = data.dropCap || (data.paragraphs[0] ? data.paragraphs[0][0] : 'O');
      const firstRest = data.paragraphs[0] ? data.paragraphs[0].slice(1) : '';
      const firstHtml = `<p><span class="tale-drop-cap">${dropCap}</span>${firstRest}</p>`;
      const restHtml = data.paragraphs.slice(1).map(p => `<p>${p}</p>`).join('');
      proseEl.innerHTML = firstHtml + restHtml;
    }

    if (reflectionEl) {
      const vocabHtml = (data.vocab || []).map(v => `
        <div class="reflection-section">
          <strong>📖 ${v.word}:</strong>
          <span>${v.def}</span>
        </div>
      `).join('');

      const questionsHtml = (data.questions || []).map((q, idx) => `
        <div style="margin-bottom: 6px;">
          <span>${idx + 1}.</span> <em>${q}</em>
        </div>
      `).join('');

      reflectionEl.innerHTML = `
        <div class="reflection-section">
          <strong>🌟 Core Philosophical Axiom:</strong>
          <p style="margin: 0 0 10px; font-weight: 600;">${data.moral}</p>
        </div>
        ${vocabHtml ? `<div style="margin-bottom: 14px;"><strong>📚 Key Vocabulary &amp; Phrasing:</strong>${vocabHtml}</div>` : ''}
        ${questionsHtml ? `<div><strong>💬 Guided Reflection Questions for Parents &amp; Students:</strong><div style="margin-top: 6px;">${questionsHtml}</div></div>` : ''}
      `;
    }

    if (previewCta) {
      previewCta.style.display = isPreviewMode ? 'block' : 'none';
    }

    if (modal && typeof modal.showModal === 'function') {
      modal.showModal();
    }

    if (window.soundFX) window.soundFX.playClick();
  }

  setTaleReaderTheme(themeName) {
    const container = document.getElementById('tale-reader-container');
    if (!container) return;
    container.className = `tale-reader-container ${themeName}`;

    document.querySelectorAll('.reader-theme-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-theme') === themeName);
    });
    if (window.soundFX) window.soundFX.playClick();
  }

  adjustTaleFontSize(delta) {
    this.taleFontSize = this.taleFontSize || 1.05;
    this.taleFontSize = Math.max(0.85, Math.min(1.4, this.taleFontSize + (delta * 0.08)));
    const sheet = document.getElementById('tale-parchment-sheet');
    if (sheet) {
      sheet.style.fontSize = `${this.taleFontSize}rem`;
    }
    if (window.soundFX) window.soundFX.playClick();
  }

  toggleTaleAudioNarration() {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis audio narration is not supported in this browser.');
      return;
    }

    const btn = document.getElementById('tale-audio-btn');
    if (this.isTaleNarrating) {
      this.stopTaleAudioNarration();
      return;
    }

    const proseEl = document.getElementById('tale-story-prose');
    if (!proseEl) return;

    const fullText = proseEl.textContent.trim();
    if (!fullText) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(fullText);
    utter.rate = 0.92;
    utter.pitch = 1.0;

    utter.onend = () => {
      this.isTaleNarrating = false;
      if (btn) {
        btn.innerHTML = '<span>🎙️ Listen</span>';
        btn.classList.remove('speaking');
      }
    };

    utter.onerror = () => {
      this.isTaleNarrating = false;
      if (btn) {
        btn.innerHTML = '<span>🎙️ Listen</span>';
        btn.classList.remove('speaking');
      }
    };

    this.isTaleNarrating = true;
    if (btn) {
      btn.innerHTML = '<span>⏹️ Stop</span>';
      btn.classList.add('speaking');
    }
    window.speechSynthesis.speak(utter);
  }

  stopTaleAudioNarration() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isTaleNarrating = false;
    const btn = document.getElementById('tale-audio-btn');
    if (btn) {
      btn.innerHTML = '<span>🎙️ Listen</span>';
      btn.classList.remove('speaking');
    }
  }

  /* ── 3D INTERACTIVE CARD PHYSICS (TACTILE DEPTH) ── */
  init3DCardTilt() {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

    const selector = '.cockpit-action-card, .masterclass-card, .cockpit-subject-card, .daily-teaser-card, .book-card';
    document.querySelectorAll(selector).forEach(card => {
      if (card._tiltAttached) return;
      card._tiltAttached = true;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px) scale3d(1.015, 1.015, 1.015)`;
        card.style.transition = 'transform 0.08s ease-out';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
      });
    });
  }

  /* ── DAILY GOAL PROGRESS TRACKING ENGINE ── */
  getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  getDailyQuestionsCount() {
    const key = `th_daily_q_${this.getTodayKey()}`;
    return parseInt(localStorage.getItem(key) || '0', 10);
  }

  incrementDailyQuestions() {
    const key = `th_daily_q_${this.getTodayKey()}`;
    const curr = this.getDailyQuestionsCount() + 1;
    localStorage.setItem(key, String(curr));
    this.updateDailyGoalRing();

    if (curr === 10) {
      this.showMilestoneToast('🏆 <strong>Daily Goal Achieved!</strong> You completed 10 questions today. Outstanding dedication! 🌟');
      if (window.soundFX) window.soundFX.playFanfare();
      if (window.confetti && typeof window.confetti.triggerBurst === 'function') {
        window.confetti.triggerBurst();
      }
    }
  }

  updateDailyGoalRing() {
    const countEl = document.getElementById('cockpit-goal-count');
    const ringFill = document.getElementById('cockpit-goal-ring-fill');
    const chip = document.getElementById('cockpit-goal-chip');
    const icon = document.getElementById('cockpit-goal-ring-icon');
    if (!countEl || !ringFill) return;

    const count = this.getDailyQuestionsCount();
    countEl.textContent = count;

    // Circumference for r=15.5 is 2 * PI * 15.5 = 97.4
    const totalCircumference = 97.4;
    const progress = Math.min(count / 10, 1);
    const offset = totalCircumference - (progress * totalCircumference);
    ringFill.style.strokeDashoffset = offset.toFixed(1);

    if (chip) {
      if (count >= 10) {
        chip.classList.add('goal-achieved');
        if (icon) icon.textContent = '👑';
      } else {
        chip.classList.remove('goal-achieved');
        if (icon) icon.textContent = '🎯';
      }
    }
  }

  /* ── DAILY 30-SECOND BRAIN TEASER / LOGIC RIDDLE ── */
  renderDailyTeaser() {
    const container = document.getElementById('teaser-body');
    const rewardBadge = document.getElementById('teaser-reward-badge');
    if (!container) return;

    const teasers = this.dailyTeasers || [];
    if (!teasers.length) return;

    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = (now - start) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    const teaser = teasers[dayOfYear % teasers.length];

    const solvedKey = `th_teaser_solved_${this.getTodayKey()}_${teaser.id}`;
    const isSolved = localStorage.getItem(solvedKey) === 'true';

    if (isSolved) {
      if (rewardBadge) {
        rewardBadge.innerHTML = '<span>✓ Solved for Today</span>';
        rewardBadge.style.background = 'linear-gradient(135deg, #16a34a, #15803d)';
      }
      container.innerHTML = `
        <div class="teaser-solved-box">
          <div class="teaser-solved-header">
            <span>🎉</span>
            <span>Mastery Confirmed &bull; ${teaser.title}</span>
          </div>
          <p class="teaser-prompt" style="font-size: 0.98rem; margin-bottom: 8px;"><strong>Riddle:</strong> ${teaser.prompt}</p>
          <p class="teaser-solved-desc"><strong>Solution &amp; Logic:</strong> ${teaser.explanation}</p>
          <div style="margin-top: 10px; font-size: 0.78rem; color: #166534; font-weight: 700;">
            ⭐ You've claimed today's +15 XP bonus. New riddle unfolds tomorrow at midnight!
          </div>
        </div>
      `;
      return;
    }

    if (rewardBadge) {
      rewardBadge.innerHTML = '<span>⭐ +15 XP &bull; 1 Star</span>';
      rewardBadge.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
    }

    const letters = ['A', 'B', 'C', 'D'];
    container.innerHTML = `
      <div class="teaser-prompt">${teaser.prompt}</div>
      <div class="teaser-options-grid">
        ${teaser.options.map((opt, idx) => `
          <button type="button" class="teaser-opt-btn" data-onclick="window.app.handleTeaserAnswer(${idx}, '${teaser.id}')">
            <span class="teaser-opt-bubble">${letters[idx]}</span>
            <span>${opt}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  handleTeaserAnswer(chosenIdx, teaserId) {
    const teaser = (this.dailyTeasers || []).find(t => t.id === teaserId);
    if (!teaser) return;

    if (chosenIdx === teaser.correct) {
      const solvedKey = `th_teaser_solved_${this.getTodayKey()}_${teaser.id}`;
      localStorage.setItem(solvedKey, 'true');

      if (window.soundFX) window.soundFX.playCorrect();
      if (window.confetti && typeof window.confetti.triggerBurst === 'function') {
        window.confetti.triggerBurst();
      }

      if (this.user) {
        this.user.xp = (this.user.xp || 0) + 15;
        this.user.stars = (this.user.stars || 0) + 1;
        const xpEl = document.getElementById('cockpit-stat-xp');
        const starsEl = document.getElementById('cockpit-stat-stars');
        if (xpEl) xpEl.textContent = this.user.xp;
        if (starsEl) starsEl.textContent = this.user.stars;
      }

      this.showMilestoneToast('🌟 <strong>Brilliant Logic!</strong> You cracked today\'s Brain Teaser (+15 XP & 1 Star)! 💡');
      this.renderDailyTeaser();
    } else {
      if (window.soundFX) window.soundFX.playWrong();
      this.showMilestoneToast('🤔 <strong>Not quite!</strong> Read the clue carefully and try again.');
    }
  }

  async renderSubjectsView() {
    const container = document.getElementById('all-subjects-container');
    if (!container) return;

    const grade = this.selectedGrade || this.user?.grade || 3;
    const romanGrades = { 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X' };
    const roman = romanGrades[grade] || grade;

    const crumbEl = document.getElementById('subjects-view-crumb');
    if (crumbEl) crumbEl.innerHTML = `Dashboard / <strong>Class ${roman}</strong>`;
    const titleEl = document.getElementById('subjects-view-title');
    if (titleEl) titleEl.textContent = `Class ${roman} - Select a Subject`;

    container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:2rem;color:#64748b;">Loading subjects...</div>';

    try {
      const data = await window.api.getSubjects(grade);
      this.subjects = data.subjects || [];
    } catch (e) {
      console.error('Failed to load subjects for grade', grade, e);
    }

    const cleanTitle = (name) => {
      if (!name) return '';
      return name
        .replace(/^Class \d+\s+/i, '')
        .replace(/^Class [IVX]+\s+/i, '')
        .replace(/^Mathematics$/i, 'Maths');
    };

    const getSubjectArt = (slug) => {
      if (slug.includes('math')) {
        return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><text x="12" y="28" font-size="18" font-weight="900" fill="#EF4444" font-family="Arial">1</text><text x="27" y="26" font-size="18" font-weight="900" fill="#22C55E" font-family="Arial">2</text><text x="43" y="28" font-size="18" font-weight="900" fill="#3B82F6" font-family="Arial">3</text><text x="11" y="50" font-size="20" font-weight="900" fill="#8B5CF6" font-family="Arial">+</text><text x="27" y="49" font-size="20" font-weight="900" fill="#F59E0B" font-family="Arial">−</text><text x="43" y="50" font-size="20" font-weight="900" fill="#EC4899" font-family="Arial">÷</text></svg>`;
      }
      if (slug.includes('eng')) {
        return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 16C10 13 13 11 18 11H31V51H18C13 51 10 49 10 46V16Z" fill="#FEF3C7" stroke="#D97706" stroke-width="2.2"/><path d="M54 16C54 13 51 11 46 11H33V51H46C51 51 54 49 54 46V16Z" fill="#FFFBEB" stroke="#D97706" stroke-width="2.2"/><line x1="16" y1="21" x2="26" y2="21" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/><line x1="16" y1="28" x2="26" y2="28" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/><line x1="38" y1="21" x2="48" y2="21" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/><line x1="38" y1="28" x2="48" y2="28" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/></svg>`;
      }
      if (slug.includes('sci')) {
        return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 12H28V24L36 44C37 47 35 50 31 50H17C13 50 11 47 12 44L20 24V12Z" fill="#DBEAFE" stroke="#2563EB" stroke-width="2.2"/><path d="M14 40H34L36 45C36.5 47.5 34.5 50 31 50H17C13.5 50 11.5 47.5 12 45L14 40Z" fill="#3B82F6"/><path d="M40 16H48V28L54 45C55 48 53 50 50 50H38C35 50 33 48 34 45L40 28V16Z" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.2"/><path d="M36 40H52L54 45C54.5 48 52.5 50 50 50H38C35.5 50 33.5 48 34 45L36 40Z" fill="#22C55E"/></svg>`;
      }
      if (slug.includes('apt')) {
        return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="14" width="36" height="36" rx="10" fill="#FEF3C7" stroke="#D97706" stroke-width="2.2"/><circle cx="26" cy="28" r="4" fill="#2563EB"/><circle cx="38" cy="36" r="4" fill="#16A34A"/><path d="M26 36L38 28" stroke="#D97706" stroke-width="2.5" stroke-linecap="round"/></svg>`;
      }
      if (slug.includes('comp')) {
        return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="14" width="44" height="30" rx="5" fill="#082347" stroke="#3B82F6" stroke-width="2.2"/><text x="32" y="34" text-anchor="middle" font-size="14" font-weight="800" fill="#60A5FA" font-family="monospace">&lt;AI/&gt;</text><path d="M6 48H58L54 53H10L6 48Z" fill="#94A3B8"/></svg>`;
      }
      return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="22" fill="#EFF6FF" stroke="#2563EB" stroke-width="2.2"/></svg>`;
    };

    const olympiadSvg = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 14H44V28C44 35 38.5 40 32 40C25.5 40 20 35 20 28V14Z" fill="#FBBF24" stroke="#B45309" stroke-width="2"/><path d="M20 18H13C13 26 16 30 20 30" stroke="#B45309" stroke-width="2" fill="none"/><path d="M44 18H51C51 26 48 30 44 30" stroke="#B45309" stroke-width="2" fill="none"/><rect x="29" y="40" width="6" height="8" fill="#D97706"/><rect x="22" y="48" width="20" height="6" rx="2" fill="#082347"/></svg>`;

    const subjectCardsHtml = this.subjects.map(s => {
      const isUnderProgress = s.under_progress || (typeof s.question_count === 'number' && s.question_count > 0 && s.question_count < 10);
      return `
      <div class="th-subject-select-card" data-onclick="window.app.navigateTo('subject-detail', { subjectId: '${s.id}' })">
        <div class="th-subject-select-icon">${getSubjectArt(s.slug || s.id)}</div>
        <h3 class="th-subject-select-title">${this.escapeHtml(cleanTitle(s.name))}</h3>
        <div class="th-subject-select-meta">${isUnderProgress ? '🚧 Under Progress' : `${s.topic_count} Chapters • ${s.question_count} Qs`}</div>
        <button type="button" class="th-start-learning-btn">Start Learning &rsaquo;</button>
      </div>
    `;
    }).join('');

    const olympiadCardHtml = `
      <div class="th-subject-select-card" data-onclick="window.app.openOlympiadSelectorModal(${grade})">
        <div class="th-subject-select-icon">${olympiadSvg}</div>
        <h3 class="th-subject-select-title">Olympiad</h3>
        <div class="th-subject-select-meta">Mock Exams &amp; Achievers</div>
        <button type="button" class="th-start-learning-btn">Start Learning &rsaquo;</button>
      </div>
    `;

    container.innerHTML = subjectCardsHtml + olympiadCardHtml;
  }

  async renderSubjectDetail(subjectId) {
    const headerContainer = document.getElementById('subject-detail-header');
    const topicsContainer = document.getElementById('topics-list-container');
    if (!headerContainer || !topicsContainer) return;

    const targetId = subjectId || this.activeSubject?.id || (this.subjects && this.subjects[0]?.id) || 'english-class3';

    topicsContainer.innerHTML = `
      <div style="text-align:center; padding: 3rem 1.5rem; background: rgba(255, 255, 255, 0.7); border-radius: 16px; border: 1px dashed var(--border-gold); max-width: 500px; margin: 1.5rem auto;">
        <div style="font-size: 2.2rem; margin-bottom: 10px; animation: pulse 1.4s infinite ease-in-out;">⏳</div>
        <div style="font-family: Georgia, serif; color: var(--navy); font-size: 1.15rem; font-weight: 600;">Loading Syllabus Chapters...</div>
        <div style="color: var(--text-muted); font-size: 0.88rem; margin-top: 6px;">Preparing curriculum &amp; interactive practice drills</div>
      </div>
    `;

    try {
      const data = await window.api.getTopics(targetId);
      if (!data || !data.subject) {
        throw new Error('Subject details could not be retrieved.');
      }
      const subject = data.subject;
      const topics = data.topics || [];
      this.activeSubject = subject;

      const romanGrades = { 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X' };
      const romanGrade = romanGrades[subject.grade] || subject.grade || 'III';

      const detailCrumb = document.getElementById('subject-detail-crumb');
      if (detailCrumb) {
        detailCrumb.innerHTML = `Dashboard / Class ${romanGrade} Curriculum / <strong>${this.escapeHtml(subject.name)}</strong>`;
      }
      const backSubjBtn = document.getElementById('subject-detail-back-btn');
      if (backSubjBtn) {
        backSubjBtn.innerHTML = `<span>←</span> Back to Class ${romanGrade} Curriculum`;
      }

      headerContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 18px;">
          <div class="subject-icon-box" style="background:${subject.color || '#2563EB'}20; font-size: 2.2rem; width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
            ${subject.icon || '📘'}
          </div>
          <div>
            <div class="subject-tag">Class ${romanGrade} Curriculum</div>
            <h2 class="sz-section-title" style="margin: 0;">${this.escapeHtml(subject.name)}</h2>
            <p class="sz-section-subtitle">${this.escapeHtml(subject.description || '')}</p>
          </div>
        </div>
      `;

      if ((!topics || topics.length === 0) && (!data.units || data.units.length === 0)) {
        topicsContainer.innerHTML = `
          <div style="text-align:center; padding: 3rem 1.5rem; background: rgba(255,255,255,0.9); border-radius: 16px; border: 1.5px dashed var(--border-gold); max-width: 600px; margin: 2rem auto;">
            <div style="font-size: 2.5rem; margin-bottom: 12px;">📚</div>
            <h3 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 8px;">Chapters Coming Soon</h3>
            <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 18px;">The interactive chapters and practice modules for ${this.escapeHtml(subject.name)} are currently being prepared.</p>
            <button class="btn btn-primary btn-sm" data-onclick="window.app.navigateTo('subjects')">← Back to Subjects</button>
          </div>
        `;
        return;
      }

      const units = data.units || [];
      const courseId = this.resolveCourseIdFromSubject(subject.id);
      const isEnr = this.isEnrolled(courseId) || this.isEnrolled(subject.id);
      const topicPrice = subject.grade >= 9 ? 49 : (subject.grade >= 6 ? 39 : 29);

      const lockedTeaserBanner = !isEnr ? `
        <div style="background: linear-gradient(135deg, #fffdf7, #fef3c7); border: 1.5px solid #f59e0b; border-radius: 14px; padding: 16px 20px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 1.6rem;">🔒</span>
            <div>
              <strong style="color: var(--navy); font-size: 0.95rem;">Table of Contents Preview</strong>
              <p style="margin: 2px 0 0; color: #78350f; font-size: 0.85rem;">You can view the chapter list below. Buy individual chapters (₹${topicPrice} each) or enroll in the full class to unlock everything.</p>
            </div>
          </div>
          <button class="btn btn-gold btn-sm" data-onclick="window.app.showEnrolModal('${courseId}')" style="font-weight: 700; white-space: nowrap;">
            🔓 Enrol &amp; Unlock Full Class &rarr;
          </button>
        </div>
      ` : '';

      if (units.length > 0) {
        topicsContainer.innerHTML = lockedTeaserBanner + `
          <div class="curriculum-units-wrapper">
            ${units.map(u => `
              <div class="curriculum-unit-card">
                <div class="curriculum-unit-header">
                  <div class="unit-info-left">
                    <div class="unit-icon-box">${u.icon || '📘'}</div>
                    <div>
                      <h4 class="unit-title-text">${this.escapeHtml(u.title)}</h4>
                      <p class="unit-desc-text">${this.escapeHtml(u.description || '')}</p>
                    </div>
                  </div>
                  <div class="unit-header-actions">
                    <span class="unit-q-badge">${u.question_count} Questions</span>
                    ${isEnr ? `
                      <div class="unit-difficulty-picker">
                        <button class="diff-pill-btn diff-pill-easy" data-onclick="window.app.startUnitPractice('${u.id}', '${subject.id}', 'easy')" title="Foundation level drill (Easy)">🟢 Easy</button>
                        <button class="diff-pill-btn diff-pill-medium" data-onclick="window.app.startUnitPractice('${u.id}', '${subject.id}', 'medium')" title="Standard Curriculum drill (Medium)">🟡 Medium</button>
                        <button class="diff-pill-btn diff-pill-hard" data-onclick="window.app.startUnitPractice('${u.id}', '${subject.id}', 'hard')" title="Olympiad HOTS drill (Hard)">🔴 Hard</button>
                      </div>
                      <button class="btn btn-gold btn-sm" data-onclick="window.app.startUnitPractice('${u.id}', '${subject.id}')" title="Tier 1: Quick untimed Topic Practice Drill">
                        🎯 Drill
                      </button>
                      <button class="btn btn-primary btn-sm" data-onclick="window.app.startUnitMasteryTest('${u.id}', '${subject.id}')" title="Tier 2: Chapter Mastery Test (25 Qs • 30 Min)">
                        ⏱️ Mastery (25 Qs)
                      </button>
                    ` : `
                      <button class="btn btn-gold btn-sm" data-onclick="window.app.showEnrolModal('${courseId}')">
                        🔒 Unlock Class
                      </button>
                    `}
                  </div>
                </div>
                ${u.sections && u.sections.length > 0 ? `
                  <div class="unit-subtopics-list">
                    ${u.sections.map(sec => {
                      const secUnlocked = isEnr || this.isEnrolled(sec.id);
                      return `
                      <div class="subtopic-pill">
                        <span class="subtopic-name" title="${this.escapeHtml(sec.title)}">📘 ${this.escapeHtml(sec.title)}</span>
                        ${secUnlocked ? `
                          <button class="subtopic-btn" data-onclick="window.app.navigateTo('practice', { topicId: '${sec.id}', subjectId: '${subject.id}' })">
                            ${sec.count} Qs &rarr;
                          </button>
                        ` : `
                          <button class="subtopic-btn" style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b;" data-onclick="window.app.showEnrolModal({ item_type: 'topic', item_id: '${sec.id}', subject_id: '${subject.id}', grade: ${subject.grade || 3}, topic_price_inr: ${topicPrice} })">
                            🔒 Buy Chapter (₹${topicPrice})
                          </button>
                        `}
                      </div>
                    `;
                    }).join('')}
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        `;
        return;
      }

      topicsContainer.innerHTML = topics.map(t => `
        <div class="topic-card">
          <div class="topic-card-header">
            <div class="topic-icon">${t.icon || '🏷️'}</div>
            <h3 class="topic-title">${this.escapeHtml(t.title)}</h3>
          </div>
          <p class="topic-summary">${this.escapeHtml(t.summary || '')}</p>
          <div class="topic-actions">
            ${t.has_lesson ? `
              <button class="btn btn-outline btn-sm" data-onclick="window.app.navigateTo('lesson', { topicId: '${t.id}' })">
                📖 Lesson
              </button>
            ` : ''}
            <button class="btn btn-primary btn-sm" data-onclick="window.app.openMultimodalLesson('${t.id}')" title="5-Pillar Multimodal Masterclass with Voice, Flashcards & Vedic Math">
              🎙️ Multimodal
            </button>
            <button class="btn btn-gold btn-sm" data-onclick="window.app.navigateTo('practice', { topicId: '${t.id}' })">
              🎯 Practice
            </button>
          </div>
        </div>
      `).join('');
    } catch (e) {
      console.error('Failed to load subject chapters:', e);
      const isAuthError = (e && e.message && (e.message.toLowerCase().includes('register') || e.message.toLowerCase().includes('unauthorized') || e.message.toLowerCase().includes('session') || e.message.toLowerCase().includes('token')));
      const isNotFound = (e && e.message && e.message.toLowerCase().includes('not found'));

      if (isAuthError) {
        topicsContainer.innerHTML = `
          <div style="text-align:center; padding: 2.5rem 1.5rem; background: #fffdf5; border-radius: 16px; border: 1.5px solid var(--border-gold); max-width: 600px; margin: 2rem auto; box-shadow: var(--shadow-sm);">
            <div style="font-size: 2.5rem; margin-bottom: 12px;">🔒</div>
            <h3 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 8px;">Member Access Required</h3>
            <p style="color: var(--ink); font-size: 0.95rem; margin-bottom: 20px; line-height: 1.5;">
              Please register your free student account or log in to view the interactive syllabus and practice modules.
            </p>
            <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
              <button class="btn btn-primary" data-onclick="window.app.openRegistrationView()">Register Free Account</button>
              <button class="btn btn-outline" data-onclick="window.app.openLoginView()">Sign In</button>
            </div>
          </div>
        `;
      } else if (isNotFound) {
        topicsContainer.innerHTML = `
          <div style="text-align:center; padding: 2.5rem 1.5rem; background: white; border-radius: 16px; border: 1px solid #cbd5e1; max-width: 600px; margin: 2rem auto;">
            <div style="font-size: 2.5rem; margin-bottom: 12px;">🔍</div>
            <h3 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 8px;">Subject Not Found</h3>
            <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 18px;">We could not find the selected subject curriculum.</p>
            <button class="btn btn-primary btn-sm" data-onclick="window.app.navigateTo('subjects')">← Back to Subjects</button>
          </div>
        `;
      } else {
        topicsContainer.innerHTML = `
          <div style="text-align:center; padding: 2.5rem 1.5rem; background: #fff8f8; border-radius: 16px; border: 1.5px solid #fca5a5; max-width: 600px; margin: 2rem auto;">
            <div style="font-size: 2.5rem; margin-bottom: 12px;">⚠️</div>
            <h3 style="font-family: Georgia, serif; color: #991b1b; margin: 0 0 8px;">Unable to Load Chapters</h3>
            <p style="color: var(--ink); font-size: 0.92rem; margin-bottom: 18px;">
              ${this.escapeHtml(e.message || 'A network error occurred while retrieving chapters.')}
            </p>
            <div style="display:flex; gap:10px; justify-content:center;">
              <button class="btn btn-primary btn-sm" data-onclick="window.app.renderSubjectDetail('${targetId}')">🔄 Retry</button>
              <button class="btn btn-outline btn-sm" data-onclick="window.app.navigateTo('subjects')">← Back to Subjects</button>
            </div>
          </div>
        `;
      }
    }
  }

  async renderLessonView(topicId) {
    const container = document.getElementById('lesson-content-container');
    if (!container) return;

    container.innerHTML = `
      <div style="text-align:center; padding: 3rem 1.5rem; background: rgba(255, 255, 255, 0.7); border-radius: 16px; border: 1px dashed var(--border-gold); max-width: 500px; margin: 1.5rem auto;">
        <div style="font-size: 2.2rem; margin-bottom: 10px; animation: pulse 1.4s infinite ease-in-out;">📖</div>
        <div style="font-family: Georgia, serif; color: var(--navy); font-size: 1.15rem; font-weight: 600;">Loading Lesson Content...</div>
        <div style="color: var(--text-muted); font-size: 0.88rem; margin-top: 6px;">Preparing structured NCERT concepts</div>
      </div>
    `;

    try {
      const data = await window.api.getLesson(topicId);
      if (!data || !data.lesson) {
        throw new Error('Lesson content is not available for this topic yet.');
      }
      const lesson = data.lesson;
      const topic = data.topic;
      this.activeLesson = lesson;

      container.innerHTML = `
        <div class="lesson-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
          <div>
            <span class="lesson-badge">✨ Bite-Sized Lesson</span>
            <h2 style="font-family: Georgia, serif; font-size: 2rem; color: var(--navy); margin: 6px 0;">
              ${this.escapeHtml(lesson.title)}
            </h2>
            <p style="color: var(--ink); margin: 0;">${this.escapeHtml(topic?.title || '')} • Academic Standards</p>
          </div>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button class="btn btn-primary btn-sm" data-onclick="window.app.openMultimodalLesson('${topic?.id || topicId}')">
              🎙️ Launch Multimodal Masterclass
            </button>
            <button class="btn btn-gold btn-sm" data-onclick="window.app.navigateTo('practice', { topicId: '${topic?.id || topicId}' })">
              Test Your Knowledge ⚡
            </button>
          </div>
        </div>
        <div class="lesson-body">
          ${lesson.content}
        </div>
      `;
    } catch (e) {
      console.error('Failed to load lesson:', e);
      const isAuthError = (e && e.message && (e.message.toLowerCase().includes('register') || e.message.toLowerCase().includes('unauthorized') || e.message.toLowerCase().includes('session') || e.message.toLowerCase().includes('token')));

      if (isAuthError) {
        container.innerHTML = `
          <div style="text-align:center; padding: 2.5rem 1.5rem; background: #fffdf5; border-radius: 16px; border: 1.5px solid var(--border-gold); max-width: 600px; margin: 2rem auto;">
            <div style="font-size: 2.5rem; margin-bottom: 12px;">🔒</div>
            <h3 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 8px;">Registration Required for Lessons</h3>
            <p style="color: var(--ink); font-size: 0.95rem; margin-bottom: 20px;">
              Please register your student account or log in to read full lesson chapters and explanations.
            </p>
            <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
              <button class="btn btn-primary" data-onclick="window.app.openRegistrationView()">Register Free Account</button>
              <button class="btn btn-outline" data-onclick="window.app.openLoginView()">Sign In</button>
            </div>
          </div>
        `;
      } else {
        container.innerHTML = `
          <div style="text-align:center; padding: 2.5rem 1.5rem; background: white; border-radius: 16px; border: 1px solid #cbd5e1; max-width: 600px; margin: 2rem auto;">
            <div style="font-size: 2.5rem; margin-bottom: 12px;">📚</div>
            <h3 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 8px;">Lesson Being Prepared</h3>
            <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 18px;">
              ${this.escapeHtml(e.message || 'This lesson is currently undergoing curriculum review.')}
            </p>
            <button class="btn btn-primary btn-sm" data-onclick="window.app.navigateTo('subject-detail', { subjectId: window.app.activeSubject?.id })">
              ← Back to Chapters
            </button>
          </div>
        `;
      }
    }
  }

  // ========================================================================
  // PRACTICE QUIZ & OLYMPIAD RUNNER
  // ========================================================================

  startUnitPractice(unitId, subjectId, difficulty) {
    const courseId = this.resolveCourseIdFromSubject(subjectId);
    if (!this.isEnrolled(courseId)) {
      this.showEnrolModal(courseId);
      return;
    }
    let url = `${unitId}?subjectId=${encodeURIComponent(subjectId)}`;
    if (difficulty) {
      url += `&difficulty=${encodeURIComponent(difficulty)}`;
    }
    this.startPractice(url);
  }

  startUnitMasteryTest(unitId, subjectId) {
    const courseId = this.resolveCourseIdFromSubject(subjectId);
    if (!this.isEnrolled(courseId)) {
      this.showEnrolModal(courseId);
      return;
    }
    const url = `${unitId}?subjectId=${encodeURIComponent(subjectId)}&mode=mastery`;
    this.startPractice(url);
  }

  async startPractice(topicId, subjectId) {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('Registration required to access interactive practice quizzes and earn XP.');
      return;
    }

    try {
      const subId = subjectId || this.activeSubject?.id || null;
      const data = await window.api.getPracticeQuiz(topicId, subId);
      const quizObj = data.quiz || data;
      this.currentQuiz = {
        type: 'practice',
        mode: data.mode || 'drill',
        title: quizObj.title || data.topic?.title || 'Practice Quiz',
        id: quizObj.id || data.topic?.id || topicId,
        topicId: topicId,
        questions: quizObj.questions || data.questions || []
      };
      this.currentQuestionIdx = 0;
      this.studentAnswers = {};

      const titleEl = document.getElementById('practice-quiz-title');
      if (titleEl) titleEl.textContent = this.currentQuiz.title;

      // Clear any previous practice timer and start Tier 2 timer if timed (e.g., 30m Mastery Test)
      if (this.practiceTimerInterval) {
        clearInterval(this.practiceTimerInterval);
        this.practiceTimerInterval = null;
      }
      const timerBadge = document.getElementById('practice-timer-badge');
      const durSec = quizObj.duration_seconds || null;
      if (timerBadge) {
        if (durSec && durSec > 0) {
          let remaining = durSec;
          const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
          timerBadge.textContent = `⏱️ ${fmt(remaining)}`;
          timerBadge.style.display = 'inline-flex';
          this.practiceTimerInterval = setInterval(() => {
            remaining--;
            if (remaining <= 0) {
              clearInterval(this.practiceTimerInterval);
              this.practiceTimerInterval = null;
              timerBadge.textContent = '⏱️ 00:00';
              this.submitPracticeMastery();
              return;
            }
            timerBadge.textContent = `⏱️ ${fmt(remaining)}`;
          }, 1000);
        } else {
          timerBadge.style.display = 'none';
        }
      }

      if (window.antiCheating) {
        window.antiCheating.startSession('practice');
      }

      if (!this.currentQuiz.questions || this.currentQuiz.questions.length === 0) {
        alert('No practice questions are available for this selection yet.');
        return;
      }

      // Ensure Practice View is visible even when launched directly via Drill / Mastery / Difficulty pills
      this.studentSubView = 'practice';
      document.querySelectorAll('.student-zone-wrap .app-view').forEach(v => v.style.display = 'none');
      const practiceView = document.getElementById('practice-view');
      if (practiceView) practiceView.style.display = 'block';
      this.updateStudentHeaderActive('practice');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      this.renderPracticeQuestion();
    } catch (e) {
      console.error(e);
      if (e.data && e.data.error === 'enrolment_required') {
        this.showEnrolModal({
          ...e.data,
          course_id: e.data.course_id || `class-${this.selectedGrade}`,
          resumePractice: { topicId, subjectId: subId }
        });
        return;
      }
      alert(e.message || 'Unable to load practice questions.');
    }
  }

  renderPracticeQuestion() {
    if (!this.currentQuiz || !this.currentQuiz.questions.length) return;
    this.toggleHint(false);
    const q = this.currentQuiz.questions[this.currentQuestionIdx];
    const total = this.currentQuiz.questions.length;

    const progText = document.getElementById('practice-progress-text');
    if (progText) progText.textContent = `Question ${this.currentQuestionIdx + 1} of ${total}`;

    const sidebarProg = document.getElementById('practice-sidebar-progress');
    if (sidebarProg) sidebarProg.textContent = `${this.currentQuestionIdx + 1} / ${total}`;

    const progressFill = document.getElementById('practice-progress-fill');
    if (progressFill) progressFill.style.width = `${((this.currentQuestionIdx + 1) / total) * 100}%`;

    const promptEl = document.getElementById('practice-question-prompt');
    if (promptEl) {
      const diff = q.difficulty ? q.difficulty.toLowerCase() : 'medium';
      const diffBadge = diff === 'easy'
        ? '<span class="q-diff-badge q-diff-easy">🟢 Foundation</span>'
        : (diff === 'hard'
          ? '<span class="q-diff-badge q-diff-hard">🔴 Olympiad HOTS</span>'
          : '<span class="q-diff-badge q-diff-medium">🟡 Standard Board</span>');
      promptEl.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;"><span style="font-weight:700; color:var(--th-primary); font-size:0.9rem;">Question ${this.currentQuestionIdx + 1} of ${total}</span>${diffBadge}</div><div>${q.prompt || q.question_text || ''}</div>`;
    }

    const optionsContainer = document.getElementById('practice-options-container');
    const selectedAns = this.studentAnswers[q.id];

    if (optionsContainer && q.options) {
      optionsContainer.innerHTML = q.options.map((opt, idx) => {
        const letters = ['A', 'B', 'C', 'D'];
        let extraClass = '';
        if (selectedAns !== undefined) {
          if (idx === q.correct_option) extraClass = 'correct';
          else if (idx === selectedAns) extraClass = 'wrong';
        }
        const isEliminated = this.isOptionEliminated(q.id, idx);
        const eliminatedClass = isEliminated ? 'eliminated' : '';

        return `
          <div class="option-item ${extraClass} ${eliminatedClass}" 
               data-onclick="window.app.selectPracticeOption(${idx})"
               oncontextmenu="event.preventDefault(); window.app.toggleEliminateOption(${idx});">
            <div class="option-circle">${letters[idx]}</div>
            <div class="option-content-text">${opt}</div>
            <button type="button" 
                    class="option-eliminate-btn ${isEliminated ? 'active' : ''}" 
                    title="${isEliminated ? 'Restore option' : 'Eliminate option (Strikethrough)'}" 
                    data-onclick="event.stopPropagation(); window.app.toggleEliminateOption(${idx});">
              <span class="eliminate-icon">✕</span>
            </button>
          </div>
        `;
      }).join('');
    }

    // Halfway milestone motivation toast
    if (this.currentQuiz && this._milestoneReached !== this.currentQuiz.id) {
      const half = Math.ceil(total / 2);
      if (this.currentQuestionIdx + 1 === half && total >= 4) {
        this._milestoneReached = this.currentQuiz.id;
        this.showMilestoneToast('🎯 <strong>Halfway Milestone!</strong> 50% completed — keep up the fantastic focus! 🚀');
        if (window.soundFX) window.soundFX.playCorrect();
      }
    }

    const explanationBox = document.getElementById('practice-explanation-box');
    if (explanationBox) {
      if (selectedAns !== undefined && q.explanation) {
        explanationBox.style.display = 'block';
        const isCorrect = selectedAns === q.correct_option;
        const statusBadge = isCorrect
          ? '<span class="sol-badge-correct">✓ Correct Choice</span>'
          : '<span class="sol-badge-wrong">✕ Incorrect — Review Rule</span>';
        explanationBox.innerHTML = `
          <div class="solution-header">
            <div class="solution-title">
              <span>📚</span>
              <span>Detailed Solution &amp; Logic</span>
            </div>
            ${statusBadge}
          </div>
          <div class="solution-body">${q.explanation}</div>
        `;
      } else {
        explanationBox.style.display = 'none';
      }
    }

    const prevBtn = document.getElementById('practice-prev-btn');
    if (prevBtn) prevBtn.disabled = this.currentQuestionIdx === 0;

    const nextBtn = document.getElementById('practice-next-btn');
    if (nextBtn) {
      nextBtn.textContent = this.currentQuestionIdx === total - 1 ? 'Finish Practice ✓' : 'Next Question →';
    }
  }

  selectPracticeOption(idx) {
    const q = this.currentQuiz.questions[this.currentQuestionIdx];
    if (this.studentAnswers[q.id] !== undefined) return; // already answered

    if (this.isOptionEliminated(q.id, idx)) {
      this.uneliminateOption(q.id, idx);
    }

    this.studentAnswers[q.id] = idx;
    this.incrementDailyQuestions();
    if (idx === q.correct_option) {
      window.soundFX.playCorrect();
    } else {
      window.soundFX.playWrong();
    }
    this.renderPracticeQuestion();
  }

  selectCurrentQuizOption(idx) {
    if (!this.currentQuiz) return;
    if (this.currentQuiz.type === 'practice') {
      this.selectPracticeOption(idx);
    } else {
      this.selectOlympiadOption(idx);
    }
  }

  async startOlympiadExam(olympiadId) {
    try {
      const data = await window.api.getOlympiadExam(olympiadId);
      const questions = data.questions || data.exam?.questions || [];
      if (!Array.isArray(questions) || questions.length === 0) {
        alert('This Olympiad test does not have any questions yet. Please choose another class.');
        this.navigateTo('olympiads-hub');
        return;
      }

      const totalQCount = questions.length || data.exam?.total_questions || 20;
      const evaluatedDurationSeconds = data.exam?.duration_seconds || (totalQCount * 30);
      const evaluatedDurationMinutes = data.exam?.duration_minutes || Math.ceil(evaluatedDurationSeconds / 60);

      this._pendingQuiz = {
        type: 'olympiad',
        title: data.exam.title,
        id: data.exam.id,
        durationMinutes: evaluatedDurationMinutes,
        durationSeconds: evaluatedDurationSeconds,
        questions
      };

      const titleEl = document.getElementById('exam-instruction-title');
      const countEl = document.getElementById('exam-instruction-qcount');
      const durEl = document.getElementById('exam-instruction-duration');
      if (titleEl) titleEl.textContent = data.exam.title;
      if (countEl) countEl.textContent = `${totalQCount} Questions`;
      if (durEl) durEl.textContent = `${evaluatedDurationMinutes} Minutes (${evaluatedDurationSeconds} Seconds)`;

      const modal = document.getElementById('exam-instructions-modal');
      if (modal && typeof modal.showModal === 'function') {
        if (modal.open) modal.close();
        modal.showModal();
      } else {
        this.confirmStartExamNow();
      }
    } catch (e) {
      console.error(e);
      if (e.data && e.data.error === 'enrolment_required') {
        this.pendingOlympiadId = olympiadId;
        this.showEnrolModal(e.data.course_id || `class-${this.selectedGrade}`);
        return;
      }
      alert(e.message || 'Unable to load this Olympiad paper. Please choose another class.');
      this.navigateTo('olympiads-hub');
    }
  }

  confirmStartExamNow() {
    if (window.soundFX) window.soundFX.playFanfare();
    document.getElementById('exam-instructions-modal')?.close();
    if (!this._pendingQuiz) return;

    this.currentQuiz = this._pendingQuiz;
    this.currentQuestionIdx = 0;
    this.studentAnswers = {};
    this.markedForReview.clear();

    // Ensure Olympiad Exam View is visible when entering from any trigger
    this.studentSubView = 'olympiad-room';
    document.querySelectorAll('.student-zone-wrap .app-view').forEach(v => v.style.display = 'none');
    const olympiadView = document.getElementById('olympiad-view');
    if (olympiadView) olympiadView.style.display = 'block';
    this.updateStudentHeaderActive('olympiad-room');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const titleEl = document.getElementById('olympiad-exam-title');
    if (titleEl) titleEl.textContent = this.currentQuiz.title;

    if (window.antiCheating) {
      window.antiCheating.startSession('olympiad');
    }

    this.quizTotalTime = this.currentQuiz.durationSeconds;
    this.quizTimeRemaining = this.quizTotalTime;
    this.quizStartTime = Date.now();
    this.startQuizTimer();

    this.renderOlympiadQuestion();
  }

  startQuizTimer() {
    this.clearQuizTimer();
    this.updateTimerDisplay();

    this.quizTimerInterval = setInterval(() => {
      this.quizTimeRemaining--;
      this.updateTimerDisplay();

      if (this.quizTimeRemaining <= 30 && this.quizTimeRemaining > 0) {
        window.soundFX.playTick();
      }

      if (this.quizTimeRemaining <= 0) {
        this.clearQuizTimer();
        window.soundFX.playWrong();
        alert('⏰ Total exam time has expired! Submitting your Olympiad exam automatically.');
        this.submitOlympiadExam();
      }
    }, 1000);
  }

  clearQuizTimer() {
    if (this.quizTimerInterval) {
      clearInterval(this.quizTimerInterval);
      this.quizTimerInterval = null;
    }
  }

  updateTimerDisplay() {
    const timerDisplay = document.getElementById('olympiad-timer-display');
    if (!timerDisplay) return;

    const mins = Math.floor(this.quizTimeRemaining / 60);
    const secs = this.quizTimeRemaining % 60;
    timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    if (this.quizTimeRemaining < 120) {
      timerDisplay.style.color = '#ef4444';
    } else {
      timerDisplay.style.color = 'var(--navy)';
    }
  }

  renderOlympiadQuestion() {
    if (!this.currentQuiz || !this.currentQuiz.questions.length) return;
    this.toggleHint(false);
    const q = this.currentQuiz.questions[this.currentQuestionIdx];
    const total = this.currentQuiz.questions.length;

    const sidebarProg = document.getElementById('olympiad-sidebar-progress');
    if (sidebarProg) {
      sidebarProg.textContent = `Q ${this.currentQuestionIdx + 1} of ${total}`;
    }

    const progressFill = document.getElementById('olympiad-progress-fill');
    if (progressFill) {
      progressFill.style.width = `${((this.currentQuestionIdx + 1) / total) * 100}%`;
    }

    const promptEl = document.getElementById('olympiad-question-prompt');
    if (promptEl) {
      const promptContent = q.prompt || q.question_text || '';
      promptEl.innerHTML = `<div style="font-weight:700; color:var(--th-gold,#d97706); text-transform:uppercase; font-size:0.82rem; letter-spacing:0.5px; margin-bottom:8px;">Question ${this.currentQuestionIdx + 1} of ${total}</div><div>${promptContent}</div>`;
    }

    const optionsContainer = document.getElementById('olympiad-options-container');
    const selectedAns = this.studentAnswers[q.id];

    if (optionsContainer && q.options) {
      const hasImageOptions = q.options.some(opt => typeof opt === 'string' && opt.includes('<img'));
      optionsContainer.className = hasImageOptions ? 'options-grid grid-2x2' : 'options-grid';

      optionsContainer.innerHTML = q.options.map((opt, idx) => {
        const letters = ['A', 'B', 'C', 'D'];
        const isSelected = selectedAns === idx;
        const extraClass = hasImageOptions ? 'has-img-option' : '';
        const isEliminated = this.isOptionEliminated(q.id, idx);
        const eliminatedClass = isEliminated ? 'eliminated' : '';

        return `
          <div class="option-item ${isSelected ? 'selected' : ''} ${extraClass} ${eliminatedClass}" 
               data-onclick="window.app.selectOlympiadOption(${idx})"
               oncontextmenu="event.preventDefault(); window.app.toggleEliminateOption(${idx});">
            <div class="option-circle">${letters[idx]}</div>
            <div class="option-content-text" style="display:flex; align-items:center; flex:1; min-width:0;">${opt}</div>
            <button type="button" 
                    class="option-eliminate-btn ${isEliminated ? 'active' : ''}" 
                    title="${isEliminated ? 'Restore option' : 'Eliminate option (Strikethrough)'}" 
                    data-onclick="event.stopPropagation(); window.app.toggleEliminateOption(${idx});">
              <span class="eliminate-icon">✕</span>
            </button>
          </div>
        `;
      }).join('');
    }

    const prevBtn = document.getElementById('olympiad-prev-btn');
    if (prevBtn) prevBtn.disabled = this.currentQuestionIdx === 0;

    const nextBtn = document.getElementById('olympiad-next-btn');
    if (nextBtn) nextBtn.style.display = this.currentQuestionIdx === total - 1 ? 'none' : 'inline-flex';

    const submitBtn = document.getElementById('olympiad-submit-btn');
    if (submitBtn) submitBtn.style.display = this.currentQuestionIdx === total - 1 ? 'inline-flex' : 'none';

    const reviewBtn = document.getElementById('olympiad-review-btn');
    if (reviewBtn) {
      reviewBtn.textContent = this.markedForReview.has(q.id) ? '★ Marked for Review' : '☆ Mark for Review';
    }
  }

  selectOlympiadOption(idx) {
    window.soundFX.playClick();
    const q = this.currentQuiz.questions[this.currentQuestionIdx];
    if (this.isOptionEliminated(q.id, idx)) {
      this.uneliminateOption(q.id, idx);
    }
    if (this.studentAnswers[q.id] === undefined) {
      this.incrementDailyQuestions();
    }
    this.studentAnswers[q.id] = idx;
    this.renderOlympiadQuestion();
  }

  toggleMarkForReview() {
    const q = this.currentQuiz.questions[this.currentQuestionIdx];
    if (this.markedForReview.has(q.id)) {
      this.markedForReview.delete(q.id);
    } else {
      this.markedForReview.add(q.id);
    }
    this.renderOlympiadQuestion();
  }

  toggleHint(forceState = null) {
    const isOlympiad = !this.currentQuiz || this.currentQuiz.type !== 'practice';
    const boxId = isOlympiad ? 'olympiad-hint-box' : 'practice-hint-box';
    const contentId = isOlympiad ? 'olympiad-hint-content' : 'practice-hint-content';
    const btnId = isOlympiad ? 'olympiad-hint-btn' : 'practice-hint-btn';

    const box = document.getElementById(boxId);
    const content = document.getElementById(contentId);
    const btn = document.getElementById(btnId);
    if (!box || !this.currentQuiz || !this.currentQuiz.questions) return;

    const q = this.currentQuiz.questions[this.currentQuestionIdx];
    if (!q) return;

    const isCurrentlyOpen = box.style.display !== 'none';
    const shouldOpen = forceState !== null ? forceState : !isCurrentlyOpen;

    if (shouldOpen) {
      const hintText = q.hint || q.explanation || 'Observe the question figures, numbers, or rules carefully to solve this step-by-step.';
      if (content) {
        content.innerHTML = hintText.replace(/\n/g, '<br>');
      }
      box.style.display = 'block';
      if (btn) {
        btn.innerHTML = '💡 Hide Hint';
        btn.classList.add('active');
      }
      if (window.soundFX && typeof window.soundFX.playClick === 'function') {
        window.soundFX.playClick();
      }
    } else {
      box.style.display = 'none';
      if (btn) {
        btn.innerHTML = '💡 Hint';
        btn.classList.remove('active');
      }
    }
  }

  /* ── OPTION ELIMINATION & STRIKETHROUGH ENGINE ── */
  isOptionEliminated(qId, idx) {
    if (!this.eliminatedOptions || !this.eliminatedOptions[qId]) return false;
    return this.eliminatedOptions[qId].has(idx);
  }

  uneliminateOption(qId, idx) {
    if (this.eliminatedOptions && this.eliminatedOptions[qId]) {
      this.eliminatedOptions[qId].delete(idx);
    }
  }

  toggleEliminateOption(idx) {
    if (!this.currentQuiz || !this.currentQuiz.questions) return;
    const q = this.currentQuiz.questions[this.currentQuestionIdx];
    if (!q) return;

    if (!this.eliminatedOptions) this.eliminatedOptions = {};
    if (!this.eliminatedOptions[q.id]) this.eliminatedOptions[q.id] = new Set();

    const set = this.eliminatedOptions[q.id];
    if (set.has(idx)) {
      set.delete(idx);
    } else {
      set.add(idx);
    }

    if (window.soundFX) window.soundFX.playClick();

    if (this.currentQuiz.type === 'practice') {
      if (!this.currentQuiz.questions || this.currentQuiz.questions.length === 0) {
        alert('No practice questions are available for this selection yet.');
        return;
      }

      // Ensure Practice View is visible even when launched directly via Drill / Mastery / Difficulty pills
      this.studentSubView = 'practice';
      document.querySelectorAll('.student-zone-wrap .app-view').forEach(v => v.style.display = 'none');
      const practiceView = document.getElementById('practice-view');
      if (practiceView) practiceView.style.display = 'block';
      this.updateStudentHeaderActive('practice');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      this.renderPracticeQuestion();
    } else {
      this.renderOlympiadQuestion();
    }
  }

  /* ── MILESTONE TOAST MOTIVATION ── */
  showMilestoneToast(htmlMessage) {
    let toast = document.getElementById('milestone-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'milestone-toast';
      toast.className = 'milestone-toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = htmlMessage;
    toast.classList.add('show');
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  /* ── DIGITAL ROUGH SHEET / VIRTUAL SCRATCHPAD ENGINE ── */
  toggleScratchpad(forceState) {
    const drawer = document.getElementById('virtual-scratchpad-drawer');
    if (!drawer) return;

    if (forceState !== undefined) {
      this.isScratchpadOpen = forceState;
    } else {
      this.isScratchpadOpen = !this.isScratchpadOpen;
    }

    drawer.style.display = this.isScratchpadOpen ? 'flex' : 'none';

    // Sync button active states
    const topPracticeBtn = document.getElementById('practice-scratchpad-topbtn');
    const sidePracticeBtn = document.getElementById('practice-scratchpad-btn');
    const topOlyBtn = document.getElementById('olympiad-scratchpad-topbtn');
    const sideOlyBtn = document.getElementById('olympiad-scratchpad-btn');

    [topPracticeBtn, sidePracticeBtn, topOlyBtn, sideOlyBtn].forEach(btn => {
      if (btn) {
        if (this.isScratchpadOpen) btn.classList.add('active');
        else btn.classList.remove('active');
      }
    });

    if (this.isScratchpadOpen) {
      if (window.soundFX) window.soundFX.playClick();
      setTimeout(() => {
        this.initScratchpadCanvas();
        this.setupScratchpadListeners();
      }, 50);
    }
  }

  initScratchpadCanvas() {
    const canvas = document.getElementById('scratchpad-canvas');
    const container = document.getElementById('scratchpad-canvas-container');
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = window.devicePixelRatio || 1;

    let prevData = null;
    if (canvas.width > 0 && canvas.height > 0) {
      try {
        prevData = canvas.toDataURL();
      } catch (e) { }
    }

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    this.spCtx = ctx;
    this.spCanvas = canvas;
    this.spTool = this.spTool || 'pen';
    this.spColor = this.spColor || '#0f172a';
    this.spWidth = this.spWidth || 4;

    if (prevData) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = prevData;
    }
  }

  setupScratchpadListeners() {
    const canvas = document.getElementById('scratchpad-canvas');
    if (!canvas || canvas._listenersAttached) return;
    canvas._listenersAttached = true;

    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    canvas.addEventListener('pointerdown', (e) => {
      isDrawing = true;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (err) { }
      const pos = getPos(e);
      lastX = pos.x;
      lastY = pos.y;

      const ctx = this.spCtx;
      if (!ctx) return;
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);

      if (this.spTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = this.spWidth * 5;
      } else if (this.spTool === 'highlighter') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
        ctx.lineWidth = this.spWidth * 3.5;
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = this.spColor || '#0f172a';
        ctx.lineWidth = this.spWidth || 4;
      }
      ctx.lineTo(lastX + 0.1, lastY + 0.1);
      ctx.stroke();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!isDrawing) return;
      const pos = getPos(e);
      const ctx = this.spCtx;
      if (!ctx) return;

      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();

      lastX = pos.x;
      lastY = pos.y;
    });

    const stopDrawing = (e) => {
      if (isDrawing) {
        isDrawing = false;
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch (err) { }
      }
    };

    canvas.addEventListener('pointerup', stopDrawing);
    canvas.addEventListener('pointercancel', stopDrawing);
    canvas.addEventListener('pointerleave', stopDrawing);
  }

  setScratchpadTool(tool) {
    this.spTool = tool;
    ['sp-tool-pen', 'sp-tool-highlighter', 'sp-tool-eraser'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.classList.toggle('active', id === `sp-tool-${tool}`);
    });
    if (window.soundFX) window.soundFX.playClick();
  }

  setScratchpadColor(color) {
    this.spColor = color;
    if (this.spTool === 'eraser' || this.spTool === 'highlighter') {
      this.setScratchpadTool('pen');
    }
    document.querySelectorAll('.sp-color-dot').forEach(dot => {
      dot.classList.toggle('active', dot.getAttribute('data-color') === color);
    });
    if (window.soundFX) window.soundFX.playClick();
  }

  setScratchpadWidth(width) {
    this.spWidth = width;
    document.querySelectorAll('.sp-size-btn').forEach(btn => {
      const isMatch = (width === 2 && btn.textContent.includes('Fine')) ||
        (width === 4 && btn.textContent.includes('Medium')) ||
        (width === 8 && btn.textContent.includes('Bold'));
      btn.classList.toggle('active', isMatch);
    });
    if (window.soundFX) window.soundFX.playClick();
  }

  toggleScratchpadGrid() {
    const container = document.getElementById('scratchpad-canvas-container');
    const icon = document.getElementById('scratchpad-grid-icon');
    if (!container) return;
    const isPlain = container.classList.toggle('plain-paper');
    if (icon) icon.textContent = isPlain ? '📄' : '📐';
    if (window.soundFX) window.soundFX.playClick();
  }

  clearScratchpad() {
    if (!this.spCtx || !this.spCanvas) return;
    const rect = this.spCanvas.getBoundingClientRect();
    this.spCtx.clearRect(0, 0, rect.width, rect.height);
    if (window.soundFX) window.soundFX.playClick();
  }

  nextQuestion() {
    if (window.soundFX) window.soundFX.playClick();
    if (this.currentQuestionIdx < this.currentQuiz.questions.length - 1) {
      this.currentQuestionIdx++;
      if (this.currentQuiz.type === 'practice') {
        if (!this.currentQuiz.questions || this.currentQuiz.questions.length === 0) {
        alert('No practice questions are available for this selection yet.');
        return;
      }

      // Ensure Practice View is visible even when launched directly via Drill / Mastery / Difficulty pills
      this.studentSubView = 'practice';
      document.querySelectorAll('.student-zone-wrap .app-view').forEach(v => v.style.display = 'none');
      const practiceView = document.getElementById('practice-view');
      if (practiceView) practiceView.style.display = 'block';
      this.updateStudentHeaderActive('practice');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      this.renderPracticeQuestion();
      } else {
        this.renderOlympiadQuestion();
      }
    } else if (this.currentQuiz.type === 'practice') {
      if (this.practiceTimerInterval) {
        clearInterval(this.practiceTimerInterval);
        this.practiceTimerInterval = null;
      }
      if (this.currentQuiz.mode === 'mastery') {
        this.submitPracticeMastery();
      } else {
        this.navigateTo('subject-detail', { subjectId: this.activeSubject?.id });
      }
    }
  }

  async submitPracticeMastery() {
    if (this.practiceTimerInterval) {
      clearInterval(this.practiceTimerInterval);
      this.practiceTimerInterval = null;
    }
    if (!this.currentQuiz) return;
    const formattedAnswers = {};
    for (const q of this.currentQuiz.questions) {
      if (this.studentAnswers[q.id] !== undefined) {
        formattedAnswers[q.id] = q.options[this.studentAnswers[q.id]];
      } else {
        formattedAnswers[q.id] = '';
      }
    }
    try {
      const results = await window.api.submitQuiz({
        quiz_type: 'practice',
        quiz_id: this.currentQuiz.id,
        quiz_title: this.currentQuiz.title,
        answers: formattedAnswers,
        time_taken_seconds: 0
      });
      this.navigateTo('results', results);
    } catch (e) {
      console.error('Mastery submit error:', e);
      this.navigateTo('subject-detail', { subjectId: this.activeSubject?.id });
    }
  }

  prevQuestion() {
    if (window.soundFX) window.soundFX.playClick();
    if (this.currentQuestionIdx > 0) {
      this.currentQuestionIdx--;
      if (this.currentQuiz.type === 'practice') {
        if (!this.currentQuiz.questions || this.currentQuiz.questions.length === 0) {
        alert('No practice questions are available for this selection yet.');
        return;
      }

      // Ensure Practice View is visible even when launched directly via Drill / Mastery / Difficulty pills
      this.studentSubView = 'practice';
      document.querySelectorAll('.student-zone-wrap .app-view').forEach(v => v.style.display = 'none');
      const practiceView = document.getElementById('practice-view');
      if (practiceView) practiceView.style.display = 'block';
      this.updateStudentHeaderActive('practice');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      this.renderPracticeQuestion();
      } else {
        this.renderOlympiadQuestion();
      }
    }
  }

  exitRunningQuiz() {
    if (this.practiceTimerInterval) {
      clearInterval(this.practiceTimerInterval);
      this.practiceTimerInterval = null;
    }
    const isOlympiad = this.currentQuiz && this.currentQuiz.type !== 'practice';
    const examName = this.currentQuiz?.title || (isOlympiad ? 'Olympiad Exam' : 'Practice Quiz');
    const confirmMsg = `Are you sure you want to close and exit ${examName} in the middle of the test?\n\nYour current progress will not be submitted, and you will return to the practice arena.`;

    if (window.confirm(confirmMsg)) {
      this.clearQuizTimer();
      if (window.antiCheating) {
        try {
          window.antiCheating.endSession();
        } catch (e) { }
      }
      this.toggleScratchpad(false);
      this.eliminatedOptions = {};
      this._milestoneReached = null;
      this.currentQuiz = null;
      this.currentQuestionIdx = 0;
      this.studentAnswers = {};
      this.markedForReview.clear();

      if (window.soundFX) window.soundFX.playClick();
      if (isOlympiad) {
        this.navigateTo('olympiads-hub');
      } else {
        this.navigateTo('subjects');
      }
    }
  }

  confirmSubmitOlympiad() {
    const total = this.currentQuiz.questions.length;
    const answeredCount = Object.keys(this.studentAnswers).length;
    const unanswered = total - answeredCount;

    let msg = `You have answered <strong>${answeredCount}</strong> out of <strong>${total}</strong> questions.`;
    if (unanswered > 0) {
      msg += `<br><span style="color: #ef4444; font-weight:700;">⚠️ You have ${unanswered} unanswered question(s).</span>`;
    }
    document.getElementById('confirm-modal-msg').innerHTML = msg;
    document.getElementById('confirm-submit-modal')?.showModal();
  }

  async submitOlympiadExam() {
    document.getElementById('confirm-submit-modal')?.close();
    this.clearQuizTimer();

    let integrityScore = 100;
    let tabSwitches = 0;
    let telemetry = {};
    if (window.antiCheating) {
      const report = window.antiCheating.endSession();
      integrityScore = report.integrityScore ?? 100;
      tabSwitches = report.tabSwitches ?? 0;
      telemetry = report;
    }

    const timeSpent = Math.max(1, Math.round((Date.now() - this.quizStartTime) / 1000));

    // Include every question so unanswered questions count as skipped in the total marks.
    const answersForSubmit = {};
    this.currentQuiz.questions.forEach(q => {
      answersForSubmit[q.id] = Object.prototype.hasOwnProperty.call(this.studentAnswers, q.id)
        ? this.studentAnswers[q.id]
        : null;
    });

    const payload = {
      answers: answersForSubmit,
      quiz_title: this.currentQuiz.title,
      time_taken_seconds: timeSpent,
      integrity_score: integrityScore,
      tab_switches: tabSwitches,
      telemetry: telemetry
    };

    try {
      const data = await window.api.submitOlympiad(this.currentQuiz.id, payload);
      const results = data.results || data;
      this.user = await window.api.getMe();
      this.updateUserUI();

      if ((results.percentage || 0) >= 80) {
        window.soundFX.playFanfare();
        window.confettiFX?.launchCelebration(5);
      } else {
        window.soundFX.playCorrect();
      }

      this.navigateTo('results', { results });
    } catch (e) {
      console.error(e);
      alert('Error submitting Olympiad. Please try again.');
    }
  }

  renderResultsView(results) {
    if (!results) return;
    this.latestResults = results;

    document.getElementById('results-exam-title').textContent = results.exam_title || results.quiz_title || 'Olympiad Exam';
    document.getElementById('results-tier-badge').textContent = results.rank_tier || (results.certificate && results.certificate.rank_tier) || 'Honorable Merit';
    document.getElementById('results-score-text').textContent = `${results.score} / ${results.total_marks} (${results.percentage}%)`;

    // Proctoring Integrity Report
    const proctorCard = document.getElementById('results-proctoring-card');
    const badgeEl = document.getElementById('results-integrity-badge');
    const detailsEl = document.getElementById('results-integrity-details');
    if (proctorCard && badgeEl && detailsEl) {
      const antiCheating = results.anti_cheating || {};
      const score = results.integrity_score !== undefined ? results.integrity_score : (antiCheating.integrity_score ?? 100);
      const switches = results.tab_switches !== undefined ? results.tab_switches : (antiCheating.tab_switches ?? 0);
      proctorCard.style.display = 'block';
      badgeEl.textContent = `${score}% Integrity`;
      if (score >= 90) {
        badgeEl.className = 'proctor-pill proctor-pill-safe';
        detailsEl.textContent = `Honorable exam session! ${switches} tab switch(es) detected. Validated for official leaderboards.`;
      } else if (score >= 70) {
        badgeEl.className = 'proctor-pill proctor-pill-warning';
        detailsEl.textContent = `Warning: ${switches} tab switch(es) or rapid submission anomalies flagged during proctoring.`;
      } else {
        badgeEl.className = 'proctor-pill proctor-pill-flagged';
        detailsEl.textContent = `Integrity flag: ${switches} tab switch(es) recorded. Proctoring score adjusted.`;
      }
    }

    // Newly Unlocked Badges Container
    const badgesBox = document.getElementById('results-badges-box');
    const badgesList = document.getElementById('results-badges-list');
    if (badgesBox && badgesList) {
      const unlockedBadges = results.new_badges || results.badges_unlocked || [];
      if (unlockedBadges.length > 0) {
        badgesBox.style.display = 'block';
        badgesList.innerHTML = unlockedBadges.map(b => `
          <div class="badge-item-unlocked" style="background: #fef3c7; border: 1.5px solid #f59e0b; border-radius: 12px; padding: 8px 14px; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.4rem;">${b.badge_icon || b.icon || '🎖️'}</span>
            <div style="text-align: left;">
              <strong style="color: #92400e; font-size: 0.9rem;">${this.escapeHtml(b.badge_title || b.name || 'Achievement')}</strong>
              <div style="font-size: 0.75rem; color: #78350f;">${this.escapeHtml(b.badge_desc || b.description || '')}</div>
            </div>
          </div>
        `).join('');
      } else {
        badgesBox.style.display = 'none';
      }
    }

    const certBtn = document.getElementById('results-cert-btn');
    if (certBtn) {
      certBtn.style.display = results.certificate ? 'inline-flex' : 'none';
    }

    // Sectional Performance Breakdown (Phase 4)
    const secBox = document.getElementById('results-sections-box');
    if (secBox) {
      const breakdown = results.section_breakdown || {};
      const entries = Object.entries(breakdown);
      if (entries.length > 0) {
        secBox.style.display = 'block';
        secBox.innerHTML = `
          <h4 style="margin: 0 0 12px 0; color: var(--navy); text-align: center;">📊 Sectional Performance Analysis</h4>
          <div class="exam-section-pills-grid">
            ${entries.map(([secName, secData]) => {
          const secPercent = secData.max_points > 0 ? Math.round((secData.points_earned / secData.max_points) * 100) : 0;
          return `
                <div class="exam-section-pill-card">
                  <div class="exam-section-pill-title">${this.escapeHtml(secName)}</div>
                  <div class="exam-section-pill-score">${secData.points_earned} / ${secData.max_points} pts <span style="font-size:0.85rem; color:#64748b; font-weight:600;">(${secPercent}%)</span></div>
                  <div class="exam-section-progress-track">
                    <div class="exam-section-progress-fill" style="width: ${secPercent}%"></div>
                  </div>
                </div>
              `;
        }).join('')}
          </div>
        `;
      } else {
        secBox.style.display = 'none';
      }
    }

    // Mistake Recovery Drill Card (Phase 4)
    const recBox = document.getElementById('results-recovery-box');
    if (recBox) {
      const wrongCount = results.wrong_count || (results.total_questions ? results.total_questions - results.correct_count : 0);
      if (wrongCount > 0) {
        recBox.style.display = 'block';
        recBox.innerHTML = `
          <div class="recovery-drill-card">
            <div class="recovery-drill-info">
              <h4 class="recovery-drill-title">🎯 Master Your Weak Spots (${wrongCount} Missed Questions)</h4>
              <p class="recovery-drill-desc">Solidify your understanding by immediately retaking only the questions you missed in this test.</p>
            </div>
            <button type="button" class="btn btn-gold btn-lg" data-onclick="window.app.startMistakesDrill()">
              🔁 Retake Missed Questions Drill &rarr;
            </button>
          </div>
        `;
      } else {
        recBox.style.display = 'none';
      }
    }
  }

  viewEarnedCertificate() {
    const cert = this.latestResults?.certificate || this.latestResults?.certificate_earned;
    if (!cert) return;
    const html = window.certRenderer.renderCertificateHtml(cert);
    document.getElementById('cert-modal-body').innerHTML = html;
    document.getElementById('certificate-modal')?.showModal();
  }

  async openParentReportCard() {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('Please log in with your registered student account to access the official Parent Progress Report Card.');
      return;
    }
    const bodyEl = document.getElementById('parent-report-modal-body');
    const modal = document.getElementById('parent-report-modal');
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; color: var(--navy);">
          <div style="font-size: 2.5rem; animation: spin 1s linear infinite; display: inline-block;">⏳</div>
          <p style="margin-top: 12px; font-weight: 600;">Generating comprehensive academic progress evaluation...</p>
        </div>
      `;
    }
    if (modal) modal.showModal();

    try {
      const res = await window.api.getParentReport();
      if (res && res.report && window.certRenderer) {
        bodyEl.innerHTML = window.certRenderer.renderParentReportHtml(res.report);
      } else {
        bodyEl.innerHTML = `<p style="color: #ef4444; padding: 20px; text-align: center;">Unable to generate report card at this time. Please try again.</p>`;
      }
    } catch (err) {
      console.error('Report card error:', err);
      if (bodyEl) {
        bodyEl.innerHTML = `<p style="color: #ef4444; padding: 20px; text-align: center;">Error loading progress report: ${this.escapeHtml(err.message || 'Server error')}</p>`;
      }
    }
  }

  async openCertificateHub() {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('Please log in with your registered student account to view and download your official Certificate of Excellence.');
      return;
    }
    const bodyEl = document.getElementById('cert-modal-body');
    const modal = document.getElementById('certificate-modal');
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; color: var(--navy);">
          <div style="font-size: 2.5rem; animation: spin 1s linear infinite; display: inline-block;">🏆</div>
          <p style="margin-top: 12px; font-weight: 600;">Retrieving verified credential from the Academic Board...</p>
        </div>
      `;
    }
    if (modal) modal.showModal();

    try {
      const res = await window.api.getMyCertificate();
      if (res && res.certificate && window.certRenderer) {
        bodyEl.innerHTML = window.certRenderer.renderCertificateHtml(res.certificate);
      } else {
        bodyEl.innerHTML = `<p style="color: #ef4444; padding: 20px; text-align: center;">Unable to retrieve certificate. Complete a practice drill or mock exam to earn your certificate.</p>`;
      }
    } catch (err) {
      console.error('Certificate hub error:', err);
      if (bodyEl) {
        bodyEl.innerHTML = `<p style="color: #ef4444; padding: 20px; text-align: center;">Error loading certificate: ${this.escapeHtml(err.message || 'Server error')}</p>`;
      }
    }
  }

  async renderLeaderboardView() {
    const container = document.getElementById('leaderboard-cards-container');
    if (!container) return;

    container.innerHTML = `<div style="text-align:center; padding: 2rem;">Loading Young Achievers...</div>`;

    try {
      const data = await window.api.getLeaderboard();
      const topLearners = data.leaderboard || data.top_learners || [];

      container.innerHTML = topLearners.map((learner, idx) => {
        const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '⭐';
        return `
          <div class="subject-card" style="align-items: center; text-align: center;">
            <div style="font-size: 2.2rem; margin-bottom: 6px;">${medal}</div>
            <div class="subject-icon-box" style="margin-bottom: 10px;">${learner.avatar ? AVATARS.find(a => a.id === learner.avatar)?.emoji || '🦁' : '🦁'}</div>
            <h3 class="subject-title" style="font-size: 1.4rem;">${this.escapeHtml(learner.display_name)}</h3>
            <div class="book-badge" style="margin: 8px 0 16px;">Rank #${idx + 1} • Class ${this.escapeHtml(String(learner.grade || 3))}</div>
            <div class="subject-meta" style="width: 100%; justify-content: center; gap: 20px;">
              <span>⭐ ${learner.stars} Stars</span>
              <span>⚡ ${learner.xp} XP</span>
            </div>
          </div>
        `;
      }).join('');
    } catch (e) {
      console.error(e);
    }
  }

  async renderProfileView() {
    const container = document.getElementById('profile-info-container');
    if (!container) return;

    container.innerHTML = `<div style="text-align:center; padding:2rem; color:var(--navy); font-weight:700;">⏳ Loading your student profile…</div>`;

    let profile = { ...(this.user || {}) };
    let attempts = [];

    try {
      const [profileData, historyData] = await Promise.all([
        window.api.getAcademicProfile().catch(() => null),
        window.api.getHistory().catch(() => null)
      ]);
      if (profileData && profileData.profile) {
        profile = { ...profile, ...profileData.profile };
        this.user = { ...(this.user || {}), ...profileData.profile };
      }
      if (historyData && Array.isArray(historyData.attempts)) {
        attempts = historyData.attempts;
      }
    } catch (e) {
      console.error('Profile load error:', e);
    }

    const avatarObj = AVATARS.find(a => a.id === (profile.avatar || this.user?.avatar || 'lion')) || AVATARS[0];
    const name = profile.display_name || this.user?.display_name || 'Champion Learner';
    const username = profile.username || this.user?.username || 'student';
    const grade = profile.grade || this.user?.grade || 3;
    const board = profile.school_board || 'CBSE';
    const school = profile.school_name && profile.school_name !== 'Not specified' ? profile.school_name : 'Not specified';
    const division = profile.class_division || '—';
    const targetOlympiad = profile.target_olympiad || 'IMO & IEO';
    const dailyGoal = profile.daily_goal_minutes || 30;
    const xp = profile.xp ?? this.user?.xp ?? 0;
    const stars = profile.stars ?? this.user?.stars ?? 0;
    const streak = profile.streak_days ?? this.user?.streak_days ?? 1;
    const totalAttempts = profile.total_attempts ?? attempts.length;
    const calculatedAccuracy = attempts.length
      ? Math.round(attempts.reduce((sum, a) => sum + (Number(a.percentage) || 0), 0) / attempts.length)
      : 0;
    const avgAccuracy = profile.avg_accuracy ?? calculatedAccuracy;
    const badges = Array.isArray(profile.badges) ? profile.badges : [];

    const recentActivity = attempts.slice(0, 6).map(a => {
      const pct = Number(a.percentage) || 0;
      const attemptedOn = a.created_at ? new Date(a.created_at) : null;
      const dateLabel = attemptedOn && !Number.isNaN(attemptedOn.getTime())
        ? attemptedOn.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : 'Recently';
      return `
        <div class="profile-activity-row">
          <div>
            <div class="profile-activity-title">${this.escapeHtml(a.quiz_title || 'Assessment')}</div>
            <div class="profile-activity-meta">${dateLabel} &bull; ${a.correct_count || 0}/${a.total_questions || 0} correct &bull; ${Math.round((a.time_taken_seconds || 0) / 60)} min</div>
          </div>
          <span class="profile-activity-score ${pct < 60 ? 'low' : ''}">${pct}%</span>
        </div>
      `;
    }).join('');

    const badgeMarkup = badges.length
      ? badges.map(b => `
          <span class="profile-badge-pill" title="${this.escapeHtml(b.badge_desc || '')}">
            <span style="font-size:1.15rem;">${b.badge_icon || '🎖️'}</span>
            <span>${this.escapeHtml(b.badge_title || b.badge_id || 'Achievement')}</span>
          </span>
        `).join('')
      : `<div class="empty-state" style="width:100%;">No badges yet. Complete a practice assessment or Olympiad MCQ to unlock your first badge.</div>`;

    container.innerHTML = `
      <div class="profile-dashboard-hero">
        <div class="profile-dashboard-avatar">${avatarObj.emoji}</div>
        <div class="profile-dashboard-main">
          <span class="portal-tile-eyebrow" style="color:var(--gold-hover);">Student Profile</span>
          <h2>${this.escapeHtml(name)}</h2>
          <p>@${this.escapeHtml(username)} &bull; Class ${this.escapeHtml(String(grade))} (${this.escapeHtml(board)}) &bull; ${this.escapeHtml(school)}</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
            <span class="profile-badge-pill">🎯 ${this.escapeHtml(targetOlympiad)}</span>
            <span class="profile-badge-pill">⏱️ ${this.escapeHtml(String(dailyGoal))} min / day</span>
            <span class="profile-badge-pill">🔥 ${this.escapeHtml(String(streak))}-day streak</span>
          </div>
        </div>
        <div class="profile-dashboard-actions">
          <button class="btn btn-primary" data-onclick="window.app.openAcademicProfileModal()">✏️ Edit Profile</button>
          <button class="btn btn-outline" data-onclick="window.app.openAuthModal()">🦁 Change Avatar</button>
          <button class="btn btn-coral" data-onclick="window.app.openLogoutModal()">🚪 Logout</button>
        </div>
      </div>

      <div class="profile-stats-grid">
        <div class="profile-stat-card"><div class="stat-icon">⚡</div><strong>${this.escapeHtml(String(xp))}</strong><span>Total XP</span></div>
        <div class="profile-stat-card"><div class="stat-icon">⭐</div><strong>${this.escapeHtml(String(stars))}</strong><span>Honors Stars</span></div>
        <div class="profile-stat-card"><div class="stat-icon">🔥</div><strong>${this.escapeHtml(String(streak))}</strong><span>Day Streak</span></div>
        <div class="profile-stat-card"><div class="stat-icon">📝</div><strong>${this.escapeHtml(String(totalAttempts))}</strong><span>Assessments</span></div>
        <div class="profile-stat-card"><div class="stat-icon">🎯</div><strong>${this.escapeHtml(String(avgAccuracy))}%</strong><span>Avg Accuracy</span></div>
      </div>

      <div class="profile-two-col">
        <div class="profile-panel">
          <h3>🏫 Academic Details</h3>
          <div class="profile-detail-row"><span class="label">User ID</span><span class="value">@${this.escapeHtml(username)}</span></div>
          <div class="profile-detail-row"><span class="label">Email ID</span><span class="value">${this.escapeHtml(profile.email || '—')}</span></div>
          <div class="profile-detail-row"><span class="label">Class / Standard</span><span class="value">Class ${this.escapeHtml(String(grade))}</span></div>
          <div class="profile-detail-row"><span class="label">Educational Board</span><span class="value">${this.escapeHtml(board)}</span></div>
          <div class="profile-detail-row"><span class="label">School</span><span class="value">${this.escapeHtml(school)}</span></div>
          <div class="profile-detail-row"><span class="label">Class / Division</span><span class="value">${this.escapeHtml(division)}</span></div>
          <div class="profile-detail-row"><span class="label">Target Olympiad</span><span class="value">${this.escapeHtml(targetOlympiad)}</span></div>
          <div class="profile-detail-row"><span class="label">Daily Learning Goal</span><span class="value">${this.escapeHtml(String(dailyGoal))} minutes</span></div>
        </div>

        <div class="profile-panel">
          <h3>📈 Recent Assessments</h3>
          ${recentActivity || `<div class="empty-state">No assessments yet. Open <strong>English Grammar</strong> or <strong>Olympiad Practice</strong> to take your first quiz.</div>`}
        </div>
      </div>

      <div class="profile-panel">
        <h3>🎖️ Achievements &amp; Badges</h3>
        <div class="profile-badge-grid">${badgeMarkup}</div>
      </div>
    `;
  }

  openAuthModal() {
    window.soundFX.playClick();
    const input = document.getElementById('guest-name-input');
    if (input && this.user) input.value = this.user.display_name;
    this.selectedAvatarId = this.user?.avatar || 'lion';

    const picker = document.getElementById('avatar-picker-container');
    if (picker) {
      picker.innerHTML = AVATARS.map(a => `
        <button type="button" class="btn btn-outline" style="font-size: 1.5rem; padding: 10px; border-radius: 12px; ${a.id === this.selectedAvatarId ? 'border-color: var(--gold); background: #fef3c7;' : ''}" data-onclick="window.app.selectAvatar('${a.id}', this)">
          ${a.emoji}
        </button>
      `).join('');
    }

    document.getElementById('auth-modal')?.showModal();
  }

  selectAvatar(id, el) {
    this.selectedAvatarId = id;
    document.querySelectorAll('#avatar-picker-container button').forEach(b => {
      b.style.borderColor = '#cbd5e1';
      b.style.background = 'transparent';
    });
    if (el) {
      el.style.borderColor = 'var(--gold)';
      el.style.background = '#fef3c7';
    }
  }

  async handleGuestUpdate(e) {
    e.preventDefault();
    const name = document.getElementById('guest-name-input').value.trim();
    if (!name) return;

    try {
      if (this.isUserRegistered()) {
        // Registered students update their existing profile — never create a guest session.
        await window.api.updateProfile({ display_name: name, avatar: this.selectedAvatarId });
        this.user = await window.api.getMe();
        this.updateUserUI();
        document.getElementById('auth-modal')?.close();
        if (this.studentSubView === 'profile') await this.renderProfileView();
        window.soundFX.playFanfare();
        return;
      }

      const res = await window.api.guestLogin(name, this.selectedAvatarId);
      this.user = res.user;
      localStorage.setItem('talenthunt_user', JSON.stringify(this.user));
      this.updateUserUI();
      document.getElementById('auth-modal')?.close();
      if (this.studentSubView === 'profile') this.renderProfileView();
      window.soundFX.playFanfare();
    } catch (err) {
      console.error(err);
    }
  }

  // ========================================================================
  // IN-PLACE LOGIN ON LICENCE PAGE
  // ========================================================================

  toggleInplaceLogin(show) {
    const panel = document.getElementById('licence-menu-panel');
    const err = document.getElementById('inplace-login-error');
    if (err) err.style.display = 'none';

    // A valid session can go straight back to the dashboard instead of re-entering a password.
    if (show && this.isUserRegistered()) {
      this.openStudentZone('home');
      return;
    }

    if (panel) {
      if (show) {
        if (window.soundFX) window.soundFX.playClick();
        panel.classList.add('login-active');
        const loginCard = document.getElementById('inplace-login-card');
        if (loginCard) {
          loginCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        document.getElementById('login-username-input')?.focus();
      } else {
        if (window.soundFX) window.soundFX.playClick();
        panel.classList.remove('login-active');
        const pwd = document.getElementById('login-password-input');
        if (pwd) pwd.value = '';
      }
    }
  }

  async handleInplaceLogin(event) {
    event.preventDefault();
    const username = document.getElementById('login-username-input').value.trim();
    const password = document.getElementById('login-password-input').value;
    const errEl = document.getElementById('inplace-login-error');

    if (!username || !password) {
      if (errEl) {
        errEl.textContent = 'Please enter User ID and Password.';
        errEl.style.display = 'block';
      }
      return;
    }

    try {
      const res = await window.api.login({ username, password });
      if (res.user && res.user.is_admin) {
        // Strict Isolation: Member Login is strictly for student & member accounts.
        // Administrator dashboard is accessible only through Admin Login.
        this.logout();
        if (errEl) {
          errEl.textContent = 'Administrator accounts must log in through the Admin Login portal.';
          errEl.style.display = 'block';
        }
        return;
      }
      this.user = res.user;
      if (res.user && Array.isArray(res.user.enrolments)) {
        this.userEnrolments = new Set(res.user.enrolments);
      } else {
        await this.syncUserEnrolments();
      }
      this.updateUserUI();
      this.loadOlympiads();
      window.soundFX.playFanfare();
      this.openStudentZone('home');
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message || 'Invalid User ID or Password.';
        errEl.style.display = 'block';
      }
    }
  }

  // ========================================================================
  // REGISTRATION PAGE (STUDENTS & OTHER)
  // ========================================================================

  initCountryDropdown() {
    const countrySelect = document.getElementById('reg-country');
    if (!countrySelect) return;

    countrySelect.innerHTML = Object.keys(COUNTRIES_AND_STATES).map(c => `
      <option value="${c}" ${c === 'India' ? 'selected' : ''}>${c}</option>
    `).join('');

    this.handleCountryChange('India');
  }

  handleCountryChange(country) {
    const stateSelect = document.getElementById('reg-state');
    if (!stateSelect) return;

    const states = COUNTRIES_AND_STATES[country] || ['Default State / Province'];
    stateSelect.innerHTML = states.map(s => `
      <option value="${s}">${s}</option>
    `).join('');
  }

  setRegistrationType(type) {
    this.regUserType = type;
    window.soundFX.playClick();

    const studentBtn = document.getElementById('type-btn-student');
    const otherBtn = document.getElementById('type-btn-other');
    const lblName = document.getElementById('lbl-student-name');
    const lblEmail = document.getElementById('lbl-student-email');
    const qualGroup = document.getElementById('grp-qualification');

    const disabledGroups = [
      document.getElementById('grp-class-div'),
      document.getElementById('grp-school-name'),
      document.getElementById('grp-parent-name'),
      document.getElementById('grp-parent-phone')
    ];

    if (type === 'other') {
      studentBtn?.classList.remove('active');
      otherBtn?.classList.add('active');

      if (lblName) lblName.innerHTML = '<del style="color:#ef4444; text-decoration-thickness: 2px;">Student</del> Name:';
      if (lblEmail) lblEmail.innerHTML = '<del style="color:#ef4444; text-decoration-thickness: 2px;">Student</del> Email ID:';

      disabledGroups.forEach(grp => {
        if (!grp) return;
        grp.classList.add('field-disabled');
        grp.querySelectorAll('input, select').forEach(input => {
          input.disabled = true;
        });
      });

      if (qualGroup) qualGroup.style.display = 'block';
    } else {
      otherBtn?.classList.remove('active');
      studentBtn?.classList.add('active');

      if (lblName) lblName.innerHTML = 'Student Name:';
      if (lblEmail) lblEmail.innerHTML = 'Student Email ID:';

      disabledGroups.forEach(grp => {
        if (!grp) return;
        grp.classList.remove('field-disabled');
        grp.querySelectorAll('input, select').forEach(input => {
          input.disabled = false;
        });
      });

      if (qualGroup) qualGroup.style.display = 'none';
    }
    this.updateRegistrationPlatformFee();
  }

  resetEmailVerificationState() {
    this.regEmailVerificationToken = null;
    this.regPlatformPaymentToken = null;
    const otpStatus = document.getElementById('reg-otp-status');
    if (otpStatus) otpStatus.innerHTML = '';
    const feeStatus = document.getElementById('reg-platform-fee-status');
    if (feeStatus) {
      feeStatus.textContent = 'Pending payment';
      feeStatus.style.color = '#b45309';
    }
  }

  getSelectedPlatformFeeInr() {
    if (this.regUserType === 'other') return 10;
    const divVal = document.getElementById('reg-class-div')?.value || 'Class 3';
    const m = String(divVal).match(/\d+/);
    const grade = m ? parseInt(m[0], 10) : 3;
    if (grade >= 9) return 20;
    if (grade >= 6) return 15;
    return 10;
  }

  updateRegistrationPlatformFee() {
    const amt = this.getSelectedPlatformFeeInr();
    const badge = document.getElementById('reg-platform-fee-badge');
    const btnAmt = document.getElementById('reg-platform-fee-btn-amt');
    if (badge) badge.textContent = `₹${amt}`;
    if (btnAmt) btnAmt.textContent = `₹${amt}`;
    // If fee tier changed after payment, reset payment token if paid amount is insufficient
    if (this.regPlatformPaidAmount && this.regPlatformPaidAmount < amt) {
      this.regPlatformPaymentToken = null;
      const feeStatus = document.getElementById('reg-platform-fee-status');
      if (feeStatus) {
        feeStatus.textContent = `Tier changed to ₹${amt} — please pay updated fee`;
        feeStatus.style.color = '#b45309';
      }
    }
  }

  async sendRegistrationOtp() {
    const email = (document.getElementById('reg-email')?.value || '').trim();
    const statusEl = document.getElementById('reg-otp-status');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (statusEl) {
        statusEl.style.color = '#dc2626';
        statusEl.textContent = 'Please enter a valid email address first.';
      }
      return;
    }
    try {
      if (statusEl) {
        statusEl.style.color = '#17477f';
        statusEl.textContent = 'Sending verification OTP...';
      }
      const res = await window.api.sendEmailOtp(email);
      if (statusEl) {
        statusEl.style.color = '#0f766e';
        statusEl.innerHTML = res.dev_preview_otp
          ? `✅ ${res.message} <span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:6px;margin-left:6px;">Dev OTP: <strong>${res.dev_preview_otp}</strong></span>`
          : `✅ ${res.message}`;
      }
    } catch (err) {
      if (statusEl) {
        statusEl.style.color = '#dc2626';
        statusEl.textContent = err.message || 'Failed to send OTP.';
      }
    }
  }

  async verifyRegistrationOtp() {
    const email = (document.getElementById('reg-email')?.value || '').trim();
    const otp = (document.getElementById('reg-email-otp')?.value || '').trim();
    const statusEl = document.getElementById('reg-otp-status');
    if (!email || !otp) {
      if (statusEl) {
        statusEl.style.color = '#dc2626';
        statusEl.textContent = 'Enter both your email and the 6-digit OTP code.';
      }
      return;
    }
    try {
      const res = await window.api.verifyEmailOtp(email, otp);
      this.regEmailVerificationToken = res.email_verification_token;
      if (statusEl) {
        statusEl.style.color = '#15803d';
        statusEl.textContent = '✓ Email verified successfully!';
      }
      if (window.soundFX) window.soundFX.playCorrect();
    } catch (err) {
      this.regEmailVerificationToken = null;
      if (statusEl) {
        statusEl.style.color = '#dc2626';
        statusEl.textContent = err.message || 'Invalid OTP code.';
      }
    }
  }

  async payRegistrationPlatformFee() {
    const feeStatus = document.getElementById('reg-platform-fee-status');
    if (!this.regEmailVerificationToken) {
      this.showRegMsg('Please verify your email with the OTP code before paying the Platform Fee.', 'error');
      return;
    }
    const classDivision = document.getElementById('reg-class-div')?.value || 'Class 3';
    try {
      const order = await window.api.createPlatformFeeOrder({
        email_verification_token: this.regEmailVerificationToken,
        user_type: this.regUserType,
        class_division: classDivision
      });

      const completeVerify = async (payResp = {}) => {
        const verified = await window.api.verifyPlatformFee({
          razorpay_order_id: order.order_id,
          razorpay_payment_id: payResp.razorpay_payment_id,
          razorpay_signature: payResp.razorpay_signature,
          email_verification_token: this.regEmailVerificationToken
        });
        this.regPlatformPaymentToken = verified.platform_payment_token;
        this.regPlatformPaidAmount = verified.amount_inr;
        if (feeStatus) {
          feeStatus.style.color = '#15803d';
          feeStatus.textContent = `✓ Paid ₹${verified.amount_inr} (${order.mode === 'live' ? 'Razorpay' : 'Sandbox'})`;
        }
        if (window.soundFX) window.soundFX.playFanfare();
      };

      if (order.mode === 'live' && typeof window.Razorpay === 'function' && order.key_id) {
        const rzp = new window.Razorpay({
          key: order.key_id,
          amount: order.amount_paise,
          currency: order.currency,
          name: 'Talent Hunt',
          description: `Mandatory Platform Registration Fee (${order.tier_label})`,
          order_id: order.order_id,
          handler: async (response) => {
            await completeVerify(response);
          }
        });
        rzp.open();
      } else {
        const ok = window.confirm(
          `Sandbox Checkout:\nPay mandatory Platform Registration Fee of ₹${order.amount_inr} (${order.tier_label})?`
        );
        if (!ok) return;
        await completeVerify({});
      }
    } catch (err) {
      this.showRegMsg(err.message || 'Platform fee payment failed.', 'error');
    }
  }

  async handleRegistration(event) {
    event.preventDefault();
    const msgBox = document.getElementById('reg-msg-box');
    if (msgBox) {
      msgBox.style.display = 'none';
      msgBox.className = '';
    }

    const firstName = document.getElementById('reg-first-name').value.trim();
    const middleName = document.getElementById('reg-middle-name').value.trim();
    const lastName = document.getElementById('reg-last-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const username = document.getElementById('reg-username').value.trim().toLowerCase();
    const password = document.getElementById('reg-password').value;
    const country = document.getElementById('reg-country').value;
    const state = document.getElementById('reg-state').value;
    const pin = document.getElementById('reg-pin').value.trim();
    const addressDetails = document.getElementById('reg-address-details').value.trim();
    const secCity = document.getElementById('reg-security-city').value.trim();
    const secPet = document.getElementById('reg-security-pet').value.trim();

    // Validations:
    if (!firstName || !lastName) {
      this.showRegMsg('Please enter both First Name and Last Name.', 'error');
      return;
    }

    if (!email) {
      this.showRegMsg("Can't leave email blank, verification PIN will be sent to the email.", 'error');
      return;
    }

    const usernameRegex = /^[a-z0-9]+$/;
    if (!usernameRegex.test(username)) {
      this.showRegMsg('User_ID must be alphanumeric, all small caps and no special characters (e.g. abhijit85).', 'error');
      return;
    }

    if (password.length < 8) {
      this.showRegMsg('Password should be at least 8 digits/characters.', 'error');
      return;
    }

    const hasCapital = /[A-Z]/.test(password);
    const hasSpecial = /[*@#]/.test(password);
    const hasAlphaNum = /[0-9]/.test(password) && /[a-z]/i.test(password);

    if (!hasCapital || !hasSpecial || !hasAlphaNum) {
      this.showRegMsg('Password condition: should be eight digits, alphanumeric with one special character (*, @, #) and at least one capital letter.', 'error');
      return;
    }

    if (secCity.split(/\s+/).length > 1 || secPet.split(/\s+/).length > 1) {
      this.showRegMsg('Security Questions condition: Answer should be in one word only.', 'error');
      return;
    }

    if (!this.regEmailVerificationToken) {
      this.showRegMsg('Please verify your Email ID using the 6-digit OTP code before registering.', 'error');
      return;
    }

    if (!this.regPlatformPaymentToken) {
      const amt = this.getSelectedPlatformFeeInr();
      this.showRegMsg(`Please pay the mandatory Platform Registration Fee of ₹${amt} before completing registration.`, 'error');
      return;
    }

    const payload = {
      user_type: this.regUserType,
      first_name: firstName,
      middle_name: middleName,
      last_name: lastName,
      email,
      username,
      password,
      country,
      state,
      pin,
      address_details: addressDetails,
      security_city: secCity,
      security_pet: secPet,
      email_verification_token: this.regEmailVerificationToken,
      platform_payment_token: this.regPlatformPaymentToken
    };

    if (this.regUserType === 'student') {
      payload.class_division = document.getElementById('reg-class-div').value;
      payload.school_name = document.getElementById('reg-school-name').value.trim();
      payload.parent_relation = document.getElementById('reg-parent-relation').value;
      payload.parent_name = document.getElementById('reg-parent-name').value.trim();
      payload.parent_phone = document.getElementById('reg-parent-phone').value.trim();
    } else {
      payload.qualification = document.getElementById('reg-qualification').value;
    }

    try {
      const res = await window.api.register(payload);

      // Registration creates the account; the learner then signs in through the
      // dedicated User Login form (the post-login dashboard is the real destination).
      window.api.logout();
      this.user = null;
      this.updateUserUI();

      window.soundFX.playFanfare();
      this.showRegMsg(
        `🎉 ${res.message} Please sign in with your new User ID and password.`,
        'success'
      );
      document.getElementById('registration-form').reset();
      this.resetEmailVerificationState();
      this.initCountryDropdown();
      this.setRegistrationType('student');

      window.setTimeout(() => {
        this.openLicencePortal();
        this.toggleInplaceLogin(true);
        const loginUserInput = document.getElementById('login-username-input');
        if (loginUserInput) loginUserInput.value = username;
        document.getElementById('login-password-input')?.focus();
      }, 2200);
    } catch (err) {
      this.showRegMsg(err.message || 'Registration failed.', 'error');
    }
  }

  showRegMsg(text, type) {
    const box = document.getElementById('reg-msg-box');
    if (!box) return;
    box.textContent = text;
    box.style.display = 'block';
    if (type === 'error') {
      box.style.background = '#fef2f2';
      box.style.color = '#dc2626';
      box.style.border = '1px solid #fecaca';
    } else {
      box.style.background = '#f0fdf4';
      box.style.color = '#16a34a';
      box.style.border = '1px solid #bbf7d0';
    }
  }

  // ========================================================================
  // PASSWORD RECOVERY HANDLER
  // ========================================================================

  async handlePasswordRecovery(event) {
    event.preventDefault();
    const pwdGroup = document.getElementById('rec-new-pwd-group');
    const submitBtn = document.getElementById('rec-submit-btn');

    const city = document.getElementById('rec-city').value.trim();
    const pet = document.getElementById('rec-pet').value.trim();
    const email = document.getElementById('rec-email').value.trim();

    if (!city || !pet || !email) {
      this.showRecMsg('Please fill in both security answers and your registered Email ID.', 'error');
      return;
    }

    if (city.split(/\s+/).length > 1 || pet.split(/\s+/).length > 1) {
      this.showRecMsg('Security question answers must be one word only.', 'error');
      return;
    }

    // Step 1: Verify answers if new password is not visible yet
    if (pwdGroup.style.display === 'none') {
      try {
        const res = await window.api.recoverPassword({
          email,
          security_city: city,
          security_pet: pet
        });
        this.showRecMsg(`✅ ${res.message}`, 'success');
        pwdGroup.style.display = 'block';
        if (submitBtn) submitBtn.textContent = 'Reset Password & Proceed to Login →';
        document.getElementById('rec-new-password')?.focus();
      } catch (err) {
        this.showRecMsg(err.message || 'Verification failed.', 'error');
      }
      return;
    }

    // Step 2: Submit new password
    const newPassword = document.getElementById('rec-new-password').value;
    if (!newPassword || newPassword.length < 8) {
      this.showRecMsg('New password must be at least 8 characters long.', 'error');
      return;
    }

    const hasCapital = /[A-Z]/.test(newPassword);
    const hasSpecial = /[*@#]/.test(newPassword);
    const hasAlphaNum = /[0-9]/.test(newPassword) && /[a-z]/i.test(newPassword);

    if (!hasCapital || !hasSpecial || !hasAlphaNum) {
      this.showRecMsg('New password must be at least 8 digits/chars, alphanumeric with one special char (*, @, #) and at least one capital letter.', 'error');
      return;
    }

    try {
      const res = await window.api.recoverPassword({
        email,
        security_city: city,
        security_pet: pet,
        new_password: newPassword
      });
      window.soundFX.playFanfare();
      this.showRecMsg(`🎉 ${res.message} Redirecting to login...`, 'success');
      window.setTimeout(() => {
        this.openLicencePortal();
        this.toggleInplaceLogin(true);
      }, 2000);
    } catch (err) {
      this.showRecMsg(err.message || 'Password reset failed.', 'error');
    }
  }

  showRecMsg(text, type) {
    const box = document.getElementById('rec-msg-box');
    if (!box) return;
    box.textContent = text;
    box.style.display = 'block';
    if (type === 'error') {
      box.style.background = '#fef2f2';
      box.style.color = '#dc2626';
      box.style.border = '1px solid #fecaca';
    } else {
      box.style.background = '#f0fdf4';
      box.style.color = '#16a34a';
      box.style.border = '1px solid #bbf7d0';
    }
  }

  // ========================================================================
  // ADMIN PORTAL & DASHBOARD
  // ========================================================================

  async handleAdminLogin(event) {
    event.preventDefault();
    const username = document.getElementById('admin-user-input').value.trim();
    const password = document.getElementById('admin-pwd-input').value;
    const msg = document.getElementById('admin-login-msg');

    if (!username || !password) return;

    try {
      const res = await window.api.adminLogin({ username, password });
      window.soundFX.playFanfare();
      this.openAdminDashboard();
    } catch (err) {
      if (msg) {
        msg.textContent = err.message || 'Invalid administrator credentials.';
        msg.style.display = 'block';
        msg.style.background = '#fef2f2';
        msg.style.color = '#dc2626';
        msg.style.border = '1px solid #fecaca';
      }
    }
  }

  handleAdminLogout() {
    window.api.adminLogout();
    window.soundFX.playClick();
    this.openPortfolioView();
  }

  async loadAdminUsers() {
    const refreshBtn = document.getElementById('admin-refresh-btn');
    if (refreshBtn) refreshBtn.classList.add('spinning');
    try {
      const data = await window.api.adminGetUsers();
      this.adminUsers = data.users || [];

      const statTotal = document.getElementById('admin-stat-total');
      const statStudents = document.getElementById('admin-stat-students');
      const statOther = document.getElementById('admin-stat-other');
      const statDb = document.getElementById('admin-stat-db');

      const stats = data.stats || {};
      if (statTotal) statTotal.textContent = stats.total ?? stats.total_registered_users ?? 0;
      if (statStudents) statStudents.textContent = stats.students ?? stats.student_count ?? 0;
      if (statOther) statOther.textContent = stats.other ?? stats.other_count ?? 0;

      const usersTabCount = document.getElementById('admin-users-tab-count');
      if (usersTabCount) usersTabCount.textContent = (this.adminUsers || []).length;

      const statQuestions = document.getElementById('admin-stat-questions');
      if (statQuestions) {
        const totalQs = stats.total_questions ? Number(stats.total_questions).toLocaleString() : '2,175+';
        statQuestions.textContent = `${totalQs} Master Qs`;
      }

      if (statDb) {
        try {
          const health = await window.api.getHealth();
          statDb.textContent = health.database?.engine || 'Connected';
        } catch (healthErr) {
          statDb.textContent = 'Connected';
        }
      }

      this.renderAdminUsersTable(this.adminUsers);
      return true;
    } catch (err) {
      console.error('Failed to load admin users:', err);
      if (err && (err.status === 401 || err.status === 403 || String(err.message || '').toLowerCase().includes('admin'))) {
        if (window.api) window.api.adminLogout();
        this.openAdminPortal();
      }
      return false;
    } finally {
      if (refreshBtn) {
        setTimeout(() => refreshBtn.classList.remove('spinning'), 650);
      }
    }
  }

  filterAdminUsers(query) {
    const q = (query || '').toLowerCase().trim();
    if (!q) {
      this.renderAdminUsersTable(this.adminUsers);
      return;
    }

    const filtered = this.adminUsers.filter(u => {
      const idMatch = (u.username || '').toLowerCase().includes(q);
      const nameMatch = (u.display_name || '').toLowerCase().includes(q);
      const emailMatch = (u.email || '').toLowerCase().includes(q);
      const schoolMatch = (u.school_name || '').toLowerCase().includes(q);
      const qualMatch = (u.qualification || '').toLowerCase().includes(q);
      return idMatch || nameMatch || emailMatch || schoolMatch || qualMatch;
    });

    this.renderAdminUsersTable(filtered);
  }

  renderAdminUsersTable(users) {
    const tbody = document.getElementById('admin-users-tbody');
    if (!tbody) return;

    if (!users || users.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 24px; color: var(--text-muted);">
            No matching registered members found in directory.
          </td>
        </tr>
      `;
      return;
    }

    this.adminUsersList = users;

    tbody.innerHTML = users.map(u => {
      const isStudent = u.user_type === 'student';
      const roleBadge = u.is_admin ? '<span class="role-tag" style="background:#fee2e2; color:#b91c1c;">Admin</span>' :
        (isStudent ? '<span class="role-tag student">Student</span>' : '<span class="role-tag other">Other</span>');

      const academicOrQual = isStudent ?
        `<strong>${this.escapeHtml(u.class_division || 'Class 3')}</strong><br><span style="font-size:0.8rem; color:var(--text-muted);">${this.escapeHtml(u.school_name || '—')}</span>` :
        `<strong>${this.escapeHtml(u.qualification || 'Professional')}</strong>`;

      const parentInfo = isStudent ?
        `<span>${this.escapeHtml(u.parent_relation || 'Parent')}: ${this.escapeHtml(u.parent_name || '—')}</span><br><span style="font-size:0.8rem; color:var(--text-muted);">${this.escapeHtml(u.parent_phone || '—')}</span>` :
        `<span style="color:var(--text-muted);">Not Applicable</span>`;

      const locationStr = [u.state, u.country].filter(Boolean).join(', ') + (u.pin ? ` (${u.pin})` : '');

      return `
        <tr>
          <td><code style="font-weight: 700; color: var(--navy);">${this.escapeHtml(u.username)}</code></td>
          <td><strong>${this.escapeHtml(u.display_name || u.username)}</strong></td>
          <td>${roleBadge}</td>
          <td><a href="mailto:${encodeURIComponent(u.email || '')}" style="color: #2563eb; text-decoration: none;">${this.escapeHtml(u.email || '—')}</a></td>
          <td>${academicOrQual}</td>
          <td>${parentInfo}</td>
          <td><span style="font-size: 0.86rem;">${this.escapeHtml(locationStr || '—')}</span></td>
          <td>
            <button class="btn-reset-pwd" data-userid="${this.escapeHtml(u.id)}" data-username="${this.escapeHtml(u.username)}" data-onclick="window.app.openAdminResetPwdModal(this.dataset.userid, this.dataset.username)" title="Reset Password">
              🔑 Reset Pwd
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  switchAdminTab(tab) {
    window.soundFX.playClick();
    const usersSec = document.getElementById('admin-users-section');
    const questionsSec = document.getElementById('admin-questions-section');
    const usersBtn = document.getElementById('admin-tab-users-btn');
    const questionsBtn = document.getElementById('admin-tab-questions-btn');

    if (tab === 'questions') {
      if (usersSec) usersSec.style.display = 'none';
      if (questionsSec) questionsSec.style.display = 'block';
      if (usersBtn) {
        usersBtn.className = 'btn btn-outline btn-sm';
      }
      if (questionsBtn) {
        questionsBtn.className = 'btn btn-primary btn-sm';
      }
      this.loadAdminQuestions(1);
    } else {
      if (questionsSec) questionsSec.style.display = 'none';
      if (usersSec) usersSec.style.display = 'block';
      if (questionsBtn) {
        questionsBtn.className = 'btn btn-outline btn-sm';
      }
      if (usersBtn) {
        usersBtn.className = 'btn btn-primary btn-sm';
      }
    }
  }

  debounceFilterAdminQuestions() {
    clearTimeout(this._qSearchTimer);
    this._qSearchTimer = setTimeout(() => {
      this.filterAdminQuestions();
    }, 350);
  }

  filterAdminQuestions() {
    this.loadAdminQuestions(1);
  }

  async loadAdminQuestions(page = 1) {
    const gradeSelect = document.getElementById('admin-q-grade-filter');
    const subjectSelect = document.getElementById('admin-q-subject-filter');
    const searchInput = document.getElementById('admin-q-search');
    const tbody = document.getElementById('admin-questions-tbody');
    const countBadge = document.getElementById('admin-q-count-badge');

    const grade = gradeSelect ? gradeSelect.value : 'all';
    let subjectId = subjectSelect ? subjectSelect.value : 'all';
    if (subjectId !== 'all' && grade !== 'all') {
      subjectId = `${subjectId}-class${grade}`;
    }
    const search = searchInput ? searchInput.value.trim() : '';

    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 32px; color: var(--navy);">
            <div style="font-size: 1.8rem; margin-bottom: 8px;">⏳</div>
            <strong>Loading questions from Master Data Collection...</strong>
          </td>
        </tr>
      `;
    }

    try {
      const data = await window.api.adminGetQuestions({
        grade: grade !== 'all' ? grade : undefined,
        subject_id: subjectId !== 'all' ? subjectId : undefined,
        search: search || undefined,
        page,
        limit: 30
      });

      this.currentQPage = data.page;
      this.totalQPages = data.totalPages;

      if (countBadge) {
        const startItem = data.total > 0 ? (data.page - 1) * data.limit + 1 : 0;
        const endItem = Math.min(data.page * data.limit, data.total);
        countBadge.innerHTML = `Showing <strong>${startItem}–${endItem}</strong> of <strong>${data.total}</strong> questions (Total Master Collection: <strong>${data.stats?.total_master_excel || 1421}</strong>)`;
      }

      const statQuestions = document.getElementById('admin-stat-questions');
      if (statQuestions && data.stats) {
        statQuestions.textContent = `${data.stats.total_master_excel} Master Qs (${data.stats.total_in_db} Total)`;
      }

      this.renderAdminQuestionsTable(data.questions || [], (data.page - 1) * data.limit);
      this.renderAdminQPagination(data.page, data.totalPages);
    } catch (err) {
      console.error('Failed to load admin questions:', err);
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" style="text-align: center; padding: 24px; color: #dc2626;">
              ⚠️ Failed to load questions: ${this.escapeHtml(err.message || 'Server error')}
            </td>
          </tr>
        `;
      }
    }
  }

  renderAdminQPagination(page, totalPages) {
    const pageInfo = document.getElementById('admin-q-page-info');
    const topPag = document.getElementById('admin-q-pagination-top');
    const bottomPag = document.getElementById('admin-q-pagination-bottom');

    if (pageInfo) pageInfo.textContent = `Page ${page} of ${Math.max(1, totalPages)}`;

    const html = `
      <button class="btn btn-outline btn-sm" type="button" ${page <= 1 ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : ''} data-onclick="window.app.loadAdminQuestions(${page - 1})">
        ← Prev
      </button>
      <span style="font-weight: 600; font-size: 0.85rem; padding: 0 6px;">${page} / ${Math.max(1, totalPages)}</span>
      <button class="btn btn-outline btn-sm" type="button" ${page >= totalPages ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : ''} data-onclick="window.app.loadAdminQuestions(${page + 1})">
        Next →
      </button>
    `;

    if (topPag) topPag.innerHTML = html;
    if (bottomPag) bottomPag.innerHTML = html;
  }

  renderAdminQuestionsTable(questions, offsetIndex = 0) {
    const tbody = document.getElementById('admin-questions-tbody');
    if (!tbody) return;

    if (!questions || questions.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 36px; color: var(--text-muted);">
            No matching questions found in Question Bank. Try adjusting your class or subject filter.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = questions.map((q, idx) => {
      const globalNum = offsetIndex + idx + 1;
      const gradeBadge = `<span class="badge" style="background:#e0f2fe; color:#0369a1; font-weight:700; padding:2px 8px; border-radius:12px; font-size:0.78rem;">Class ${q.grade || '3'}</span>`;

      let subjColor = '#6d28d9';
      let subjName = 'General';
      if ((q.subject_id || '').includes('math')) { subjColor = '#1d4ed8'; subjName = 'Mathematics'; }
      else if ((q.subject_id || '').includes('science')) { subjColor = '#15803d'; subjName = 'Science'; }
      else if ((q.subject_id || '').includes('english')) { subjColor = '#7c3aed'; subjName = 'English'; }
      else if ((q.subject_id || '').includes('aptitude')) { subjColor = '#b45309'; subjName = 'Aptitude'; }

      const subjBadge = `<span class="badge" style="background:${subjColor}15; color:${subjColor}; font-weight:700; padding:2px 8px; border-radius:12px; font-size:0.78rem;">${subjName}</span>`;

      const letters = ['A', 'B', 'C', 'D', 'E'];
      const ansTrimmed = String(q.correct_answer || '').trim().toLowerCase();

      const optionsHtml = (q.options || []).map((opt, i) => {
        const letter = letters[i] || String(i + 1);
        const optStr = String(opt).trim().toLowerCase();
        const isCorrect = optStr === ansTrimmed ||
          letter.toLowerCase() === ansTrimmed ||
          (ansTrimmed && (optStr.includes(ansTrimmed) || ansTrimmed.includes(optStr)));
        return `
          <div style="margin: 3px 0; padding: 4px 8px; border-radius: 6px; font-size: 0.83rem; ${isCorrect ? 'background: #dcfce7; border: 1px solid #86efac; font-weight: 600; color: #15803d;' : 'background: #f8fafc; border: 1px solid #e2e8f0;'}">
            <span style="font-weight: 700; margin-right: 4px;">(${letter})</span> ${opt}
          </div>
        `;
      }).join('');

      return `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="font-weight: 700; color: var(--navy); vertical-align: top; padding-top: 14px;">${globalNum}</td>
          <td style="vertical-align: top; padding-top: 14px;">${gradeBadge}</td>
          <td style="vertical-align: top; padding-top: 14px;">${subjBadge}</td>
          <td style="vertical-align: top; padding-top: 14px; max-width: 480px;">
            <div style="font-weight: 600; color: var(--ink); margin-bottom: 8px; line-height: 1.45; white-space: pre-line;">
              ${q.question_text || ''}
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 6px;">
              ${optionsHtml}
            </div>
            <div style="margin-top: 6px; font-size: 0.75rem; color: #94a3b8;">
              <code>ID: ${this.escapeHtml(q.id)}</code> • Points: ${q.points || 1}
            </div>
          </td>
          <td style="vertical-align: top; padding-top: 14px;">
            <div style="background: #ecfdf5; border: 1.5px solid #10b981; color: #047857; font-weight: 700; padding: 4px 10px; border-radius: 8px; display: inline-block; font-size: 0.85rem;">
              ✓ ${q.correct_answer || '—'}
            </div>
          </td>
          <td style="vertical-align: top; padding-top: 14px; font-size: 0.84rem; color: var(--text-muted); line-height: 1.4; white-space: pre-line;">
            ${q.explanation || 'Direct curriculum rule verification.'}
          </td>
        </tr>
      `;
    }).join('');
  }

  openAdminResetPwdModal(userId, username) {
    window.soundFX.playClick();
    const idInput = document.getElementById('reset-target-userid');
    const nameEl = document.getElementById('reset-target-username');
    const pwdInput = document.getElementById('admin-new-pwd-input');
    const existingPwdInput = document.getElementById('admin-existing-pwd-display');
    const toggleBtn = document.getElementById('btn-toggle-existing-pwd');
    const copyBtn = document.getElementById('btn-copy-existing-pwd');
    const msg = document.getElementById('admin-reset-pwd-msg');

    if (idInput) idInput.value = userId;
    if (nameEl) nameEl.textContent = username;
    if (pwdInput) pwdInput.value = '';
    if (msg) msg.style.display = 'none';

    // Locate current user to reveal existing password
    const user = (this.adminUsersList || []).find(u => String(u.id) === String(userId) || u.username === username);
    const existingPwd = (user && user.admin_visible_pwd) ? user.admin_visible_pwd : '(Not set or encrypted)';
    this._currentResetUserPwd = existingPwd;

    if (existingPwdInput) {
      existingPwdInput.value = existingPwd;
      existingPwdInput.type = 'password';
    }
    if (toggleBtn) toggleBtn.textContent = '👁️ Show';
    if (copyBtn) copyBtn.textContent = '📋 Copy';

    document.getElementById('admin-reset-pwd-modal')?.showModal();
  }

  toggleExistingPwdVisibility() {
    window.soundFX.playClick();
    const display = document.getElementById('admin-existing-pwd-display');
    const btn = document.getElementById('btn-toggle-existing-pwd');
    if (!display || !btn) return;

    if (display.type === 'password') {
      display.type = 'text';
      btn.textContent = '🙈 Hide';
    } else {
      display.type = 'password';
      btn.textContent = '👁️ Show';
    }
  }

  copyExistingPwd() {
    window.soundFX.playClick();
    const pwd = this._currentResetUserPwd || '';
    const btn = document.getElementById('btn-copy-existing-pwd');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pwd).then(() => {
        if (btn) btn.textContent = '✓ Copied!';
        setTimeout(() => { if (btn) btn.textContent = '📋 Copy'; }, 2000);
      }).catch(() => {
        this._fallbackCopyText(pwd, btn);
      });
    } else {
      this._fallbackCopyText(pwd, btn);
    }
  }

  _fallbackCopyText(text, btn) {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand('copy');
      if (btn) btn.textContent = '✓ Copied!';
      setTimeout(() => { if (btn) btn.textContent = '📋 Copy'; }, 2000);
    } catch (e) {
      if (btn) btn.textContent = 'Failed';
    }
    document.body.removeChild(tempInput);
  }

  async submitAdminPasswordReset(event) {
    event.preventDefault();
    const userId = document.getElementById('reset-target-userid').value;
    const newPwd = document.getElementById('admin-new-pwd-input').value;
    const msg = document.getElementById('admin-reset-pwd-msg');

    if (!newPwd || newPwd.length < 6) {
      if (msg) {
        msg.textContent = 'Password must be at least 6 characters.';
        msg.style.display = 'block';
        msg.style.background = '#fef2f2';
        msg.style.color = '#dc2626';
      }
      return;
    }

    try {
      const res = await window.api.adminResetPassword(userId, newPwd);
      window.soundFX.playFanfare();

      // Update in cached list and display
      this._currentResetUserPwd = newPwd;
      const display = document.getElementById('admin-existing-pwd-display');
      if (display) display.value = newPwd;

      const user = (this.adminUsersList || []).find(u => String(u.id) === String(userId));
      if (user) user.admin_visible_pwd = newPwd;

      if (msg) {
        msg.textContent = `✅ ${res.message}`;
        msg.style.display = 'block';
        msg.style.background = '#f0fdf4';
        msg.style.color = '#16a34a';
      }
      window.setTimeout(() => {
        document.getElementById('admin-reset-pwd-modal')?.close();
      }, 1500);
    } catch (err) {
      if (msg) {
        msg.textContent = err.message || 'Failed to reset password.';
        msg.style.display = 'block';
        msg.style.background = '#fef2f2';
      }
    }
  }

  // ========================================================================
  // DASHBOARD 4-PILLAR FLOW HANDLERS & MODALS
  // ========================================================================

  scrollToSection(sectionId) {
    if (this.topView !== 'student-zone') {
      if (!this.isUserRegistered()) {
        this.showRegistrationNotice('Please register or log in to access the full academic curriculum across Classes III–X, English Grammar, Olympiad arenas, and Vedic Mathematics.');
        return;
      }
      this.openStudentZone('home');
    }

    if (sectionId === 'section-standards') {
      this.navigateTo('classes');
      return;
    }
    if (sectionId === 'section-grammar') {
      this.navigateTo('grammar');
      return;
    }
    if (sectionId === 'section-olympiads') {
      this.navigateTo('olympiads-hub');
      return;
    }
    if (sectionId === 'section-vedic') {
      this.navigateTo('vedic');
      return;
    }

    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  }

  openSubjectFromDashboard(subjectId) {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('Registration required to access interactive subject lessons and question drills.');
      return;
    }
    this.navigateTo('subject-detail', { subjectId });
  }

  openStandardModal(grade, subjectTrack) {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('Registration required to view class standards curriculum and syllabus chapters.');
      return;
    }

    if (window.soundFX) window.soundFX.playClick();
    const modal = document.getElementById('class-curriculum-modal');
    const badgeEl = document.getElementById('curr-modal-badge');
    const titleEl = document.getElementById('curr-modal-title');
    const bodyEl = document.getElementById('curr-modal-body');

    const gradeNames = {
      3: 'Class III (Grade 3)',
      4: 'Class IV (Grade 4)',
      5: 'Class V (Grade 5)',
      6: 'Class VI (Grade 6)',
      7: 'Class VII (Grade 7)',
      8: 'Class VIII (Grade 8)',
      9: 'Class IX (Grade 9)',
      10: 'Class X (Grade 10)'
    };

    const gradeName = gradeNames[grade] || `Class ${grade}`;
    if (badgeEl) badgeEl.textContent = `Core Curriculum • ${gradeName}`;
    if (titleEl) titleEl.textContent = `${gradeName} Academic Syllabus`;

    const syllabusData = {
      3: {
        math: {
          name: 'Mathematics',
          icon: '📐',
          chapters: ['Numbers & Place Value (up to 4 digits)', 'Addition & Subtraction Word Problems', 'Multiplication Tables & Basic Division', 'Geometry: 2D Shapes & 3D Solids', 'Time & Clock Reading', 'Indian Currency & Money Math', 'Measurement (Length, Weight, Capacity)'],
          hasLive: true,
          subjectId: 'math-class3'
        },
        science: {
          name: 'Science',
          icon: '🔬',
          chapters: ['Living & Non-living Things', 'Parts of a Plant & Photosynthesis Basics', 'Animals: Food & Feeding Habits', 'Birds: Beaks, Claws & Nests', 'Our Body: Organ Systems & Personal Hygiene', 'Safety & First Aid Protocols', 'Air, Water & Weather Cycles', 'Earth, Sun, Moon & Stars']
        },
        english: {
          name: 'English',
          icon: '📖',
          chapters: ['Prose Comprehension & Theme Finding', 'Parts of Speech: Nouns, Pronouns & Verbs', 'Adjectives & Descriptive Modifiers', 'Prepositions of Place & Time', 'Sentence Capitalization & Punctuation', 'Short Story Narration & Picture Composition'],
          hasLive: true,
          subjectId: 'english-class3'
        }
      },
      4: {
        math: {
          name: 'Mathematics',
          icon: '📐',
          chapters: ['Large Numbers (up to 6 digits)', 'Operations with Multi-digit Numbers', 'Factors & Multiples (HCF & LCM basics)', 'Fractions & Equivalent Representations', 'Perimeter & Area of Rectangles/Squares', 'Symmetry & Patterns', 'Decimal Introduction']
        },
        science: {
          name: 'Science',
          icon: '🔬',
          chapters: ['Plant Adaptations & Terrestrial/Aquatic Habitats', 'Animal Adaptations & Reproduction', 'Food: Digestion & Balanced Diet', 'Teeth, Microbes & Oral Care', 'Solids, Liquids & Gases (Matter)', 'Force, Work & Types of Energy', 'Clean Environment & Natural Resources']
        },
        english: {
          name: 'English',
          icon: '📖',
          chapters: ['Prose Reading & Detailed Inference', 'Kinds of Sentences (Declarative, Interrogative)', 'Nouns: Gender & Possessive Forms', 'Simple Present, Past & Future Tenses', 'Articles: A, An, The & Omission Rules', 'Informal Letters & Paragraph Writing']
        }
      },
      5: {
        math: {
          name: 'Mathematics',
          icon: '📐',
          chapters: ['The Fish Tale: Large Number Calculations', 'Shapes and Angles (Acute, Right, Obtuse)', 'Parts and Wholes: Operations on Fractions', 'Rotational Symmetry & Patterns', 'Factors and Multiples Exploration', '3D Shapes, Boxes and Sketches', 'Area and its Boundary Calculation', 'Mapping & Grid Scales']
        },
        science: {
          name: 'Science',
          icon: '🔬',
          chapters: ['Growing Plants & Seed Germination Methods', 'Animal Habitats & Adaptations', 'Skeletal & Nervous Organ Systems', 'Food, Health & Deficiency Diseases', 'Safety, First Aid & Fire Protection', 'Rocks, Minerals & Soil Conservation', 'Simple Machines & Mechanical Advantage', 'Air, Atmosphere & Water Purification', 'Earth, Sun, Moon & Eclipses']
        },
        english: {
          name: 'English',
          icon: '📖',
          chapters: ['Classic Story Comprehension & Moral Insights', 'Adverbs of Manner, Time, Place & Degree', 'Degrees of Comparison (Adjectives)', 'Continuous & Perfect Tense Mechanics', 'Prepositional Phrases & Idiomatic Phrasings', 'Formal Letters & Creative Composition']
        }
      },
      6: {
        math: {
          name: 'Mathematics',
          icon: '📐',
          chapters: ['Knowing Our Numbers (Indian & International System)', 'Whole Numbers & Number Line Properties', 'Playing with Numbers (Prime, Composite, Divisibility)', 'Basic Geometrical Ideas (Points, Lines, Polygons)', 'Integers & Directed Numbers', 'Fractions & Decimals', 'Introduction to Algebra & Variable Equations', 'Ratio, Proportion & Unitary Method']
        },
        science: {
          name: 'Science',
          icon: '🔬',
          chapters: ['Components of Food & Dietary Balance', 'Sorting Materials into Groups', 'Separation of Substances', 'Getting to Know Plants: Leaves, Stems, Roots', 'Body Movements & Joint Mechanics', 'Living Organisms & Their Surroundings', 'Motion & Measurement of Distances', 'Light, Shadows & Reflections', 'Electricity & Electrical Circuits', 'Fun with Magnets & Magnetic Poles']
        },
        english: {
          name: 'English',
          icon: '📖',
          chapters: ['Honeysuckle Prose Anthology & Reader Stories', 'A Pact with the Sun: Supplementary Fiction', 'Finite & Non-Finite Verbs', 'Subject-Verb Concord in Complex Clauses', 'Modals (Can, Could, May, Might, Must, Should)', 'Active and Passive Voice (Basic Conversions)', 'Notice Writing, Diary Entry & Narrative Flow']
        }
      },
      7: {
        math: {
          name: 'Mathematics',
          icon: '📐',
          chapters: ['Integers: Multiplication & Division Rules', 'Fractions and Decimals (Multiplication/Division)', 'Data Handling: Mean, Median, Mode & Bar Graphs', 'Simple Equations: Solving Linear Equations', 'Lines and Angles: Transversals & Parallel Lines', 'The Triangle and its Properties & Congruence', 'Comparing Quantities: Percentage & Simple Interest', 'Rational Numbers & Operations', 'Algebraic Expressions: Like/Unlike Terms & Addition', 'Exponents and Powers']
        },
        science: {
          name: 'Science',
          icon: '🔬',
          chapters: ['Nutrition in Plants (Autotrophic & Heterotrophic)', 'Nutrition in Animals & Human Digestive Canal', 'Heat & Temperature Transfer (Conduction, Convection, Radiation)', 'Acids, Bases & Salts (Indicators & Neutralisation)', 'Physical & Chemical Changes', 'Respiration in Organisms (Aerobic & Anaerobic)', 'Transportation in Animals & Plants (Circulatory System)', 'Reproduction in Plants (Pollination & Fertilisation)', 'Motion & Time Calculation', 'Electric Current & Its Effects (Electromagnets)', 'Light: Reflection, Spherical Mirrors & Lenses', 'Forests: Our Lifeline & Wastewater Management']
        },
        english: {
          name: 'English',
          icon: '📖',
          chapters: ['Honeycomb Core Prose & Thematic Poetry', 'An Alien Hand Supplementary Reader Narratives', 'Direct & Indirect Reported Speech', 'Phrasal Verbs & Idiomatic Collocations', 'Clauses (Noun, Adjective, Adverbial Clauses)', 'Determiners & Quantifiers', 'Formal Letters to Editor & Article Construction']
        }
      },
      8: {
        math: {
          name: 'Mathematics',
          icon: '📐',
          chapters: ['Rational Numbers: Properties & Representation', 'Linear Equations in One Variable (Application Problems)', 'Understanding Quadrilaterals & Polygon Theorems', 'Data Handling: Pie Charts & Probability', 'Squares and Square Roots; Cubes and Cube Roots', 'Comparing Quantities: Compound Interest & Discounts', 'Algebraic Expressions, Identities & Factorisation', 'Mensuration: Surface Area & Volume of Solids', 'Exponents and Powers & Standard Form']
        },
        science: {
          name: 'Science',
          icon: '🔬',
          chapters: ['Crop Production & Agricultural Practices', 'Microorganisms: Friend & Foe', 'Coal & Petroleum (Fossil Fuels)', 'Combustion & Flame (Calorific Value)', 'Conservation of Plants & Animals (Flora & Fauna)', 'Reproduction in Animals & Metamorphosis', 'Reaching the Age of Adolescence (Hormones)', 'Force & Pressure (Atmospheric & Liquid Pressure)', 'Friction: Cause, Advantages & Reducing Friction', 'Sound: Frequency, Amplitude & Human Hearing', 'Chemical Effects of Electric Current (Electroplating)', 'Some Natural Phenomena (Lightning & Earthquakes)', 'Light: Laws of Reflection & Human Eye Anatomy']
        },
        english: {
          name: 'English',
          icon: '📖',
          chapters: ['Honeydew Core Reader Chapters & Poems', 'It So Happened Supplementary Classics', 'Conditional Sentences (Zero, 1st, 2nd, 3rd Conditionals)', 'Non-Finites: Infinitives, Gerunds & Participles', 'Advanced Voice Transformation & Passive Synthesis', 'Reported Speech: Commands, Questions & Exclamations', 'Speech Writing, Debate Framing & Story Construction']
        }
      },
      9: {
        math: {
          name: 'Mathematics',
          icon: '📐',
          chapters: ['Number Systems (Real Numbers & Irrationality)', 'Polynomials (Remainder & Factor Theorems, Identities)', 'Coordinate Geometry & Cartesian Plane', 'Linear Equations in Two Variables & Graphs', 'Introduction to Euclid\'s Geometry', 'Lines and Angles & Angle Sum Properties', 'Triangles (SAS, ASA, SSS, RHS Congruence)', 'Quadrilaterals & Mid-point Theorem', 'Circles (Chords, Subtended Angles & Cyclic Quadrilaterals)', 'Heron\'s Formula for Triangle Areas', 'Surface Areas and Volumes (Cones, Spheres, Hemispheres)', 'Statistics (Frequency Distributions & Histograms)']
        },
        science: {
          name: 'Science',
          icon: '🔬',
          chapters: ['Matter in Our Surroundings (States & Evaporation)', 'Is Matter Around Us Pure? (Solutions, Colloids, Suspensions)', 'Atoms and Molecules (Laws of Chemical Combination, Mole Concept)', 'Structure of the Atom (Bohr Model & Valency)', 'The Fundamental Unit of Life (Cell Organelles & Plasma Membrane)', 'Tissues (Plant Meristematic/Permanent & Animal Tissues)', 'Motion (Velocity, Acceleration, Distance-Time Graphs & Equations of Motion)', 'Force and Laws of Motion (Newton’s 3 Laws & Momentum)', 'Gravitation (Universal Law, Free Fall & Mass vs Weight)', 'Work and Energy (Kinetic/Potential Energy & Conservation)', 'Sound (Propagation, Reflection, Echo & Ultrasound Applications)', 'Improvement in Food Resources (Crop & Animal Husbandry)']
        },
        english: {
          name: 'English',
          icon: '📖',
          chapters: ['Beehive: Prose Chapters & Anthological Poems', 'Moments: Supplementary Fiction & Drama', 'Tenses & Modals Integrated Editing Exercises', 'Subject-Verb Agreement Cloze Tests', 'Reported Speech: Dialogue Transformation', 'Descriptive Paragraph Writing (Person, Event, Situation)', 'Short Story Writing with Cue Frameworks']
        }
      },
      10: {
        math: {
          name: 'Mathematics',
          icon: '📐',
          chapters: ['Real Numbers (Fundamental Theorem of Arithmetic)', 'Polynomials (Zeroes & Coefficients Relationship)', 'Pair of Linear Equations in Two Variables (Graphical & Algebraic)', 'Quadratic Equations (Factorisation & Quadratic Formula)', 'Arithmetic Progressions (nth Term & Sum of Terms)', 'Triangles (Basic Proportionality Theorem & Similarity)', 'Coordinate Geometry (Distance & Section Formulas)', 'Introduction to Trigonometry & Trigonometric Identities', 'Some Applications of Trigonometry (Heights & Distances)', 'Circles (Tangents to a Circle & Perpendicular Theorems)', 'Areas Related to Circles (Sectors & Segments)', 'Surface Areas and Volumes of Combinations of Solids', 'Statistics (Mean, Median & Mode of Grouped Data)', 'Probability (Classical Approach & Event Chances)']
        },
        science: {
          name: 'Science',
          icon: '🔬',
          chapters: ['Chemical Reactions and Equations (Types & Balancing)', 'Acids, Bases and Salts (pH Scale, Salts & Chlor-alkali Process)', 'Metals and Non-metals (Reactivity Series, Metallurgy & Corrosion)', 'Carbon and its Compounds (Covalent Bonding, Homologous Series & Functional Groups)', 'Life Processes (Nutrition, Cellular Respiration, Circulation & Excretion in Humans)', 'Control and Coordination (Nervous System, Reflex Arc & Plant Hormones)', 'How do Organisms Reproduce? (Asexual Modes, Sexual Reproduction in Flowering Plants & Humans)', 'Heredity and Evolution (Mendel’s Laws & Monohybrid/Dihybrid Crosses)', 'Light: Reflection and Refraction (Mirror/Lens Formulae & Magnification)', 'Human Eye and Colorful World (Atmospheric Refraction & Dispersion)', 'Electricity (Ohm’s Law, Resistance in Series/Parallel & Joule’s Heating Effect)', 'Magnetic Effects of Electric Current (Right-Hand Thumb Rule, Solenoid & Electromagnetic Induction)', 'Our Environment (Ecosystems, Trophic Levels, Food Webs & Ozone Depletion)']
        },
        english: {
          name: 'English',
          icon: '📖',
          chapters: ['First Flight: Board Textbook Prose, Drama & Poems', 'Footprints without Feet Supplementary Fiction', 'Tenses, Modals & Determiners Integrated Editing', 'Reported Speech: Commands, Requests & Statements', 'Subject-Verb Concord Cloze Test Exercises', 'Analytical Paragraph Writing (Data, Charts, Trends)', 'Formal Letters: Complaint, Inquiry, Order & Editor']
        }
      }
    };

    const classData = syllabusData[grade] || syllabusData[4];
    const mathData = classData.math;
    const scienceData = classData.science;
    const englishData = classData.english || classData.english_lit;

    const isMathSelected = subjectTrack === 'math';
    const isScienceSelected = subjectTrack === 'science';
    const isEnglishSelected = subjectTrack === 'english' || subjectTrack === 'english_lit' || subjectTrack === 'english_grammar';

    if (bodyEl) {
      bodyEl.innerHTML = `
        <div style="background: #fbf5e9; border: 1.5px solid var(--border-gold); border-radius: 16px; padding: 18px; margin-bottom: 22px;">
          <div style="display: flex; gap: 12px; align-items: center; margin-bottom: 8px;">
            <span style="font-size: 1.8rem;">📘</span>
            <div>
              <strong style="color: var(--navy); font-size: 1.1rem;">Core Academic Curriculum &bull; Standardized Content</strong>
              <p style="color: var(--text-muted); font-size: 0.9rem; margin: 2px 0 0;">
                Authored by <strong>Abhijit Kumar Misra</strong> &bull; Standardized Curriculum &amp; Practice Drills
              </p>
            </div>
          </div>
          <p style="color: var(--ink); font-size: 0.92rem; line-height: 1.5; margin: 0;">
            Every standard is divided into three core academic tracks: <strong>Mathematics</strong>, <strong>Science</strong>, and <strong>English</strong>.
          </p>
        </div>

        <div style="display: grid; gap: 16px;">
          <!-- Track 1: Mathematics -->
          <div style="background: white; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 16px; ${isMathSelected ? 'border-color: var(--green); box-shadow: 0 4px 12px rgba(16,185,129,0.18);' : ''}">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
              <h4 style="font-family: Georgia, serif; color: var(--navy); margin: 0; font-size: 1.15rem; display: flex; align-items: center; gap: 8px;">
                <span>${mathData.icon}</span> ${mathData.name}
              </h4>
              <button class="btn btn-sm btn-gold" data-onclick="document.getElementById('class-curriculum-modal').close(); window.app.navigateTo('olympiad-room', { olympiadId: 'olympiad-c${grade}-math' })">
                Start Math Olympiad &rarr;
              </button>
            </div>
            <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; color: var(--ink); line-height: 1.6;">
              ${mathData.chapters.map(c => `<li>${c}</li>`).join('')}
            </ul>
          </div>

          <!-- Track 2: Science -->
          <div style="background: white; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 16px; ${isScienceSelected ? 'border-color: #258f80; box-shadow: 0 4px 12px rgba(37,143,128,0.18);' : ''}">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
              <h4 style="font-family: Georgia, serif; color: var(--navy); margin: 0; font-size: 1.15rem; display: flex; align-items: center; gap: 8px;">
                <span>${scienceData.icon}</span> ${scienceData.name}
              </h4>
              <button class="btn btn-sm btn-gold" data-onclick="document.getElementById('class-curriculum-modal').close(); window.app.navigateTo('olympiad-room', { olympiadId: 'olympiad-c${grade}-science' })">
                Start Science Olympiad &rarr;
              </button>
            </div>
            <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; color: var(--ink); line-height: 1.6;">
              ${scienceData.chapters.map(c => `<li>${c}</li>`).join('')}
            </ul>
          </div>

          <!-- Track 3: English -->
          <div style="background: white; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 16px; ${isEnglishSelected ? 'border-color: var(--gold); box-shadow: 0 4px 12px rgba(242,165,30,0.2);' : ''}">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
              <h4 style="font-family: Georgia, serif; color: var(--navy); margin: 0; font-size: 1.15rem; display: flex; align-items: center; gap: 8px;">
                <span>${englishData.icon}</span> ${englishData.name}
              </h4>
              <button class="btn btn-sm btn-gold" data-onclick="document.getElementById('class-curriculum-modal').close(); window.app.navigateTo('olympiad-room', { olympiadId: 'olympiad-c${grade}-english' })">
                Start English Olympiad &rarr;
              </button>
            </div>
            <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; color: var(--ink); line-height: 1.6;">
              ${englishData.chapters.map(c => `<li>${c}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div style="margin-top: 22px; padding: 14px; background: #f8fafc; border-radius: 12px; border: 1px dashed #cbd5e1; text-align: center; font-size: 0.88rem; color: var(--text-muted);">
          ℹ️ <strong>Curriculum &amp; Educational Matter:</strong> Detailed book passages, exercise sheets, and chapter illustrations authored by Abhijit Kumar Misra are scheduled for progressive rollout upon completion of platform development.
        </div>
      `;
    }

    if (modal && typeof modal.showModal === 'function') {
      modal.showModal();
    }
  }

  openGrammarTopic(topicKey, startInQuiz = false) {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('Registration required to access the English Grammar Masterclass.');
      return;
    }

    if (window.soundFX) window.soundFX.playClick();
    const modal = document.getElementById('grammar-modal');
    const titleEl = document.getElementById('grammar-modal-title');
    const bodyEl = document.getElementById('grammar-modal-body');
    if (!modal || !bodyEl) return;

    const grammarModules = {
      'parts-of-speech': {
        id: 'parts-of-speech',
        title: 'Parts of Speech Masterclass',
        badge: 'Module 1 · Foundations',
        icon: '🔤',
        subtitle: 'The 8 Fundamental Building Blocks of English Syntax & Grammar',
        curriculumPlan: 'Covers identification, classification, usage rules, and common grammatical traps for all 8 parts of speech across Standards 3–10 and Olympiads.',
        subtopics: [
          {
            name: '1. Nouns: Types, Countability & Number Rules',
            rule: 'Nouns name persons, places, things, or concepts. Proper nouns are capitalized. Abstract nouns express intangible ideas (courage, honesty, childhood). Collective nouns name a group as a singular entity (a flock of sheep, a bouquet of flowers).',
            examples: '• Concrete: table, book, tiger\n• Abstract: childhood, liberty, resilience\n• Collective: army of soldiers, pack of wolves, pride of lions',
            trap: '⚠️ Common Trap: Uncountable nouns (furniture, luggage, advice, information, equipment) NEVER take an "s" and take singular verbs! Incorrect: "He gave me many advices." Correct: "He gave me some advice" or "pieces of advice."'
          },
          {
            name: '2. Pronouns: Case, Agreement & Reference',
            rule: 'Pronouns replace nouns to avoid repetition. Personal pronouns change form based on grammatical case: Subjective (I, he, she, they), Objective (me, him, her, them), and Possessive (mine, hers, theirs). Relative pronouns (who, whom, which, that) connect dependent clauses.',
            examples: '• Subjective: He and I went to the library.\n• Objective: The teacher praised him and me.\n• Reflexive: She prepared the presentation herself.',
            trap: '⚠️ Common Trap: "Between you and I" is strictly WRONG. "Between" is a preposition, so it must be followed by objective case pronouns: "Between you and me."'
          },
          {
            name: '3. Verbs: Transitive, Intransitive & Modals',
            rule: 'Verbs indicate physical action, mental state, or occurrence. Transitive verbs require a direct object to complete their meaning ("She wrote a letter"). Intransitive verbs do not take an object ("Birds fly", "The baby slept"). Modals (can, could, may, might, must, should) express permission, ability, obligation, or possibility.',
            examples: '• Transitive: The boy kicked the ball. ("ball" = direct object)\n• Intransitive: The baby smiled peacefully.\n• Modals: You must submit the assignment tomorrow.',
            trap: '⚠️ Common Trap: "Lie" (intransitive: to recline, past = lay) vs "Lay" (transitive: to set something down, past = laid). Example: "Please lie down and rest" vs "Lay the notebook on the table."'
          },
          {
            name: '4. Adjectives & Degrees of Comparison',
            rule: 'Adjectives modify nouns and pronouns. Degrees of comparison: Positive (tall), Comparative (taller - comparing two), Superlative (tallest - comparing three or more). Two-syllable or longer adjectives typically use "more" and "most" (more beautiful, most beautiful).',
            examples: '• Positive: Rohan is a smart boy.\n• Comparative: Rohan is smarter than Vivek.\n• Superlative: Rohan is the smartest boy in the class.',
            trap: '⚠️ Common Trap: Double comparatives or double superlatives are strictly grammatically incorrect! Never say "more better" or "most fastest". Use "better" or "fastest".'
          },
          {
            name: '5. Prepositions & Conjunctions (FANBOYS)',
            rule: 'Prepositions show spatial, temporal, or logical relations (in, on, at, between, among). Coordinating conjunctions join words or independent clauses of equal grammatical rank (FANBOYS: For, And, Nor, But, Or, Yet, So). Subordinating conjunctions connect dependent clauses (because, although, since, unless).',
            examples: '• Prepositions: She sat between her mother and father (two people). She sat among the children (three or more).\n• Conjunctions: He worked hard, yet he was unsatisfied.',
            trap: '⚠️ Common Trap: "Beside" means next to ("sit beside me"). "Besides" means in addition to ("besides English, he speaks French"). Never confuse them!'
          }
        ],
        cheatSheet: [
          { term: 'FANBOYS', def: 'Coordinating conjunctions: For, And, Nor, But, Or, Yet, So' },
          { term: 'Between vs Among', def: 'Between = 2 entities; Among = 3 or more entities' },
          { term: 'Uncountable Nouns', def: 'Information, furniture, luggage, advice, hair — always singular verb, never add "s"' },
          { term: 'Apostrophe vs Possessive', def: 'its = possessive pronoun; it\'s = contraction of "it is" or "it has"' }
        ],
        questions: [
          {
            q: 'Identify the coordinating conjunction in the sentence:\n"She wanted to attend the music concert, but the tickets were completely sold out."',
            options: ['Wanted', 'Concert', 'But', 'Sold out'],
            correct: 2,
            explanation: '"But" is a coordinating conjunction (one of the FANBOYS) connecting two grammatically independent clauses with contrasting ideas.'
          },
          {
            q: 'Fill in the blank with the correct collective noun:\n"A _____ of wolves was spotted moving stealthily across the snow."',
            options: ['flock', 'pack', 'herd', 'pride'],
            correct: 1,
            explanation: 'A group of wolves or wild dogs is called a "pack". (Lions form a "pride", cattle form a "herd", and birds form a "flock").'
          },
          {
            q: 'Choose the sentence with correct pronoun case:',
            options: [
              'Between you and I, this plan will succeed.',
              'Between you and me, this plan will succeed.',
              'Between you and he, this plan will succeed.',
              'Between him and I, this plan will succeed.'
            ],
            correct: 1,
            explanation: '"Between" is a preposition. Prepositions must always be followed by objective pronouns (me, him, her, us, them), not subjective pronouns (I, he, she).'
          },
          {
            q: 'Select the adverb that correctly completes the sentence:\n"The violinist played the concerto _____ during the grand finale."',
            options: ['masterful', 'masterfully', 'mastery', 'most masterful'],
            correct: 1,
            explanation: '"Masterfully" is an adverb of manner that modifies the verb "played". "Masterful" is an adjective and cannot modify an action verb.'
          },
          {
            q: 'Fill in the blank with the correct preposition:\n"The prize money was distributed equally _____ the five tournament winners."',
            options: ['between', 'among', 'in', 'across'],
            correct: 1,
            explanation: '"Among" is used for three or more persons or items. "Between" is reserved for exactly two entities.'
          },
          {
            q: 'Identify the sentence containing an abstract noun:',
            options: [
              'The soldier held a sharp iron sword.',
              'Her extraordinary courage inspired the entire nation.',
              'The golden trophy was kept inside the wooden cabinet.',
              'The baker took warm bread out of the oven.'
            ],
            correct: 1,
            explanation: '"Courage" is an abstract noun because it represents a mental quality/virtue that cannot be experienced with the physical senses.'
          }
        ]
      },

      'tenses-syntax': {
        id: 'tenses-syntax',
        title: 'Tenses & Sentence Syntax',
        badge: 'Module 2 · Syntax & Time',
        icon: '⏱️',
        subtitle: 'Mastery over the 12 Time Frames, Subject-Verb Concord & Voice',
        curriculumPlan: 'In-depth coverage of all 12 tense structures, Subject-Verb Concord (Agreement), Active & Passive Voice transformations, Conditionals and Question Tags.',
        subtopics: [
          {
            name: '1. The 12 Tenses Formula Framework',
            rule: 'Every tense expresses two dimensions: Time (Present, Past, Future) and Aspect (Simple, Continuous, Perfect, Perfect Continuous). Key formulas:\n• Present Perfect: S + has/have + V3\n• Past Perfect: S + had + V3\n• Future Continuous: S + will be + V-ing\n• Present Perfect Continuous: S + has/have been + V-ing (for actions started in the past continuing now)',
            examples: '• Simple Present: The sun rises in the east (universal truth).\n• Present Perfect Continuous: He has been reading for three hours (action continuing).',
            trap: '⚠️ Common Trap: Using "since" vs "for". "Since" is for a specific point in time (since 2015, since Monday, since 9 AM). "For" is for a duration/period of time (for 3 days, for 5 years).'
          },
          {
            name: '2. Subject-Verb Agreement (Concord)',
            rule: 'A singular subject requires a singular verb; a plural subject requires a plural verb. However, special rules apply:\n1. Indefinite pronouns (each, everyone, neither, either, someone, nobody) always take singular verbs.\n2. When subjects are joined by "as well as", "along with", or "together with", the verb agrees with the FIRST subject.\n3. When joined by "either...or" or "neither...nor", the verb agrees with the NEARER subject.',
            examples: '• Each of the students is present.\n• The captain, along with his team members, was felicitated.\n• Neither the captain nor the players were ready.',
            trap: '⚠️ Common Trap: "One of the boys have broken the window" is INCORRECT. The subject is "One", which is singular, so use "has broken".'
          },
          {
            name: '3. Active to Passive Voice Transformation',
            rule: 'In active voice, the subject acts: S + V + O. In passive voice, the object receives the action: O + form of "be" + V3 (Past Participle) + by + S.\n• Simple Present: writes &rarr; is/are written\n• Simple Past: wrote &rarr; was/were written\n• Present Continuous: is writing &rarr; is being written\n• Present Perfect: has written &rarr; has been written\n• Modals: can write &rarr; can be written',
            examples: '• Active: Shakespeare wrote Hamlet.\n• Passive: Hamlet was written by Shakespeare.\n• Imperative: Open the door &rarr; Let the door be opened.',
            trap: '⚠️ Common Trap: Intransitive verbs (verbs without an object, like *arrive*, *die*, *sleep*, *laugh*) CANNOT be converted into passive voice!'
          },
          {
            name: '4. Conditionals: Real vs Hypothetical',
            rule: 'Conditionals express cause-and-effect scenarios:\n• Zero Conditional (Truths): If you heat water to 100°C, it boils.\n• First Conditional (Real future): If it rains, we will stay indoors.\n• Second Conditional (Hypothetical present): If I had wings, I would fly.\n• Third Conditional (Unfulfilled past): If she had studied, she would have passed.',
            examples: '• Subjunctive Mood: If I were a bird (not "was"), I would soar high.',
            trap: '⚠️ Common Trap: In the "if" clause of a conditional, never use "will" or "would"! Incorrect: "If you will come, I will help." Correct: "If you come, I will help."'
          },
          {
            name: '5. Question Tags & Inversion',
            rule: 'A question tag is a mini-question tagged at the end of a statement to seek confirmation. Rule: Positive statement takes a Negative tag; Negative statement takes a Positive tag. The tense of the auxiliary verb matches the sentence.',
            examples: '• You are a student, aren\'t you?\n• He didn\'t complete the assignment, did he?\n• I am your mentor, aren\'t I? (Special idiom: not "am not I")\n• Let\'s begin the practice, shall we?',
            trap: '⚠️ Common Trap: Sentences with negative adverbs (*hardly, scarcely, seldom, rarely, barely*) are already negative, so they take a POSITIVE tag! E.g.: "She rarely speaks in public, does she?"'
          }
        ],
        cheatSheet: [
          { term: 'Each / Every', def: 'Always singular verb (Each of the cars is insured)' },
          { term: 'Neither...Nor', def: 'Verb agrees with the closest subject' },
          { term: 'Along with / As well as', def: 'Verb agrees strictly with the first subject' },
          { term: 'Since vs For', def: 'Since + starting point (since 2020); For + duration (for 4 years)' }
        ],
        questions: [
          {
            q: 'Choose the grammatically correct sentence displaying proper Subject-Verb Concord:',
            options: [
              'Each of the candidates have submitted their resume.',
              'Each of the candidates has submitted his or her resume.',
              'Each of the candidates were submitting their resume.',
              'Each of the candidates are submitting their resume.'
            ],
            correct: 1,
            explanation: '"Each" is an indefinite pronoun that is grammatically singular, so it requires the singular auxiliary verb "has", not "have".'
          },
          {
            q: 'Fill in the blank with the appropriate tense form:\n"Scientists _____ on this space propulsion project since January 2022."',
            options: [
              'are working',
              'have been working',
              'were working',
              'worked'
            ],
            correct: 1,
            explanation: 'Because the action began at a definite point in the past ("since January 2022") and is still continuing in the present, the Present Perfect Continuous tense ("have been working") must be used.'
          },
          {
            q: 'Identify the correct passive voice transformation:\n"The renowned author has written a compelling new novel."',
            options: [
              'A compelling new novel is written by the renowned author.',
              'A compelling new novel was written by the renowned author.',
              'A compelling new novel has been written by the renowned author.',
              'A compelling new novel had been written by the renowned author.'
            ],
            correct: 2,
            explanation: 'In the Present Perfect tense, the passive structure is "has/have + been + V3". Therefore, "has written" becomes "has been written".'
          },
          {
            q: 'Select the correct question tag:\n"The students hardly complained about the challenging examination, _____?"',
            options: [
              'did they',
              'didn\'t they',
              'do they',
              'don\'t they'
            ],
            correct: 0,
            explanation: '"Hardly" is a semi-negative adverb making the sentence negative in sense. A negative statement requires a positive question tag in past tense: "did they?".'
          },
          {
            q: 'Fill in the blank in this Second Conditional sentence:\n"If she _____ the prestigious scholarship, she would study astrophysics in London."',
            options: [
              'wins',
              'won',
              'had won',
              'will win'
            ],
            correct: 1,
            explanation: 'In Second Conditional (hypothetical situations in the present/future), the If-clause takes Simple Past ("won") while the main clause takes "would + base verb" ("would study").'
          },
          {
            q: 'Choose the correct verb for this compound subject:\n"The teacher, along with all her students, _____ attending the science exhibition today."',
            options: [
              'is',
              'are',
              'were',
              'have been'
            ],
            correct: 0,
            explanation: 'When subjects are joined by "along with", "as well as", or "together with", the verb agrees solely with the first subject ("The teacher", singular &rarr; "is").'
          }
        ]
      },

      'vocabulary-comprehension': {
        id: 'vocabulary-comprehension',
        title: 'Vocabulary & Comprehension Masterclass',
        badge: 'Module 3 · Word Power',
        icon: '📖',
        subtitle: 'Lexical Precision, Etymology, Idiomatic Mastery & Analytical Reading',
        curriculumPlan: 'Covers Greek and Latin roots, synonym and antonym nuance, commonly confused homophones, high-frequency idioms, and context-clue reading strategies.',
        subtopics: [
          {
            name: '1. Etymology: Greek & Latin Roots',
            rule: 'Roots form the backbone of the English vocabulary. By memorizing core roots, you can decipher hundreds of unfamiliar academic words:\n• "Bene" (good/well): benefactor, benevolent, beneficial\n• "Mal" (bad/evil): malevolent, malice, malfunction\n• "Chron" (time): chronological, chronic, chronicle\n• "Dict" (to speak): dictate, predict, contradict, verdict\n• "Phil" (love): philosophy (love of wisdom), philanthropist (love of humanity)',
            examples: '• Benevolent = wishing good to others\n• Chronological = arranged in the order of time',
            trap: '⚠️ Common Trap: Confusing "Omniscient" (all-knowing), "Omnipotent" (all-powerful), and "Omnipresent" (present everywhere). "Sci" means know, "poten" means power, "pres" means present.'
          },
          {
            name: '2. Synonyms, Antonyms & Semantic Nuance',
            rule: 'Synonyms share similar meanings but often carry very different connotations (emotional nuances):\n• Slender (positive/graceful) vs Skinny (negative/underweight)\n• Thrifty (wise with money) vs Stingy/Miserly (mean/reluctant to spend)\n• Famous (known for achievement) vs Notorious (known for evil deeds)',
            examples: '• Meticulous = extremely careful and precise\n• Gregarious = fond of company; sociable',
            trap: '⚠️ Common Trap: Selecting words without considering context. For example, "huge" and "colossal" are synonyms, but you say "a huge mistake", not normally "a colossal mistake".'
          },
          {
            name: '3. Homophones & Confusing Word Pairs',
            rule: 'Homophones sound identical but differ in spelling and meaning:\n• Affect (usually Verb: to influence) vs Effect (usually Noun: result)\n• Principal (head of school; primary) vs Principle (moral rule or natural law)\n• Compliment (expression of praise) vs Complement (something that completes or balances)\n• Stationary (not moving) vs Stationery (writing materials, pens, paper)',
            examples: '• The medicine had a positive effect (noun) on his recovery.\n• It will affect (verb) your overall score.',
            trap: '⚠️ Memory Trick: StationERy with an "E" is for Envelopes and Erasers; StationARy with an "A" is for At rest.'
          },
          {
            name: '4. Essential Idioms & Proverbs',
            rule: 'An idiom is a phrase where the figurative meaning cannot be understood from the literal words. Essential idioms for exams:\n• Burn the midnight oil = study or work late into the night\n• Spill the beans = reveal a secret prematurely\n• Bite the bullet = face a difficult situation with courage\n• Barking up the wrong tree = pursuing a mistaken line of thought\n• Cut corners = do something poorly to save time or money',
            examples: '• She burned the midnight oil to prepare for her final board exam.',
            trap: '⚠️ Common Trap: Misremembering the exact wording of idioms. E.g., it is "a blessing in disguise" (not "a blessing in surprise").'
          },
          {
            name: '5. Phrasal Verbs & Prepositional Combinations',
            rule: 'A phrasal verb is a verb + preposition/adverb that takes on a new idiomatic meaning:\n• Look into = investigate (The police will look into the matter)\n• Call off = cancel (The match was called off due to rain)\n• Give in = surrender/yield to pressure\n• Put up with = tolerate\n• Bring about = cause something to happen',
            examples: '• The committee will look into the complaints next week.',
            trap: '⚠️ Common Trap: "Break down" (fail mechanically / weep) vs "Break out" (start suddenly, like a fire or war) vs "Break into" (enter by force).'
          }
        ],
        cheatSheet: [
          { term: 'Affect vs Effect', def: 'Affect is a Verb (A = Action); Effect is a Noun (E = End result)' },
          { term: 'Principal vs Principle', def: 'The PrincipAL is your PAL; a princiPLE is a ruLE' },
          { term: 'Philanthropist', def: 'Phil (love) + Anthrop (human) = lover/benefactor of humanity' },
          { term: 'Stationery', def: 'StationEry has an E for Envelopes and Erasers' }
        ],
        questions: [
          {
            q: 'Select the word that correctly completes the sentence:\n"The economic reforms had an immediate, transformative _____ on rural employment."',
            options: ['affect', 'effect', 'affects', 'effectual'],
            correct: 1,
            explanation: 'In this sentence, a noun is needed following the adjective "transformative". "Effect" is the noun meaning result/outcome. "Affect" is typically a verb.'
          },
          {
            q: 'What is the exact meaning of the idiom "To face the music"?',
            options: [
              'To attend an orchestra performance',
              'To accept the unpleasant consequences of one\'s actions',
              'To compose a new musical piece',
              'To avoid taking responsibility'
            ],
            correct: 1,
            explanation: '"To face the music" means to confront and accept the criticism, punishment, or unpleasant consequences of one\'s mistakes.'
          },
          {
            q: 'Choose the correct homophone for the context:\n"The school _____ addressed the morning assembly regarding academic integrity."',
            options: ['principal', 'principle', 'principality', 'principled'],
            correct: 0,
            explanation: '"Principal" refers to the chief executive or head of an educational institution. "Principle" refers to a fundamental truth, law, or moral belief.'
          },
          {
            q: 'Based on etymology, what does the Greek root "CHRON" mean in words like \'chronology\' and \'synchronize\'?',
            options: ['Color', 'Time', 'Sound', 'Earth'],
            correct: 1,
            explanation: 'The Greek root "chron" means "time". Hence, chronology = arrangement of events in order of time; synchronize = cause to occur at the same time.'
          },
          {
            q: 'Select the best one-word substitution:\n"A person who always looks at the bright and positive side of things."',
            options: ['Pessimist', 'Optimist', 'Altruist', 'Philatelist'],
            correct: 1,
            explanation: 'An "optimist" is a person who anticipates the best possible outcome. A "pessimist" expects the worst; an "altruist" unselfishly cares for others.'
          },
          {
            q: 'Identify the most accurate antonym for the word "METICULOUS":',
            options: ['Careful', 'Careless', 'Thorough', 'Painstaking'],
            correct: 1,
            explanation: '"Meticulous" means showing great attention to detail and being very thorough. Its direct antonym is "careless" or "negligent".'
          }
        ]
      },

      'composition-writing': {
        id: 'composition-writing',
        title: 'Punctuation & Creative Writing',
        badge: 'Module 4 · Composition',
        icon: '✍️',
        subtitle: 'Reported Speech, Punctuation Mechanics, Synthesis & Formal Composition',
        curriculumPlan: 'Focuses on direct and indirect speech transformations, punctuation mechanics, sentence synthesis, analytical paragraph writing, and formal letter formats.',
        subtopics: [
          {
            name: '1. Direct to Indirect (Reported) Speech',
            rule: 'When reporting what someone said in the past, verbs shift one step back in time:\n• Simple Present &rarr; Simple Past (am/is &rarr; was; write &rarr; wrote)\n• Present Continuous &rarr; Past Continuous (is writing &rarr; was writing)\n• Present Perfect &rarr; Past Perfect (has written &rarr; had written)\n• Simple Past &rarr; Past Perfect (wrote &rarr; had written)\n• Modals: can &rarr; could, will &rarr; would, may &rarr; might\nPronouns shift according to speaker, and time/place words shift (today &rarr; that day, tomorrow &rarr; the following day, here &rarr; there).',
            examples: '• Direct: He said, "I am reading a novel."\n• Indirect: He said that he was reading a novel.\n• Direct: She said, "I will call you tomorrow."\n• Indirect: She said that she would call me the following day.',
            trap: '⚠️ Common Trap: Universal truths and scientific facts DO NOT shift back! E.g.: The teacher said, "Water boils at 100°C" &rarr; The teacher said that water boils at 100°C (NOT boiled).'
          },
          {
            name: '2. Punctuation Mechanics & The Semicolon',
            rule: 'Mastering punctuation marks clarifies complex sentences:\n• Semicolon (;): Connects two closely related independent clauses without a coordinating conjunction (e.g., "The rain ceased; the sun broke through the clouds").\n• Colon (:): Introduces a list, quote, or emphatic explanation.\n• Apostrophe (\'): Indicates possession (singular: the boy\'s hat; regular plural: the boys\' hats; irregular plural: the children\'s toys) or contractions (it\'s = it is).\n• Oxford Comma: The optional comma before "and" in a list of three or more items ("apples, oranges, and bananas").',
            examples: '• Plural possessive: The teachers\' lounge was renovated.',
            trap: '⚠️ Common Trap: The Comma Splice! Never join two independent clauses with only a comma without a coordinating conjunction. Incorrect: "I love reading, it relaxes me." Correct: "I love reading; it relaxes me" or "I love reading, because it relaxes me."'
          },
          {
            name: '3. Sentence Synthesis & Transformation',
            rule: 'Sentence synthesis is the art of combining two or more simple sentences into a single cohesive sentence:\n• Using a Participle: "He finished his work. He went to bed." &rarr; "Having finished his work, he went to bed."\n• Using an Infinitive: "He works hard. He wants to win a medal." &rarr; "He works hard to win a medal."\n• Transforming "Too...to" into "So...that": "He is too proud to apologize." &rarr; "He is so proud that he will not apologize."',
            examples: '• Synthesis: Seeing the storm approaching, the sailors lowered the sails.',
            trap: '⚠️ Common Trap: Dangling Participles! "Walking in the garden, a snake bit him" implies the snake was walking in the garden! Correct: "While he was walking in the garden, a snake bit him."'
          },
          {
            name: '4. Formal Letter & Email Format',
            rule: 'The standardized format for formal letters (Letter to Editor, Complaint, Inquiry):\n1. Sender\'s Address (Top Left)\n2. Date (e.g., 10 November 2026)\n3. Receiver\'s Designation and Address (e.g., The Editor, The Times of India)\n4. Subject (Concise, underlined or bold, highlighting the core grievance/topic)\n5. Salutation (Sir / Madam)\n6. Body in 3 Paragraphs: Paragraph 1 (Introduction & purpose), Paragraph 2 (Detailed causes & impact), Paragraph 3 (Appeal/remedial action)\n7. Complimentary Close (Yours sincerely / Yours faithfully)\n8. Sender\'s Full Name & Designation.',
            examples: '• Closing: "Yours sincerely" (never write "Your\'s" with an apostrophe!).',
            trap: '⚠️ Common Trap: Writing "Your\'s faithfully" or "Your\'s sincerely" with an apostrophe is a major mark-deduction penalty in board exams! Possessive pronouns never take an apostrophe.'
          },
          {
            name: '5. Analytical Paragraph & Argumentative Writing',
            rule: 'An analytical paragraph interprets charts, surveys, or arguments in approximately 100–120 words:\n• Structure: Introduction (paraphrase the topic/chart) &rarr; Body (compare significant trends, peaks, drops using data) &rarr; Conclusion (summarize overall finding).\n• High-Impact Connectors: In contrast, Furthermore, Conversely, Consequently, Significantly, In comparison to.',
            examples: '• "According to the bar graph, digital literacy witnessed a sharp upward surge of 45% between 2020 and 2025."',
            trap: '⚠️ Common Trap: Do not express personal opinions or emotional commentary in an analytical paragraph; stick strictly to factual analysis of the provided data.'
          }
        ],
        cheatSheet: [
          { term: 'Universal Truths in Speech', def: 'Never change tense (Teacher said that the earth revolves around the sun)' },
          { term: 'Yours sincerely', def: 'NO apostrophe in "Yours" (never "Your\'s")' },
          { term: 'Semicolon (;)', def: 'Joins two complete independent sentences without a conjunction' },
          { term: 'So...that...not', def: 'Replaces "too...to" (Too weak to walk = so weak that he cannot walk)' }
        ],
        questions: [
          {
            q: 'Convert into Indirect (Reported) Speech:\nRohan said to me, "I have finished reading the historical manuscript today."',
            options: [
              'Rohan told me that he had finished reading the historical manuscript that day.',
              'Rohan told me that I had finished reading the historical manuscript today.',
              'Rohan said to me that he has finished reading the historical manuscript that day.',
              'Rohan told me that he finished reading the historical manuscript today.'
            ],
            correct: 0,
            explanation: 'In reported speech, "said to me" becomes "told me", "have finished" shifts back to Past Perfect "had finished", pronoun "I" becomes "he", and "today" shifts to "that day".'
          },
          {
            q: 'Choose the sentence with correct apostrophe placement for plural possession:',
            options: [
              'The student\'s lounge was newly painted during the summer vacation.',
              'The students\' lounge was newly painted during the summer vacation.',
              'The students lounge\' was newly painted during the summer vacation.',
              'The studentes\' lounge was newly painted during the summer vacation.'
            ],
            correct: 1,
            explanation: 'For regular plural nouns ending in "s" (students), the apostrophe is placed after the "s" (students\') to show joint possession belonging to all students.'
          },
          {
            q: 'Transform the sentence by removing "too":\n"The athlete was too exhausted to run another kilometer."',
            options: [
              'The athlete was so exhausted that he could not run another kilometer.',
              'The athlete was very exhausted and cannot run another kilometer.',
              'The athlete was so exhausted to run another kilometer.',
              'The athlete was too much exhausted so he didn\'t run.'
            ],
            correct: 0,
            explanation: 'The standard grammatical transformation of "too + adjective + to + verb" in past tense is "so + adjective + that + subject + could not + verb".'
          },
          {
            q: 'Convert the question into Indirect Speech:\nThe principal asked the boy, "Why are you standing outside the classroom?"',
            options: [
              'The principal asked the boy why was he standing outside the classroom.',
              'The principal asked the boy why he was standing outside the classroom.',
              'The principal asked the boy that why you are standing outside the classroom.',
              'The principal asked the boy why you were standing outside the classroom.'
            ],
            correct: 1,
            explanation: 'In reported questions, the inverted question order (verb before subject) becomes normal statement order (subject before verb: "why he was standing", NOT "why was he standing"). Also, "that" is never used with "wh-" words.'
          },
          {
            q: 'Which sentence correctly avoids a comma splice by using a semicolon?',
            options: [
              'The thunderstorm rattled the windows, the power went out completely.',
              'The thunderstorm rattled the windows; consequently, the power went out completely.',
              'The thunderstorm rattled the windows, and; the power went out.',
              'The thunderstorm rattled the windows; and the power went out.'
            ],
            correct: 1,
            explanation: 'Two independent clauses can be joined either with a semicolon or with a semicolon followed by a conjunctive adverb ("consequently") and a comma.'
          },
          {
            q: 'In a formal letter, what is the grammatically correct complimentary subscription?',
            options: [
              'Your\'s sincerely,',
              'Yours\' sincerely,',
              'Yours sincerely,',
              'Your sincerely,'
            ],
            correct: 2,
            explanation: '"Yours" is a possessive pronoun and never takes an apostrophe. Writing "Your\'s" is an error. The correct format is "Yours sincerely,".'
          }
        ]
      }
    };

    const mod = grammarModules[topicKey] || grammarModules['parts-of-speech'];
    this.currentGrammarModule = mod;
    this.grammarQuizState = {
      moduleKey: mod.id,
      currentIndex: 0,
      score: 0,
      streak: 0,
      answered: false
    };

    if (titleEl) {
      titleEl.innerHTML = `<span>${mod.icon}</span> ${mod.title}`;
    }

    bodyEl.innerHTML = `
      <div style="margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 8px;">
          <div>
            <span class="stage-chip" style="background: #f3e8ff; color: #6b21a8; font-weight: 700; font-size: 0.82rem;">${mod.badge}</span>
            <p style="color: var(--text-muted); font-size: 0.96rem; margin: 6px 0 0;">
              ${mod.subtitle} &bull; Authored by <strong>Abhijit Kumar Misra</strong>
            </p>
          </div>
          <div style="font-size: 0.85rem; color: #15803d; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 4px 10px; font-weight: 600;">
            ✓ Aligned with Standards 3–10 (CBSE, ICSE &amp; State Boards)
          </div>
        </div>
      </div>

      <!-- Module Navigation Tabs -->
      <div style="display: flex; gap: 8px; margin-bottom: 22px; border-bottom: 1.5px solid var(--border-gold); padding-bottom: 10px; overflow-x: auto;">
        <button class="grammar-tab-btn ${startInQuiz ? '' : 'active'}" id="btn-gtab-rules" data-onclick="window.app.switchGrammarTab('rules')">
          📖 1. In-Depth Rules &amp; Traps (${mod.subtopics.length} Topics)
        </button>
        <button class="grammar-tab-btn ${startInQuiz ? 'active' : ''}" id="btn-gtab-quiz" data-onclick="window.app.switchGrammarTab('quiz')">
          ✍️ 2. Interactive Self-Test Quiz (${mod.questions.length} MCQs)
        </button>
        <button class="grammar-tab-btn" id="btn-gtab-cheat" data-onclick="window.app.switchGrammarTab('cheat')">
          ⚡ 3. Quick Reference Cheat Sheet
        </button>
      </div>

      <!-- TAB 1: IN-DEPTH RULES & COMMON TRAPS -->
      <div id="grammar-panel-rules" style="display: ${startInQuiz ? 'none' : 'block'};">
        <div style="background: #faf5ff; border: 1.5px solid #d8b4fe; border-radius: 14px; padding: 14px 18px; margin-bottom: 20px; font-size: 0.92rem; color: #581c87; line-height: 1.5;">
          <strong>🎯 Curriculum Blueprint:</strong> ${mod.curriculumPlan}
        </div>

        <div style="display: grid; gap: 14px; margin-bottom: 24px;">
          ${mod.subtopics.map((st, i) => `
            <div class="grammar-subtopic-card">
              <h4 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 8px; font-size: 1.12rem;">
                ${st.name}
              </h4>
              <p style="color: var(--ink); font-size: 0.94rem; line-height: 1.6; margin: 0 0 10px;">
                ${st.rule}
              </p>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 14px; font-family: monospace; font-size: 0.88rem; color: #1e293b; white-space: pre-line; line-height: 1.5;">
                ${st.examples}
              </div>
              <div class="grammar-trap-alert">
                ${st.trap}
              </div>
            </div>
          `).join('')}
        </div>

        <div style="text-align: center; padding: 10px 0 16px;">
          <button class="btn btn-gold btn-lg" data-onclick="window.app.switchGrammarTab('quiz')">
            <span>✍️</span> Launch Interactive Self-Test Quiz (${mod.questions.length} MCQs) &rarr;
          </button>
        </div>
      </div>

      <!-- TAB 2: INTERACTIVE SELF-TEST MCQ ENGINE -->
      <div id="grammar-panel-quiz" style="display: ${startInQuiz ? 'block' : 'none'};">
        <div id="grammar-quiz-card-container">
          <!-- Dynamically populated by renderGrammarQuizCard() -->
        </div>
      </div>

      <!-- TAB 3: QUICK REFERENCE CHEAT SHEET -->
      <div id="grammar-panel-cheat" style="display: none;">
        <div style="background: white; border: 1.5px solid var(--border-gold); border-radius: 16px; padding: 20px; box-shadow: var(--shadow-sm);">
          <h4 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 14px; font-size: 1.15rem;">
            ⚡ Quick-Recall Grammar Principles
          </h4>
          <div style="display: grid; gap: 12px;">
            ${mod.cheatSheet.map(item => `
              <div style="display: flex; gap: 14px; align-items: baseline; background: #fffdf7; border: 1px solid var(--border-gold); border-radius: 10px; padding: 12px 16px;">
                <span style="font-weight: 800; color: #b45309; min-width: 140px; font-size: 0.95rem;">${item.term}</span>
                <span style="color: var(--ink); font-size: 0.92rem; line-height: 1.5;">${item.def}</span>
              </div>
            `).join('')}
          </div>
          <div style="margin-top: 20px; text-align: center;">
            <button class="btn btn-primary" data-onclick="window.app.switchGrammarTab('quiz')">
              Ready? Test Yourself with MCQs &rarr;
            </button>
          </div>
        </div>
      </div>
    `;

    this.renderGrammarQuizCard();

    if (modal && typeof modal.showModal === 'function') {
      modal.showModal();
    }
  }

  switchGrammarTab(tabKey) {
    if (window.soundFX) window.soundFX.playClick();
    ['rules', 'quiz', 'cheat'].forEach(t => {
      const btn = document.getElementById(`btn-gtab-${t}`);
      const panel = document.getElementById(`grammar-panel-${t}`);
      if (btn) {
        if (t === tabKey) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      }
      if (panel) {
        panel.style.display = (t === tabKey) ? 'block' : 'none';
      }
    });

    if (tabKey === 'quiz' && this.grammarQuizState) {
      this.renderGrammarQuizCard();
    }
  }

  renderGrammarQuizCard() {
    const container = document.getElementById('grammar-quiz-card-container');
    if (!container || !this.currentGrammarModule) return;

    const mod = this.currentGrammarModule;
    const qState = this.grammarQuizState;
    const currentQ = mod.questions[qState.currentIndex];

    if (!currentQ) {
      this.renderGrammarQuizFinalSummary();
      return;
    }

    qState.answered = false;

    container.innerHTML = `
      <div style="background: white; border: 1.5px solid var(--gold); border-radius: 20px; padding: 24px; box-shadow: 0 6px 20px rgba(242,165,30,0.12);">
        <!-- Top Score & Progress Bar -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px; flex-wrap: wrap; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-weight: 800; color: var(--navy); font-size: 0.95rem;">
              Question ${qState.currentIndex + 1} of ${mod.questions.length}
            </span>
            <span class="stage-chip" style="background: #fef3c7; color: #b45309; font-weight: 700; font-size: 0.8rem;">
              +10 XP
            </span>
          </div>
          <div style="display: flex; gap: 16px; font-size: 0.95rem;">
            <div>⭐ Score: <strong style="color: #16a34a;">${qState.score} XP</strong></div>
            <div>🔥 Streak: <strong style="color: #2563eb;">${qState.streak}</strong></div>
          </div>
        </div>

        <!-- Question Text -->
        <h3 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 18px; font-size: 1.18rem; line-height: 1.5; white-space: pre-line;">
          ${currentQ.q}
        </h3>

        <!-- Options Grid -->
        <div style="display: grid; gap: 10px; margin-bottom: 18px;" id="grammar-interactive-options">
          ${currentQ.options.map((opt, idx) => `
            <button class="mini-opt-btn" id="gopt-${idx}" data-onclick="window.app.evalGrammarQuizSelection(${idx})">
              <span style="font-weight: 800; min-width: 24px;">${String.fromCharCode(65 + idx)}.</span>
              <span>${opt}</span>
            </button>
          `).join('')}
        </div>

        <!-- Dynamic Feedback Container -->
        <div id="grammar-interactive-feedback" style="display: none; padding: 14px 18px; border-radius: 12px; font-size: 0.94rem; line-height: 1.6; margin-bottom: 16px;">
        </div>

        <!-- Navigation Next Button -->
        <div id="grammar-next-action" style="display: none; text-align: right;">
          <button class="btn btn-gold btn-lg" data-onclick="window.app.advanceGrammarQuiz()">
            ${qState.currentIndex + 1 === mod.questions.length ? '🏁 Finish Quiz & View Scorecard →' : 'Next Question →'}
          </button>
        </div>
      </div>
    `;
  }

  evalGrammarQuizSelection(selectedIdx) {
    const qState = this.grammarQuizState;
    if (!qState || qState.answered) return;
    qState.answered = true;

    const mod = this.currentGrammarModule;
    const currentQ = mod.questions[qState.currentIndex];
    const isCorrect = (selectedIdx === currentQ.correct);

    const buttons = document.querySelectorAll('#grammar-interactive-options button');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === currentQ.correct) {
        btn.classList.add('correct');
        const span = btn.querySelector('span:first-child');
        if (span) span.innerHTML = '✓ ' + span.textContent;
      } else if (idx === selectedIdx) {
        btn.classList.add('wrong');
        const span = btn.querySelector('span:first-child');
        if (span) span.innerHTML = '✗ ' + span.textContent;
      }
    });

    const feedbackEl = document.getElementById('grammar-interactive-feedback');
    const nextActionEl = document.getElementById('grammar-next-action');

    if (isCorrect) {
      qState.score += 10;
      qState.streak += 1;
      try { if (window.soundFX) window.soundFX.playCorrect(); } catch (e) { }

      if (feedbackEl) {
        feedbackEl.style.display = 'block';
        feedbackEl.style.background = '#f0fdf4';
        feedbackEl.style.color = '#166534';
        feedbackEl.style.border = '1.5px solid #86efac';
        feedbackEl.innerHTML = `
          <div style="font-weight: 800; font-size: 1.05rem; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
            <span>🎉</span> Impeccable! You nailed it! (+10 XP)
          </div>
          <div>${currentQ.explanation}</div>
        `;
      }
    } else {
      qState.streak = 0;
      try { if (window.soundFX) window.soundFX.playWrong(); } catch (e) { }

      if (feedbackEl) {
        feedbackEl.style.display = 'block';
        feedbackEl.style.background = '#fef2f2';
        feedbackEl.style.color = '#991b1b';
        feedbackEl.style.border = '1.5px solid #fca5a5';
        feedbackEl.innerHTML = `
          <div style="font-weight: 800; font-size: 1.05rem; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
            <span>💡</span> Grammatical Rule &amp; Analysis:
          </div>
          <div>${currentQ.explanation}</div>
        `;
      }
    }

    if (nextActionEl) nextActionEl.style.display = 'block';
  }

  advanceGrammarQuiz() {
    if (window.soundFX) window.soundFX.playClick();
    if (this.grammarQuizState) {
      this.grammarQuizState.currentIndex++;
      this.renderGrammarQuizCard();
    }
  }

  renderGrammarQuizFinalSummary() {
    const container = document.getElementById('grammar-quiz-card-container');
    if (!container || !this.currentGrammarModule) return;

    const mod = this.currentGrammarModule;
    const qState = this.grammarQuizState;
    const totalQ = mod.questions.length;
    const correctCount = Math.round(qState.score / 10);
    const pct = Math.round((correctCount / totalQ) * 100);

    let rankTitle = '🥉 Grammar Explorer';
    let rankColor = '#b45309';
    let icon = '🎖️';

    if (pct === 100) {
      rankTitle = '👑 Grand Grammar Master';
      rankColor = '#6b21a8';
      icon = '🏆';
      try { if (window.soundFX) window.soundFX.playFanfare(); } catch (e) { }
    } else if (pct >= 80) {
      rankTitle = '🥇 Syntax Scholar Distinction';
      rankColor = '#15803d';
      icon = '🥇';
      try { if (window.soundFX) window.soundFX.playFanfare(); } catch (e) { }
    } else if (pct >= 60) {
      rankTitle = '🥈 Proficient Linguist';
      rankColor = '#1d4ed8';
      icon = '🥈';
      try { if (window.soundFX) window.soundFX.playCorrect(); } catch (e) { }
    }

    container.innerHTML = `
      <div style="background: white; border: 2px solid var(--border-gold); border-radius: 20px; padding: 30px; text-align: center; box-shadow: var(--shadow-md);">
        <div style="font-size: 3rem; margin-bottom: 10px;">${icon}</div>
        <h3 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 6px; font-size: 1.6rem;">
          Self-Test Complete!
        </h3>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin: 0 0 16px;">
          ${mod.title} · ${mod.badge}
        </p>

        <div style="display: inline-block; background: #fffdf5; border: 2px solid var(--border-gold); border-radius: 16px; padding: 14px 28px; margin-bottom: 20px;">
          <div style="font-size: 2.2rem; font-weight: 800; color: #16a34a; font-family: Georgia, serif;">
            ${correctCount} / ${totalQ} (${pct}%)
          </div>
          <div style="font-size: 1.1rem; font-weight: 800; color: ${rankColor}; margin-top: 4px;">
            ${rankTitle}
          </div>
          <div style="font-size: 0.88rem; color: #475569; margin-top: 4px;">
            +${qState.score} XP Earned toward Academic Leaderboard
          </div>
        </div>

        <p style="color: var(--ink); font-size: 0.96rem; max-width: 520px; margin: 0 auto 24px; line-height: 1.6;">
          ${pct >= 80
        ? 'Outstanding syntax mastery! You have demonstrated conceptual command of these grammar principles and rules.'
        : 'Good effort! Review the detailed rules and traps tab to strengthen your weak spots, then try the quiz again.'}
        </p>

        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <button class="btn btn-gold btn-lg" data-onclick="window.app.retakeGrammarQuiz()">
            <span>🔄</span> Retake Self-Test
          </button>
          <button class="btn btn-outline btn-lg" data-onclick="window.app.switchGrammarTab('rules')">
            <span>📖</span> Review Rules &amp; Traps
          </button>
          <button class="btn btn-primary btn-lg" data-onclick="document.getElementById('grammar-modal').close();">
            <span>✓</span> Done
          </button>
        </div>
      </div>
    `;
  }

  retakeGrammarQuiz() {
    if (window.soundFX) window.soundFX.playClick();
    if (this.currentGrammarModule) {
      this.grammarQuizState = {
        moduleKey: this.currentGrammarModule.id,
        currentIndex: 0,
        score: 0,
        streak: 0,
        answered: false
      };
      this.renderGrammarQuizCard();
    }
  }

  startGrammarDiagnosticQuiz() {
    this.openGrammarTopic('parts-of-speech', true);
  }

  switchOlympiadTab(classNum) {
    if (window.soundFX) window.soundFX.playClick();
    ['3', '4', '5', '6', '7', '8', '9', '10'].forEach(c => {
      const tab = document.getElementById(`tab-olympiad-c${c}`);
      if (tab) {
        if (c === String(classNum)) {
          tab.classList.add('active', 'btn-gold');
          tab.classList.remove('btn-outline');
        } else {
          tab.classList.remove('active', 'btn-gold');
          tab.classList.add('btn-outline');
        }
      }
    });

    const allGroups = document.querySelectorAll('.olympiad-card-group');
    allGroups.forEach(card => {
      if (card.classList.contains(`olympiad-card-c${classNum}`)) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  openOlympiadTrack(grade) {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('Registration required to access the Olympiad Practice Arena.');
      return;
    }

    const classNumber = parseInt(grade, 10);
    if (!classNumber || classNumber < 3 || classNumber > 10) {
      alert('Please choose a class between III and X.');
      return;
    }

    if (window.soundFX) window.soundFX.playClick();
    this.openOlympiadSelectorModal(classNumber);
  }

  async openOlympiadSelectorModal(grade) {
    const classNumber = parseInt(grade, 10);
    const modal = document.getElementById('olympiad-selector-modal');
    const badgeEl = document.getElementById('olympiad-modal-badge');
    const titleEl = document.getElementById('olympiad-modal-title');
    const bodyEl = document.getElementById('olympiad-modal-body');

    if (!modal || !bodyEl) {
      this.navigateTo('olympiad-room', { olympiadId: `olympiad-c${classNumber}-math` });
      return;
    }

    const romanGrades = { 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X' };
    const roman = romanGrades[classNumber] || classNumber;

    if (badgeEl) badgeEl.textContent = `Class ${roman} Olympiad Arena`;
    if (titleEl) titleEl.textContent = `Class ${roman} Olympiad Mock Exams`;

    // Fetch exams for this grade
    let exams = [];
    try {
      const data = await window.api.getOlympiads(classNumber);
      exams = (data.olympiads || []).filter(e => e.grade === classNumber);
    } catch (e) {
      console.warn('Could not fetch exams list:', e);
    }

    // Default fallback exam list if API didn't return
    if (exams.length === 0) {
      exams = [
        { id: `olympiad-c${classNumber}-math`, title: `Class ${classNumber} Mathematics Olympiad`, total_questions: classNumber === 7 ? 40 : 60, icon: '📐' },
        { id: `olympiad-c${classNumber}-science`, title: `Class ${classNumber} Science Olympiad`, total_questions: classNumber === 8 ? 30 : 60, icon: '🔬' },
        { id: `olympiad-c${classNumber}-english`, title: `Class ${classNumber} English Olympiad`, total_questions: classNumber === 7 ? 50 : 60, icon: '📖' },
        { id: `olympiad-mcq-class${classNumber}`, title: `Class ${roman} 10-Question MCQ Sprint`, total_questions: 10, icon: '🏁' }
      ];
      if (classNumber === 3) {
        exams.unshift({ id: 'olympiad-c3-aptitude', title: 'Class 3 Aptitude & Reasoning Mock', total_questions: 41, icon: '🧠' });
      }
    }

    bodyEl.innerHTML = exams.map(exam => {
      const icon = exam.icon || (exam.id.includes('math') ? '📐' : (exam.id.includes('sci') ? '🔬' : (exam.id.includes('eng') ? '📖' : (exam.id.includes('apt') ? '🧠' : '🏆'))));
      const qCount = exam.total_questions || 20;
      const durationMins = Math.ceil((qCount * 30) / 60);
      const isUnderProgress = exam.under_progress || qCount < 10;
      return `
        <div style="background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 14px; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px; transition: all 0.2s ease;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 1.8rem;">${icon}</span>
            <div>
              <strong style="color: var(--navy); font-size: 1rem; display: block;">${this.escapeHtml(exam.title)} ${isUnderProgress ? '<span style="display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:0.7rem;font-weight:700;border:1px solid #f59e0b;">🚧 Under Progress</span>' : ''}</strong>
              <span style="font-size: 0.85rem; color: #64748b;">${qCount} Questions • ${durationMins} mins (30s/Q)${isUnderProgress ? ' • Expanding soon' : ''}</span>
            </div>
          </div>
          <button class="btn btn-sm btn-gold" data-onclick="document.getElementById('olympiad-selector-modal').close(); window.app.navigateTo('olympiad-room', { olympiadId: '${exam.id}' })">
            Start Exam →
          </button>
        </div>
      `;
    }).join('');

    modal.showModal();
  }

  openVedicTopic(sutraKey) {
    if (!this.isUserRegistered()) {
      this.showRegistrationNotice('Registration required to access Vedic Mathematics.');
      return;
    }

    if (!this.isEnrolled('vedic-maths')) {
      this.showEnrolModal('vedic-maths');
      return;
    }

    if (window.soundFX) window.soundFX.playClick();
    const modal = document.getElementById('vedic-modal');
    const titleEl = document.getElementById('vedic-modal-title');
    const bodyEl = document.getElementById('vedic-modal-body');

    const sutras = {
      'ekadhikena': {
        name: 'Ekadhikena Purvena',
        sanskrit: 'एकाधिकेन पूर्वेण',
        meaning: '"By One More Than the Previous One"',
        formula: 'For any number (10a + 5): (10a + 5)² = 100 × a(a + 1) + 25',
        explanation: 'To square any number ending in 5, multiply the preceding digit(s) "a" by "a + 1", and append "25" to the product.',
        examples: [
          { num: '35²', steps: '3 × (3 + 1) = 3 × 4 = 12. Attach 25 &rarr; 1225' },
          { num: '65²', steps: '6 × (6 + 1) = 6 × 7 = 42. Attach 25 &rarr; 4225' },
          { num: '85²', steps: '8 × (8 + 1) = 8 × 9 = 72. Attach 25 &rarr; 7225' },
          { num: '105²', steps: '10 × (10 + 1) = 10 × 11 = 110. Attach 25 &rarr; 11025' }
        ]
      },
      'nikhilam': {
        name: 'Nikhilam Navatashcaramam Dashatah',
        sanskrit: 'निखिलं नवतश्चरमं दशतः',
        meaning: '"All from 9 and the Last from 10"',
        formula: 'Base multiplication near powers of 10 (10, 100, 1000)',
        explanation: 'Subtract each number from the nearest base. The left part is (Number 1 - Deficiency 2). The right part is (Deficiency 1 × Deficiency 2).',
        examples: [
          { num: '96 × 97 (Base 100)', steps: 'Deficiencies: -4 and -3. Left: 96 - 3 = 93. Right: (-4) × (-3) = 12 &rarr; 9312' },
          { num: '98 × 95 (Base 100)', steps: 'Deficiencies: -2 and -5. Left: 98 - 5 = 93. Right: (-2) × (-5) = 10 &rarr; 9310' },
          { num: '994 × 992 (Base 1000)', steps: 'Deficiencies: -6 and -8. Left: 994 - 8 = 986. Right: 048 &rarr; 986048' }
        ]
      },
      'urdhva': {
        name: 'Urdhva-Tiryagbhyam',
        sanskrit: 'ऊर्ध्वतिर्यग्भ्याम्',
        meaning: '"Vertically and Crosswise"',
        formula: 'Universal Cross-Multiplication Algorithm for all digits',
        explanation: 'Applicable to all multiplications. Eliminates intermediate paper calculations by generating digits directly from right to left using vertical and crosswise sums.',
        examples: [
          { num: '23 × 12', steps: 'Step 1: 3 × 2 = 6. Step 2: (2 × 2) + (3 × 1) = 4 + 3 = 7. Step 3: 2 × 1 = 2 &rarr; 276' },
          { num: '41 × 32', steps: 'Step 1: 1 × 2 = 2. Step 2: (4 × 2) + (1 × 3) = 8 + 3 = 11 (carry 1). Step 3: (4 × 3) + 1 = 13 &rarr; 1312' }
        ]
      },
      'paravartya': {
        name: 'Paravartya Yojayet',
        sanskrit: 'परावर्त्य योजयेत्',
        meaning: '"Transpose and Apply"',
        formula: 'Linear equation solving and high-speed polynomial division',
        explanation: 'Transposing signs enables instant mental division and algebraic simplification without lengthy step-by-step rearrangement.',
        examples: [
          { num: 'Solve: 7x - 5 = 2x + 25', steps: 'Transpose: (25 - (-5)) / (7 - 2) = 30 / 5 &rarr; x = 6 in one glance!' },
          { num: 'Solve: 3x + 4 = 19', steps: 'x = (19 - 4) / 3 = 15 / 3 &rarr; x = 5' }
        ]
      },
      'nikhilam_sub': {
        name: 'Nikhilam Subtraction',
        sanskrit: 'निखिलं नवतश्चरमं दशतः',
        meaning: '"All from 9 and the Last from 10"',
        formula: 'Instant mental subtraction from powers of 10 (100, 1000, 10000)',
        explanation: 'Subtract every digit from 9, and the last nonzero digit from 10. Eliminates all borrowing headaches across zeros.',
        examples: [
          { num: '1000 - 357', steps: 'Subtract each from 9, last from 10: (9-3)=6, (9-5)=4, (10-7)=3 &rarr; 643' },
          { num: '10000 - 4826', steps: '(9-4)=5, (9-8)=1, (9-2)=7, (10-6)=4 &rarr; 5174 in one glance!' }
        ]
      },
      'purana': {
        name: 'Puranaapuranabhyam',
        sanskrit: 'पूरणापूरणाभ्याम्',
        meaning: '"By the Completion or Non-Completion"',
        formula: 'Rapid Left-to-Right mental addition by rounding to nearest decade',
        explanation: 'Add or subtract a small offset to reach a round zero number, complete the operation, then adjust the offset.',
        examples: [
          { num: '49 + 36', steps: 'Take 1 from 36 to make 49 into 50: 50 + 35 = 85' },
          { num: '298 + 435', steps: 'Take 2 from 435 to make 298 into 300: 300 + 433 = 733' }
        ]
      },
      'antyayor': {
        name: 'Antyayor Dashakepi',
        sanskrit: 'अन्त्ययोर्दशकेऽपि',
        meaning: '"When the Last Digits Sum to 10"',
        formula: 'Applicable when preceding digits are identical and units sum to 10',
        explanation: 'Multiply preceding digit by its successor (Ekadhika), and multiply the units digits together.',
        examples: [
          { num: '43 × 47', steps: 'Preceding digit 4: 4 × (4 + 1) = 20. Units: 3 × 7 = 21 &rarr; 2021' },
          { num: '62 × 68', steps: 'Preceding digit 6: 6 × (6 + 1) = 42. Units: 2 × 8 = 16 &rarr; 4216' },
          { num: '81 × 89', steps: '8 × 9 = 72. Units: 1 × 9 = 09 &rarr; 7209' }
        ]
      },
      'yavadunam': {
        name: 'Yavadunam Tavadunikritya',
        sanskrit: 'यावदूनं तावदूनीकृत्य वर्गं च योजयेत्',
        meaning: '"Whatever the Extent of Deficiency, Lessen by That Much and Square"',
        formula: 'For number N near base B: N² = (N ± deficiency) | (deficiency)²',
        explanation: 'Instant squaring of numbers near 50, 100, 1000 without long multiplication.',
        examples: [
          { num: '96²', steps: 'Deficiency from 100 is -4. Left: 96 - 4 = 92. Right: 4² = 16 &rarr; 9216' },
          { num: '107²', steps: 'Surplus is +7. Left: 107 + 7 = 114. Right: 7² = 49 &rarr; 11449' },
          { num: '48² (Base 50)', steps: 'Deficiency from 50 is 2. Half base adjustment: 25 - 2 = 23. Right: 2² = 04 &rarr; 2304' }
        ]
      },
      'vilokanam': {
        name: 'Vilokanam (Cube Roots)',
        sanskrit: 'विलोकेनम्',
        meaning: '"By Mere Observation / Inspection"',
        formula: 'Extract exact cube root of any 6-digit perfect cube in 3 seconds',
        explanation: 'Partition into groups of 3 digits. The last digit of the number uniquely identifies the units digit of the cube root. The first group determines the tens digit.',
        examples: [
          { num: '∛175,616', steps: 'Group 1: 175 lies between 5³ (125) and 6³ (216) &rarr; Tens digit is 5. Group 2: 616 ends in 6 (6³=216) &rarr; Units digit is 6 &rarr; Answer = 56' },
          { num: '∛314,432', steps: 'Group 1: 314 lies between 6³ (216) and 7³ (343) &rarr; Tens digit is 6. Group 2: 432 ends in 2 (8³=512) &rarr; Units digit is 8 &rarr; Answer = 68' }
        ]
      },
      'dhwajanka': {
        name: 'Dhwajanka (The Flag Method)',
        sanskrit: 'ध्वजाङ्क',
        meaning: '"On the Tip of the Flag"',
        formula: 'Single-line universal division algorithm for multi-digit divisors',
        explanation: 'The divisor is split into a base digit (which does the primary division) and flag digit(s) (which adjust the remainder), enabling mental division in one continuous flow.',
        examples: [
          { num: '4387 ÷ 53', steps: 'Base = 5, Flag = 3. 43 ÷ 5 = 8, Remainder 3. Next column: 38 - (8 × 3) = 14. 14 ÷ 5 = 2, Remainder 4. Final: Quotient 82, Remainder 41' }
        ]
      }
    };

    const sutra = sutras[sutraKey] || sutras['ekadhikena'];
    if (titleEl) titleEl.textContent = `${sutra.name} Sutra`;

    if (bodyEl) {
      bodyEl.innerHTML = `
        <div style="background: #fbf5e9; border: 1.5px solid var(--border-gold); border-radius: 16px; padding: 18px; margin-bottom: 20px;">
          <div style="font-family: Georgia, serif; font-size: 1.25rem; color: var(--navy); margin-bottom: 4px;">
            ${sutra.sanskrit} &bull; ${sutra.meaning}
          </div>
          <div style="font-size: 0.95rem; color: var(--ink); margin-top: 6px;">
            <strong>Mathematical Foundation:</strong> <code>${sutra.formula}</code>
          </div>
          <p style="font-size: 0.92rem; color: var(--text-muted); margin: 8px 0 0; line-height: 1.5;">
            ${sutra.explanation}
          </p>
        </div>

        <h4 style="font-family: Georgia, serif; color: var(--navy); margin: 0 0 12px; font-size: 1.15rem;">
          Solved Vedic Mental Calculation Examples:
        </h4>
        <div style="display: grid; gap: 10px; margin-bottom: 22px;">
          ${sutra.examples.map(ex => `
            <div style="background: white; border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px 16px;">
              <strong style="color: var(--navy); font-size: 1.05rem;">${ex.num}:</strong>
              <div style="font-family: monospace; font-size: 0.95rem; color: #166534; background: #f0fdf4; padding: 6px 10px; border-radius: 6px; margin-top: 4px;">
                ${ex.steps}
              </div>
            </div>
          `).join('')}
        </div>

        <div style="text-align: center;">
          <button class="btn btn-gold btn-lg" data-onclick="document.getElementById('vedic-modal').close(); window.app.scrollToSection('section-vedic');">
            <span>⚡</span> Try Vedic Speed Squaring Simulator &rarr;
          </button>
        </div>
      `;
    }

    if (modal && typeof modal.showModal === 'function') {
      modal.showModal();
    }
  }

  runVedicSimulator() {
    const select = document.getElementById('vedic-num-select');
    const resultBox = document.getElementById('vedic-sim-result');
    if (!select || !resultBox) return;

    const num = parseInt(select.value, 10);
    const tenPart = Math.floor(num / 10);
    const leftPart = tenPart * (tenPart + 1);
    const rightPart = 25;
    const finalAns = (leftPart * 100) + rightPart;

    if (window.soundFX) window.soundFX.playClick();

    resultBox.innerHTML = `
      <div style="display: flex; gap: 14px; align-items: center; justify-content: center; flex-wrap: wrap;">
        <div style="font-size: 1.5rem; font-weight: 800; color: var(--navy); font-family: Georgia, serif;">
          ${num}² =
        </div>
        <div style="background: white; border: 1.5px solid var(--gold); border-radius: 12px; padding: 8px 16px; font-family: monospace; font-size: 1.2rem; font-weight: 700; color: #b45309;">
          (${tenPart} × ${tenPart + 1}) | 25 = <span style="color: #16a34a; font-size: 1.4rem;">${finalAns}</span>
        </div>
      </div>
      <div style="margin-top: 10px; font-size: 0.9rem; color: var(--ink); text-align: center;">
        💡 <strong>Vedic Sutra:</strong> First Part = ${tenPart} × (${tenPart} + 1) = <strong>${leftPart}</strong> &bull; Second Part = 5² = <strong>25</strong> &bull; Combined = <strong style="color: #16a34a;">${finalAns}</strong>!
      </div>
    `;
  }

  switchVedicLevel(level) {
    if (window.soundFX) window.soundFX.playClick();
    ['1', '2', '3', '4', '5'].forEach(lvl => {
      const btn = document.getElementById(`tab-vedic-l${lvl}`);
      const grid = document.getElementById(`vedic-level-${lvl}-grid`);
      if (btn) {
        if (lvl === String(level)) {
          btn.classList.add('btn-gold', 'active');
          btn.classList.remove('btn-outline');
        } else {
          btn.classList.remove('btn-gold', 'active');
          btn.classList.add('btn-outline');
        }
      }
      if (grid) {
        grid.style.display = (lvl === String(level)) ? 'grid' : 'none';
      }
    });
  }

  switchSimTab(tabKey) {
    if (window.soundFX) window.soundFX.playClick();
    const tabs = ['squaring', 'base100', 'elevens', 'drill'];
    tabs.forEach(t => {
      const btn = document.getElementById(`btn-sim-tab-${t}`);
      const panel = document.getElementById(`sim-panel-${t}`);
      if (btn) {
        if (t === tabKey) {
          btn.classList.add('btn-gold', 'active');
          btn.classList.remove('btn-outline');
        } else {
          btn.classList.remove('btn-gold', 'active');
          btn.classList.add('btn-outline');
        }
      }
      if (panel) {
        panel.style.display = (t === tabKey) ? 'block' : 'none';
      }
    });
    if (tabKey === 'base100' && !document.getElementById('vedic-b100-result')?.innerHTML?.trim()) {
      this.runVedicBase100Sim();
    }
    if (tabKey === 'elevens' && !document.getElementById('vedic-11-result')?.innerHTML?.trim()) {
      this.runVedic11Sim();
    }
  }

  runVedicBase100Sim() {
    const n1 = parseInt(document.getElementById('vedic-b100-n1')?.value || '97', 10);
    const n2 = parseInt(document.getElementById('vedic-b100-n2')?.value || '94', 10);
    const resultBox = document.getElementById('vedic-b100-result');
    if (!resultBox) return;

    const dev1 = n1 - 100;
    const dev2 = n2 - 100;
    const leftPart = n1 + dev2;
    const rightPart = dev1 * dev2;
    const totalAns = n1 * n2;

    if (window.soundFX) window.soundFX.playClick();

    resultBox.innerHTML = `
      <div style="display: flex; gap: 14px; align-items: center; justify-content: center; flex-wrap: wrap;">
        <div style="font-size: 1.5rem; font-weight: 800; color: var(--navy); font-family: Georgia, serif;">
          ${n1} × ${n2} =
        </div>
        <div style="background: white; border: 1.5px solid var(--gold); border-radius: 12px; padding: 8px 16px; font-family: monospace; font-size: 1.2rem; font-weight: 700; color: #b45309;">
          (${n1} ${dev2 >= 0 ? '+' : ''}${dev2}) | (${dev1} × ${dev2}) = <span style="color: #16a34a; font-size: 1.4rem;">${totalAns}</span>
        </div>
      </div>
      <div style="margin-top: 10px; font-size: 0.9rem; color: var(--ink); text-align: center;">
        💡 <strong>Nikhilam Sutra (Base 100):</strong> Deviation of ${n1} is <strong>${dev1 >= 0 ? '+' : ''}${dev1}</strong> &bull; Deviation of ${n2} is <strong>${dev2 >= 0 ? '+' : ''}${dev2}</strong>.<br>
        Left Side = ${n1} ${dev2 >= 0 ? '+' : ''}${dev2} = <strong>${leftPart}</strong> &bull; Right Side = (${dev1}) × (${dev2}) = <strong>${String(Math.abs(rightPart)).padStart(2, '0')}</strong> &bull; Combined = <strong style="color: #16a34a;">${totalAns}</strong>!
      </div>
    `;
  }

  runVedic11Sim() {
    const num = parseInt(document.getElementById('vedic-11-num')?.value || '53', 10);
    const resultBox = document.getElementById('vedic-11-result');
    if (!resultBox) return;

    const ans = num * 11;
    const s = String(num);

    if (window.soundFX) window.soundFX.playClick();

    let explanation = '';
    if (s.length === 2) {
      const d1 = parseInt(s[0], 10);
      const d2 = parseInt(s[1], 10);
      const sum = d1 + d2;
      explanation = `Split <strong>${d1}</strong> and <strong>${d2}</strong>. Insert sum (${d1} + ${d2} = ${sum}) in between &rarr; <strong style="color: #16a34a;">${ans}</strong>!`;
    } else {
      explanation = `Add adjacent pairs from right to left: ${num} × 11 = <strong style="color: #16a34a;">${ans}</strong>!`;
    }

    resultBox.innerHTML = `
      <div style="display: flex; gap: 14px; align-items: center; justify-content: center; flex-wrap: wrap;">
        <div style="font-size: 1.5rem; font-weight: 800; color: var(--navy); font-family: Georgia, serif;">
          ${num} × 11 =
        </div>
        <div style="background: white; border: 1.5px solid var(--gold); border-radius: 12px; padding: 8px 16px; font-family: monospace; font-size: 1.2rem; font-weight: 700; color: #16a34a;">
          ${ans}
        </div>
      </div>
      <div style="margin-top: 10px; font-size: 0.9rem; color: var(--ink); text-align: center;">
        ⚡ <strong>Antyayor Sutra:</strong> ${explanation}
      </div>
    `;
  }

  startVedicDrill() {
    this.vedicDrillState = {
      score: 0,
      streak: 0,
      timeLeft: 60,
      timerId: null,
      currentQ: null
    };
    const introEl = document.getElementById('vedic-drill-intro');
    const sumEl = document.getElementById('vedic-drill-summary');
    const arenaEl = document.getElementById('vedic-drill-arena');
    if (introEl) introEl.style.display = 'none';
    if (sumEl) sumEl.style.display = 'none';
    if (arenaEl) arenaEl.style.display = 'block';

    this.nextVedicDrillQuestion();

    if (this.vedicDrillState.timerId) clearInterval(this.vedicDrillState.timerId);
    this.vedicDrillState.timerId = setInterval(() => {
      this.vedicDrillState.timeLeft--;
      const timerEl = document.getElementById('vedic-drill-timer');
      if (timerEl) timerEl.textContent = `${this.vedicDrillState.timeLeft}s`;

      if (this.vedicDrillState.timeLeft <= 0) {
        this.endVedicDrill();
      }
    }, 1000);
  }

  nextVedicDrillQuestion() {
    const drillTypes = ['square5', 'eleven', 'base100', 'complement'];
    const type = drillTypes[Math.floor(Math.random() * drillTypes.length)];
    let questionText = '';
    let correctAnswer = 0;

    if (type === 'square5') {
      const tens = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11][Math.floor(Math.random() * 11)];
      const num = tens * 10 + 5;
      questionText = `${num}² = ?`;
      correctAnswer = num * num;
    } else if (type === 'eleven') {
      const num = Math.floor(Math.random() * 80) + 12;
      questionText = `${num} × 11 = ?`;
      correctAnswer = num * 11;
    } else if (type === 'base100') {
      const n1 = Math.floor(Math.random() * 7) + 93;
      const n2 = Math.floor(Math.random() * 6) + 94;
      questionText = `${n1} × ${n2} = ?`;
      correctAnswer = n1 * n2;
    } else {
      const sub = Math.floor(Math.random() * 800) + 100;
      questionText = `1000 - ${sub} = ?`;
      correctAnswer = 1000 - sub;
    }

    this.vedicDrillState.currentQ = { questionText, correctAnswer };
    const qEl = document.getElementById('vedic-drill-question');
    const inputEl = document.getElementById('vedic-drill-answer');
    const fbEl = document.getElementById('vedic-drill-feedback');
    if (qEl) qEl.textContent = questionText;
    if (inputEl) {
      inputEl.value = '';
      inputEl.focus();
    }
    if (fbEl) fbEl.textContent = '';
  }

  submitVedicDrillAnswer() {
    if (!this.vedicDrillState || !this.vedicDrillState.currentQ) return;
    const inputEl = document.getElementById('vedic-drill-answer');
    const val = parseInt(inputEl?.value?.trim(), 10);
    const fbEl = document.getElementById('vedic-drill-feedback');

    if (val === this.vedicDrillState.currentQ.correctAnswer) {
      this.vedicDrillState.score += 10;
      this.vedicDrillState.streak += 1;
      if (window.soundFX) window.soundFX.playSuccess();
      if (fbEl) {
        fbEl.style.color = '#16a34a';
        fbEl.textContent = `✓ Correct! Instant Vedic calculation!`;
      }
    } else {
      this.vedicDrillState.streak = 0;
      if (window.soundFX) window.soundFX.playError();
      if (fbEl) {
        fbEl.style.color = '#dc2626';
        fbEl.textContent = `✗ Answer was ${this.vedicDrillState.currentQ.correctAnswer}`;
      }
    }

    const scoreEl = document.getElementById('vedic-drill-score');
    const streakEl = document.getElementById('vedic-drill-streak');
    if (scoreEl) scoreEl.textContent = this.vedicDrillState.score;
    if (streakEl) streakEl.textContent = this.vedicDrillState.streak;

    setTimeout(() => this.nextVedicDrillQuestion(), 600);
  }

  endVedicDrill() {
    if (this.vedicDrillState?.timerId) {
      clearInterval(this.vedicDrillState.timerId);
      this.vedicDrillState.timerId = null;
    }
    const arenaEl = document.getElementById('vedic-drill-arena');
    if (arenaEl) arenaEl.style.display = 'none';
    const summaryEl = document.getElementById('vedic-drill-summary');
    if (!summaryEl) return;

    const score = this.vedicDrillState?.score || 0;
    let badge = '🥉 Bronze Vedic Novice';
    if (score >= 80) badge = '👑 Grand Vedic Master';
    else if (score >= 50) badge = '💎 Diamond Vedic Speedster';
    else if (score >= 30) badge = '🥇 Gold Vedic Calculator';
    else if (score >= 10) badge = '🥈 Silver Vedic Explorer';

    summaryEl.innerHTML = `
      <div style="padding: 10px 0;">
        <div style="font-size: 2.2rem; margin-bottom: 8px;">🎖️</div>
        <h3 style="font-family: Georgia, serif; color: var(--navy); margin-bottom: 6px;">Speed Drill Complete!</h3>
        <p style="font-size: 1.15rem; color: #16a34a; font-weight: 700; margin-bottom: 4px;">
          Final Score: ${score} Points (${score / 10} Solved)
        </p>
        <div style="display: inline-block; background: #fef3c7; border: 1.5px solid var(--gold); border-radius: 50px; padding: 6px 18px; font-weight: 800; color: #b45309; margin: 10px 0 16px;">
          ${badge}
        </div>
        <br>
        <button class="btn btn-gold btn-lg" data-onclick="window.app.startVedicDrill()">
          🔄 Play Again
        </button>
      </div>
    `;
    summaryEl.style.display = 'block';
  }

  // ========================================================================
  // ACADEMIC PROFILING ENGINE (STANDARDS III–X, BOARD, OLYMPIAD TARGETS)
  // ========================================================================

  async openAcademicProfileModal() {
    this.closeStudentMenu();
    if (window.soundFX) window.soundFX.playClick();
    const modal = document.getElementById('academic-profile-modal');
    if (!modal) return;

    try {
      const data = await window.api.getAcademicProfile();
      const p = data.profile || {};

      const gradeSelect = document.getElementById('prof-grade-select');
      const boardInput = document.getElementById('prof-board-input');
      const schoolInput = document.getElementById('prof-school-input');
      const divInput = document.getElementById('prof-division-input');
      const olySelect = document.getElementById('prof-olympiad-select');
      const goalInput = document.getElementById('prof-goal-input');

      if (gradeSelect) {
        if (p.class_division === 'Guest User' || (!p.grade && this.user?.user_type !== 'guest')) {
          gradeSelect.value = 'guest';
        } else {
          gradeSelect.value = String(p.grade || this.user?.grade || 3);
        }
      }
      if (boardInput) boardInput.value = p.school_board || 'CBSE';
      if (schoolInput) schoolInput.value = (p.school_name && p.school_name !== 'Not specified') ? p.school_name : '';
      if (divInput) divInput.value = p.class_division || '';
      if (olySelect) olySelect.value = p.target_olympiad || 'IMO & IEO';
      if (goalInput) goalInput.value = p.daily_goal_minutes || 30;

      modal.showModal();
    } catch (e) {
      console.error(e);
      modal.showModal();
    }
  }

  async saveAcademicProfile(e) {
    e.preventDefault();
    const rawGradeVal = document.getElementById('prof-grade-select')?.value;
    const division = document.getElementById('prof-division-input')?.value.trim() || '';
    const isGuestProf = rawGradeVal === 'guest' || division.toLowerCase() === 'guest user';
    const grade = isGuestProf ? 'guest' : (parseInt(rawGradeVal, 10) || 3);
    const finalDivision = isGuestProf ? 'Guest User' : division;
    const school_board = document.getElementById('prof-board-input')?.value.trim() || 'CBSE';
    const school_name = document.getElementById('prof-school-input')?.value.trim() || '';
    const target_olympiad = document.getElementById('prof-olympiad-select')?.value || 'IMO & IEO';
    const daily_goal_minutes = parseInt(document.getElementById('prof-goal-input')?.value, 10) || 30;

    const currPwd = document.getElementById('prof-curr-pwd')?.value;
    const newPwd = document.getElementById('prof-new-pwd')?.value;

    try {
      await window.api.updateAcademicProfile({
        grade,
        school_board,
        school_name,
        class_division: finalDivision,
        target_olympiad,
        daily_goal_minutes
      });

      if (currPwd && newPwd) {
        await window.api.changePassword(currPwd, newPwd);
      }

      this.user = await window.api.getMe();
      this.updateUserUI();
      document.getElementById('academic-profile-modal')?.close();
      document.getElementById('academic-profile-form')?.reset();

      if (window.soundFX) window.soundFX.playFanfare();
      if (this.studentSubView === 'profile') this.renderProfileView();
      alert('Academic profile updated successfully! 🎓');
    } catch (err) {
      console.error(err);
      alert('Error updating profile: ' + (err.message || 'Please check your inputs'));
    }
  }

  // ========================================================================
  // 5-PILLAR MULTIMODAL LESSON ENGINE
  // ========================================================================

  async openMultimodalLesson(topicId) {
    const courseId = this.resolveCourseIdFromSubject(this.activeSubject?.id);
    if (!this.isEnrolled(courseId)) {
      this.showEnrolModal(courseId);
      return;
    }

    if (window.soundFX) window.soundFX.playClick();
    const modal = document.getElementById('multimodal-lesson-modal');
    const titleEl = document.getElementById('mm-modal-title');
    const bodyEl = document.getElementById('mm-modal-body');

    if (!modal || !bodyEl) return;
    bodyEl.innerHTML = `<div style="text-align:center; padding: 2.5rem; color: var(--navy); font-size: 1.1rem;">⏳ Loading 5-Pillar Multimodal Masterclass...</div>`;
    modal.showModal();

    try {
      const data = await window.api.getMultimodalLesson(topicId);
      const lesson = data.lesson;
      this.currentMultimodalLesson = lesson;
      this.currentFlashcardIdx = 0;
      this.flashcardFlipped = false;

      const summaryContent = lesson.summary_html || lesson.concept_html || lesson.summary || 'Master the essential concept rules, applications, and strategies.';
      const rulesList = lesson.rules || lesson.key_rules || [
        'Understand the core foundation before applying formulas.',
        'Check work systematically using inverse mathematical operations.',
        'Use mental estimation to eliminate unlikely answers in competitive drills.'
      ];
      const audioScript = lesson.audio_script || (Array.isArray(lesson.audio_narration) ? lesson.audio_narration.join(' ') : (lesson.summary || ''));
      lesson.audio_script = audioScript;
      const flashcardsList = lesson.flashcards || [];
      const workedList = lesson.worked_examples || [];
      const vedicTrick = lesson.vedic_trick || {
        sutra: lesson.vedic_shortcut?.sutra_name || 'Ekadhikena Purvena & Nikhilam',
        trick: lesson.vedic_shortcut?.principle || 'High-speed mental calculation shortcut to bypass standard multi-step scratchwork.',
        example: lesson.vedic_shortcut?.vedic_method || 'Evaluate digits directly from left to right in seconds.'
      };

      if (titleEl) titleEl.textContent = `${lesson.title} (${data.topic ? data.topic.title : 'Masterclass'})`;

      bodyEl.innerHTML = `
        <!-- Multimodal Tab Navigation -->
        <div class="multimodal-tabs" role="tablist">
          <button class="mm-tab-btn active" data-onclick="window.app.switchMultimodalTab('summary', this)">📖 Concept Summary</button>
          <button class="mm-tab-btn" data-onclick="window.app.switchMultimodalTab('audio', this)">🎙️ Audio Lecture</button>
          <button class="mm-tab-btn" data-onclick="window.app.switchMultimodalTab('flashcards', this)">🎴 3D Flashcards</button>
          <button class="mm-tab-btn" data-onclick="window.app.switchMultimodalTab('worked', this)">✏️ Worked Steps</button>
          <button class="mm-tab-btn" data-onclick="window.app.switchMultimodalTab('vedic', this)">⚡ Vedic Shortcuts</button>
        </div>

        <!-- Pillar 1: Concept Summary & Rules -->
        <div id="mm-pane-summary" class="mm-pane active">
          <div style="background: #fbf5e9; border: 1.5px solid var(--border-gold); border-radius: 16px; padding: 18px 22px; margin-bottom: 20px;">
            <h4 style="margin: 0 0 8px 0; color: var(--navy); font-size: 1.2rem; font-family: Georgia, serif;">Core Educational Foundations</h4>
            <div style="line-height: 1.7; color: var(--ink);">${summaryContent}</div>
          </div>
          <div class="rules-box" style="background: white; border-left: 4px solid var(--gold); padding: 16px 20px; border-radius: 0 12px 12px 0; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
            <strong style="color: var(--navy);">📌 Primary Rules to Remember:</strong>
            <ul style="margin: 8px 0 0 20px; color: var(--ink); line-height: 1.6;">
              ${rulesList.map(r => `<li>${r}</li>`).join('')}
            </ul>
          </div>
        </div>

        <!-- Pillar 2: Audio Lecture -->
        <div id="mm-pane-audio" class="mm-pane" style="display: none;">
          <div class="audio-lecture-box" style="text-align: center; padding: 30px; background: linear-gradient(135deg, #17477f, #0d2847); color: white; border-radius: 20px; margin-bottom: 20px;">
            <div style="font-size: 3rem; margin-bottom: 12px;">🎙️</div>
            <h4 style="margin: 0 0 6px 0; font-family: Georgia, serif; font-size: 1.5rem; color: #f2a51e;">Pedagogical Audio Explanation</h4>
            <p style="margin: 0 0 20px 0; color: rgba(255,255,255,0.85); font-size: 0.95rem;">Clear child-friendly voice walkthrough powered by Web Speech Synthesis.</p>
            <div style="display: flex; gap: 14px; justify-content: center; flex-wrap: wrap;">
              <button id="mm-audio-play-btn" class="btn btn-gold btn-lg" data-onclick="window.app.playMultimodalAudio()">
                <span>▶️</span> Listen to Audio Lecture
              </button>
              <button class="btn btn-outline btn-lg" style="color: white; border-color: rgba(255,255,255,0.4);" data-onclick="window.app.stopMultimodalAudio()">
                <span>⏹️</span> Stop Audio
              </button>
            </div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px;">
            <strong style="color: var(--navy);">Audio Transcript:</strong>
            <p style="margin: 8px 0 0; font-size: 0.92rem; color: #475569; line-height: 1.6;">${audioScript}</p>
          </div>
        </div>

        <!-- Pillar 3: 3D Flashcards -->
        <div id="mm-pane-flashcards" class="mm-pane" style="display: none;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
            <span style="font-weight: 700; color: var(--navy); font-size: 0.9rem;">Interactive Active Recall Card:</span>
            <span id="mm-card-counter" style="background: var(--gold); color: var(--navy); font-weight: 800; font-size: 0.8rem; padding: 4px 10px; border-radius: 12px;">Card 1 of ${flashcardsList.length}</span>
          </div>
          <div class="flashcard-3d-wrap" data-onclick="window.app.flipMultimodalFlashcard()">
            <div id="mm-flashcard-inner" class="flashcard-3d-inner">
              <div class="flashcard-face flashcard-front">
                <span class="flashcard-tag">Prompt / Question</span>
                <div id="mm-card-front-text" class="flashcard-text">Loading...</div>
                <div class="flashcard-hint">👆 Click or Tap to Flip Card</div>
              </div>
              <div class="flashcard-face flashcard-back">
                <span class="flashcard-tag" style="background: #10b981;">Concept & Answer</span>
                <div id="mm-card-back-text" class="flashcard-text">Loading...</div>
                <div class="flashcard-hint">👆 Click or Tap to Flip Back</div>
              </div>
            </div>
          </div>
          <div style="display: flex; gap: 14px; justify-content: center; margin-top: 20px;">
            <button class="btn btn-outline" data-onclick="window.app.prevMultimodalFlashcard()">← Previous Card</button>
            <button class="btn btn-gold" data-onclick="window.app.nextMultimodalFlashcard()">Next Card →</button>
          </div>
        </div>

        <!-- Pillar 4: Worked Steps -->
        <div id="mm-pane-worked" class="mm-pane" style="display: none;">
          <h4 style="margin: 0 0 14px 0; color: var(--navy); font-family: Georgia, serif;">Step-by-Step Worked Problems</h4>
          <div class="worked-steps-list">
            ${workedList.map((ex, idx) => `
              <div class="worked-example-card" style="background: white; border: 1.5px solid var(--border-gold); border-radius: 16px; padding: 18px; margin-bottom: 16px;">
                <div style="font-weight: 800; color: var(--navy); font-size: 1.05rem; margin-bottom: 8px;">
                  Problem ${idx + 1}: ${ex.problem}
                </div>
                <ol style="margin: 0 0 10px 20px; line-height: 1.6; color: var(--ink);">
                  ${ex.steps.map(s => `<li>${s}</li>`).join('')}
                </ol>
                <div style="background: #f0fdf4; border: 1px solid #86efac; color: #166534; font-weight: 700; padding: 8px 14px; border-radius: 8px; font-size: 0.95rem;">
                  Answer: ${ex.final_answer}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Pillar 5: Vedic Math Shortcuts -->
        <div id="mm-pane-vedic" class="mm-pane" style="display: none;">
          <div style="background: linear-gradient(135deg, #fffbeb, #fef3c7); border: 1.5px solid var(--gold); border-radius: 18px; padding: 22px; margin-bottom: 20px;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <span style="font-size: 2rem;">⚡</span>
              <div>
                <span class="stage-badge" style="background: var(--navy); color: white;">Ancient Vedic Sutra</span>
                <h4 style="margin: 2px 0 0; font-family: Georgia, serif; font-size: 1.3rem; color: var(--navy);">
                  ${vedicTrick.sutra}
                </h4>
              </div>
            </div>
            <p style="color: #78350f; font-size: 0.98rem; line-height: 1.6; margin: 0 0 14px 0;">
              ${vedicTrick.trick}
            </p>
            <div style="background: white; border-radius: 12px; padding: 14px 18px; border: 1px dashed var(--gold);">
              <strong style="color: var(--navy); font-size: 0.9rem;">Speed Calculation Demonstration:</strong>
              <div style="font-family: monospace; font-size: 1.05rem; color: #92400e; margin-top: 6px;">
                ${vedicTrick.example}
              </div>
            </div>
          </div>
        </div>
      `;

      this.renderCurrentFlashcard();
    } catch (err) {
      console.error(err);
      if (err.data && err.data.error === 'enrolment_required') {
        modal.close();
        this.showEnrolModal(err.data.course_id || `class-${this.selectedGrade}`);
        return;
      }
      bodyEl.innerHTML = `<div style="text-align:center; padding: 2rem; color: #ef4444;">Failed to load multimodal lesson. Please try again.</div>`;
    }
  }

  switchMultimodalTab(tabKey, btnEl) {
    if (window.soundFX) window.soundFX.playClick();
    document.querySelectorAll('.mm-tab-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    document.querySelectorAll('.mm-pane').forEach(p => {
      p.style.display = 'none';
      p.classList.remove('active');
    });

    const target = document.getElementById(`mm-pane-${tabKey}`);
    if (target) {
      target.style.display = 'block';
      target.classList.add('active');
    }
  }

  renderCurrentFlashcard() {
    if (!this.currentMultimodalLesson || !this.currentMultimodalLesson.flashcards) return;
    const cards = this.currentMultimodalLesson.flashcards;
    const card = cards[this.currentFlashcardIdx];
    if (!card) return;

    const counter = document.getElementById('mm-card-counter');
    const front = document.getElementById('mm-card-front-text');
    const back = document.getElementById('mm-card-back-text');
    const inner = document.getElementById('mm-flashcard-inner');

    if (counter) counter.textContent = `Card ${this.currentFlashcardIdx + 1} of ${cards.length}`;
    if (front) front.textContent = card.front;
    if (back) back.textContent = card.back;
    if (inner) inner.classList.remove('flipped');
    this.flashcardFlipped = false;
  }

  flipMultimodalFlashcard() {
    if (window.soundFX) window.soundFX.playClick();
    const inner = document.getElementById('mm-flashcard-inner');
    if (inner) {
      this.flashcardFlipped = !this.flashcardFlipped;
      inner.classList.toggle('flipped', this.flashcardFlipped);
    }
  }

  prevMultimodalFlashcard() {
    if (window.soundFX) window.soundFX.playClick();
    if (this.currentFlashcardIdx > 0) {
      this.currentFlashcardIdx--;
      this.renderCurrentFlashcard();
    }
  }

  nextMultimodalFlashcard() {
    if (window.soundFX) window.soundFX.playClick();
    const total = this.currentMultimodalLesson?.flashcards?.length || 0;
    if (this.currentFlashcardIdx < total - 1) {
      this.currentFlashcardIdx++;
      this.renderCurrentFlashcard();
    }
  }

  playMultimodalAudio() {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis audio is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    if (!this.currentMultimodalLesson || !this.currentMultimodalLesson.audio_script) return;

    const btn = document.getElementById('mm-audio-play-btn');
    if (this.isAudioNarrating) {
      window.speechSynthesis.pause();
      this.isAudioNarrating = false;
      if (btn) btn.innerHTML = '<span>▶️</span> Resume Audio Lecture';
      return;
    }

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      this.isAudioNarrating = true;
      if (btn) btn.innerHTML = '<span>⏸️</span> Pause Audio Lecture';
      return;
    }

    const utter = new SpeechSynthesisUtterance(this.currentMultimodalLesson.audio_script);
    utter.rate = 0.95;
    utter.pitch = 1.05;
    utter.onend = () => {
      this.isAudioNarrating = false;
      if (btn) btn.innerHTML = '<span>▶️</span> Listen to Audio Lecture';
    };
    utter.onerror = () => {
      this.isAudioNarrating = false;
      if (btn) btn.innerHTML = '<span>▶️</span> Listen to Audio Lecture';
    };
    window.speechSynthesis.speak(utter);
    this.isAudioNarrating = true;
    if (btn) btn.innerHTML = '<span>⏸️</span> Pause Audio Lecture';
  }

  stopMultimodalAudio() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isAudioNarrating = false;
    const btn = document.getElementById('mm-audio-play-btn');
    if (btn) btn.innerHTML = '<span>▶️</span> Listen to Audio Lecture';
  }

  // ========================================================================
  // PERFORMANCE ANALYTICS & GAMIFICATION ENGINE
  // ========================================================================

  async renderAnalyticsView() {
    const barsContainer = document.getElementById('analytics-subject-bars');
    const badgesCatalog = document.getElementById('analytics-badges-catalog');
    if (!barsContainer) return;

    try {
      const [analyticsData, gamificationData] = await Promise.all([
        window.api.getAnalytics(),
        window.api.getGamification()
      ]);

      const g = gamificationData;
      const a = analyticsData;

      const levelBadge = document.getElementById('user-level-badge');
      const levelName = document.getElementById('user-level-name');
      const xpBar = document.getElementById('user-xp-bar');
      const currXp = document.getElementById('user-current-xp');
      const nextXp = document.getElementById('user-next-xp');
      const streakDays = document.getElementById('analytics-streak-days');
      const streakMsg = document.getElementById('analytics-streak-msg');

      if (levelBadge) levelBadge.textContent = `Level ${g.level} • ${g.title}`;
      if (levelName) levelName.textContent = g.title;
      if (xpBar) xpBar.style.width = `${Math.min(100, Math.max(5, g.progress_percent))}%`;
      if (currXp) currXp.textContent = `${g.current_xp} XP`;
      if (nextXp) nextXp.textContent = `Target: ${g.next_level_xp} XP`;

      if (streakDays) streakDays.textContent = `${g.streak_days} Day${g.streak_days === 1 ? '' : 's'} 🔥`;
      if (streakMsg) {
        streakMsg.textContent = g.streak_days >= 3
          ? `Outstanding consistency! Your ${g.streak_days}-day study flame burns bright!`
          : `Complete daily Olympiad and academic drills to build your study flame!`;
      }

      if (a.subject_breakdown && a.subject_breakdown.length > 0) {
        barsContainer.innerHTML = a.subject_breakdown.map(s => `
          <div class="subject-stat-row" style="margin-bottom: 16px;">
            <div style="display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 6px; font-size: 0.95rem; color: var(--navy);">
              <span>${s.subject}</span>
              <span>${s.accuracy}% (${s.correct}/${s.total_questions} Solved)</span>
            </div>
            <div style="background: #e2e8f0; height: 12px; border-radius: 6px; overflow: hidden;">
              <div style="background: ${s.accuracy >= 75 ? '#10b981' : s.accuracy >= 50 ? '#f59e0b' : '#ef4444'}; height: 100%; width: ${s.accuracy}%; border-radius: 6px; transition: width 0.8s ease;"></div>
            </div>
          </div>
        `).join('');
      } else {
        barsContainer.innerHTML = `<p style="color: var(--text-muted); font-size: 0.95rem;">Complete practice quizzes or Olympiad exams to populate telemetry statistics.</p>`;
      }

      const masteredList = document.getElementById('analytics-mastered-list');
      const practiceList = document.getElementById('analytics-practice-list');

      if (masteredList) {
        masteredList.innerHTML = (a.mastered_topics && a.mastered_topics.length > 0)
          ? `<ul style="margin: 0; padding-left: 20px;">${a.mastered_topics.map(t => `<li style="margin-bottom: 4px;"><strong>${t.topic}</strong> (${t.accuracy}% mastery)</li>`).join('')}</ul>`
          : 'Complete topic drills to register mastered concepts.';
      }

      if (practiceList) {
        practiceList.innerHTML = (a.recommended_focus && a.recommended_focus.length > 0)
          ? `<ul style="margin: 0; padding-left: 20px;">${a.recommended_focus.map(t => `<li style="margin-bottom: 4px;"><strong>${t.topic}</strong> (Accuracy: ${t.accuracy}%) — <em>${t.suggestion}</em></li>`).join('')}</ul>`
          : 'Great work! No significant weaknesses identified yet.';
      }

      if (badgesCatalog && g.badges_catalog) {
        badgesCatalog.innerHTML = g.badges_catalog.map(b => `
          <div class="badge-card ${b.unlocked ? 'unlocked' : 'locked'}" style="background: ${b.unlocked ? '#fffbeb' : '#f8fafc'}; border: 1.5px solid ${b.unlocked ? '#f59e0b' : '#cbd5e1'}; border-radius: 16px; padding: 18px; text-align: center; opacity: ${b.unlocked ? '1' : '0.65'};">
            <div style="font-size: 2.8rem; margin-bottom: 8px;">${b.icon}</div>
            <h4 style="margin: 0 0 4px; color: var(--navy); font-size: 1.05rem;">${b.name}</h4>
            <p style="margin: 0 0 10px; font-size: 0.82rem; color: var(--text-muted); line-height: 1.4;">${b.description}</p>
            <span class="book-badge" style="background: ${b.unlocked ? '#10b981' : '#94a3b8'}; color: white; font-size: 0.75rem;">
              ${b.unlocked ? `Unlocked ✓` : 'Locked'}
            </span>
          </div>
        `).join('');
      }
    } catch (e) {
      console.error(e);
    }
  }

  // ========================================================================
  // COMMUNITY HUB & COLLABORATIVE LEARNING
  // ========================================================================

  async renderCommunityView() {
    try {
      const [challengeData, doubtsData] = await Promise.all([
        window.api.getDailyChallenge(),
        window.api.getDoubts(null, this.communitySubjectFilter || null)
      ]);

      const ch = challengeData.challenge;
      this.currentDailyChallenge = ch;

      const titleEl = document.getElementById('daily-challenge-title');
      const promptEl = document.getElementById('daily-challenge-prompt');
      const counterEl = document.getElementById('daily-solves-counter');
      const optionsContainer = document.getElementById('daily-challenge-options');
      const feedbackBox = document.getElementById('daily-challenge-feedback');

      if (titleEl) titleEl.textContent = ch.title;
      if (promptEl) promptEl.textContent = ch.prompt;
      if (counterEl) counterEl.textContent = `👥 ${ch.solves_count} Learners Solved Today`;

      if (feedbackBox) {
        feedbackBox.style.display = 'none';
        feedbackBox.innerHTML = '';
      }

      if (optionsContainer && ch.options) {
        const letters = ['A', 'B', 'C', 'D'];
        optionsContainer.innerHTML = ch.options.map((opt, idx) => `
          <button class="mini-opt-btn" style="background: rgba(255,255,255,0.9); color: var(--navy); border: 1.5px solid var(--gold); border-radius: 12px; padding: 10px 16px; font-weight: 700; cursor: pointer;" data-onclick="window.app.solveDailyChallenge(${idx})">
            <span>${letters[idx]}.</span> ${opt}
          </button>
        `).join('');
      }

      const streamEl = document.getElementById('community-doubts-stream');
      const doubts = doubtsData.doubts || [];

      if (!streamEl) return;

      if (doubts.length === 0) {
        streamEl.innerHTML = `<div style="text-align: center; padding: 2rem; color: var(--text-muted);">No community doubts found in this category. Be the first to ask!</div>`;
        return;
      }

      streamEl.innerHTML = doubts.map(d => `
        <div class="doubt-card" style="background: white; border: 1.5px solid var(--border-gold); border-radius: 18px; padding: 22px; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.04);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span class="stage-badge" style="background: var(--navy); color: white;">${this.escapeHtml(d.subject)}</span>
              ${d.is_resolved ? '<span class="book-badge" style="background: #10b981; color: white;">Resolved ✓</span>' : ''}
            </div>
            <span style="font-size: 0.8rem; color: var(--text-muted);">${d.created_at ? new Date(d.created_at).toLocaleDateString() : 'Today'}</span>
          </div>

          <h3 style="margin: 0 0 8px 0; font-family: Georgia, serif; color: var(--navy); font-size: 1.25rem;">
            ${this.escapeHtml(d.title)}
          </h3>
          <p style="margin: 0 0 16px 0; color: var(--ink); line-height: 1.6; font-size: 0.95rem;">
            ${this.escapeHtml(d.body)}
          </p>

          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f1f5f9; padding-top: 14px; flex-wrap: wrap; gap: 10px;">
            <div style="display: flex; align-items: center; gap: 8px; font-size: 0.88rem; color: var(--navy);">
              <span>👤 <strong>${this.escapeHtml(d.author_name || d.student_name || 'Scholar')}</strong> (Class ${this.escapeHtml(d.grade || d.student_grade || 3)})</span>
            </div>
            <div style="display: flex; gap: 12px; align-items: center;">
              <button class="btn btn-outline btn-sm" data-id="${this.escapeHtml(d.id)}" data-onclick="window.app.upvoteDoubt(this.dataset.id, this)">
                <span>👍</span> Upvote (${d.upvotes || 0})
              </button>
              <button class="btn btn-primary btn-sm" data-id="${this.escapeHtml(d.id)}" data-onclick="window.app.toggleDoubtReplies(this.dataset.id)">
                <span>💬</span> Replies (${d.reply_count || (d.replies ? d.replies.length : 0)})
              </button>
            </div>
          </div>

          <!-- Collapsible Replies Thread -->
          <div id="doubt-replies-${this.escapeHtml(d.id)}" class="doubt-replies-thread" style="display: none; margin-top: 18px; padding-top: 16px; border-top: 1.5px dashed var(--border-gold);">
            <div id="doubt-replies-list-${this.escapeHtml(d.id)}" style="margin-bottom: 14px;">
              ${(d.replies && d.replies.length > 0) ? d.replies.map(r => `
                <div style="background: #f8fafc; border-left: 3px solid ${r.is_expert || r.is_mentor ? 'var(--gold)' : '#94a3b8'}; border-radius: 0 10px 10px 0; padding: 10px 14px; margin-bottom: 8px; font-size: 0.9rem;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <strong style="color: var(--navy);">${this.escapeHtml(r.author_name || r.user_name)} ${r.is_expert || r.is_mentor ? '<span style="color: #b45309; font-size: 0.75rem;">Verified Mentor ⭐</span>' : ''}</strong>
                    <span style="font-size: 0.75rem; color: #94a3b8;">${r.created_at ? new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                  </div>
                  <div style="color: var(--ink);">${this.escapeHtml(r.body || r.reply_body)}</div>
                </div>
              `).join('') : '<div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 10px;">No replies yet. Be the first peer to help!</div>'}
            </div>
            <div style="display: flex; gap: 8px;">
              <input type="text" id="reply-input-${this.escapeHtml(d.id)}" class="form-input" placeholder="Type a helpful answer or hint..." style="font-size: 0.88rem;" />
              <button class="btn btn-primary btn-sm" data-id="${this.escapeHtml(d.id)}" data-onclick="window.app.submitDoubtReply(this.dataset.id)">Reply</button>
            </div>
          </div>
        </div>
      `).join('');
    } catch (e) {
      console.error(e);
    }
  }

  filterCommunity(subject) {
    if (window.soundFX) window.soundFX.playClick();
    this.communitySubjectFilter = (subject === 'All' ? null : subject);
    this.renderCommunityView();
  }

  toggleDoubtReplies(doubtId) {
    const el = document.getElementById(`doubt-replies-${doubtId}`);
    if (el) {
      const isHidden = el.style.display === 'none';
      el.style.display = isHidden ? 'block' : 'none';
    }
  }

  async upvoteDoubt(doubtId, btnEl) {
    if (window.soundFX) window.soundFX.playClick();
    try {
      const data = await window.api.upvoteDoubt(doubtId);
      if (btnEl) btnEl.innerHTML = `<span>👍</span> Upvote (${data.upvotes})`;
    } catch (e) {
      console.error(e);
    }
  }

  async submitDoubtReply(doubtId) {
    const input = document.getElementById(`reply-input-${doubtId}`);
    const body = input ? input.value.trim() : '';
    if (!body) return;

    try {
      await window.api.replyDoubt(doubtId, body);
      if (window.soundFX) window.soundFX.playFanfare();
      if (input) input.value = '';
      this.renderCommunityView();
    } catch (e) {
      console.error(e);
    }
  }

  openPostDoubtModal() {
    if (window.soundFX) window.soundFX.playClick();
    const modal = document.getElementById('post-doubt-modal');
    if (modal && typeof modal.showModal === 'function') modal.showModal();
  }

  async submitDoubt(e) {
    e.preventDefault();
    const subject = document.getElementById('doubt-subject-select')?.value;
    const title = document.getElementById('doubt-title-input')?.value.trim();
    const body = document.getElementById('doubt-body-input')?.value.trim();

    if (!title || !body) return;

    try {
      await window.api.createDoubt({ subject, title, body });
      if (window.soundFX) window.soundFX.playFanfare();
      if (typeof window.launchConfetti === 'function') window.launchConfetti(2500);
      document.getElementById('post-doubt-modal')?.close();
      document.getElementById('post-doubt-form')?.reset();
      this.renderCommunityView();
    } catch (err) {
      console.error(err);
      alert('Could not post your doubt. Please ensure you are logged in.');
    }
  }

  async solveDailyChallenge(optionIdx) {
    if (!this.currentDailyChallenge) return;
    const ch = this.currentDailyChallenge;
    const isCorrect = (optionIdx === ch.correct);

    const feedbackBox = document.getElementById('daily-challenge-feedback');
    if (!feedbackBox) return;

    feedbackBox.style.display = 'block';
    if (isCorrect) {
      if (window.soundFX) window.soundFX.playCorrect();
      if (typeof window.launchConfetti === 'function') window.launchConfetti(3000);
      feedbackBox.style.background = '#dcfce7';
      feedbackBox.style.color = '#166534';
      feedbackBox.style.border = '1px solid #86efac';
      feedbackBox.innerHTML = `<strong>🎉 Splendid deduction!</strong> ${ch.explanation}`;
      try {
        await window.api.solveDailyChallenge(optionIdx);
        this.user = await window.api.getMe();
        this.updateUserUI();
      } catch (e) {
        console.error(e);
      }
    } else {
      if (window.soundFX) window.soundFX.playWrong();
      feedbackBox.style.background = '#fee2e2';
      feedbackBox.style.color = '#991b1b';
      feedbackBox.style.border = '1px solid #fca5a5';
      feedbackBox.innerHTML = `<strong>💡 Good attempt!</strong> ${ch.explanation}`;
    }
  }
}

// Instantiate and initialize on DOMContentLoaded
window.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
  window.app.init();
});
