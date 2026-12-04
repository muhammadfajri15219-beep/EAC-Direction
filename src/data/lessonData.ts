export type DirectionCommand = 'go_straight' | 'turn_left' | 'turn_right' | 'stop';

export interface VocabItem {
  id: string;
  word: string;
  ipa: string;
  kidHint: string;
  definitionEn: string;
  exampleEn: string;
  command: DirectionCommand | 'turn';
  voiceCue: string;
  cardBg: string;
  cardBorder: string;
  accentText: string;
  btnBg: string;
}

export interface DialogueLine {
  id: string;
  speaker: 'Otis' | 'Adit' | 'Mr. Policeman';
  voice: 'Zephyr' | 'Puck' | 'Charon';
  style: string;
  text: string;
  part: 'pre_listening' | 'main_story';
  timeLabel: string;
}

export interface QuizQuestion {
  id: string;
  round: 'audio_sprint' | 'story_ccq' | 'map_navigator';
  promptEn: string;
  audioText?: string;
  audioVoice?: 'Kore' | 'Puck' | 'Zephyr' | 'Charon';
  options: { id: string; label: string; hint?: string }[];
  correctOptionId: string;
  explanationEn: string;
  mapSteps?: DirectionCommand[];
}

export const VOCAB_ITEMS: VocabItem[] = [
  {
    id: 'turn',
    word: 'Turn',
    ipa: '/tɜːrn/',
    kidHint: 'Change your direction!',
    definitionEn: 'To change the direction you are moving or facing.',
    exampleEn: 'Turn at the corner near the bookstore.',
    command: 'turn',
    voiceCue: 'Turn. Turn at the corner near the bookstore.',
    cardBg: 'bg-amber-50/70',
    cardBorder: 'border-amber-200',
    accentText: 'text-amber-700',
    btnBg: 'bg-amber-500 hover:bg-amber-600 border-b-4 border-amber-700',
  },
  {
    id: 'left',
    word: 'Left',
    ipa: '/left/',
    kidHint: 'Point to the left side!',
    definitionEn: 'The direction on the left side of your body when facing forward.',
    exampleEn: 'Turn left at the first T-junction to find the zoo.',
    command: 'turn_left',
    voiceCue: 'Left. Turn left at the first T-junction.',
    cardBg: 'bg-sky-50/70',
    cardBorder: 'border-sky-200',
    accentText: 'text-sky-700',
    btnBg: 'bg-sky-500 hover:bg-sky-600 border-b-4 border-sky-700',
  },
  {
    id: 'right',
    word: 'Right',
    ipa: '/raɪt/',
    kidHint: 'Point to the right side!',
    definitionEn: 'The opposite direction of left.',
    exampleEn: 'The candy shop is on the right side of the road.',
    command: 'turn_right',
    voiceCue: 'Right. The candy shop is on the right.',
    cardBg: 'bg-indigo-50/70',
    cardBorder: 'border-indigo-200',
    accentText: 'text-indigo-700',
    btnBg: 'bg-indigo-500 hover:bg-indigo-600 border-b-4 border-indigo-700',
  },
  {
    id: 'straight',
    word: 'Straight',
    ipa: '/streɪt/',
    kidHint: 'Keep walking ahead!',
    definitionEn: 'Moving forward in one line without turning left or right.',
    exampleEn: 'Go straight past the traffic light.',
    command: 'go_straight',
    voiceCue: 'Straight. Go straight past the traffic light.',
    cardBg: 'bg-emerald-50/70',
    cardBorder: 'border-emerald-200',
    accentText: 'text-emerald-700',
    btnBg: 'bg-emerald-500 hover:bg-emerald-600 border-b-4 border-emerald-700',
  },
  {
    id: 'go',
    word: 'Go',
    ipa: '/ɡoʊ/',
    kidHint: 'Green light means move!',
    definitionEn: 'To start moving or travel from one place to another.',
    exampleEn: 'Wait for the green light, then go!',
    command: 'go_straight',
    voiceCue: 'Go. Wait for the green light, then go!',
    cardBg: 'bg-teal-50/70',
    cardBorder: 'border-teal-200',
    accentText: 'text-teal-700',
    btnBg: 'bg-teal-500 hover:bg-teal-600 border-b-4 border-teal-700',
  },
  {
    id: 'stop',
    word: 'Stop',
    ipa: '/stɒp/',
    kidHint: 'Pause at the red sign!',
    definitionEn: 'To pause and not move forward anymore.',
    exampleEn: 'Stop at the red sign before crossing the street.',
    command: 'stop',
    voiceCue: 'Stop. Stop at the red sign before crossing the street.',
    cardBg: 'bg-rose-50/70',
    cardBorder: 'border-rose-200',
    accentText: 'text-rose-700',
    btnBg: 'bg-rose-500 hover:bg-rose-600 border-b-4 border-rose-700',
  },
];

