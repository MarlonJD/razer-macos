'use strict';

const assert = require('assert');
const { ProfileValidationError, validateProfile } = require('../../src/chroma-lite/profiles/ProfileSchema');

module.exports = function profileTests() {
  const profile = validateProfile({
    name: 'test',
    fps: 100,
    brightness: 2,
    gamma: 2.2,
    layers: [
      {
        id: 'base',
        type: 'wheel',
        enabled: true,
        priority: 0,
        blend: 'replace',
        opacity: 2,
        center: [0, 0],
        speed: 0.1,
        direction: 'clockwise',
        hueOffset: 0,
        saturation: 1,
        value: 1,
      },
    ],
  });
  assert.strictEqual(profile.fps, 60);
  assert.strictEqual(profile.brightness, 1);
  assert.strictEqual(profile.layers[0].opacity, 1);

  assert.throws(() => validateProfile({
    name: 'bad',
    layers: [{ id: 'bad', type: 'unknown' }],
  }), ProfileValidationError);
};
