'use strict';

const { performance } = require('perf_hooks');
const { FrameBuffer } = require('../framebuffer');
const { createLayer } = require('../effects/createLayer');
const { getProfileMaxEventAge } = require('../profiles/ProfileSchema');

function nowSeconds() {
  return performance.now() / 1000;
}

class LayeredRenderer {
  constructor(options) {
    this.profile = {
      globalBrightness: options.profile.brightness == null ? 0.75 : options.profile.brightness,
      globalSaturation: 1,
      globalSpeedMultiplier: 1,
      ...options.profile,
    };
    this.profile.globalBrightness = this.profile.globalBrightness == null ? 0.75 : this.profile.globalBrightness;
    this.profile.globalSaturation = this.profile.globalSaturation == null ? 1 : this.profile.globalSaturation;
    this.profile.globalSpeedMultiplier = this.profile.globalSpeedMultiplier == null ? 1 : this.profile.globalSpeedMultiplier;
    this.layout = options.layout;
    this.keyboardAdapter = options.keyboardAdapter;
    this.mouseAdapter = options.mouseAdapter || null;
    this.inputSource = options.inputSource || null;
    this.logger = options.logger || console;
    this.now = options.now || nowSeconds;

    this.layers = this.profile.layers
      .map(createLayer)
      .sort((a, b) => a.priority - b.priority);

    this.framePeriod = 1 / this.profile.fps;
    this.running = false;
    this.paused = false;
    this.frameCounter = 0;
    this.lastFrameTime = null;
    this.nextFrameTarget = null;
    this.timer = null;
    this.stats = {
      frames: 0,
      droppedFrames: 0,
      renderMs: 0,
      sendMs: 0,
      failures: 0,
      startedAt: null,
      lastFrameAt: null,
    };
    this.maxEventAge = getProfileMaxEventAge(this.profile);
  }

  async initialize() {
    if (this.keyboardAdapter) {
      await this.keyboardAdapter.initialize();
    }
    if (this.mouseAdapter) {
      await this.mouseAdapter.initialize();
    }
  }

  async start() {
    if (this.running) {
      return;
    }

    await this.initialize();
    if (this.inputSource) {
      this.inputSource.start();
    }

    const now = this.now();
    this.running = true;
    this.paused = false;
    this.lastFrameTime = now;
    this.nextFrameTarget = now;
    this.stats.startedAt = now;
    this.scheduleNext(0);
  }

  async stop() {
    if (!this.running) {
      return;
    }

    this.running = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.inputSource) {
      this.inputSource.stop();
    }

    await this.resetAdapters();
  }

  pause() {
    this.paused = true;
  }

  resume() {
    if (!this.running || !this.paused) {
      return;
    }
    this.paused = false;
    this.lastFrameTime = this.now();
    this.nextFrameTarget = this.lastFrameTime;
    this.scheduleNext(0);
  }

  async dispose() {
    await this.stop();
    if (this.inputSource) {
      this.inputSource.dispose();
    }
    if (this.keyboardAdapter) {
      await this.keyboardAdapter.dispose();
    }
    if (this.mouseAdapter) {
      await this.mouseAdapter.dispose();
    }
  }

  async renderOnce(time = this.now()) {
    const deltaTime = this.lastFrameTime == null ? 0 : Math.max(0, time - this.lastFrameTime);
    this.lastFrameTime = time;
    const renderStart = performance.now();
    const frame = this.composeFrame(time, deltaTime);
    const output = frame.clone();
    output.applySaturation(this.profile.globalSaturation);
    output.applyBrightness(this.profile.globalBrightness);
    output.applyGamma(this.profile.gamma);
    this.stats.renderMs = performance.now() - renderStart;

    const sendStart = performance.now();
    if (this.keyboardAdapter) {
      await this.keyboardAdapter.renderFrame(output);
    }
    if (this.mouseAdapter && this.profile.mouseSync && this.profile.mouseSync.enabled) {
      await this.mouseAdapter.renderFrame(output);
    }
    this.stats.sendMs = performance.now() - sendStart;

    this.frameCounter += 1;
    this.stats.frames += 1;
    this.stats.lastFrameAt = time;
    return output;
  }

  composeFrame(time, deltaTime) {
    const frame = new FrameBuffer(this.layout);
    frame.clear();
    const activeKeyEvents = this.inputSource
      ? this.inputSource.getActiveEvents(time, this.maxEventAge)
      : [];

    const ctx = {
      time,
      deltaTime,
      layout: this.layout,
      activeKeyEvents,
      profile: this.profile,
      globalSaturation: this.profile.globalSaturation,
      globalSpeedMultiplier: this.profile.globalSpeedMultiplier,
      frameCounter: this.frameCounter,
      random: Math.random,
    };

    for (const layer of this.layers) {
      layer.render(ctx, frame);
    }

    return frame;
  }

  scheduleNext(delayMs) {
    if (!this.running || this.paused) {
      return;
    }
    this.timer = setTimeout(() => {
      this.tick().catch(error => {
        this.stats.failures += 1;
        this.logger.error(`Chroma Studio Lite renderer failed: ${error.message}`);
        this.stop().catch(stopError => {
          this.logger.error(`Chroma Studio Lite stop failed: ${stopError.message}`);
        });
      });
    }, Math.max(0, delayMs));
  }

  async tick() {
    if (!this.running || this.paused) {
      return;
    }

    const tickStart = this.now();
    if (tickStart - this.nextFrameTarget > this.framePeriod * 2) {
      this.stats.droppedFrames += Math.floor((tickStart - this.nextFrameTarget) / this.framePeriod);
      this.nextFrameTarget = tickStart;
    }

    await this.renderOnce(tickStart);

    this.nextFrameTarget += this.framePeriod;
    const nextDelay = (this.nextFrameTarget - this.now()) * 1000;
    this.scheduleNext(nextDelay);
  }

  async resetAdapters() {
    const resetWithTimeout = adapter => Promise.race([
      adapter.reset(),
      new Promise(resolve => setTimeout(resolve, 1000)),
    ]);

    if (this.keyboardAdapter) {
      await resetWithTimeout(this.keyboardAdapter);
    }
    if (this.mouseAdapter) {
      await resetWithTimeout(this.mouseAdapter);
    }
  }
}

module.exports = {
  LayeredRenderer,
};
