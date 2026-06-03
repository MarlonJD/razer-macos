'use strict';

const { KeypressRippleLayer } = require('./KeypressRippleLayer');
const { ReactiveFadeLayer } = require('./ReactiveFadeLayer');
const { StarlightLayer } = require('./StarlightLayer');
const { StaticLayer } = require('./StaticLayer');
const { WaveLayer } = require('./WaveLayer');
const { WheelLayer } = require('./WheelLayer');

function createLayer(config) {
  switch (config.type) {
    case 'static':
      return new StaticLayer(config);
    case 'wheel':
      return new WheelLayer(config);
    case 'wave':
      return new WaveLayer(config);
    case 'keypress_ripple':
      return new KeypressRippleLayer(config);
    case 'reactive_fade':
      return new ReactiveFadeLayer(config);
    case 'starlight':
      return new StarlightLayer(config);
    default:
      throw new Error(`Unsupported layer type "${config.type}".`);
  }
}

module.exports = {
  createLayer,
};
