import { BLOCKS } from './registry.js';
import { TASK_TYPES } from './taskTypes.js';

// a new task block must be added to taskTypes.js too, or the „continueNumbers” sheets of a course count wrong
it('TASK_TYPES lists exactly the registry blocks with task: true', () => {
  expect([...TASK_TYPES].sort()).toEqual(Object.keys(BLOCKS).filter((type) => BLOCKS[type].task).sort());
});