export const ACTIVITY_3_CHECK = [
  {
    id: 'act3_a',
    label: 'Scene A',
    promptEn: 'Which direction does the arrow on the blue road sign point?',
    visualType: 'left' as const,
    answer: 'Left',
    options: ['Left', 'Right', 'Stop'],
  },
  {
    id: 'act3_b',
    label: 'Scene B',
    promptEn: 'The runner keeps moving forward without turning. Which word fits?',
    visualType: 'straight' as const,
    answer: 'Straight',
    options: ['Turn', 'Straight', 'Left'],
  },
  {
    id: 'act3_c',
    label: 'Scene C',
    promptEn: 'You see a red octagon sign at the crosswalk. What must you do?',
    visualType: 'stop' as const,
    answer: 'Stop',
    options: ['Go', 'Right', 'Stop'],
  },
];

export const ZOO_DIALOGUE: DialogueLine[] = [
  {
    id: 'line_1',
    speaker: 'Otis',
    voice: 'Zephyr',
    style: 'Urgent, worried young boy checking his watch',
    text: "Hurry up, Adit! It's already 9:30, and the walrus show starts in 30 minutes at 10 AM!",
    part: 'pre_listening',
    timeLabel: '0:00 – 0:08',
  },
  {
    id: 'line_2',
    speaker: 'Adit',
    voice: 'Puck',
    style: 'Friendly, slightly lost young boy holding a paper map',
    text: "I know, Otis! Let's ask Mr. Policeman over there for directions to the zoo.",
    part: 'pre_listening',
    timeLabel: '0:09 – 0:18',
  },
  {
    id: 'line_3',
    speaker: 'Otis',
    voice: 'Zephyr',
    style: 'Hopeful boy wanting a quick snack break',
    text: 'Wait, Adit! Can we stop by that snack stall first? I really want to buy some snacks.',
    part: 'main_story',
    timeLabel: '0:19 – 0:27',
  },
  {
    id: 'line_4',
    speaker: 'Adit',
    voice: 'Puck',
    style: 'Polite boy asking a police officer on the street',
    text: 'Excuse me, Mr. Policeman! Could you tell us the way to the zoo, please?',
    part: 'main_story',
    timeLabel: '0:28 – 0:35',
  },
  {
    id: 'line_5',
    speaker: 'Mr. Policeman',
    voice: 'Charon',
    style: 'Warm, reassuring, clear police officer giving street directions',
    text: 'Of course, boys! Go straight ahead, and then turn left at the first T-junction. The zoo entrance is right there.',
    part: 'main_story',
    timeLabel: '0:36 – 0:47',
  },
  {
    id: 'line_6',
    speaker: 'Adit',
    voice: 'Puck',
    style: 'Relieved and excited boy arriving at the zoo gate',
    text: 'Thank you, Mr. Policeman! Look Otis, we made it right before 10 AM!',
    part: 'main_story',
    timeLabel: '0:48 – 0:55',
  },
];

