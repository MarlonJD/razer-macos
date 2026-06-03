'use strict';

const { clamp, clampByte, lerpColor, normalizeRgb } = require('./color');

const BlendMode = {
  REPLACE: 'replace',
  ALPHA: 'alpha',
  ADD: 'add',
  SCREEN: 'screen',
  DARKEN: 'darken',
  MULTIPLY: 'multiply',
};

function screenChannel(target, source, alpha) {
  const t = target / 255;
  const s = (source / 255) * alpha;
  return clampByte((1 - (1 - t) * (1 - s)) * 255);
}

function multiplyChannel(target, source) {
  return clampByte((target / 255) * (source / 255) * 255);
}

function blendColor(target, source, alpha = 1, mode = BlendMode.ALPHA) {
  const base = normalizeRgb(target);
  const top = normalizeRgb(source);
  const amount = clamp(alpha, 0, 1);

  if (amount <= 0) {
    return base;
  }

  switch (mode) {
    case BlendMode.REPLACE:
    case BlendMode.ALPHA:
      return lerpColor(base, top, amount);

    case BlendMode.ADD:
      return {
        r: clampByte(base.r + top.r * amount),
        g: clampByte(base.g + top.g * amount),
        b: clampByte(base.b + top.b * amount),
      };

    case BlendMode.SCREEN:
      return {
        r: screenChannel(base.r, top.r, amount),
        g: screenChannel(base.g, top.g, amount),
        b: screenChannel(base.b, top.b, amount),
      };

    case BlendMode.DARKEN: {
      const darkened = {
        r: Math.min(base.r, top.r),
        g: Math.min(base.g, top.g),
        b: Math.min(base.b, top.b),
      };
      return lerpColor(base, darkened, amount);
    }

    case BlendMode.MULTIPLY: {
      const multiplied = {
        r: multiplyChannel(base.r, top.r),
        g: multiplyChannel(base.g, top.g),
        b: multiplyChannel(base.b, top.b),
      };
      return lerpColor(base, multiplied, amount);
    }

    default:
      throw new Error(`Unsupported blend mode "${mode}".`);
  }
}

module.exports = {
  BlendMode,
  blendColor,
};
