const test=require("node:test"),assert=require("node:assert/strict");
const {isLabUpload,audioFormat}=require("../src/ai/upload-validation.cjs");
const b64=s=>Buffer.from(s,"latin1").toString("base64");
test("lab header matches claimed format, invalid and oversized input rejected",()=>{
 assert.equal(isLabUpload("application/pdf",b64("%PDF-1.7 synthetic test")),true);
 assert.equal(isLabUpload("image/png",b64("\x89PNG\r\n\x1a\n synthetic test")),true);
 assert.equal(isLabUpload("image/webp",b64("RIFF0000WEBP synthetic test")),true);
 assert.equal(isLabUpload("image/jpeg",b64("\xff\xd8\xff synthetic test")),true);
 assert.equal(isLabUpload("image/png",b64("%PDF-1.7 synthetic test")),false);
 assert.equal(isLabUpload("application/pdf","!invalid"),false);
 assert.equal(isLabUpload("application/pdf",b64("%PDF-"+ "x".repeat(5*1024*1024))),false);
});
test("audio signature verified independently of declared mime",async()=>{
 assert.equal(await audioFormat(new Blob([Buffer.from([0x1a,0x45,0xdf,0xa3]),"synthetic"])), "webm");
 assert.equal(await audioFormat(new Blob(["RIFF0000WAVE synthetic"])), "wav");
 assert.equal(await audioFormat(new Blob(["0000ftypM4A synthetic"])), "m4a");
 assert.equal(await audioFormat(new Blob(["OggS synthetic file"])), "ogg");
 assert.equal(await audioFormat(new Blob(["invalid content"],{type:"audio/m4a"})),null);
 assert.equal(await audioFormat(null),null);
});
