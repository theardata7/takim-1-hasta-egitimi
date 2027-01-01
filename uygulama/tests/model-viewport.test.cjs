const test = require('node:test');
const assert = require('node:assert/strict');
const {maxModelZoom, clampModelZoom, atlasViewport} = require('../src/data/model-viewport.cjs');

test('anatomy controls clamp model zoom to the displayed renderer limit', () => {
  assert.equal(maxModelZoom('model'), 1.55);
  assert.equal(clampModelZoom('model', 2), 1.55);
  assert.equal(clampModelZoom('atlas', 2), 2);
  assert.equal(clampModelZoom('model', 0), 1);
  assert.equal(clampModelZoom('atlas', NaN), 1);
});
test('front and rear atlas windows remain separate and centered at all supported zooms', () => {
  for (const zoom of [1,1.25,1.5,1.75,2]) {
    const a = atlasViewport('front',zoom), b = atlasViewport('back',zoom);
    assert.ok(a.x+a.width < b.x);
    assert.equal(a.x+a.width/2,240);
    assert.equal(b.x+b.width/2,760);
    assert.ok(Math.abs(a.y+a.height/2-418.5)<0.001);
    assert.ok(a.height > 0 && a.width > 0);
  }
});
