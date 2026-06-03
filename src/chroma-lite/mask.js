'use strict';

const NAMED_MASKS = {
  all: null,
  wasd: ['W', 'A', 'S', 'D'],
  arrows: ['ARROW_UP', 'ARROW_DOWN', 'ARROW_LEFT', 'ARROW_RIGHT'],
  functionRow: ['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'PRINT_SCREEN', 'SCROLL_LOCK', 'PAUSE'],
  numpad: ['NUM_LOCK', 'NUMPAD_DIVIDE', 'NUMPAD_MULTIPLY', 'NUMPAD_SUBTRACT', 'NUMPAD7', 'NUMPAD8', 'NUMPAD9', 'NUMPAD_ADD', 'NUMPAD4', 'NUMPAD5', 'NUMPAD6', 'NUMPAD1', 'NUMPAD2', 'NUMPAD3', 'NUMPAD_ENTER', 'NUMPAD0', 'NUMPAD_DECIMAL'],
  letters: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Z', 'X', 'C', 'V', 'B', 'N', 'M'],
};

function normalizeMask(mask) {
  if (!mask || mask === 'all') {
    return 'all';
  }
  if (typeof mask === 'string') {
    if (Object.prototype.hasOwnProperty.call(NAMED_MASKS, mask)) {
      return mask;
    }
    throw new Error(`Unsupported mask "${mask}".`);
  }
  if (Array.isArray(mask)) {
    return { type: 'custom', keys: mask.slice() };
  }
  if (typeof mask === 'object' && Array.isArray(mask.keys)) {
    return {
      type: 'custom',
      keys: mask.keys.slice(),
    };
  }
  throw new Error('Mask must be a named mask or a custom key list.');
}

function resolveMaskKeys(mask, layout) {
  const normalized = normalizeMask(mask);
  if (normalized === 'all') {
    return layout ? layout.keys.map(key => key.keyId) : null;
  }
  if (typeof normalized === 'string') {
    return NAMED_MASKS[normalized].slice();
  }
  return normalized.keys.slice();
}

function keyIsInMask(mask, keyId) {
  const normalized = normalizeMask(mask);
  if (normalized === 'all') {
    return true;
  }
  if (typeof normalized === 'string') {
    return NAMED_MASKS[normalized].includes(keyId);
  }
  return normalized.keys.includes(keyId);
}

module.exports = {
  NAMED_MASKS,
  keyIsInMask,
  normalizeMask,
  resolveMaskKeys,
};
