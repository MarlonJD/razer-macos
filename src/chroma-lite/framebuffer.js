'use strict';

const { blendColor } = require('./blend');
const {
  applyGammaToColor,
  applySaturationToColor,
  normalizeRgb,
  rgbToArray,
  scaleColor,
} = require('./color');

class FrameBuffer {
  constructor(layout) {
    if (!layout || !Number.isInteger(layout.rows) || !Number.isInteger(layout.cols)) {
      throw new Error('FrameBuffer requires a layout with rows and cols.');
    }

    this.layout = layout;
    this.rows = layout.rows;
    this.cols = layout.cols;
    this.matrix = [];
    this.keyColors = new Map();
    this.clear();
  }

  clear(color = { r: 0, g: 0, b: 0 }) {
    const rgb = normalizeRgb(color);
    this.matrix = Array(this.rows)
      .fill(null)
      .map(() => Array(this.cols)
        .fill(null)
        .map(() => ({ ...rgb })));
    this.keyColors.clear();
    for (const key of this.layout.keys) {
      this.keyColors.set(key.keyId, { ...rgb });
    }
  }

  clone() {
    const copy = new FrameBuffer(this.layout);
    copy.matrix = this.matrix.map(row => row.map(color => ({ ...color })));
    copy.keyColors = new Map();
    for (const [keyId, color] of this.keyColors.entries()) {
      copy.keyColors.set(keyId, { ...color });
    }
    return copy;
  }

  copyFrom(other) {
    if (other.rows !== this.rows || other.cols !== this.cols) {
      throw new Error('Cannot copy from a framebuffer with a different layout size.');
    }
    this.matrix = other.matrix.map(row => row.map(color => ({ ...color })));
    this.keyColors = new Map();
    for (const [keyId, color] of other.keyColors.entries()) {
      this.keyColors.set(keyId, { ...color });
    }
  }

  setKeyColor(keyId, color) {
    const key = this.layout.keyMap[keyId];
    if (!key) {
      return false;
    }

    const rgb = normalizeRgb(color);
    this.keyColors.set(keyId, { ...rgb });
    this.setMatrixColor(key.row, key.col, rgb);
    return true;
  }

  getKeyColor(keyId) {
    const color = this.keyColors.get(keyId);
    if (color) {
      return { ...color };
    }
    const key = this.layout.keyMap[keyId];
    if (!key) {
      return { r: 0, g: 0, b: 0 };
    }
    return this.getMatrixColor(key.row, key.col);
  }

  blendKeyColor(keyId, color, alpha, mode) {
    const current = this.getKeyColor(keyId);
    return this.setKeyColor(keyId, blendColor(current, color, alpha, mode));
  }

  setMatrixColor(row, col, color) {
    if (!this.isValidPosition(row, col)) {
      return false;
    }
    this.matrix[row][col] = normalizeRgb(color);
    return true;
  }

  getMatrixColor(row, col) {
    if (!this.isValidPosition(row, col)) {
      return { r: 0, g: 0, b: 0 };
    }
    return { ...this.matrix[row][col] };
  }

  blendMatrixColor(row, col, color, alpha, mode) {
    if (!this.isValidPosition(row, col)) {
      return false;
    }
    this.matrix[row][col] = blendColor(this.matrix[row][col], color, alpha, mode);
    return true;
  }

  applyBrightness(value) {
    this.transformColors(color => scaleColor(color, value));
  }

  applySaturation(value) {
    this.transformColors(color => applySaturationToColor(color, value));
  }

  applyGamma(gamma) {
    this.transformColors(color => applyGammaToColor(color, gamma));
  }

  transformColors(transform) {
    this.matrix = this.matrix.map(row => row.map(color => transform(color)));
    for (const key of this.layout.keys) {
      this.keyColors.set(key.keyId, this.getMatrixColor(key.row, key.col));
    }
  }

  toDeviceMatrixRows(startCol = 0, stopCol = this.cols - 1) {
    const from = Math.max(0, startCol);
    const to = Math.min(this.cols - 1, stopCol);
    const rows = [];

    for (let row = 0; row < this.rows; row += 1) {
      const payload = [row, from, to];
      for (let col = from; col <= to; col += 1) {
        payload.push(...rgbToArray(this.matrix[row][col]));
      }
      rows.push(payload);
    }

    return rows;
  }

  getAverageColor() {
    let count = 0;
    const sum = { r: 0, g: 0, b: 0 };
    for (const key of this.layout.keys) {
      const color = this.getKeyColor(key.keyId);
      sum.r += color.r;
      sum.g += color.g;
      sum.b += color.b;
      count += 1;
    }
    if (count === 0) {
      return { r: 0, g: 0, b: 0 };
    }
    return {
      r: Math.round(sum.r / count),
      g: Math.round(sum.g / count),
      b: Math.round(sum.b / count),
    };
  }

  isValidPosition(row, col) {
    return Number.isInteger(row)
      && Number.isInteger(col)
      && row >= 0
      && row < this.rows
      && col >= 0
      && col < this.cols;
  }
}

module.exports = {
  FrameBuffer,
};
