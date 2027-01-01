function maxModelZoom(mode) {
  return mode === 'atlas' ? 2 : 1.55;
}
function clampModelZoom(mode, zoom) {
  return Math.max(1, Math.min(maxModelZoom(mode), Number.isFinite(zoom) ? zoom : 1));
}
function atlasViewport(view, zoom) {
  const z = clampModelZoom('atlas', zoom);
  const width = 440 / z, height = 837 / z;
  const x = (view === 'back' ? 760 : 240) - width / 2;
  const y = 418.5 - height / 2;
  return {x, y, width, height, viewBox: [x,y,width,height].join(' ')};
}
module.exports = {maxModelZoom, clampModelZoom, atlasViewport};
