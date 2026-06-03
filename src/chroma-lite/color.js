'use strict';

function clamp(value, min, max) {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

function clampByte(value) {
  return Math.round(clamp(value, 0, 255));
}

function normalizeRgb(color) {
  if (Array.isArray(color)) {
    return {
      r: clampByte(color[0]),
      g: clampByte(color[1]),
      b: clampByte(color[2]),
    };
  }

  if (color && typeof color === 'object') {
    return {
      r: clampByte(color.r),
      g: clampByte(color.g),
      b: clampByte(color.b),
    };
  }

  throw new Error('RGB color must be an array or object.');
}

function rgbToArray(color) {
  const rgb = normalizeRgb(color);
  return [rgb.r, rgb.g, rgb.b];
}

function parseHexColor(value) {
  if (typeof value !== 'string') {
    throw new Error('Color must be a hex string.');
  }

  const match = value.trim().match(/^#?([0-9a-fA-F]{6})$/);
  if (!match) {
    throw new Error(`Invalid color "${value}". Expected #RRGGBB.`);
  }

  const hex = match[1];
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
}

function rgbToHex(color) {
  const rgb = normalizeRgb(color);
  return `#${[rgb.r, rgb.g, rgb.b].map(channel => channel.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function fract(value) {
  return value - Math.floor(value);
}

function hsvToRgb(h, s, v) {
  const hue = fract(h);
  const saturation = clamp(s, 0, 1);
  const value = clamp(v, 0, 1);

  const sector = hue * 6;
  const index = Math.floor(sector);
  const fraction = sector - index;
  const p = value * (1 - saturation);
  const q = value * (1 - fraction * saturation);
  const t = value * (1 - (1 - fraction) * saturation);

  let r;
  let g;
  let b;

  switch (index % 6) {
    case 0:
      r = value;
      g = t;
      b = p;
      break;
    case 1:
      r = q;
      g = value;
      b = p;
      break;
    case 2:
      r = p;
      g = value;
      b = t;
      break;
    case 3:
      r = p;
      g = q;
      b = value;
      break;
    case 4:
      r = t;
      g = p;
      b = value;
      break;
    default:
      r = value;
      g = p;
      b = q;
      break;
  }

  return {
    r: clampByte(r * 255),
    g: clampByte(g * 255),
    b: clampByte(b * 255),
  };
}

function rgbToHsv(color) {
  const rgb = normalizeRgb(color);
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) {
      h = ((g - b) / delta) % 6;
    } else if (max === g) {
      h = (b - r) / delta + 2;
    } else {
      h = (r - g) / delta + 4;
    }
    h /= 6;
  }

  return {
    h: fract(h),
    s: max === 0 ? 0 : delta / max,
    v: max,
  };
}

function scaleColor(color, factor) {
  const rgb = normalizeRgb(color);
  const amount = clamp(factor, 0, 1);
  return {
    r: clampByte(rgb.r * amount),
    g: clampByte(rgb.g * amount),
    b: clampByte(rgb.b * amount),
  };
}

function applySaturationToColor(color, factor) {
  const hsv = rgbToHsv(color);
  return hsvToRgb(hsv.h, clamp(hsv.s * factor, 0, 1), hsv.v);
}

function applyGammaToColor(color, gamma) {
  const rgb = normalizeRgb(color);
  const safeGamma = Number.isFinite(gamma) && gamma > 0 ? gamma : 1;
  const correct = channel => clampByte(Math.pow(channel / 255, safeGamma) * 255);
  return {
    r: correct(rgb.r),
    g: correct(rgb.g),
    b: correct(rgb.b),
  };
}

function lerpChannel(a, b, amount) {
  return clampByte(a + (b - a) * clamp(amount, 0, 1));
}

function lerpColor(a, b, amount) {
  const from = normalizeRgb(a);
  const to = normalizeRgb(b);
  return {
    r: lerpChannel(from.r, to.r, amount),
    g: lerpChannel(from.g, to.g, amount),
    b: lerpChannel(from.b, to.b, amount),
  };
}

module.exports = {
  applyGammaToColor,
  applySaturationToColor,
  clamp,
  clampByte,
  fract,
  hsvToRgb,
  lerpColor,
  normalizeRgb,
  parseHexColor,
  rgbToArray,
  rgbToHsv,
  rgbToHex,
  scaleColor,
};
