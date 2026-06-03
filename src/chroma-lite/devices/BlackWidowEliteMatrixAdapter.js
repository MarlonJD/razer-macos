'use strict';

const { performance } = require('perf_hooks');
const { LightingDeviceAdapter } = require('./LightingDeviceAdapter');
const { rgbToArray } = require('../color');

class BlackWidowEliteMatrixAdapter extends LightingDeviceAdapter {
  constructor(options) {
    super({
      id: 'blackwidow-elite',
      name: 'Razer BlackWidow Elite',
      pid: '0228',
      capabilities: {
        perKey: true,
        matrix: true,
        zones: [],
        maxFps: 60,
      },
      ...options,
    });
    this.addon = options.addon;
    this.internalId = options.internalId;
    this.lastFrameMs = 0;
  }

  async initialize() {
    this.assertReady();
    this.addon.kbdSetModeCustom(this.internalId);
  }

  async setStaticColor(color) {
    this.assertReady();
    this.addon.kbdSetModeStaticNoStore(this.internalId, Uint8Array.from(rgbToArray(color)));
  }

  async renderFrame(frame) {
    this.assertReady();
    const start = performance.now();
    try {
      for (const row of frame.toDeviceMatrixRows()) {
        this.addon.kbdSetCustomFrame(this.internalId, Uint8Array.from(row));
      }
      this.addon.kbdSetModeCustom(this.internalId);
      this.frameCount += 1;
      this.lastFrameMs = performance.now() - start;
      if (this.debug && this.frameCount % 60 === 0) {
        this.logger.log(`[chroma-lite] ${this.name}: frame ${this.frameCount}, send ${this.lastFrameMs.toFixed(2)}ms`);
      }
    } catch (error) {
      this.failureCount += 1;
      this.logger.error(`[chroma-lite] ${this.name}: frame send failed: ${error.message}`);
      throw error;
    }
  }

  async reset() {
    if (!this.addon || this.internalId == null) {
      return;
    }
    try {
      this.addon.kbdSetModeSpectrum(this.internalId);
    } catch (error) {
      this.logger.error(`[chroma-lite] ${this.name}: reset failed: ${error.message}`);
    }
  }

  async dispose() {
    this.addon = null;
  }

  assertReady() {
    if (!this.addon || this.internalId == null) {
      throw new Error(`${this.name} adapter is not connected to a native device.`);
    }
  }
}

module.exports = {
  BlackWidowEliteMatrixAdapter,
};
