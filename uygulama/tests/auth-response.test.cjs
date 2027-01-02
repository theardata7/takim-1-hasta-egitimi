const test = require("node:test");
const assert = require("node:assert/strict");
const {authResponseError,isApiEnvelope} = require("../src/services/auth-response.cjs");
test("rate-limit proxy HTML and JSON get actionable Turkish error",()=>{
  assert.match(authResponseError(429,null),/istek sınırına/);
  assert.match(authResponseError(429,{hata:"Too Many Requests"}),/istek sınırına/);
});
test("invalid envelopes including null cannot be accepted",()=>{
  for(const value of [null,{},[],true,"ok",{basarili:"true"}]) assert.equal(isApiEnvelope(value),false);
  assert.equal(isApiEnvelope({basarili:true}),true);
  assert.equal(isApiEnvelope({basarili:false,hata:"Hata"}),true);
});
test("authentication and unavailable service errors are distinct",()=>{
  assert.match(authResponseError(401,null),/Oturum/);
  assert.match(authResponseError(403,null),/yetkiniz/);
  assert.match(authResponseError(503,null),/Sunucu/);
  assert.equal(authResponseError(503,{hata:"E-posta henüz yapılandırılmadı."}),"E-posta henüz yapılandırılmadı.");
});
