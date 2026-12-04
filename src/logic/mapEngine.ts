import type { DirectionCommand } from '../data/lessonData';

export type Heading = 'N' | 'E' | 'S' | 'W';

export interface GridPos {
  x: number;
  y: number;
  heading: Heading;
}

export interface Landmark {
  id: 'fish_market' | 'candy_shop' | 'supermarket' | 'zoo' | 'bakery' | 'school' | 'park';
  name: string;
  tag: string;
  targetPos: { x: number; y: number };
  expectedHeading?: Heading;
  relativeSide?: 'left' | 'right' | 'ahead';
  visualBlock: { x: number; y: number };
  accentColor: string;
}

export interface MapMission {
  id: string;
  code: string;
  destinationId: Landmark['id'];
  title: string;
  subtitle: string;
  targetSteps: DirectionCommand[];
  lessonSentence: string;
}

export const GRID_COLS = 5; // x: 0..4
export const GRID_ROWS = 6; // y: 0..5

export const INITIAL_POS: GridPos = {
  x: 3,
  y: 3,
  heading: 'N',
};

export const LANDMARKS: Landmark[] = [
  {
    id: 'fish_market',
    name: 'Fish Market',
    tag: 'Activity 6a',
    targetPos: { x: 2, y: 1 },
    expectedHeading: 'N',
    relativeSide: 'left',
    visualBlock: { x: 1.45, y: 1 },
    accentColor: '#0284C7',
  },
  {
    id: 'candy_shop',
    name: 'Candy Shop',
    tag: 'Activity 6b',
    targetPos: { x: 1, y: 5 },
    expectedHeading: 'E',
    relativeSide: 'right',
    visualBlock: { x: 1, y: 5.55 },
    accentColor: '#DB2777',
  },
  {
    id: 'supermarket',
    name: 'Supermarket',
    tag: 'Activity 6c',
    targetPos: { x: 1, y: 3 },
    expectedHeading: 'N',
    relativeSide: 'left',
    visualBlock: { x: 0.45, y: 3 },
    accentColor: '#059669',
  },
  {
    id: 'zoo',
    name: 'City Zoo',
    tag: 'Story Gate',
    targetPos: { x: 2, y: 2 },
    expectedHeading: 'W',
    relativeSide: 'left',
    visualBlock: { x: 2.0, y: 2.52 },
    accentColor: '#D97706',
  },
  {
    id: 'bakery',
    name: 'Sunny Bakery',
    tag: 'Fresh Bread',
    targetPos: { x: 4, y: 2 },
    visualBlock: { x: 4.45, y: 2 },
    accentColor: '#EA580C',
  },
  {
    id: 'park',
    name: 'Green Park',
    tag: 'Play Area',
    targetPos: { x: 3, y: 0 },
    visualBlock: { x: 3, y: 0.45 },
    accentColor: '#16A34A',
  },
  {
    id: 'school',
    name: 'Runner School',
    tag: 'Classroom',
    targetPos: { x: 4, y: 4 },
    visualBlock: { x: 4.45, y: 4 },
    accentColor: '#6366F1',
  },
];

export const MAP_MISSIONS: MapMission[] = [
  {
    id: 'mission_a',
    code: '6a',
    destinationId: 'fish_market',
    title: 'Go to the Fish Market',
    subtitle: 'Follow 3 direction steps to find the Fish Market on your left.',
    targetSteps: ['go_straight', 'turn_left', 'turn_right'],
    lessonSentence:
      'You can go straight, turn left, and turn right. The fish market is on the left.',
  },
  {
    id: 'mission_b',
    code: '6b',
    destinationId: 'candy_shop',
    title: 'Go to the Candy Shop',
    subtitle: 'Complete this exciting 8-step town adventure to the Candy Shop!',
    targetSteps: [
      'go_straight',
      'turn_left',
      'turn_left',
      'go_straight',
      'turn_right',
      'go_straight',
      'turn_left',
      'turn_left',
    ],
    lessonSentence:
      'You can go straight, turn left, turn left, go straight, turn right, go straight, turn left, and turn left again. The candy shop is on the right.',
  },
  {
    id: 'mission_c',
    code: '6c',
    destinationId: 'supermarket',
    title: 'Go to the Supermarket',
    subtitle: 'Navigate 6 turns carefully to reach the Supermarket.',
    targetSteps: [
      'go_straight',
      'turn_left',
      'turn_left',
      'go_straight',
      'turn_right',
      'turn_right',
    ],
    lessonSentence:
      'You can go straight, turn left, turn left, go straight, turn right, and right again. The supermarket is on the left.',
  },
  {
    id: 'mission_zoo',
    code: 'Story',
    destinationId: 'zoo',
    title: 'Go to the City Zoo (Otis & Adit)',
    subtitle: "Follow Mr. Policeman's directions before the 10 AM Walrus Show!",
    targetSteps: ['go_straight', 'turn_left'],
    lessonSentence:
      'You can go straight and then turn left at the first T-junction. The zoo is right there!',
  },
];

