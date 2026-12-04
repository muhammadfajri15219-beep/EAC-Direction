import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QUESTIONS_PER_TEAM,
  ROPE_WIN_THRESHOLD,
  applyTeamAnswer,
  applyTugPull,
  calculateAnswerPoints,
  calculateMasteryStars,
  createInitialTeams,
  createTugOfWarMatch,
  getStreakMultiplier,
  shuffleOptions,
} from './quizEngine.ts';

test('streak multiplier scales at 2 and 4 consecutive correct answers', () => {
  assert.equal(getStreakMultiplier(0), 1);
  assert.equal(getStreakMultiplier(1), 1);
  assert.equal(getStreakMultiplier(2), 2);
  assert.equal(getStreakMultiplier(4), 3);
});

test('calculateAnswerPoints awards speed bonus and resets streak on wrong answer', () => {
  const fastCorrect = calculateAnswerPoints({
    isCorrect: true,
    secondsRemaining: 15,
    maxSeconds: 15,
    currentStreak: 1, // becomes streak 2 -> x2 multiplier
  });
  assert.equal(fastCorrect.nextStreak, 2);
  assert.equal(fastCorrect.multiplier, 2);
  assert.equal(fastCorrect.pointsEarned, 300);

  const wrong = calculateAnswerPoints({
    isCorrect: false,
    secondsRemaining: 10,
    maxSeconds: 15,
    currentStreak: 3,
  });
  assert.equal(wrong.nextStreak, 0);
  assert.equal(wrong.pointsEarned, 0);
});

test('applyTeamAnswer rotates turns cleanly across classroom teams', () => {
  const teams = createInitialTeams(['Walrus Team', 'Explorer Team']);
  const turn1 = applyTeamAnswer(teams, 0, true, 15, 15);
  assert.equal(turn1.updatedTeams[0].score, 150);
  assert.equal(turn1.nextTeamIndex, 1);

  const turn2 = applyTeamAnswer(turn1.updatedTeams, turn1.nextTeamIndex, false, 5, 15);
  assert.equal(turn2.updatedTeams[1].score, 0);
  assert.equal(turn2.nextTeamIndex, 0);
});

test('calculateMasteryStars returns 0 to 3 stars based on accuracy', () => {
  assert.equal(calculateMasteryStars(0, 7), 0);
  assert.equal(calculateMasteryStars(2, 7), 1);
  assert.equal(calculateMasteryStars(4, 7), 2);
  assert.equal(calculateMasteryStars(6, 7), 3);
});

test('Tug-of-War pulls left and right and triggers knockout victory at threshold', () => {
  let match = createTugOfWarMatch({
    mode: 'versus_class',
    leftName: 'Sky Adit',
    rightName: 'Sunny Otis',
  });
  assert.equal(match.ropePosition, 0);
  assert.equal(match.activeSide, 'left');

  // Turn 1: Left correct -> pulls -1, rotates to right
  const t1 = applyTugPull(match, { isCorrect: true, secondsRemaining: 12, maxSeconds: 18 });
  match = t1.nextState;
  assert.equal(match.ropePosition, -1);
  assert.equal(match.activeSide, 'right');

  // Turn 2: Right wrong -> rope stays -1, rotates to left
  const t2 = applyTugPull(match, { isCorrect: false, secondsRemaining: 5, maxSeconds: 18 });
  match = t2.nextState;
  assert.equal(match.ropePosition, -1);
  assert.equal(match.activeSide, 'left');

  // Turn 3: Left streak 2 -> Power Pull (-2), rope moves to -3
  const t3 = applyTugPull(match, { isCorrect: true, secondsRemaining: 14, maxSeconds: 18 });
  match = t3.nextState;
  assert.equal(t3.pullStrength, 2);
  assert.equal(match.ropePosition, -3);

  // Turn 4: Right wrong -> rope stays -3
  match = applyTugPull(match, { isCorrect: false, secondsRemaining: 0, maxSeconds: 18 }).nextState;

  // Turn 5: Left streak 3 -> Power Pull (-2), hits -ROPE_WIN_THRESHOLD (-5) -> Knockout victory!
  const t5 = applyTugPull(match, { isCorrect: true, secondsRemaining: 15, maxSeconds: 18 });
  match = t5.nextState;
  assert.equal(match.ropePosition, -ROPE_WIN_THRESHOLD);
  assert.equal(match.status, 'finished');
  assert.equal(match.winner, 'left');
  assert.equal(match.winReason, 'rope_knockout');
});

test('Tug-of-War finishes cleanly after 10 questions each by rope advantage', () => {
  let match = createTugOfWarMatch({ mode: 'versus_class' });

  for (let i = 0; i < QUESTIONS_PER_TEAM; i += 1) {
    // Left gets Q1 correct (+1 -> -1), rest alternating so rope stays inside [-4, 4]
    const leftCorrect = i === 0 || i === 2 || i === 4;
    const rightCorrect = i === 1 || i === 3;
    match = applyTugPull(match, { isCorrect: leftCorrect, secondsRemaining: 10, maxSeconds: 18 }).nextState;
    if (match.status === 'finished') break;
    match = applyTugPull(match, { isCorrect: rightCorrect, secondsRemaining: 10, maxSeconds: 18 }).nextState;
    if (match.status === 'finished') break;
  }

  assert.equal(match.status, 'finished');
  assert.equal(match.leftTeam.questionsAnswered, QUESTIONS_PER_TEAM);
  assert.equal(match.rightTeam.questionsAnswered, QUESTIONS_PER_TEAM);
  assert.equal(match.winner, 'left');
  assert.equal(match.winReason, 'rope_advantage');
});

test('shuffleOptions preserves all options and reorders positions deterministically', () => {
  const base = ['A', 'B', 'C', 'D'];
  let seed = 0.25;
  const fakeRng = () => {
    seed = (seed + 0.37) % 1;
    return seed;
  };
  const shuffled = shuffleOptions(base, fakeRng);
  assert.equal(shuffled.length, 4);
  assert.deepEqual([...shuffled].sort(), [...base].sort());
  assert.notDeepEqual(shuffled, base);
  // Original array unchanged
  assert.deepEqual(base, ['A', 'B', 'C', 'D']);
});

