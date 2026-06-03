'use strict';

const { BlendMode } = require('../blend');
const { EffectLayer } = require('./EffectLayer');
const { keyIsInMask } = require('../mask');
const { colorForLayer } = require('./layerColor');

function waveAmountForKey(key, config, time) {
  const angle = (config.angleDegrees / 180) * Math.PI;
  const projection = key.x * Math.cos(angle) + key.y * Math.sin(angle);
  const phase = (projection / config.wavelength) - (time * config.speed);
  return (Math.sin(phase * Math.PI * 2) + 1) / 2;
}

class WaveLayer extends EffectLayer {
  constructor(config) {
    super({
      ...config,
      blend: config.blend || BlendMode.ALPHA,
    });
    this.color = config.color || '#FFFFFF';
    this.palette = config.palette || 'rainbow';
    this.angleDegrees = config.angleDegrees == null ? 0 : config.angleDegrees;
    this.speed = config.speed == null ? 0.5 : config.speed;
    this.wavelength = config.wavelength == null ? 6 : config.wavelength;
    this.contrast = config.contrast == null ? 1 : config.contrast;
    this.paletteOffset = config.paletteOffset || 0;
  }

  render(ctx, target) {
    if (!this.enabled) {
      return;
    }

    const speedMultiplier = ctx.globalSpeedMultiplier == null ? 1 : ctx.globalSpeedMultiplier;
    const config = {
      angleDegrees: this.angleDegrees,
      speed: this.speed * speedMultiplier,
      wavelength: this.wavelength,
    };

    for (const key of ctx.layout.keys) {
      if (!keyIsInMask(this.mask, key.keyId)) {
        continue;
      }

      const amount = waveAmountForKey(key, config, ctx.time);
      const alpha = Math.pow(amount, Math.max(0.1, this.contrast)) * this.opacity;
      const palettePosition = amount + this.paletteOffset;
      const color = colorForLayer(this, palettePosition, '#FFFFFF');
      target.blendKeyColor(key.keyId, color, alpha, this.blend);
    }
  }
}

module.exports = {
  WaveLayer,
  waveAmountForKey,
};
