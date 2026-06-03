'use strict';

const assert = require('assert');
const { blendColor } = require('../../src/chroma-lite/blend');

module.exports = function blendTests() {
  assert.deepStrictEqual(blendColor({ r: 10, g: 20, b: 30 }, { r: 100, g: 120, b: 140 }, 0.5, 'alpha'), { r: 55, g: 70, b: 85 });
  assert.deepStrictEqual(blendColor({ r: 250, g: 10, b: 10 }, { r: 20, g: 40, b: 60 }, 1, 'add'), { r: 255, g: 50, b: 70 });
  assert.deepStrictEqual(blendColor({ r: 128, g: 0, b: 0 }, { r: 128, g: 255, b: 0 }, 1, 'screen'), { r: 192, g: 255, b: 0 });
  assert.deepStrictEqual(blendColor({ r: 100, g: 80, b: 60 }, { r: 50, g: 120, b: 30 }, 1, 'darken'), { r: 50, g: 80, b: 30 });
  assert.deepStrictEqual(blendColor({ r: 128, g: 128, b: 255 }, { r: 128, g: 64, b: 128 }, 1, 'multiply'), { r: 64, g: 32, b: 128 });
};
