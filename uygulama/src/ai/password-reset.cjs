const { randomBytes, createHash } = require("node:crypto");
const { createFixedWindowLimiter } = require("./rate-limit.cjs");
const digest = token => createHash("sha256").update(token).digest("hex");
const ok = () => ({status:200,body:{basarili:true,mesaj:"Bu e-posta kayıtlıysa sıfırlama kodu gönderilecektir."}});
const fail = (status,hata) => ({status,body:{basarili:false,hata}});
const emailLimit = createFixedWindowLimiter({limit:3,windowMs:60*60*1000});

function createPasswordReset({pool,hashPassword,env=process.env,fetchImpl=fetch}){
 const configured=()=>Boolean(env.RESEND_API_KEY?.trim()&&env.PASSWORD_RESET_FROM?.trim());
 async function requestReset(body){
  if(!configured())return fail(503,"E-posta ile şifre kurtarma henüz yapılandırılmadı.");
  const email=typeof body?.email==="string"?body.email.trim().toLowerCase():"";
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail(400,"Geçerli bir e-posta gir.");
  if(!emailLimit(digest(email)).allowed)return ok();
  const token=randomBytes(32).toString("base64url");
  const db=await pool.connect();
  let created=false;
  try{
   await db.query("BEGIN");
   const result=await db.query("SELECT id FROM users WHERE email=$1 AND is_active=TRUE FOR UPDATE",[email]);
   const user=result.rows[0];
   if(user){
    const recent=await db.query("SELECT 1 FROM password_reset_tokens WHERE user_id=$1 AND created_at>NOW()-INTERVAL '5 minutes' LIMIT 1",[user.id]);
    if(!recent.rows.length){
     await db.query("DELETE FROM password_reset_tokens WHERE user_id=$1 OR expires_at<NOW()",[user.id]);
     await db.query("INSERT INTO password_reset_tokens(user_id,token_hash,expires_at) VALUES($1,$2,NOW()+INTERVAL '15 minutes')",[user.id,digest(token)]);
     created=true;
    }
   }
   await db.query("COMMIT");
  }catch(error){await db.query("ROLLBACK");throw error;}finally{db.release();}
  if(created){
   try{
    const response=await fetchImpl("https://api.resend.com/emails",{
     method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},
     body:JSON.stringify({from:env.PASSWORD_RESET_FROM,to:[email],subject:"Esenivo şifre sıfırlama",text:"Esenivo uygulamasındaki Şifremi unuttum ekranına bu kodu yapıştır: "+token+"\nKod 15 dakika geçerlidir. Bu isteği sen yapmadıysan e-postayı yok say."}),
     signal:AbortSignal.timeout(10000)
    });
    if(!response.ok)await pool.query("DELETE FROM password_reset_tokens WHERE token_hash=$1",[digest(token)]);
   }catch{await pool.query("DELETE FROM password_reset_tokens WHERE token_hash=$1",[digest(token)]);}
  }
  return ok();
 }
 async function resetPassword(body){
  if(!configured())return fail(503,"E-posta ile şifre kurtarma henüz yapılandırılmadı.");
  const token=typeof body?.token==="string"?body.token.trim():"";
  const password=typeof body?.password==="string"?body.password:"";
  if(!/^[A-Za-z0-9_-]{43}$/.test(token)||password.length<12||password.length>128)return fail(400,"Geçerli kod ve 12–128 karakterli yeni şifre gir.");
  const db=await pool.connect();
  try{
   await db.query("BEGIN");
   // Delete-and-return makes the token single use even with concurrent requests.
   const result=await db.query("DELETE FROM password_reset_tokens WHERE token_hash=$1 AND expires_at>NOW() RETURNING user_id",[digest(token)]);
   if(!result.rows.length){await db.query("ROLLBACK");return fail(400,"Kod geçersiz veya süresi dolmuş.");}
   const id=result.rows[0].user_id;
   const changed=await db.query("UPDATE users SET password_hash=$1,updated_at=NOW() WHERE id=$2 AND is_active=TRUE RETURNING id",[await hashPassword(password),id]);
   if(!changed.rows.length){await db.query("ROLLBACK");return fail(400,"Kod geçersiz veya süresi dolmuş.");}
   await db.query("UPDATE auth_sessions SET revoked_at=NOW() WHERE user_id=$1 AND revoked_at IS NULL",[id]);
   await db.query("DELETE FROM password_reset_tokens WHERE user_id=$1",[id]);
   await db.query("COMMIT");
   return {status:200,body:{basarili:true}};
  }catch(error){await db.query("ROLLBACK");throw error;}finally{db.release();}
 }
 return {requestReset,resetPassword};
}
module.exports={createPasswordReset};
