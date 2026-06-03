'use strict';

const tests = [
  require('./color.test'),
  require('./blend.test'),
  require('./effects.test'),
  require('./mask.test'),
  require('./palette.test'),
  require('./profile.test'),
  require('./queue.test'),
  require('./renderer-dry-run.test'),
];

(async () => {
  for (const test of tests) {
    await test();
    console.log(`ok ${test.name}`);
  }
  console.log(`All ${tests.length} Chroma Studio Lite test groups passed.`);
})().catch(error => {
  console.error(error.stack || error.message);
  process.exit(1);
});
