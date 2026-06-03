'use strict';

const { BlendMode } = require('../blend');
const { fract, hsvToRgb } = require('../color');
const { EffectLayer } = require('./EffectLayer');
const { keyIsInMask } = require('../mask');
const { samplePalette } = require('../palette');

function calculateWheelHue(key, config, time) {
  const center = config.center || [0, 0];
  const dx = key.x - center[0];
  const dy = key.y - center[1];
  const angle = Math.atan2(dy, dx);
  const direction = config.direction === 'counterclockwise' ? -1 : 1;
  return fract(angle / (2 * Math.PI) + time * config.speed * direction + config.hueOffset);
}

class WheelLayer extends EffectLayer {
  constructor(config) {
    super({
      ...config,
      blend: config.blend || BlendMode.REPLACE,
    });
    this.center = config.center || [7.5, 2.5];
    this.speed = config.speed == null ? 0.18 : config.speed;
    this.saturation = config.saturation == null ? 1 : config.saturation;
    this.value = config.value == null ? 0.65 : config.value;
    this.direction = config.direction || 'clockwise';
    this.hueOffset = config.hueOffset || 0;
    this.palette = config.palette || null;
  }

  render(ctx, target) {
    if (!this.enabled) {
      return;
    }

    const speedMultiplier = ctx.globalSpeedMultiplier == null ? 1 : ctx.globalSpeedMultiplier;
    const config = {
      center: this.center,
      direction: this.direction,
      hueOffset: this.hueOffset,
      speed: this.speed * speedMultiplier,
    };

    for (const key of ctx.layout.keys) {
      if (!keyIsInMask(this.mask, key.keyId)) {
        continue;
      }

      const hue = calculateWheelHue(key, config, ctx.time);
      const color = this.palette
        ? samplePalette(this.palette, hue, { saturation: this.saturation, value: this.value })
        : hsvToRgb(hue, this.saturation, this.value);
      target.blendKeyColor(key.keyId, color, this.opacity, this.blend);
    }
  }
}

module.exports = {
  WheelLayer,
  calculateWheelHue,
};