export const PRE_LISTENING_QUESTIONS = [
  {
    id: 'pre_a',
    questionEn: "What are the two characters' names?",
    options: ['Otis and Adit', 'Budi and Sam', 'Adit and Mr. Leo'],
    answer: 'Otis and Adit',
  },
  {
    id: 'pre_b',
    questionEn: 'Why is Otis worried?',
    options: [
      'He lost his backpack on the bus.',
      "Because the show starts in 30 minutes, and it's already 9:30.",
      'Because the zoo is closed on Monday.',
    ],
    answer: "Because the show starts in 30 minutes, and it's already 9:30.",
  },
];

export const ACTIVITY_5_QUESTIONS = [
  {
    id: 'act5_1',
    questionEn: 'What time does the show start?',
    options: [
      { id: 'A', label: 'A. The show starts at 10 AM.' },
      { id: 'B', label: 'B. The show starts at 9:30 AM.' },
      { id: 'C', label: 'C. The show starts at 11 AM.' },
    ],
    correctId: 'A',
  },
  {
    id: 'act5_2',
    questionEn: 'What show are they planning to watch?',
    options: [
      { id: 'A', label: 'A. The dolphin show' },
      { id: 'B', label: 'B. The elephant parade' },
      { id: 'C', label: 'C. They are planning to watch the walrus show.' },
    ],
    correctId: 'C',
  },
  {
    id: 'act5_3',
    questionEn: 'Who gives them directions to the zoo?',
    options: [
      { id: 'A', label: 'A. A bus driver' },
      { id: 'B', label: 'B. Mr. Policeman' },
      { id: 'C', label: 'C. A snack seller' },
    ],
    correctId: 'B',
  },
  {
    id: 'act5_4',
    questionEn: 'Why did Otis want to stop along the way?',
    options: [
      { id: 'A', label: 'A. Otis wants to buy some snacks.' },
      { id: 'B', label: 'B. Otis wants to tie his shoelaces.' },
      { id: 'C', label: 'C. Otis wants to take a photo.' },
    ],
    correctId: 'A',
  },
];

