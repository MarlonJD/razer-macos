'use strict';

class LightingDeviceAdapter {
  constructor(options) {
    this.id = options.id;
    this.name = options.name;
    this.vid = options.vid || '1532';
    this.pid = options.pid;
    this.capabilities = options.capabilities || {};
    this.logger = options.logger || console;
    this.debug = Boolean(options.debug);
    this.frameCount = 0;
    this.failureCount = 0;
  }

  async initialize() {}

  async setStaticColor() {
    throw new Error('setStaticColor is not implemented.');
  }

  async renderFrame() {
    throw new Error('renderFrame is not implemented.');
  }

  async reset() {}

  async dispose() {}
}

module.exports = {
  LightingDeviceAdapter,
};
