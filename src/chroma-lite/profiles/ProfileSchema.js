'use strict';

const { BlendMode } = require('../blend');
const { clamp, parseHexColor } = require('../color');
const { normalizeMask } = require('../mask');
const { normalizePalette } = require('../palette');

const SUPPORTED_LAYER_TYPES = new Set(['static', 'wheel', 'wave', 'keypress_ripple', 'reactive_fade', 'starlight']);
const SUPPORTED_BLEND_MODES = new Set(Object.values(BlendMode));
const SUPPORTED_FADES = new Set(['linear', 'easeOut', 'easeInOut']);

class ProfileValidationError extends Error {
  constructor(errors) {
    super(`Invalid Chroma Studio Lite profile:\n${errors.map(error => `- ${error}`).join('\n')}`);
    this.name = 'ProfileValidationError';
    this.errors = errors;
  }
}

function isFiniteNumber(value) {
  return Number.isFinite(value);
}

function readNumber(target, field, fallback, errors, options = {}) {
  const value = target[field];
  if (value == null) {
    return fallback;
  }
  if (!isFiniteNumber(value)) {
    errors.push(`${field} must be a finite number.`);
    return fallback;
  }
  const min = options.min == null ? -Infinity : options.min;
  const max = options.max == null ? Infinity : options.max;
  if (value < min || value > max) {
    if (options.clamp) {
      return clamp(value, min, max);
    }
    errors.push(`${field} must be between ${min} and ${max}.`);
    return fallback;
  }
  return value;
}

function validateMask(mask, path, errors) {
  try {
    return normalizeMask(mask);
  } catch (error) {
    errors.push(`${path}.mask ${error.message}`);
    return 'all';
  }
}

function validateColorOrPalette(layer, path, errors, fallbackColor = '#FFFFFF') {
  if (layer.palette != null) {
    try {
      normalizePalette(layer.palette);
    } catch (error) {
      errors.push(`${path}.palette ${error.message}`);
    }
    return;
  }

  try {
    parseHexColor(layer.color || fallbackColor);
  } catch (error) {
    errors.push(`${path}.color must be #RRGGBB when palette is not set.`);
  }
}

function normalizeTrigger(layer, path, errors) {
  const trigger = layer.trigger || 'keydown';
  if (trigger !== 'keydown' && trigger !== 'keyup') {
    errors.push(`${path}.trigger must be "keydown" or "keyup".`);
    return 'keydown';
  }
  return trigger;
}

function normalizeFade(layer, path, errors) {
  const fade = layer.fade || 'easeOut';
  if (!SUPPORTED_FADES.has(fade)) {
    errors.push(`${path}.fade "${fade}" is not supported.`);
    return 'easeOut';
  }
  return fade;
}

function normalizeLayer(layer, index, errors) {
  const path = `layers[${index}]`;
  if (!layer || typeof layer !== 'object') {
    errors.push(`${path} must be an object.`);
    return null;
  }
  if (typeof layer.id !== 'string' || layer.id.trim() === '') {
    errors.push(`${path}.id is required.`);
  }
  if (!SUPPORTED_LAYER_TYPES.has(layer.type)) {
    errors.push(`${path}.type "${layer.type}" is not supported.`);
  }
  if (layer.blend != null && !SUPPORTED_BLEND_MODES.has(layer.blend)) {
    errors.push(`${path}.blend "${layer.blend}" is not supported.`);
  }

  const normalized = {
    ...layer,
    enabled: layer.enabled !== false,
    priority: readNumber(layer, 'priority', 0, errors, { min: -1000, max: 1000 }),
    opacity: readNumber(layer, 'opacity', 1, errors, { min: 0, max: 1, clamp: true }),
    mask: validateMask(layer.mask, path, errors),
    blend: layer.blend || (layer.type === 'wheel' ? 'replace' : 'screen'),
  };

  if (layer.type === 'static') {
    validateColorOrPalette(layer, path, errors, '#000000');
    normalized.color = layer.color || '#000000';
    normalized.palette = layer.palette || null;
    normalized.paletteAxis = layer.paletteAxis || 'x';
    normalized.paletteOffset = readNumber(layer, 'paletteOffset', 0, errors, { min: -10, max: 10 });
    if (normalized.paletteAxis !== 'x' && normalized.paletteAxis !== 'y') {
      errors.push(`${path}.paletteAxis must be "x" or "y".`);
      normalized.paletteAxis = 'x';
    }
  }

  if (layer.type === 'wheel') {
    validateColorOrPalette(layer, path, errors);
    if (layer.center == null) {
      normalized.center = [7.5, 2.5];
    } else if (!Array.isArray(layer.center) || layer.center.length !== 2 || !layer.center.every(isFiniteNumber)) {
      errors.push(`${path}.center must be [x, y].`);
      normalized.center = [7.5, 2.5];
    }
    normalized.speed = readNumber(layer, 'speed', 0.18, errors, { min: 0, max: 5 });
    normalized.saturation = readNumber(layer, 'saturation', 1, errors, { min: 0, max: 1 });
    normalized.value = readNumber(layer, 'value', 0.65, errors, { min: 0, max: 1 });
    normalized.hueOffset = readNumber(layer, 'hueOffset', 0, errors, { min: -10, max: 10 });
    normalized.palette = layer.palette || null;
    if (layer.direction == null) {
      normalized.direction = 'clockwise';
    } else if (layer.direction !== 'clockwise' && layer.direction !== 'counterclockwise') {
      errors.push(`${path}.direction must be "clockwise" or "counterclockwise".`);
      normalized.direction = 'clockwise';
    }
  }

  if (layer.type === 'wave') {
    validateColorOrPalette(layer, path, errors, '#FFFFFF');
    normalized.color = layer.color || '#FFFFFF';
    normalized.palette = layer.palette || 'rainbow';
    normalized.angleDegrees = readNumber(layer, 'angleDegrees', 0, errors, { min: -360, max: 360 });
    normalized.speed = readNumber(layer, 'speed', 0.5, errors, { min: 0, max: 20 });
    normalized.wavelength = readNumber(layer, 'wavelength', 6, errors, { min: 0.1, max: 100 });
    normalized.contrast = readNumber(layer, 'contrast', 1, errors, { min: 0.1, max: 5 });
    normalized.paletteOffset = readNumber(layer, 'paletteOffset', 0, errors, { min: -10, max: 10 });
  }

  if (layer.type === 'keypress_ripple') {
    validateColorOrPalette(layer, path, errors, '#FFFFFF');
    normalized.color = layer.color || '#FFFFFF';
    normalized.palette = layer.palette || null;
    normalized.speed = readNumber(layer, 'speed', 8, errors, { min: 0.1, max: 100 });
    normalized.width = readNumber(layer, 'width', 0.75, errors, { min: 0.05, max: 20 });
    normalized.duration = readNumber(layer, 'duration', 0.85, errors, { min: 0.05, max: 10 });
    normalized.delay = readNumber(layer, 'delay', 0, errors, { min: 0, max: 10 });
    normalized.maxSimultaneousRipples = Math.round(readNumber(layer, 'maxSimultaneousRipples', 32, errors, { min: 1, max: 128 }));
    normalized.trigger = normalizeTrigger(layer, path, errors);
    normalized.fade = normalizeFade(layer, path, errors);
  }

  if (layer.type === 'reactive_fade') {
    validateColorOrPalette(layer, path, errors, '#FFFFFF');
    normalized.color = layer.color || '#FFFFFF';
    normalized.palette = layer.palette || null;
    normalized.duration = readNumber(layer, 'duration', 0.7, errors, { min: 0.05, max: 10 });
    normalized.delay = readNumber(layer, 'delay', 0, errors, { min: 0, max: 10 });
    normalized.maxSimultaneousEvents = Math.round(readNumber(layer, 'maxSimultaneousEvents', 32, errors, { min: 1, max: 128 }));
    normalized.trigger = normalizeTrigger(layer, path, errors);
    normalized.fade = normalizeFade(layer, path, errors);
  }

  if (layer.type === 'starlight') {
    validateColorOrPalette(layer, path, errors, '#FFFFFF');
    normalized.color = layer.color || '#FFFFFF';
    normalized.palette = layer.palette || 'ice';
    normalized.speed = readNumber(layer, 'speed', 1.4, errors, { min: 0.05, max: 30 });
    normalized.density = readNumber(layer, 'density', 0.08, errors, { min: 0, max: 1 });
  }

  return normalized;
}

