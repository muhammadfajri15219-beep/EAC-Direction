import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_POS,
  LANDMARKS,
  MAP_MISSIONS,
  checkMissionArrival,
  formatCommandsToSentence,
  simulateRoute,
  stepOnGrid,
} from './mapEngine';

test('Activity 6a Fish Market route arrives at Fish Market facing North', () => {
  const mission = MAP_MISSIONS.find((m) => m.id === 'mission_a')!;
  const sim = simulateRoute(mission.targetSteps, INITIAL_POS);
  const check = checkMissionArrival(mission, sim.finalPos, mission.targetSteps);

  assert.equal(sim.hitBoundary, false);
  assert.equal(sim.finalPos.x, 2);
  assert.equal(sim.finalPos.y, 1);
  assert.equal(sim.finalPos.heading, 'N');
  assert.equal(check.arrivedAtLandmark, true);
  assert.equal(check.exactLessonRoute, true);
});

test('Activity 6b Candy Shop route arrives at Candy Shop facing East', () => {
  const mission = MAP_MISSIONS.find((m) => m.id === 'mission_b')!;
  const sim = simulateRoute(mission.targetSteps, INITIAL_POS);
  const check = checkMissionArrival(mission, sim.finalPos, mission.targetSteps);

  assert.equal(sim.hitBoundary, false);
  assert.equal(sim.finalPos.x, 1);
  assert.equal(sim.finalPos.y, 5);
  assert.equal(sim.finalPos.heading, 'E');
  assert.equal(check.arrivedAtLandmark, true);
  assert.equal(check.exactLessonRoute, true);
});

test('Activity 6c Supermarket route arrives at Supermarket facing North', () => {
  const mission = MAP_MISSIONS.find((m) => m.id === 'mission_c')!;
  const sim = simulateRoute(mission.targetSteps, INITIAL_POS);
  const check = checkMissionArrival(mission, sim.finalPos, mission.targetSteps);

  assert.equal(sim.hitBoundary, false);
  assert.equal(sim.finalPos.x, 1);
  assert.equal(sim.finalPos.y, 3);
  assert.equal(sim.finalPos.heading, 'N');
  assert.equal(check.arrivedAtLandmark, true);
  assert.equal(check.exactLessonRoute, true);
});

test('Story Zoo route arrives at Zoo T-junction facing West', () => {
  const mission = MAP_MISSIONS.find((m) => m.id === 'mission_zoo')!;
  const sim = simulateRoute(mission.targetSteps, INITIAL_POS);
  const zoo = LANDMARKS.find((l) => l.id === 'zoo')!;

  assert.equal(sim.finalPos.x, zoo.targetPos.x);
  assert.equal(sim.finalPos.y, zoo.targetPos.y);
  assert.equal(sim.finalPos.heading, 'W');
});

test('stepOnGrid prevents walking outside grid boundaries', () => {
  const edgeRes = stepOnGrid({ x: 0, y: 0, heading: 'N' }, 'go_straight');
  assert.equal(edgeRes.hitBoundary, true);
  assert.equal(edgeRes.moved, false);
  assert.equal(edgeRes.pos.y, 0);
});

test('formatCommandsToSentence formats natural English directions', () => {
  const sentence = formatCommandsToSentence(
    ['go_straight', 'turn_left', 'turn_right'],
    'Fish Market'
  );
  assert.equal(
    sentence,
    'You can go straight, turn left, and turn right. You will arrive at Fish Market.'
  );
});
