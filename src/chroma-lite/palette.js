'use strict';

const { fract, hsvToRgb, lerpColor, parseHexColor } = require('./color');

const BUILT_IN_PALETTES = {
  rainbow: {
    type: 'rainbow',
  },
  cyberpunk: {
    type: 'gradient',
    colors: ['#00D5FF', '#7A5CFF', '#FF2ED1'],
  },
  cyberpunkBluePink: {
    type: 'gradient',
    colors: ['#00D5FF', '#7A5CFF', '#FF2ED1'],
  },
  fire: {
    type: 'gradient',
    colors: ['#080000', '#9B0000', '#FF3B00', '#FFB000', '#FFF4A3'],
  },
  ice: {
    type: 'gradient',
    colors: ['#001B44', '#007CBE', '#7EEBFF', '#F3FFFF'],
  },
};

function normalizePalette(input, fallback = 'rainbow') {
  const source = input == null ? fallback : input;

  if (typeof source === 'string') {
    const preset = BUILT_IN_PALETTES[source];
    if (!preset) {
      throw new Error(`Unsupported palette "${source}".`);
    }
    return {
      id: source,
      ...preset,
    };
  }

  if (Array.isArray(source)) {
    return normalizeGradientPalette({ type: 'gradient', colors: source });
  }

  if (source && typeof source === 'object') {
    if (source.type === 'rainbow') {
      return { id: source.id || 'custom-rainbow', type: 'rainbow' };
    }
    if (source.type === 'gradient' || Array.isArray(source.colors)) {
      return normalizeGradientPalette(source);
    }
  }

  throw new Error('Palette must be a preset name, gradient object, or color array.');
}

function normalizeGradientPalette(source) {
  if (!Array.isArray(source.colors) || source.colors.length < 2) {
    throw new Error('Gradient palette requires at least two colors.');
  }

  return {
    id: source.id || 'custom-gradient',
    type: 'gradient',
    colors: source.colors.map(color => parseHexColor(color)),
  };
}

function samplePalette(paletteInput, position, options = {}) {
  const palette = normalizePalette(paletteInput);
  const amount = options.wrap === false
    ? Math.min(1, Math.max(0, position))
    : fract(position);

  if (palette.type === 'rainbow') {
    return hsvToRgb(amount, options.saturation == null ? 1 : options.saturation, options.value == null ? 1 : options.value);
  }

  const scaled = amount * (palette.colors.length - 1);
  const index = Math.floor(scaled);
  const nextIndex = Math.min(palette.colors.length - 1, index + 1);
  const local = scaled - index;
  return lerpColor(palette.colors[index], palette.colors[nextIndex], local);
}

function paletteIds() {
  return Object.keys(BUILT_IN_PALETTES);
}

module.exports = {
  BUILT_IN_PALETTES,
  normalizePalette,
  paletteIds,
  samplePalette,
};
