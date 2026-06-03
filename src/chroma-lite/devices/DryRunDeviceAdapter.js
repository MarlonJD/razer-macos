'use strict';

const { LightingDeviceAdapter } = require('./LightingDeviceAdapter');
const { rgbToHex } = require('../color');

class DryRunDeviceAdapter extends LightingDeviceAdapter {
  constructor(options = {}) {
    super({
      id: options.id || 'dry-run-keyboard',
      name: options.name || 'Dry-run keyboard',
      vid: '1532',
      pid: options.pid || '0228',
      capabilities: options.capabilities || {
        perKey: true,
        matrix: true,
        zones: [],
        maxFps: 60,
      },
      logger: options.logger || console,
    });
    this.frames = [];
  }

  async setStaticColor(color) {
    this.staticColor = color;
  }

  async renderFrame(frame) {
    this.frameCount += 1;
    this.frames.push({
      index: this.frameCount,
      averageColor: frame.getAverageColor(),
      keys: Object.fromEntries(frame.layout.keys.slice(0, 12).map(key => [key.keyId, rgbToHex(frame.getKeyColor(key.keyId))])),
    });
    if (this.frames.length > 20) {
      this.frames.shift();
    }
  }

  async reset() {
    this.resetCalled = true;
  }
}

module.exports = {
  DryRunDeviceAdapter,
};
