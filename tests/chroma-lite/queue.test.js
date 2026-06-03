'use strict';

const assert = require('assert');
const { KeyEventQueue } = require('../../src/chroma-lite/input/KeyEventQueue');

module.exports = function queueTests() {
  const queue = new KeyEventQueue({ maxEvents: 2, expireAfter: 1 });
  queue.add({ type: 'keydown', keyId: 'A', x: 1, y: 1, time: 0 });
  queue.add({ type: 'keydown', keyId: 'S', x: 2, y: 1, time: 0.2 });
  queue.add({ type: 'keydown', keyId: 'D', x: 3, y: 1, time: 0.4 });
  assert.deepStrictEqual(queue.getActive(0.4).map(event => event.keyId), ['S', 'D']);
  assert.deepStrictEqual(queue.getActive(1.6).map(event => event.keyId), []);
};
