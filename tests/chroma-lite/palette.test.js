'use strict';

const assert = require('assert');
const { normalizePalette, samplePalette } = require('../../src/chroma-lite/palette');

module.exports = function paletteTests() {
  assert.deepStrictEqual(samplePalette({ type: 'gradient', colors: ['#000000', '#FFFFFF'] }, 0, { wrap: false }), { r: 0, g: 0, b: 0 });
  assert.deepStrictEqual(samplePalette({ type: 'gradient', colors: ['#000000', '#FFFFFF'] }, 0.5, { wrap: false }), { r: 128, g: 128, b: 128 });
  assert.deepStrictEqual(samplePalette({ type: 'gradient', colors: ['#000000', '#FFFFFF'] }, 1, { wrap: false }), { r: 255, g: 255, b: 255 });
  assert.deepStrictEqual(samplePalette('rainbow', 0), { r: 255, g: 0, b: 0 });

  const cyberpunk = normalizePalette('cyberpunkBluePink');
  assert.strictEqual(cyberpunk.type, 'gradient');
  assert.strictEqual(cyberpunk.colors.length, 3);
  assert.throws(() => normalizePalette({ type: 'gradient', colors: ['#FFFFFF'] }), /at least two colors/);
};