const TURN_LEFT_MAP: Record<Heading, Heading> = {
  N: 'W',
  W: 'S',
  S: 'E',
  E: 'N',
};

const TURN_RIGHT_MAP: Record<Heading, Heading> = {
  N: 'E',
  E: 'S',
  S: 'W',
  W: 'N',
};

const HEADING_DELTA: Record<Heading, { dx: number; dy: number }> = {
  N: { dx: 0, dy: -1 },
  E: { dx: 1, dy: 0 },
  S: { dx: 0, dy: 1 },
  W: { dx: -1, dy: 0 },
};

export interface StepResult {
  pos: GridPos;
  moved: boolean;
  hitBoundary: boolean;
}

export function stepOnGrid(current: GridPos, command: DirectionCommand): StepResult {
  if (command === 'stop') {
    return { pos: { ...current }, moved: false, hitBoundary: false };
  }

  let nextHeading = current.heading;
  if (command === 'turn_left') {
    nextHeading = TURN_LEFT_MAP[current.heading];
  } else if (command === 'turn_right') {
    nextHeading = TURN_RIGHT_MAP[current.heading];
  }

  const delta = HEADING_DELTA[nextHeading];
  const nx = current.x + delta.dx;
  const ny = current.y + delta.dy;

  if (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS) {
    return {
      pos: { x: current.x, y: current.y, heading: nextHeading },
      moved: false,
      hitBoundary: true,
    };
  }

  return {
    pos: { x: nx, y: ny, heading: nextHeading },
    moved: true,
    hitBoundary: false,
  };
}

export function simulateRoute(
  commands: DirectionCommand[],
  start: GridPos = INITIAL_POS
): { path: GridPos[]; finalPos: GridPos; hitBoundary: boolean } {
  const path: GridPos[] = [{ ...start }];
  let current = { ...start };
  let hitBoundary = false;

  for (const cmd of commands) {
    const res = stepOnGrid(current, cmd);
    current = res.pos;
    if (res.hitBoundary) {
      hitBoundary = true;
    }
    path.push({ ...current });
  }

  return { path, finalPos: current, hitBoundary };
}

export function checkMissionArrival(
  mission: MapMission,
  finalPos: GridPos,
  commands: DirectionCommand[]
): {
  arrivedAtLandmark: boolean;
  exactLessonRoute: boolean;
} {
  const landmark = LANDMARKS.find((l) => l.id === mission.destinationId);
  if (!landmark) {
    return { arrivedAtLandmark: false, exactLessonRoute: false };
  }

  const arrivedAtLandmark =
    finalPos.x === landmark.targetPos.x && finalPos.y === landmark.targetPos.y;

  const cleanedCommands = commands.filter((c) => c !== 'stop');
  const exactLessonRoute =
    cleanedCommands.length === mission.targetSteps.length &&
    cleanedCommands.every((cmd, idx) => cmd === mission.targetSteps[idx]);

  return { arrivedAtLandmark, exactLessonRoute };
}

export function formatCommandsToSentence(
  commands: DirectionCommand[],
  destinationName?: string
): string {
  if (commands.length === 0) {
    return 'Tap Go Straight, Turn Left, or Turn Right to build your route!';
  }

  const phrases = commands.map((cmd) => {
    switch (cmd) {
      case 'go_straight':
        return 'go straight';
      case 'turn_left':
        return 'turn left';
      case 'turn_right':
        return 'turn right';
      case 'stop':
        return 'stop';
    }
  });

  let joined = '';
  if (phrases.length === 1) {
    joined = phrases[0];
  } else if (phrases.length === 2) {
    joined = `${phrases[0]} and ${phrases[1]}`;
  } else {
    joined = `${phrases.slice(0, -1).join(', ')}, and ${phrases[phrases.length - 1]}`;
  }

  const base = `You can ${joined}.`;
  return destinationName ? `${base} You will arrive at ${destinationName}.` : base;
}
