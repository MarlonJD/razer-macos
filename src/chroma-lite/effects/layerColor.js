'use strict';

const { parseHexColor, normalizeRgb } = require('../color');
const { samplePalette } = require('../palette');

function normalizeLayerColor(config, fallback = '#FFFFFF') {
  if (config.palette != null) {
    return null;
  }
  if (typeof config.color === 'string') {
    return parseHexColor(config.color);
  }
  return normalizeRgb(config.color || parseHexColor(fallback));
}

function colorForLayer(config, position, fallback = '#FFFFFF', options = {}) {
  if (config.palette != null) {
    return samplePalette(config.palette, position, options);
  }
  return normalizeLayerColor(config, fallback);
}

module.exports = {
  colorForLayer,
  normalizeLayerColor,
};
