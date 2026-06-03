'use strict';

const { BlendMode } = require('../blend');
const { EffectLayer } = require('./EffectLayer');
const { fadeCurve } = require('../fade');
const { keyIsInMask } = require('../mask');
const { colorForLayer } = require('./layerColor');

function reactiveFadeAlpha(event, time, config) {
  const age = time - event.time - config.delay;
  if (age < 0 || age > config.duration) {
    return 0;
  }
  return fadeCurve(config.fade, 1 - age / config.duration) * config.opacity;
}

class ReactiveFadeLayer extends EffectLayer {
  constructor(config) {
    super({
      ...config,
      blend: config.blend || BlendMode.SCREEN,
    });
    this.color = config.color || '#FFFFFF';
    this.palette = config.palette || null;
    this.duration = config.duration == null ? 0.7 : config.duration;
    this.delay = config.delay || 0;
    this.fade = config.fade || 'easeOut';
    this.trigger = config.trigger || 'keydown';
    this.maxSimultaneousEvents = config.maxSimultaneousEvents || 32;
  }

  render(ctx, target) {
    if (!this.enabled) {
      return;
    }

    const config = {
      delay: this.delay,
      duration: this.duration,
      fade: this.fade,
      opacity: this.opacity,
    };
    const events = ctx.activeKeyEvents
      .filter(event => event.type === this.trigger)
      .slice(-this.maxSimultaneousEvents);

    for (const event of events) {
      if (!keyIsInMask(this.mask, event.keyId)) {
        continue;
      }
      const alpha = reactiveFadeAlpha(event, ctx.time, config);
      if (alpha <= 0.001) {
        continue;
      }
      const key = ctx.layout.keyMap[event.keyId];
      const position = key ? (key.x - ctx.layout.bounds.minX) / (ctx.layout.bounds.maxX - ctx.layout.bounds.minX || 1) : 0;
      target.blendKeyColor(event.keyId, colorForLayer(this, position, '#FFFFFF'), alpha, this.blend);
    }
  }
}

module.exports = {
  ReactiveFadeLayer,
  reactiveFadeAlpha,
};
