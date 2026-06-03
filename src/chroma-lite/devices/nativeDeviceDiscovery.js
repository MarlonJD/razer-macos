'use strict';

const fs = require('fs');
const path = require('path');

function loadNativeAddon() {
  const addonPath = path.resolve(__dirname, '../../../build/Release/addon.node');
  return require(addonPath);
}

function loadDeviceConfigs() {
  const devicesDir = path.resolve(__dirname, '../../devices');
  const configs = new Map();
  for (const file of fs.readdirSync(devicesDir)) {
    if (!file.endsWith('.json')) {
      continue;
    }
    const config = JSON.parse(fs.readFileSync(path.join(devicesDir, file), 'utf8'));
    configs.set(parseInt(config.productId, 16), {
      ...config,
      productIdNumber: parseInt(config.productId, 16),
    });
  }
  return configs;
}

function getCapabilities(config) {
  if (!config) {
    return {
      perKey: false,
      matrix: false,
      zones: [],
    };
  }

  if (config.mainType === 'keyboard') {
    return {
      perKey: true,
      matrix: true,
      zones: [],
      maxFps: 60,
    };
  }

  if (config.mainType === 'mouse') {
    const zones = ['logo', 'scrollWheel'];
    return {
      perKey: false,
      matrix: false,
      zones,
      maxFps: 15,
    };
  }

  return {
    perKey: false,
    matrix: false,
    zones: [],
  };
}

function listNativeDevices(addon = loadNativeAddon()) {
  const configs = loadDeviceConfigs();
  return addon.getAllDevices().map(found => {
    const config = configs.get(found.productId);
    const pid = found.productId.toString(16).padStart(4, '0').toUpperCase();
    return {
      internalId: found.internalDeviceId,
      productId: found.productId,
      vid: '1532',
      pid,
      name: config ? config.name : `Unknown Razer device ${pid}`,
      mainType: config ? config.mainType : 'unknown',
      supportedTarget: found.productId === 0x0228 || found.productId === 0x0084,
      capabilities: getCapabilities(config),
    };
  });
}

function findDeviceByPid(devices, pid) {
  const normalized = pid.toString().replace(/^0x/i, '').toUpperCase().padStart(4, '0');
  return devices.find(device => device.pid === normalized);
}

module.exports = {
  findDeviceByPid,
  listNativeDevices,
  loadNativeAddon,
};
