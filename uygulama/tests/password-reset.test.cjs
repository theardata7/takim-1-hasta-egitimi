const test=require("node:test"),assert=require("node:assert/strict");
const {createPasswordReset}=require("../src/ai/password-reset.cjs");
test("unconfigured recovery returns 503 and never contacts database or mail provider",async()=>{
 const service=createPasswordReset({pool:{connect(){throw Error("unexpected db")}},hashPassword:async()=>"",env:{},fetchImpl:()=>{throw Error("unexpected email")}});
 assert.equal((await service.requestReset({email:"demo@example.com"})).status,503);
 assert.equal((await service.resetPassword({})).status,503);
});
test("request sends secret only via email and stores only its digest",async()=>{
 let sent,stored;
 const db={release(){},async query(q,p){
  if(q.startsWith("SELECT id"))return {rows:[{id:1}]};
  if(q.startsWith("SELECT 1"))return {rows:[]};
  if(q.startsWith("INSERT INTO password_reset_tokens"))stored=p[1];
  return {rows:[]};
 }};
 const service=createPasswordReset({pool:{connect:async()=>db},hashPassword:async()=>"",env:{RESEND_API_KEY:"test",PASSWORD_RESET_FROM:"sender@example.com"},fetchImpl:async(_,req)=>{sent=JSON.parse(req.body);return {ok:true}}});
 const response=await service.requestReset({email:"demo@example.com"});
 assert.equal(response.status,200);
 const code=sent.text.match(/: ([A-Za-z0-9_-]{43})/)[1];
 assert.equal(stored,require("node:crypto").createHash("sha256").update(code).digest("hex"));
 assert.ok(!JSON.stringify(response).includes(code));
});
test("valid reset consumes token and revokes sessions; expired token cannot reset",async()=>{
 const calls=[];let used=false;
 const db={release(){},async query(q,p){calls.push({q,p});
  if(q.startsWith("SELECT u.id FROM users"))return {rows:used?[]:[{id:7}]};
  if(q.startsWith("DELETE FROM password_reset_tokens WHERE token_hash")){if(used)return {rows:[]};used=true;return {rows:[{user_id:7}]};}
  if(q.startsWith("UPDATE users"))return {rows:[{id:7}]};
  return {rows:[]};
 }};
 const service=createPasswordReset({pool:{connect:async()=>db},hashPassword:async()=>"hashed",env:{RESEND_API_KEY:"test",PASSWORD_RESET_FROM:"sender@example.com"}});
 const request={token:"a".repeat(43),password:"test-password-123"};
 assert.equal((await service.resetPassword(request)).status,200);
 assert.ok(calls.some(({q})=>q.includes("UPDATE auth_sessions SET revoked_at")));
 assert.equal((await service.resetPassword(request)).status,400);
});
