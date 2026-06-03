'use strict';

const EventEmitter = require('events');
const { performance } = require('perf_hooks');
const { KeyEventQueue } = require('./KeyEventQueue');

function nowSeconds() {
  return performance.now() / 1000;
}

class InputEventSource extends EventEmitter {
  constructor(layout, options = {}) {
    super();
    this.layout = layout;
    this.queue = options.queue || new KeyEventQueue({
      maxEvents: options.maxEvents || 64,
      expireAfter: options.expireAfter || 2,
    });
    this.ioHook = options.ioHook || null;
    this.started = false;
    this.boundKeydown = event => this.handleRawEvent('keydown', event);
    this.boundKeyup = event => this.handleRawEvent('keyup', event);
  }

  start() {
    if (this.started || !this.ioHook) {
      this.started = true;
      return;
    }

    this.ioHook.on('keydown', this.boundKeydown);
    this.ioHook.on('keyup', this.boundKeyup);
    this.ioHook.start();
    this.started = true;
  }

  stop() {
    if (!this.started) {
      return;
    }

    if (this.ioHook) {
      if (typeof this.ioHook.off === 'function') {
        this.ioHook.off('keydown', this.boundKeydown);
        this.ioHook.off('keyup', this.boundKeyup);
      } else if (typeof this.ioHook.removeListener === 'function') {
        this.ioHook.removeListener('keydown', this.boundKeydown);
        this.ioHook.removeListener('keyup', this.boundKeyup);
      }
      this.ioHook.stop();
    }
    this.started = false;
  }

  dispose() {
    this.stop();
    if (this.ioHook && typeof this.ioHook.unload === 'function') {
      this.ioHook.unload();
    }
  }

  handleRawEvent(type, rawEvent, timestamp = nowSeconds()) {
    const keyId = this.mapRawEventToKeyId(rawEvent);
    if (!keyId) {
      return null;
    }

    const key = this.layout.keyMap[keyId];
    const event = {
      type,
      keyId,
      x: key.x,
      y: key.y,
      time: timestamp,
    };

    this.queue.add(event);
    this.emit('key', event);
    return event;
  }

  simulate(type, keyIdOrAlias, timestamp = nowSeconds()) {
    const keyId = this.layout.aliasMap[keyIdOrAlias] || keyIdOrAlias;
    const key = this.layout.keyMap[keyId];
    if (!key) {
      throw new Error(`Unknown key "${keyIdOrAlias}".`);
    }

    const event = {
      type,
      keyId,
      x: key.x,
      y: key.y,
      time: timestamp,
    };
    this.queue.add(event);
    this.emit('key', event);
    return event;
  }

  getActiveEvents(time, maxAge) {
    return this.queue.getActive(time, maxAge);
  }

  mapRawEventToKeyId(rawEvent) {
    if (!rawEvent || typeof rawEvent !== 'object') {
      return null;
    }

    if (rawEvent.code && this.layout.aliasMap[rawEvent.code]) {
      return this.layout.aliasMap[rawEvent.code];
    }

    if (rawEvent.keyId && this.layout.keyMap[rawEvent.keyId]) {
      return rawEvent.keyId;
    }

    if (Number.isFinite(rawEvent.keycode) && this.layout.iohookMap[rawEvent.keycode]) {
      return this.layout.iohookMap[rawEvent.keycode];
    }

    return null;
  }
}

function createOptionalIoHook() {
  try {
    return require('iohook');
  } catch (error) {
    return null;
  }
}

module.exports = {
  InputEventSource,
  createOptionalIoHook,
  nowSeconds,
};
