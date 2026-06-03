'use strict';

class KeyEventQueue {
  constructor(options = {}) {
    this.maxEvents = options.maxEvents || 64;
    this.expireAfter = options.expireAfter || 2;
    this.events = [];
  }

  add(event) {
    const sanitized = {
      type: event.type,
      keyId: event.keyId,
      x: event.x,
      y: event.y,
      time: event.time,
    };

    if (!sanitized.keyId || !Number.isFinite(sanitized.x) || !Number.isFinite(sanitized.y) || !Number.isFinite(sanitized.time)) {
      return false;
    }

    this.events.push(sanitized);
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }
    this.prune(sanitized.time);
    return true;
  }

  getActive(time, maxAge = this.expireAfter) {
    this.prune(time, maxAge);
    return this.events.slice();
  }

  prune(time, maxAge = this.expireAfter) {
    this.events = this.events.filter(event => time - event.time <= maxAge);
  }

  clear() {
    this.events = [];
  }
}

module.exports = {
  KeyEventQueue,
};
