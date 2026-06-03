'use strict';

const assert = require('assert');
const { createBlackWidowEliteLayout } = require('../../src/chroma-lite/layout');
const { keyIsInMask, resolveMaskKeys } = require('../../src/chroma-lite/mask');

module.exports = function maskTests() {
  const layout = createBlackWidowEliteLayout();

  assert.strictEqual(keyIsInMask('all', 'ESC'), true);
  assert.strictEqual(keyIsInMask('wasd', 'W'), true);
  assert.strictEqual(keyIsInMask('wasd', 'Q'), false);
  assert.strictEqual(keyIsInMask('arrows', 'ARROW_LEFT'), true);
  assert.strictEqual(keyIsInMask('functionRow', 'F12'), true);
  assert.strictEqual(keyIsInMask('numpad', 'NUMPAD_ENTER'), true);
  assert.strictEqual(keyIsInMask('letters', 'M'), true);
  assert.strictEqual(keyIsInMask(['SPACE', 'ENTER'], 'SPACE'), true);
  assert.strictEqual(keyIsInMask({ keys: ['SPACE', 'ENTER'] }, 'ESC'), false);

  const wasd = resolveMaskKeys('wasd', layout);
  assert.deepStrictEqual(wasd, ['W', 'A', 'S', 'D']);
  assert(layout.keyMap.W.groups.includes('wasd'));
  assert(layout.keyMap.NUMPAD5.groups.includes('numpad'));
};
