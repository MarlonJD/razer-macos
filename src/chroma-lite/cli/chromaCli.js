#!/usr/bin/env node
'use strict';

const path = require('path');
const { BlackWidowEliteMatrixAdapter } = require('../devices/BlackWidowEliteMatrixAdapter');
const { DeathAdderV2ZoneAdapter } = require('../devices/DeathAdderV2ZoneAdapter');
const { DryRunDeviceAdapter } = require('../devices/DryRunDeviceAdapter');
const { findDeviceByPid, listNativeDevices, loadNativeAddon } = require('../devices/nativeDeviceDiscovery');
const { createBlackWidowEliteLayout } = require('../layout');
const { InputEventSource, createOptionalIoHook } = require('../input/InputEventSource');
const { LayeredRenderer } = require('../renderer/LayeredRenderer');
const { loadProfile } = require('../profiles/loadProfile');
const { parseHexColor, rgbToHex } = require('../color');

const DEFAULT_PROFILE = path.resolve(__dirname, '../../../examples/profiles/wheel-ripple-blackwidow-elite.json');

function printUsage() {
  console.log(`Chroma Studio Lite

Usage:
  npm run chroma -- list-devices
  npm run chroma -- static-test --device blackwidow-elite --color "#00FF00"
  npm run chroma -- play-profile examples/profiles/wheel-ripple-blackwidow-elite.json
  npm run chroma -- dry-run [profile.json] [--json]
  npm run chroma -- stop
  npm run chroma -- reset

Options:
  --device blackwidow-elite|deathadder-v2
  --color #RRGGBB
  --simulate-key KEY_ID
  --preview
  --no-input
  --debug
`);
}

