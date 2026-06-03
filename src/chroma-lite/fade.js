'use strict';

const { clamp } = require('./color');

function fadeCurve(name, value) {
  const t = clamp(value, 0, 1);
  switch (name) {
    case 'linear':
      return t;
    case 'easeInOut':
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    case 'easeOut':
    default:
      return 1 - Math.pow(1 - t, 2);
  }
}

module.exports = {
  fadeCurve,
};
