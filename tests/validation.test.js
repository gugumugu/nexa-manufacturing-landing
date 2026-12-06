import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAll, validateField, EMPTY_VALUES } from '../src/utils/validation.js';

const valid = { name: 'Asha Test', email: 'asha@example.com', company: 'Sample Works', interest: 'Quality inspection' };

test('empty submission flags all four fields', () => {
  assert.deepEqual(Object.keys(validateAll(EMPTY_VALUES)), ['name', 'email', 'company', 'interest']);
});
test('valid fictional registration has no errors', () => {
  assert.deepEqual(validateAll(valid), {});
});
test('whitespace-only values are treated as missing', () => {
  const e = validateAll({ name: '   ', email: '  ', company: '\t', interest: ' ' });
  assert.equal(Object.keys(e).length, 4);
});
test('single character after trim is too short', () => {
  assert.ok(validateField('name', '  A  '));
  assert.ok(validateField('company', ' B '));
  assert.equal(validateField('name', ' Al '), '');
});
test('email format', () => {
  for (const bad of ['asha', 'asha@', '@example.com', 'asha@example', 'a b@example.com', 'asha@@example.com', 'asha@example..com', 'asha@example.c']) {
    assert.ok(validateField('email', bad), bad);
  }
  for (const ok of ['asha@example.com', ' asha.t+x@sub.example.co.in ']) {
    assert.equal(validateField('email', ok), '', ok);
  }
});
test('capability must be one of the supplied options', () => {
  assert.ok(validateField('interest', 'Robotics'));
  assert.ok(validateField('interest', ''));
  for (const o of ['Precision assembly', 'Quality inspection', 'Material handling']) assert.equal(validateField('interest', o), '');
});
