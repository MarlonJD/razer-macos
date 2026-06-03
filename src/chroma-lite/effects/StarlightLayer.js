'use strict';

const { BlendMode } = require('../blend');
const { EffectLayer } = require('./EffectLayer');
const { fadeCurve } = require('../fade');
const { keyIsInMask } = require('../mask');
const { colorForLayer } = require('./layerColor');

function hashUnit(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
}

function starlightAlphaForKey(keyId, time, config) {
  const cycle = Math.floor(time * config.speed);
  const phase = (time * config.speed) - cycle;
  const seed = hashUnit(`${keyId}:${cycle}`);
  if (seed > config.density) {
    return 0;
  }
  const twinkle = phase < 0.5
    ? fadeCurve('easeOut', phase * 2)
    : fadeCurve('easeOut', (1 - phase) * 2);
  return twinkle * config.opacity;
}

class StarlightLayer extends EffectLayer {
  constructor(config) {
    super({
      ...config,
      blend: config.blend || BlendMode.SCREEN,
    });
    this.color = config.color || '#FFFFFF';
    this.palette = config.palette || 'ice';
    this.speed = config.speed == null ? 1.4 : config.speed;
    this.density = config.density == null ? 0.08 : config.density;
  }

  render(ctx, target) {
    if (!this.enabled) {
      return;
    }

    const speedMultiplier = ctx.globalSpeedMultiplier == null ? 1 : ctx.globalSpeedMultiplier;
    const config = {
      density: this.density,
      opacity: this.opacity,
      speed: this.speed * speedMultiplier,
    };

    for (const key of ctx.layout.keys) {
      if (!keyIsInMask(this.mask, key.keyId)) {
        continue;
      }
      const alpha = starlightAlphaForKey(key.keyId, ctx.time, config);
      if (alpha <= 0.001) {
        continue;
      }
      const palettePosition = hashUnit(`${key.keyId}:palette`);
      target.blendKeyColor(key.keyId, colorForLayer(this, palettePosition, '#FFFFFF'), alpha, this.blend);
    }
  }
}

module.exports = {
  StarlightLayer,
  hashUnit,
  starlightAlphaForKey,
};
