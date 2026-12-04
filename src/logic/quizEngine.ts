export interface TeamScore {
  id: string;
  name: string;
  score: number;
  streak: number;
  correctCount: number;
}

export type TugSide = 'left' | 'right';
export type TugMode = 'versus_class' | 'solo_bot';
export type TugWinReason = 'rope_knockout' | 'rope_advantage' | 'score_tiebreak' | 'draw';

export const ROPE_WIN_THRESHOLD = 5;
export const QUESTIONS_PER_TEAM = 10;

export interface TugTeamState {
  side: TugSide;
  name: string;
  characterName: 'Adit' | 'Otis';
  score: number;
  streak: number;
  correctCount: number;
  questionsAnswered: number;
}

export interface TugOfWarState {
  mode: TugMode;
  leftTeam: TugTeamState;
  rightTeam: TugTeamState;
  /** Negative pulls LEFT (toward Adit), positive pulls RIGHT (toward Otis). Win at ±5. */
  ropePosition: number;
  activeSide: TugSide;
  status: 'playing' | 'finished';
  winner: TugSide | 'draw' | null;
  winReason: TugWinReason | null;
  lastEventMessage: string;
  lastPullDelta: number;
}

export function getStreakMultiplier(streak: number): number {
  if (streak >= 4) return 3;
  if (streak >= 2) return 2;
  return 1;
}

export function calculateAnswerPoints(params: {
  isCorrect: boolean;
  secondsRemaining: number;
  maxSeconds: number;
  currentStreak: number;
}): {
  pointsEarned: number;
  nextStreak: number;
  multiplier: number;
} {
  if (!params.isCorrect) {
    return {
      pointsEarned: 0,
      nextStreak: 0,
      multiplier: 1,
    };
  }

  const nextStreak = params.currentStreak + 1;
  const multiplier = getStreakMultiplier(nextStreak);
  const clampedRemaining = Math.max(0, Math.min(params.secondsRemaining, params.maxSeconds));
  const speedBonus = Math.round((clampedRemaining / Math.max(1, params.maxSeconds)) * 50);
  const basePoints = 100;

  return {
    pointsEarned: (basePoints + speedBonus) * multiplier,
    nextStreak,
    multiplier,
  };
}

export function calculateMasteryStars(correctCount: number, totalCount: number): 0 | 1 | 2 | 3 {
  if (totalCount <= 0 || correctCount <= 0) return 0;
  const ratio = correctCount / totalCount;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.55) return 2;
  return 1;
}

export function createInitialTeams(teamNames: string[]): TeamScore[] {
  const sanitized = teamNames
    .map((name, idx) => name.trim() || `Team ${idx + 1}`)
    .slice(0, 4);

  if (sanitized.length === 0) {
    return [{ id: 'team_1', name: 'Solo Explorer', score: 0, streak: 0, correctCount: 0 }];
  }

  return sanitized.map((name, idx) => ({
    id: `team_${idx + 1}`,
    name,
    score: 0,
    streak: 0,
    correctCount: 0,
  }));
}

export function applyTeamAnswer(
  teams: TeamScore[],
  activeTeamIndex: number,
  isCorrect: boolean,
  secondsRemaining: number,
  maxSeconds: number
): {
  updatedTeams: TeamScore[];
  nextTeamIndex: number;
  pointsEarned: number;
  multiplier: number;
} {
  if (teams.length === 0) {
    return { updatedTeams: [], nextTeamIndex: 0, pointsEarned: 0, multiplier: 1 };
  }

  const safeIdx = ((activeTeamIndex % teams.length) + teams.length) % teams.length;
  const currentTeam = teams[safeIdx];

  const calc = calculateAnswerPoints({
    isCorrect,
    secondsRemaining,
    maxSeconds,
    currentStreak: currentTeam.streak,
  });

  const updatedTeams = teams.map((team, idx) =>
    idx === safeIdx
      ? {
          ...team,
          score: team.score + calc.pointsEarned,
          streak: calc.nextStreak,
          correctCount: team.correctCount + (isCorrect ? 1 : 0),
        }
      : team
  );

  const nextTeamIndex = (safeIdx + 1) % teams.length;

  return {
    updatedTeams,
    nextTeamIndex,
    pointsEarned: calc.pointsEarned,
    multiplier: calc.multiplier,
  };
}