export const TUG_ADIT_QUESTIONS: QuizQuestion[] = [
  {
    id: 'adit_q1',
    round: 'audio_sprint',
    promptEn: 'Sign Clue: "Turn left at the first T-junction." Which direction matches this sign?',
    options: [
      { id: 'right', label: 'Turn Right', hint: 'Arrow points right' },
      { id: 'straight', label: 'Go Straight', hint: 'Arrow points forward' },
      { id: 'left', label: 'Turn Left', hint: 'Arrow points left' },
      { id: 'stop', label: 'Stop', hint: 'Red octagon sign' },
    ],
    correctOptionId: 'left',
    explanationEn: '"Turn left" tells you to turn toward the left side at the junction.',
  },
  {
    id: 'adit_q2',
    round: 'audio_sprint',
    promptEn: 'Street Rule: "Stop at the crosswalk before the traffic light." What should you do?',
    options: [
      { id: 'go', label: 'Go Fast', hint: 'Keep moving forward' },
      { id: 'stop', label: 'Stop Moving', hint: 'Pause right there' },
      { id: 'turn', label: 'Turn Right', hint: 'Make a right turn' },
      { id: 'straight', label: 'Go Straight', hint: 'Walk straight ahead' },
    ],
    correctOptionId: 'stop',
    explanationEn: '"Stop" means pause and wait safely before crossing.',
  },
  {
    id: 'adit_q3',
    round: 'audio_sprint',
    promptEn: 'Direction Check: "Go straight ahead for two blocks." Which word means moving forward without turning?',
    options: [
      { id: 'left', label: 'Left', hint: 'Turn to the left side' },
      { id: 'right', label: 'Right', hint: 'Turn to the right side' },
      { id: 'stop', label: 'Stop', hint: 'Stand still' },
      { id: 'straight', label: 'Straight', hint: 'No turning left or right' },
    ],
    correctOptionId: 'straight',
    explanationEn: '"Go straight ahead" means keep moving forward without turning.',
  },
  {
    id: 'adit_q4',
    round: 'story_ccq',
    promptEn: 'In "To the Zoo", why is Otis checking his watch at 9:30 AM?',
    options: [
      { id: 'bus', label: 'They missed the school bus home' },
      { id: 'show', label: 'The walrus show starts in 30 minutes at 10 AM' },
      { id: 'lunch', label: 'The bakery closes at 9:30 AM' },
      { id: 'sleep', label: 'He wants to go home to sleep' },
    ],
    correctOptionId: 'show',
    explanationEn: 'Otis is worried because it is already 9:30 and the walrus show starts at 10 AM.',
  },
  {
    id: 'adit_q5',
    round: 'story_ccq',
    promptEn: 'In the Zoo Story, who gave Adit and Otis clear directions to the City Zoo?',
    options: [
      { id: 'baker', label: 'The Bakery Chef', hint: 'Sells warm bread' },
      { id: 'driver', label: 'A Taxi Driver', hint: 'Drives a yellow cab' },
      { id: 'policeman', label: 'Mr. Policeman', hint: 'City street officer' },
      { id: 'teacher', label: 'Their Class Teacher', hint: 'At Runner School' },
    ],
    correctOptionId: 'policeman',
    explanationEn: 'Adit asked Mr. Policeman, who showed them the way to the zoo.',
  },
  {
    id: 'adit_q6',
    round: 'story_ccq',
    promptEn: 'Traffic Light Check: You wait for the green light and start walking forward. Which word matches?',
    options: [
      { id: 'stop', label: 'Stop', hint: 'Freeze in place' },
      { id: 'go', label: 'Go', hint: 'Start moving forward' },
      { id: 'left', label: 'Left', hint: 'Side of your body' },
      { id: 'turn', label: 'Turn', hint: 'Spin in a circle' },
    ],
    correctOptionId: 'go',
    explanationEn: 'Green light means "Go" — start moving!',
  },
  {
    id: 'adit_q7',
    round: 'map_navigator',
    promptEn: 'Activity 6a Route: Go straight, turn left, and turn right. Which landmark is on your left?',
    mapSteps: ['go_straight', 'turn_left', 'turn_right'],
    options: [
      { id: 'candy_shop', label: 'Candy Shop', hint: 'Sweet treats corner' },
      { id: 'supermarket', label: 'Supermarket', hint: 'Grocery store' },
      { id: 'zoo', label: 'City Zoo', hint: 'Walrus show gate' },
      { id: 'fish_market', label: 'Fish Market', hint: 'Fresh seafood shop' },
    ],
    correctOptionId: 'fish_market',
    explanationEn: 'Go straight -> Turn left -> Turn right takes you right beside the Fish Market!',
  },
  {
    id: 'adit_q8',
    round: 'story_ccq',
    promptEn: 'What is the polite English question to ask for directions on the street?',
    options: [
      { id: 'move', label: '"Move away, give me the map!"' },
      { id: 'excuse', label: '"Excuse me, how do I get to...?"' },
      { id: 'guess', label: '"Tell me your name right now!"' },
      { id: 'bye', label: '"See you tomorrow morning!"' },
    ],
    correctOptionId: 'excuse',
    explanationEn: 'Starting with "Excuse me, how do I get to...?" is polite and clear.',
  },
  {
    id: 'adit_q9',
    round: 'map_navigator',
    promptEn: 'Compass Puzzle: You are facing North (Up) and make ONE right turn. Which way are you facing now?',
    options: [
      { id: 'west', label: 'West (Left)', hint: '90 degrees counter-clockwise' },
      { id: 'south', label: 'South (Down)', hint: '180 degrees behind you' },
      { id: 'east', label: 'East (Right)', hint: '90 degrees clockwise' },
      { id: 'north', label: 'North (Up)', hint: 'Same direction' },
    ],
    correctOptionId: 'east',
    explanationEn: 'Turning right from North points you East (to the right side of the map).',
  },
  {
    id: 'adit_q10',
    round: 'map_navigator',
    promptEn: 'Which action word means changing the direction your body faces at a street corner?',
    options: [
      { id: 'stop', label: 'Stop', hint: 'Pause without rotating' },
      { id: 'straight', label: 'Go Straight', hint: 'Keep the same direction' },
      { id: 'wait', label: 'Stand Still', hint: 'Stay on the bench' },
      { id: 'turn', label: 'Turn', hint: 'Change direction left or right' },
    ],
    correctOptionId: 'turn',
    explanationEn: '"Turn" means changing the direction you are facing or walking.',
  },
];

