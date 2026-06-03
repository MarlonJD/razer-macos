'use strict';

const { BlendMode } = require('../blend');
const { EffectLayer } = require('./EffectLayer');
const { fadeCurve } = require('../fade');
const { keyIsInMask } = require('../mask');
const { normalizeLayerColor, colorForLayer } = require('./layerColor');

function gaussianRingIntensity(distance, ringRadius, width) {
  const safeWidth = Math.max(0.001, width);
  const offset = distance - ringRadius;
  return Math.exp(-(offset * offset) / (2 * safeWidth * safeWidth));
}

function rippleAlphaForKey(key, event, time, config) {
  const age = time - event.time - config.delay;
  if (age < 0 || age > config.duration) {
    return 0;
  }

  const distance = Math.hypot(key.x - event.x, key.y - event.y);
  const ringRadius = age * config.speed;
  const ringIntensity = gaussianRingIntensity(distance, ringRadius, config.width);
  const fadeAmount = fadeCurve(config.fade, 1 - age / config.duration);
  return ringIntensity * fadeAmount * config.opacity;
}

function normalizeRippleColor(color) {
  return normalizeLayerColor({ color }, '#FFFFFF');
}

class KeypressRippleLayer extends EffectLayer {
  constructor(config) {
    super({
      ...config,
      blend: config.blend || BlendMode.SCREEN,
    });
    this.trigger = config.trigger || 'keydown';
    this.color = normalizeRippleColor(config.color || '#FFFFFF');
    this.palette = config.palette || null;
    this.speed = config.speed == null ? 8 : config.speed;
    this.width = config.width == null ? 0.75 : config.width;
    this.duration = config.duration == null ? 0.85 : config.duration;
    this.delay = config.delay || 0;
    this.fade = config.fade || 'easeOut';
    this.maxSimultaneousRipples = config.maxSimultaneousRipples || 32;
  }

  render(ctx, target) {
    if (!this.enabled) {
      return;
    }

    const speedMultiplier = ctx.globalSpeedMultiplier == null ? 1 : ctx.globalSpeedMultiplier;
    const config = {
      delay: this.delay,
      duration: this.duration,
      fade: this.fade,
      opacity: this.opacity,
      speed: this.speed * speedMultiplier,
      width: this.width,
    };

    const events = ctx.activeKeyEvents
      .filter(event => event.type === this.trigger)
      .slice(-this.maxSimultaneousRipples);

    for (const key of ctx.layout.keys) {
      if (!keyIsInMask(this.mask, key.keyId)) {
        continue;
      }

      for (const event of events) {
        const alpha = rippleAlphaForKey(key, event, ctx.time, config);
        if (alpha > 0.001) {
          const color = colorForLayer(this, alpha, '#FFFFFF');
          target.blendKeyColor(key.keyId, color, alpha, this.blend);
        }
      }
    }
  }

  getMaxEventAge() {
    return this.delay + this.duration;
  }
}

module.exports = {
  KeypressRippleLayer,
  gaussianRingIntensity,
  rippleAlphaForKey,
};
