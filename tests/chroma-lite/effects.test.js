'use strict';

const assert = require('assert');
const { createBlackWidowEliteLayout } = require('../../src/chroma-lite/layout');
const { fadeCurve } = require('../../src/chroma-lite/fade');
const { FrameBuffer } = require('../../src/chroma-lite/framebuffer');
const { WheelLayer, calculateWheelHue } = require('../../src/chroma-lite/effects/WheelLayer');
const { KeypressRippleLayer, gaussianRingIntensity, rippleAlphaForKey } = require('../../src/chroma-lite/effects/KeypressRippleLayer');

module.exports = function effectsTests() {
  const layout = createBlackWidowEliteLayout();
  const keyW = layout.keyMap.W;

  const hue0 = calculateWheelHue(keyW, { center: [7.5, 2.5], speed: 0.2, direction: 'clockwise', hueOffset: 0 }, 0);
  const hue1 = calculateWheelHue(keyW, { center: [7.5, 2.5], speed: 0.2, direction: 'clockwise', hueOffset: 0 }, 1);
  assert.notStrictEqual(hue0, hue1);

  assert.strictEqual(gaussianRingIntensity(0, 0, 0.5), 1);
  assert(fadeCurve('easeOut', 0.5) > fadeCurve('linear', 0.5));
  assert.strictEqual(fadeCurve('linear', 0.25), 0.25);

  const alphaAtOrigin = rippleAlphaForKey(keyW, { type: 'keydown', keyId: 'W', x: keyW.x, y: keyW.y, time: 0 }, 0, {
    delay: 0,
    duration: 1,
    fade: 'linear',
    opacity: 1,
    speed: 8,
    width: 0.75,
  });
  const expiredAlpha = rippleAlphaForKey(keyW, { type: 'keydown', keyId: 'W', x: keyW.x, y: keyW.y, time: 0 }, 1.2, {
    delay: 0,
    duration: 1,
    fade: 'linear',
    opacity: 1,
    speed: 8,
    width: 0.75,
  });
  assert(alphaAtOrigin > 0.99);
  assert.strictEqual(expiredAlpha, 0);

  const frame = new FrameBuffer(layout);
  const wheel = new WheelLayer({
    id: 'masked',
    type: 'wheel',
    enabled: true,
    opacity: 1,
    priority: 0,
    mask: ['W'],
    blend: 'replace',
    center: [7.5, 2.5],
    speed: 0,
    direction: 'clockwise',
    hueOffset: 0,
    saturation: 1,
    value: 1,
  });
  wheel.render({ layout, time: 0 }, frame);
  assert.notDeepStrictEqual(frame.getKeyColor('W'), { r: 0, g: 0, b: 0 });
  assert.deepStrictEqual(frame.getKeyColor('A'), { r: 0, g: 0, b: 0 });

  const ripple = new KeypressRippleLayer({
    id: 'ripple',
    type: 'keypress_ripple',
    enabled: true,
    priority: 0,
    mask: 'all',
    blend: 'screen',
    opacity: 1,
    trigger: 'keydown',
    color: '#FFFFFF',
    speed: 8,
    width: 0.75,
    duration: 1,
    delay: 0,
    fade: 'linear',
    maxSimultaneousRipples: 1,
  });
  const rippleFrame = new FrameBuffer(layout);
  ripple.render({
    layout,
    time: 0,
    activeKeyEvents: [{ type: 'keydown', keyId: 'W', x: keyW.x, y: keyW.y, time: 0 }],
  }, rippleFrame);
  assert.deepStrictEqual(rippleFrame.getKeyColor('W'), { r: 255, g: 255, b: 255 });
};
