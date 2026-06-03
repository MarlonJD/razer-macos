'use strict';

const assert = require('assert');
const path = require('path');
const { createBlackWidowEliteLayout } = require('../../src/chroma-lite/layout');
const { DryRunDeviceAdapter } = require('../../src/chroma-lite/devices/DryRunDeviceAdapter');
const { InputEventSource } = require('../../src/chroma-lite/input/InputEventSource');
const { LayeredRenderer } = require('../../src/chroma-lite/renderer/LayeredRenderer');
const { loadProfile } = require('../../src/chroma-lite/profiles/loadProfile');

module.exports = async function rendererDryRunTests() {
  const profile = loadProfile(path.resolve(__dirname, '../../examples/profiles/wheel-ripple-blackwidow-elite.json'));
  profile.brightness = 1;
  profile.gamma = 1;

  const layout = createBlackWidowEliteLayout();
  const input = new InputEventSource(layout, { expireAfter: 2 });
  input.simulate('keydown', 'W', 0);

  const renderer = new LayeredRenderer({
    profile,
    layout,
    keyboardAdapter: new DryRunDeviceAdapter(),
    inputSource: input,
    now: () => 0,
  });

  const frame0 = await renderer.renderOnce(0);
  const frame02 = await renderer.renderOnce(0.2);
  const frame06 = await renderer.renderOnce(0.6);
  const frame10 = await renderer.renderOnce(1.0);

  assert.notDeepStrictEqual(frame0.getKeyColor('W'), frame02.getKeyColor('W'));
  assert.notDeepStrictEqual(frame02.getKeyColor('SPACE'), frame06.getKeyColor('SPACE'));

  const noInputRenderer = new LayeredRenderer({
    profile,
    layout,
    keyboardAdapter: new DryRunDeviceAdapter(),
    inputSource: new InputEventSource(layout, { expireAfter: 2 }),
    now: () => 0,
  });
  const noInputAtOne = await noInputRenderer.renderOnce(1.0);
  assert.deepStrictEqual(frame10.getKeyColor('W'), noInputAtOne.getKeyColor('W'));
};
