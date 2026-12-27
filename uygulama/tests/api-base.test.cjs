const assert = require("node:assert/strict");
const test = require("node:test");
const { resolveApiBase } = require("../src/services/api-base.cjs");
test("production web uses its own API routes even if stale LAN/public variables exist", () => {
  assert.equal(resolveApiBase({platform:"web",development:false,webUrl:"http://192.168.1.100:3002/",nativeUrl:"http://localhost:3002"}),"");
});
test("web dev defaults to same origin and accepts an explicitly configured web development server",()=>{
  assert.equal(resolveApiBase({platform:"web",development:true,nativeUrl:"http://localhost:3002"}),"");
  assert.equal(resolveApiBase({platform:"web",development:true,webUrl:" http://localhost:3002/ "}),"http://localhost:3002");
});
test("native uses configured API or local Expo host", () => {
  assert.equal(resolveApiBase({platform:"ios",nativeUrl:"https://example.com/"}),"https://example.com");
  assert.equal(resolveApiBase({platform:"android",development:true,hostUri:"192.168.1.5:8081"}),"http://192.168.1.5:3002");
});

test("installed Android and iOS use a safe HTTPS production API without LAN variables", () => {
  const production = "https://theardatas-team-uygulama--iyi-yasam.expo.app";
  assert.equal(resolveApiBase({platform:"android",development:false}),production);
  assert.equal(resolveApiBase({platform:"ios",development:false,hostUri:"192.168.1.5:8081",nativeUrl:"http://localhost:3002"}),production);
  assert.equal(resolveApiBase({platform:"android",development:true,nativeUrl:"http://localhost:3002/"}),"http://localhost:3002");
});
