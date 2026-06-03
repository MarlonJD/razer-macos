'use strict';

const { BlendMode } = require('../blend');
const { EffectLayer } = require('./EffectLayer');
const { keyIsInMask } = require('../mask');
const { colorForLayer } = require('./layerColor');

class StaticLayer extends EffectLayer {
  constructor(config) {
    super({
      ...config,
      blend: config.blend || BlendMode.REPLACE,
    });
    this.color = config.color || '#000000';
    this.palette = config.palette || null;
    this.paletteAxis = config.paletteAxis || 'x';
    this.paletteOffset = config.paletteOffset || 0;
  }

  render(ctx, target) {
    if (!this.enabled) {
      return;
    }

    for (const key of ctx.layout.keys) {
      if (!keyIsInMask(this.mask, key.keyId)) {
        continue;
      }

      const position = this.getPalettePosition(ctx.layout, key);
      const color = colorForLayer(this, position, '#000000');
      target.blendKeyColor(key.keyId, color, this.opacity, this.blend);
    }
  }

  getPalettePosition(layout, key) {
    const bounds = layout.bounds;
    if (this.paletteAxis === 'y') {
      return ((key.y - bounds.minY) / (bounds.maxY - bounds.minY || 1)) + this.paletteOffset;
    }
    return ((key.x - bounds.minX) / (bounds.maxX - bounds.minX || 1)) + this.paletteOffset;
  }
}

module.exports = {
  StaticLayer,
};