export const TUG_OTIS_QUESTIONS: QuizQuestion[] = [
  {
    id: 'otis_q1',
    round: 'audio_sprint',
    promptEn: 'Sign Clue: "Turn right at the Sunny Bakery corner." Which way does the arrow point?',
    options: [
      { id: 'left', label: 'Turn Left', hint: 'Arrow points left' },
      { id: 'right', label: 'Turn Right', hint: 'Arrow points right' },
      { id: 'straight', label: 'Go Straight', hint: 'Keep walking ahead' },
      { id: 'stop', label: 'Stop', hint: 'Red octagon sign' },
    ],
    correctOptionId: 'right',
    explanationEn: '"Turn right" means turning toward the right side of your body.',
  },
  {
    id: 'otis_q2',
    round: 'audio_sprint',
    promptEn: 'Story Quote: Otis said, "Wait, Adit! Can we stop by that stall first?" Why did Otis want to stop?',
    options: [
      { id: 'library', label: 'To visit the quiet city library' },
      { id: 'swim', label: 'To swim in the park fountain' },
      { id: 'snacks', label: 'To stop by the snack stall to buy snacks' },
      { id: 'school', label: 'To walk back to Runner School' },
    ],
    correctOptionId: 'snacks',
    explanationEn: 'Otis wanted to stop for a moment to buy snacks before the show.',
  },
  {
    id: 'otis_q3',
    round: 'audio_sprint',
    promptEn: 'Crosswalk Rule: "The signal says GO! Walk forward safely." What does "Go" mean?',
    options: [
      { id: 'stop', label: 'Freeze and do not walk', hint: 'Red light action' },
      { id: 'back', label: 'Walk backward slowly', hint: 'Reverse step' },
      { id: 'sit', label: 'Sit down on the sidewalk', hint: 'Take a rest' },
      { id: 'go', label: 'Start moving forward', hint: 'Green light action' },
    ],
    correctOptionId: 'go',
    explanationEn: '"Go" tells you it is time to move forward!',
  },
  {
    id: 'otis_q4',
    round: 'story_ccq',
    promptEn: 'In "To the Zoo", how did Mr. Policeman guide Adit and Otis to the zoo?',
    options: [
      { id: 'wrong_1', label: 'Turn right, then go straight two blocks' },
      { id: 'zoo_path', label: 'Go straight, then turn left at the first T-junction' },
      { id: 'wrong_2', label: 'Turn left twice and stop at the bakery' },
      { id: 'wrong_3', label: 'Go straight and turn right at the supermarket' },
    ],
    correctOptionId: 'zoo_path',
    explanationEn: 'Mr. Policeman told them: "Go straight, and then turn left at the first T-junction."',
  },
  {
    id: 'otis_q5',
    round: 'story_ccq',
    promptEn: 'Concept Check: If someone tells you to "go straight ahead", do you turn at the corner?',
    options: [
      { id: 'left', label: 'Yes, turn left right away' },
      { id: 'right', label: 'Yes, turn right right away' },
      { id: 'no_turn', label: 'No! Keep moving forward without turning' },
      { id: 'stop', label: 'Yes, stop and turn around' },
    ],
    correctOptionId: 'no_turn',
    explanationEn: 'Going straight means staying on the same forward path with zero turns.',
  },
  {
    id: 'otis_q6',
    round: 'story_ccq',
    promptEn: 'What animal show were Adit and Otis hurrying to watch at 10 AM?',
    options: [
      { id: 'monkey', label: 'The Monkey Circus', hint: 'At 1:00 PM' },
      { id: 'walrus', label: 'The Walrus Show', hint: 'At 10:00 AM' },
      { id: 'penguin', label: 'The Penguin Parade', hint: 'At 4:00 PM' },
      { id: 'lion', label: 'The Lion Feeding', hint: 'At 12:00 PM' },
    ],
    correctOptionId: 'walrus',
    explanationEn: 'They hurried to the City Zoo so they would not miss the 10 AM walrus show!',
  },
  {
    id: 'otis_q7',
    round: 'map_navigator',
    promptEn: 'Activity 6c Route: Go straight, turn left, turn left, go straight, turn right, turn right! Where are you?',
    mapSteps: ['go_straight', 'turn_left', 'turn_left', 'go_straight', 'turn_right', 'turn_right'],
    options: [
      { id: 'fish_market', label: 'Fish Market', hint: 'Seafood corner' },
      { id: 'candy_shop', label: 'Candy Shop', hint: 'Sweet treats' },
      { id: 'school', label: 'Runner School', hint: 'Classroom building' },
      { id: 'supermarket', label: 'Supermarket', hint: 'Grocery stop' },
    ],
    correctOptionId: 'supermarket',
    explanationEn: 'Following those 6 steps brings you right beside the Supermarket on your left!',
  },
  {
    id: 'otis_q8',
    round: 'map_navigator',
    promptEn: 'Compass Puzzle: You are facing North (Up) and make ONE left turn. Which way are you facing now?',
    options: [
      { id: 'east', label: 'East (Right)', hint: '90 degrees right' },
      { id: 'west', label: 'West (Left)', hint: '90 degrees left' },
      { id: 'south', label: 'South (Down)', hint: '180 degrees behind' },
      { id: 'north', label: 'North (Up)', hint: 'Straight up' },
    ],
    correctOptionId: 'west',
    explanationEn: 'Turning left from North faces you West (toward the left edge of the map).',
  },
  {
    id: 'otis_q9',
    round: 'story_ccq',
    promptEn: 'Which pair of words are exact opposites when giving street directions?',
    options: [
      { id: 'sg', label: 'Straight and Go', hint: 'Both move forward' },
      { id: 'gt', label: 'Go and Run', hint: 'Both mean move' },
      { id: 'lr', label: 'Left and Right', hint: 'Opposite sides' },
      { id: 'tl', label: 'Turn and Spin', hint: 'Both rotate' },
    ],
    correctOptionId: 'lr',
    explanationEn: '"Left" and "Right" point to opposite sides of your body.',
  },
  {
    id: 'otis_q10',
    round: 'map_navigator',
    promptEn: 'Activity 6b Route: Turn right, turn right, and go straight! Which sweet spot is on your left?',
    options: [
      { id: 'fish_market', label: 'Fish Market', hint: 'Fresh seafood' },
      { id: 'green_park', label: 'Green Park', hint: 'Play area' },
      { id: 'zoo', label: 'City Zoo', hint: 'Walrus show' },
      { id: 'candy_shop', label: 'Candy Shop', hint: 'Sweet treats corner' },
    ],
    correctOptionId: 'candy_shop',
    explanationEn: 'Turn right -> Turn right -> Go straight arrives right beside the Candy Shop!',
  },
];

export const QUIZ_ARENA_QUESTIONS: QuizQuestion[] = [
  ...TUG_ADIT_QUESTIONS,
  ...TUG_OTIS_QUESTIONS,
];


export const PRODUCTION_SAMPLE = {
  startingPoint: 'School',
  favouritePlace: 'The Park',
  landmarks: ['Playground with swings', 'Path on the right'],
  text: "From the school, turn left and walk straight. Then, you'll see a playground with swings. Walk to the playground, and follow the path on the right leading to the park.",
};
