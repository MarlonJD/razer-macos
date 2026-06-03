'use strict';

class EffectLayer {
  constructor(config) {
    this.id = config.id;
    this.type = config.type;
    this.enabled = config.enabled !== false;
    this.opacity = config.opacity == null ? 1 : config.opacity;
    this.blend = config.blend || 'alpha';
    this.mask = config.mask || 'all';
    this.priority = config.priority || 0;
  }

  render() {
    throw new Error('EffectLayer.render must be implemented by subclasses.');
  }
}

module.exports = {
  EffectLayer,
};