function validateProfile(profile) {
  const errors = [];
  if (!profile || typeof profile !== 'object') {
    throw new ProfileValidationError(['Profile must be a JSON object.']);
  }

  if (typeof profile.name !== 'string' || profile.name.trim() === '') {
    errors.push('name is required.');
  }

  if (!Array.isArray(profile.layers) || profile.layers.length === 0) {
    errors.push('layers must be a non-empty array.');
  }

  const brightnessValue = profile.globalBrightness == null ? profile.brightness : profile.globalBrightness;
  const saturationValue = profile.globalSaturation == null ? profile.saturation : profile.globalSaturation;
  const speedMultiplierValue = profile.globalSpeedMultiplier == null ? profile.speedMultiplier : profile.globalSpeedMultiplier;

  const normalized = {
    ...profile,
    fps: readNumber(profile, 'fps', 30, errors, { min: 5, max: 60, clamp: true }),
    globalBrightness: readNumber({ globalBrightness: brightnessValue }, 'globalBrightness', 0.75, errors, { min: 0, max: 1, clamp: true }),
    globalSaturation: readNumber({ globalSaturation: saturationValue }, 'globalSaturation', 1, errors, { min: 0, max: 1, clamp: true }),
    globalSpeedMultiplier: readNumber({ globalSpeedMultiplier: speedMultiplierValue }, 'globalSpeedMultiplier', 1, errors, { min: 0, max: 5, clamp: true }),
    gamma: readNumber(profile, 'gamma', 2.2, errors, { min: 0.1, max: 5 }),
    layers: [],
    mouseSync: {
      enabled: false,
      mode: 'sampleWheelPalette',
      phaseOffset: 0,
      zones: ['logo', 'scrollWheel'],
      ...(profile.mouseSync || {}),
    },
  };

  normalized.brightness = normalized.globalBrightness;
  normalized.saturation = normalized.globalSaturation;
  normalized.speedMultiplier = normalized.globalSpeedMultiplier;

  if (Array.isArray(profile.layers)) {
    normalized.layers = profile.layers
      .map((layer, index) => normalizeLayer(layer, index, errors))
      .filter(Boolean);
  }

  if (normalized.mouseSync.enabled && normalized.mouseSync.mode !== 'sampleWheelPalette') {
    errors.push('mouseSync.mode must be "sampleWheelPalette".');
  }

  if (errors.length > 0) {
    throw new ProfileValidationError(errors);
  }

  return normalized;
}

function getProfileMaxEventAge(profile) {
  return profile.layers.reduce((maxAge, layer) => {
    if ((layer.type !== 'keypress_ripple' && layer.type !== 'reactive_fade') || layer.enabled === false) {
      return maxAge;
    }
    return Math.max(maxAge, (layer.duration || 0) + (layer.delay || 0));
  }, 1);
}

module.exports = {
  ProfileValidationError,
  validateProfile,
  getProfileMaxEventAge,
};