export function createTugOfWarMatch(params: {
  mode: TugMode;
  leftName?: string;
  rightName?: string;
}): TugOfWarState {
  const leftName = params.leftName?.trim() || 'Team Adit';
  const rightName =
    params.rightName?.trim() || (params.mode === 'solo_bot' ? 'Team Otis Bot' : 'Team Otis');

  return {
    mode: params.mode,
    leftTeam: {
      side: 'left',
      name: leftName,
      characterName: 'Adit',
      score: 0,
      streak: 0,
      correctCount: 0,
      questionsAnswered: 0,
    },
    rightTeam: {
      side: 'right',
      name: rightName,
      characterName: 'Otis',
      score: 0,
      streak: 0,
      correctCount: 0,
      questionsAnswered: 0,
    },
    ropePosition: 0,
    activeSide: 'left',
    status: 'playing',
    winner: null,
    winReason: null,
    lastEventMessage: 'Grab the rope! Answer fast to pull the flag to your side!',
    lastPullDelta: 0,
  };
}

export function applyTugPull(
  state: TugOfWarState,
  params: {
    isCorrect: boolean;
    secondsRemaining: number;
    maxSeconds: number;
  }
): {
  nextState: TugOfWarState;
  pointsEarned: number;
  multiplier: number;
  pullStrength: number;
} {
  if (state.status === 'finished') {
    return { nextState: state, pointsEarned: 0, multiplier: 1, pullStrength: 0 };
  }

  const actingTeam = state.activeSide === 'left' ? state.leftTeam : state.rightTeam;
  const calc = calculateAnswerPoints({
    isCorrect: params.isCorrect,
    secondsRemaining: params.secondsRemaining,
    maxSeconds: params.maxSeconds,
    currentStreak: actingTeam.streak,
  });

  // Streak >= 2 unlocks a 2-step Power Pull!
  const pullStrength = params.isCorrect ? (calc.nextStreak >= 2 ? 2 : 1) : 0;
  const ropeDelta = state.activeSide === 'left' ? -pullStrength : pullStrength;
  const nextRope = Math.max(
    -ROPE_WIN_THRESHOLD,
    Math.min(ROPE_WIN_THRESHOLD, state.ropePosition + ropeDelta)
  );

  const updatedActing: TugTeamState = {
    ...actingTeam,
    score: actingTeam.score + calc.pointsEarned,
    streak: calc.nextStreak,
    correctCount: actingTeam.correctCount + (params.isCorrect ? 1 : 0),
    questionsAnswered: actingTeam.questionsAnswered + 1,
  };

  const nextLeft = state.activeSide === 'left' ? updatedActing : state.leftTeam;
  const nextRight = state.activeSide === 'right' ? updatedActing : state.rightTeam;

  let status: 'playing' | 'finished' = 'playing';
  let winner: TugSide | 'draw' | null = null;
  let winReason: TugWinReason | null = null;

  if (nextRope <= -ROPE_WIN_THRESHOLD) {
    status = 'finished';
    winner = 'left';
    winReason = 'rope_knockout';
  } else if (nextRope >= ROPE_WIN_THRESHOLD) {
    status = 'finished';
    winner = 'right';
    winReason = 'rope_knockout';
  } else if (
    nextLeft.questionsAnswered >= QUESTIONS_PER_TEAM &&
    nextRight.questionsAnswered >= QUESTIONS_PER_TEAM
  ) {
    status = 'finished';
    if (nextRope < 0) {
      winner = 'left';
      winReason = 'rope_advantage';
    } else if (nextRope > 0) {
      winner = 'right';
      winReason = 'rope_advantage';
    } else if (nextLeft.score > nextRight.score) {
      winner = 'left';
      winReason = 'score_tiebreak';
    } else if (nextRight.score > nextLeft.score) {
      winner = 'right';
      winReason = 'score_tiebreak';
    } else {
      winner = 'draw';
      winReason = 'draw';
    }
  }

  let nextActiveSide: TugSide = state.activeSide === 'left' ? 'right' : 'left';
  if (status === 'playing') {
    if (nextActiveSide === 'left' && nextLeft.questionsAnswered >= QUESTIONS_PER_TEAM) {
      nextActiveSide = 'right';
    } else if (nextActiveSide === 'right' && nextRight.questionsAnswered >= QUESTIONS_PER_TEAM) {
      nextActiveSide = 'left';
    }
  }

  const lastEventMessage = params.isCorrect
    ? pullStrength >= 2
      ? `POWER PULL! ${actingTeam.name} tugged the rope ${pullStrength} steps (${calc.multiplier}x streak)!`
      : `${actingTeam.name} pulled the rope +1 step!`
    : `${actingTeam.name} slipped! The rope held steady.`;

  return {
    nextState: {
      ...state,
      leftTeam: nextLeft,
      rightTeam: nextRight,
      ropePosition: nextRope,
      activeSide: nextActiveSide,
      status,
      winner,
      winReason,
      lastEventMessage,
      lastPullDelta: ropeDelta,
    },
    pointsEarned: calc.pointsEarned,
    multiplier: calc.multiplier,
    pullStrength,
  };
}

export function shuffleOptions<T>(items: ReadonlyArray<T>, rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

