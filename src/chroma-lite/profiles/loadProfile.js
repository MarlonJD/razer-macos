'use strict';

const fs = require('fs');
const path = require('path');
const { validateProfile } = require('./ProfileSchema');

function loadProfile(profilePath) {
  const resolved = path.resolve(profilePath);
  const raw = fs.readFileSync(resolved, 'utf8');
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Profile JSON could not be parsed: ${error.message}`);
  }
  return validateProfile(parsed);
}

module.exports = {
  loadProfile,
};
