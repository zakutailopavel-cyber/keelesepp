'use strict';
// „Vaheta roll” (owner 2026-11-30): a teacher/admin in the student role gets a student's rights only from interactiveLessonApi
const test = require('node:test');
const assert = require('node:assert/strict');
const { asStudentRole } = require('./interactive-lesson-api')._test;

test('staff asking for the student side become a student, nobody gains a role', () => {
  assert.equal(asStudentRole({ body: { asStudent: true } }, 'teacher'), 'student');
  assert.equal(asStudentRole({ body: { asStudent: true } }, 'admin'), 'student');
  assert.equal(asStudentRole({ body: { asStudent: true } }, 'student'), 'student');
  // a parent or a disabled role is never turned into a student, and the flag must be exactly true
  assert.equal(asStudentRole({ body: { asStudent: true } }, 'parent'), 'parent');
  assert.equal(asStudentRole({ body: { asStudent: 'true' } }, 'teacher'), 'teacher');
  assert.equal(asStudentRole({ body: {} }, 'admin'), 'admin');
  assert.equal(asStudentRole({}, 'teacher'), 'teacher');
});
