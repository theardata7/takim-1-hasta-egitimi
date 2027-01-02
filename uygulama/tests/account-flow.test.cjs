// Integration contract: real password hashes/session logic and production EAS route,
// in-memory SQL adapter and a fake email provider. Never sends real email or touches production.
const test=require("node:test"),assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const {createAuthService,hashPassword}=require("../src/ai/auth-service.cjs");
const {handle}=require("../src/ai/eas-api.cjs");
const digest=value=>createHash("sha256").update(value).digest("hex");
async function fixture({deliver=true}={}){
 const oldPassword="synthetic-initial-password-123";
 const users=[{id:"1",email:"admin@fixture.example",full_name:"Test admin",role:"admin",is_active:true,password_hash:await hashPassword(oldPassword)},
 {id:"2",email:"patient@fixture.example",full_name:"Test patient",role:"patient",is_active:true,password_hash:await hashPassword(oldPassword)}];
 const sessions=new Map(),tokens=new Map(),messages=[],sql=[];
 const rows=items=>({rows:items});
 const pool={async connect(){return {query:pool.query.bind(pool),release(){}}},async query(query,p=[]){
  query=query.trim().replace(/\s+/g," ");sql.push(query);
  if(["BEGIN","COMMIT","ROLLBACK"].includes(query))return rows([]);
  if(query.startsWith("SELECT id, email, password_hash"))return rows(users.filter(u=>u.email===p[0]&&u.is_active));
  if(query.startsWith("INSERT INTO auth_sessions")){sessions.set(p[1],{user:p[0],expires:p[2],revoked:false});return rows([]);}
  if(query.startsWith("SELECT u.id, u.email")){const s=sessions.get(p[0]);return rows(s&&!s.revoked&&s.expires>new Date()?users.filter(u=>u.id===s.user&&u.is_active):[]);}
  if(query.startsWith("SELECT (SELECT COUNT(*)"))return rows([{total_patients:1,active_patients:1,new_users_7d:2,program_starters:0,completed_programs:0,active_users_7d:0}]);
  if(query.startsWith("SELECT id FROM users WHERE email"))return rows(users.filter(u=>u.email===p[0]&&u.is_active));
  if(query.startsWith("SELECT 1 FROM password_reset_tokens"))return rows([...tokens.values()].filter(t=>t.user===p[0]&&t.created>Date.now()-300000));
  if(query.startsWith("INSERT INTO password_reset_tokens")){tokens.set(p[1],{user:p[0],created:Date.now(),expires:Date.now()+900000});return rows([]);}
  if(query.startsWith("SELECT u.id FROM users u JOIN password_reset_tokens")){const t=tokens.get(p[0]);return rows(t&&t.expires>Date.now()?users.filter(u=>u.id===t.user&&u.is_active):[]);}
  if(query.startsWith("DELETE FROM password_reset_tokens WHERE token_hash")){
   const t=tokens.get(p[0]);if(!t)return rows([]);
   if(query.includes("RETURNING")){if(t.user!==p[1]||t.expires<=Date.now())return rows([]);tokens.delete(p[0]);return rows([{user_id:t.user}]);}
   tokens.delete(p[0]);return rows([]);
  }
  if(query.startsWith("DELETE FROM password_reset_tokens WHERE user_id")){for(const [key,t] of tokens)if(t.user===p[0]||(query.includes("OR")&&t.expires<Date.now()))tokens.delete(key);return rows([]);}
  if(query.startsWith("UPDATE users SET password_hash")){const u=users.find(u=>u.id===p[1]&&u.is_active);if(!u)return rows([]);u.password_hash=p[0];return rows([{id:u.id}]);}
  if(query.startsWith("UPDATE auth_sessions SET revoked_at=NOW() WHERE user_id")){for(const s of sessions.values())if(s.user===p[0])s.revoked=true;return rows([]);}
  if(query.startsWith("UPDATE auth_sessions SET revoked_at = NOW() WHERE token_hash")){const s=sessions.get(p[0]);if(s)s.revoked=true;return rows([]);}
  throw Error("Unexpected fixture SQL: "+query);
 }};
 const service=createAuthService({pool,recoveryEnv:{RESEND_API_KEY:"fake-key",PASSWORD_RESET_FROM:"test@fixture.example"},recoveryFetch:async(_,request)=>{messages.push(JSON.parse(request.body));return {ok:deliver};}});
 let sequence=0;
 async function route(path,body,cookie){
  const headers={"x-auth-transport":"cookie","x-forwarded-for":"fixture-"+(++sequence),"content-type":"application/json"};
  if(cookie)headers.cookie=cookie;
  const res=await handle(new Request("https://example.test/api/"+path,{method:body===undefined?"GET":"POST",headers,...(body===undefined?{}:{body:JSON.stringify(body)})}),{path:path.split("/")},{service});
  return {status:res.status,body:await res.json(),cookie:res.headers.get("set-cookie")?.split(";")[0],headers:res.headers};
 }
 return {route,users,sessions,tokens,messages,sql,oldPassword};
}
test("administrator login, patient denial, cookie session, password reset, and session revocation via EAS routes",async()=>{
 const {route,users,tokens,messages,sql,oldPassword}=await fixture();
 const adminEmail=users[0].email,newPassword="synthetic-new-password-456";
 const wrong=await route("auth/login",{email:adminEmail,password:"wrong-password-123"});
 assert.equal(wrong.status,401);
 const admin=await route("auth/login",{email:adminEmail,password:oldPassword});
 assert.equal(admin.status,200);assert.equal(admin.body.kullanici.role,"admin");assert.equal("token" in admin.body,false);
 assert.match(admin.headers.get("set-cookie"),/HttpOnly.*Secure.*SameSite=Lax/i);
 assert.equal((await route("admin/summary",undefined,admin.cookie)).status,200);
 const patient=await route("auth/login",{email:users[1].email,password:oldPassword});
 assert.equal((await route("admin/summary",undefined,patient.cookie)).status,403);
 assert.equal((await route("admin/summary")).status,401);
 const request=await route("auth/password-reset/request",{email:adminEmail});
 assert.equal(request.status,200);assert.equal(messages.length,1);
 const code=messages[0].text.match(/: ([A-Za-z0-9_-]{43})/)[1];
 assert.ok(tokens.has(digest(code)));assert.ok(!JSON.stringify(request.body).includes(code));
 const invalid=await route("auth/password-reset/confirm",{token:"x".repeat(43),password:newPassword});
 assert.equal(invalid.status,400);
 const reset=await route("auth/password-reset/confirm",{token:code,password:newPassword});assert.equal(reset.status,200);
 assert.equal((await route("auth/password-reset/confirm",{token:code,password:newPassword})).status,400);
 assert.equal((await route("admin/summary",undefined,admin.cookie)).status,401);
 assert.equal((await route("auth/login",{email:adminEmail,password:oldPassword})).status,401);
 const fresh=await route("auth/login",{email:adminEmail,password:newPassword});
 assert.equal(fresh.status,200);assert.equal(fresh.body.kullanici.role,"admin");assert.equal((await route("admin/summary",undefined,fresh.cookie)).status,200);
 assert.equal((await route("auth/me",undefined,patient.cookie)).status,200);
 assert.ok(sql.some(q=>q.includes("FOR UPDATE OF u")));
});
test("email failure deletes unusable token and response does not reveal whether an account exists",async()=>{
 const {route,users,tokens,messages}=await fixture({deliver:false});
 // Use a separate address to avoid sharing the in-process email-rate bucket across cases.
 users[0].email="delivery-failure@fixture.example";
 const known=await route("auth/password-reset/request",{email:users[0].email});
 const unknown=await route("auth/password-reset/request",{email:"unknown@fixture.example"});
 assert.equal(known.status,200);assert.deepEqual(known.body,unknown.body);
 assert.equal(messages.length,1);assert.equal(tokens.size,0);
});
