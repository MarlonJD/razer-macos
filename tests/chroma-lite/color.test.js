'use strict';

const assert = require('assert');
const { applyGammaToColor, hsvToRgb } = require('../../src/chroma-lite/color');

module.exports = function colorTests() {
  assert.deepStrictEqual(hsvToRgb(0, 1, 1), { r: 255, g: 0, b: 0 });
  assert.deepStrictEqual(hsvToRgb(1 / 3, 1, 1), { r: 0, g: 255, b: 0 });
  assert.deepStrictEqual(hsvToRgb(2 / 3, 1, 1), { r: 0, g: 0, b: 255 });
  assert.deepStrictEqual(applyGammaToColor({ r: 128, g: 0, b: 255 }, 2), { r: 64, g: 0, b: 255 });
};
