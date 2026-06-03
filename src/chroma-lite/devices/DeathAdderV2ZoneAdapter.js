'use strict';

const { performance } = require('perf_hooks');
const { LightingDeviceAdapter } = require('./LightingDeviceAdapter');
const { rgbToArray } = require('../color');

class DeathAdderV2ZoneAdapter extends LightingDeviceAdapter {
  constructor(options) {
    super({
      id: 'deathadder-v2',
      name: 'Razer DeathAdder V2',
      pid: '0084',
      capabilities: {
        perKey: false,
        matrix: false,
        zones: ['logo', 'scrollWheel'],
        maxFps: 15,
      },
      ...options,
    });
    this.addon = options.addon;
    this.internalId = options.internalId;
    this.lastSendAt = 0;
    this.minSendIntervalMs = 1000 / (this.capabilities.maxFps || 15);
  }

  async initialize() {
    this.assertReady();
  }

  async setStaticColor(color) {
    this.assertReady();
    this.addon.mouseSetLogoModeStaticNoStore(this.internalId, Uint8Array.from(rgbToArray(color)));
  }

  async renderFrame(frame) {
    const now = performance.now();
    if (now - this.lastSendAt < this.minSendIntervalMs) {
      return;
    }
    this.lastSendAt = now;
    await this.setStaticColor(frame.getAverageColor());
    this.frameCount += 1;
  }

  async reset() {
    if (!this.addon || this.internalId == null) {
      return;
    }
    try {
      this.addon.mouseSetLogoModeSpectrum(this.internalId);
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
  DeathAdderV2ZoneAdapter,
};