function parseArgs(argv) {
  const args = {
    _: [],
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      args._.push(arg);
      continue;
    }

    const name = arg.slice(2);
    if (['json', 'debug', 'no-input', 'preview'].includes(name)) {
      args[name] = true;
    } else {
      args[name] = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

function capabilitiesText(capabilities) {
  const parts = [];
  if (capabilities.perKey) {
    parts.push('per-key');
  }
  if (capabilities.matrix) {
    parts.push('matrix');
  }
  if (capabilities.zones && capabilities.zones.length > 0) {
    parts.push(`zones=${capabilities.zones.join(',')}`);
  }
  if (capabilities.maxFps) {
    parts.push(`maxFps=${capabilities.maxFps}`);
  }
  return parts.length > 0 ? parts.join(' ') : 'unknown';
}

function loadAddonOrExplain() {
  try {
    return loadNativeAddon();
  } catch (error) {
    throw new Error(`Native addon is not built or could not be loaded. Run "npm install" and "npm run rebuild" first. Detail: ${error.message}`);
  }
}

async function commandListDevices() {
  const addon = loadAddonOrExplain();
  try {
    const devices = listNativeDevices(addon);
    if (devices.length === 0) {
      console.log('No Razer devices found.');
      return;
    }

    for (const device of devices) {
      const marker = device.supportedTarget ? 'supported target' : 'known Razer device';
      console.log(`${device.name} ${device.vid}:${device.pid} internalId=${device.internalId} ${marker} capabilities=[${capabilitiesText(device.capabilities)}]`);
    }
  } finally {
    addon.closeAllDevices();
  }
}

function getTargetPid(deviceName) {
  switch (deviceName || 'blackwidow-elite') {
    case 'blackwidow-elite':
    case 'keyboard':
      return '0228';
    case 'deathadder-v2':
    case 'mouse':
      return '0084';
    default:
      throw new Error(`Unknown device "${deviceName}". Use blackwidow-elite or deathadder-v2.`);
  }
}

function createAdapterForDevice(addon, foundDevice, options = {}) {
  if (foundDevice.pid === '0228') {
    return new BlackWidowEliteMatrixAdapter({
      addon,
      internalId: foundDevice.internalId,
      logger: console,
      debug: options.debug,
    });
  }
  if (foundDevice.pid === '0084') {
    return new DeathAdderV2ZoneAdapter({
      addon,
      internalId: foundDevice.internalId,
      logger: console,
      debug: options.debug,
    });
  }
  throw new Error(`Unsupported target device PID ${foundDevice.pid}.`);
}

async function commandStaticTest(args) {
  const color = parseHexColor(args.color || '#00FF00');
  const addon = loadAddonOrExplain();
  try {
    const devices = listNativeDevices(addon);
    const target = findDeviceByPid(devices, getTargetPid(args.device));
    if (!target) {
      throw new Error(`Device ${args.device || 'blackwidow-elite'} was not found.`);
    }
    const adapter = createAdapterForDevice(addon, target, args);
    await adapter.initialize();
    await adapter.setStaticColor(color);
    console.log(`${target.name} set to ${rgbToHex(color)} using no-store static mode.`);
  } finally {
    addon.closeAllDevices();
  }
}

async function commandReset(args) {
  const addon = loadAddonOrExplain();
  try {
    const devices = listNativeDevices(addon);
    const selected = args.device
      ? devices.filter(device => device.pid === getTargetPid(args.device))
      : devices.filter(device => device.pid === '0228' || device.pid === '0084');

    if (selected.length === 0) {
      console.log('No supported target devices found to reset.');
      return;
    }

    for (const device of selected) {
      const adapter = createAdapterForDevice(addon, device, args);
      await adapter.reset();
      console.log(`${device.name} reset to spectrum mode when supported.`);
    }
  } finally {
    addon.closeAllDevices();
  }
}

function getProfilePath(args) {
  return args._[1] ? path.resolve(args._[1]) : DEFAULT_PROFILE;
}

function createFramePreview(layout, frame) {
  return Array(layout.rows)
    .fill(null)
    .map((_, row) => layout.keys
      .filter(key => key.row === row)
      .sort((a, b) => a.col - b.col)
      .map(key => ({
        keyId: key.keyId,
        color: rgbToHex(frame.getKeyColor(key.keyId)),
      })));
}

function formatFramePreview(preview) {
  return preview
    .map((row, index) => `row ${index}: ${row.map(key => `${key.keyId}=${key.color}`).join(' ')}`)
    .join('\n');
}

async function commandDryRun(args) {
  const profile = loadProfile(getProfilePath(args));
  const layout = createBlackWidowEliteLayout();
  const keyboard = new DryRunDeviceAdapter({ logger: console });
  const inputSource = new InputEventSource(layout, {
    maxEvents: profile.maxQueuedKeypressEvents || 64,
    expireAfter: 2,
  });
  inputSource.simulate('keydown', args['simulate-key'] || 'W', 0);

  const renderer = new LayeredRenderer({
    profile,
    layout,
    keyboardAdapter: keyboard,
    inputSource,
    logger: console,
    now: () => 0,
  });

  const sampleTimes = [0, 0.2, 0.6, 1.0];
  const summaries = [];
  let lastFrame = null;
  for (const time of sampleTimes) {
    const frame = await renderer.renderOnce(time);
    lastFrame = frame;
    summaries.push({
      time,
      averageColor: rgbToHex(frame.getAverageColor()),
      W: rgbToHex(frame.getKeyColor('W')),
      A: rgbToHex(frame.getKeyColor('A')),
      SPACE: rgbToHex(frame.getKeyColor('SPACE')),
      ESC: rgbToHex(frame.getKeyColor('ESC')),
    });
  }
  await renderer.dispose();
  const preview = createFramePreview(layout, lastFrame);

  if (args.json) {
    console.log(JSON.stringify({
      profile: profile.name,
      frames: summaries,
      preview,
    }, null, 2));
    return;
  }

  console.log(`Dry-run profile: ${profile.name}`);
  for (const summary of summaries) {
    console.log(`t=${summary.time.toFixed(1)} avg=${summary.averageColor} W=${summary.W} A=${summary.A} SPACE=${summary.SPACE} ESC=${summary.ESC}`);
  }
  if (args.preview !== false) {
    console.log('Final frame preview:');
    console.log(formatFramePreview(preview));
  }
  console.log('Dry-run completed without sending data to hardware.');
}

async function commandPlayProfile(args) {
  const profile = loadProfile(getProfilePath(args));
  const layout = createBlackWidowEliteLayout();
  const addon = loadAddonOrExplain();
  let renderer = null;

  const stop = async () => {
    if (renderer) {
      await renderer.dispose();
      renderer = null;
    }
    addon.closeAllDevices();
  };

  try {
    const devices = listNativeDevices(addon);
    const keyboardDevice = findDeviceByPid(devices, '0228');
    if (!keyboardDevice) {
      throw new Error('Razer BlackWidow Elite 1532:0228 was not found. Use dry-run to test without hardware.');
    }

    const mouseDevice = findDeviceByPid(devices, '0084');
    const keyboard = new BlackWidowEliteMatrixAdapter({
      addon,
      internalId: keyboardDevice.internalId,
      logger: console,
      debug: args.debug,
    });
    const mouse = mouseDevice
      ? new DeathAdderV2ZoneAdapter({
        addon,
        internalId: mouseDevice.internalId,
        logger: console,
        debug: args.debug,
      })
      : null;

    const inputSource = new InputEventSource(layout, {
      ioHook: args['no-input'] ? null : createOptionalIoHook(),
      maxEvents: 64,
      expireAfter: 2,
    });

    if (!args['no-input'] && !inputSource.ioHook) {
      console.warn('iohook is unavailable, so keypress ripples will only work with simulated input in dry-run. Static/wheel rendering will still run.');
    }

    renderer = new LayeredRenderer({
      profile,
      layout,
      keyboardAdapter: keyboard,
      mouseAdapter: mouse,
      inputSource,
      logger: console,
    });

    const shutdown = signal => {
      console.log(`\n${signal} received. Stopping renderer and resetting devices...`);
      stop().then(() => process.exit(0)).catch(error => {
        console.error(`Stop failed: ${error.message}`);
        process.exit(1);
      });
    };

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
    process.once('uncaughtException', error => {
      console.error(`Unhandled error: ${error.message}`);
      shutdown('uncaughtException');
    });

    await renderer.start();
    console.log(`Playing "${profile.name}" at ${profile.fps} FPS on ${keyboardDevice.name}. Press Ctrl+C to stop/reset.`);
    if (mouse) {
      console.log(`Mouse sync enabled for ${mouseDevice.name}.`);
    } else if (profile.mouseSync && profile.mouseSync.enabled) {
      console.log('Mouse sync requested, but Razer DeathAdder V2 1532:0084 was not found.');
    }

    setInterval(() => {
      if (!renderer) {
        return;
      }
      const stats = renderer.stats;
      console.log(`frames=${stats.frames} dropped=${stats.droppedFrames} render=${stats.renderMs.toFixed(2)}ms send=${stats.sendMs.toFixed(2)}ms failures=${stats.failures}`);
    }, 3000);
  } catch (error) {
    await stop();
    throw error;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const command = args._[0];

  try {
    switch (command) {
      case 'list-devices':
        await commandListDevices(args);
        break;
      case 'static-test':
        await commandStaticTest(args);
        break;
      case 'play-profile':
        await commandPlayProfile(args);
        break;
      case 'dry-run':
        await commandDryRun(args);
        break;
      case 'stop':
      case 'reset':
        await commandReset(args);
        break;
      case 'help':
      case undefined:
        printUsage();
        break;
      default:
        throw new Error(`Unknown command "${command}".`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

main();
