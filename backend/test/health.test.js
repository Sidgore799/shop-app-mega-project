const test = require('node:test');
const assert = require('node:assert/strict');

test('project metadata is present', () => {
  const pkg = require('../package.json');
  assert.equal(pkg.name, 'shopsphere-api');
  assert.ok(pkg.scripts.test);
});
