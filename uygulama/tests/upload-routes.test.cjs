const test=require("node:test"),assert=require("node:assert/strict");

test("lab endpoint: consent and real file format are checked, synthetic provider response is parsed",async()=>{
 const originalFetch=globalThis.fetch,oldKey=process.env.OPENAI_API_KEY;
 try{
  process.env.OPENAI_API_KEY="fake-local-test-key";
  let calls=0;globalThis.fetch=async(url,request)=>{
   calls++;assert.equal(url,"https://api.openai.com/v1/responses");
   const body=JSON.parse(request.body);assert.equal(body.store,false);
   assert.equal(body.input[0].content[1].type,"input_file");
   return Response.json({output:[{content:[{type:"output_text",text:JSON.stringify({tests:[{name:"Sentetik A",value:"12",unit:"örnek",reference:"4–10",explanation:"Test"}],note:"Sentetik veri"})}]}]});
  };
  const {POST}=await import("../src/app/api/tahlil+api.ts");
  const make=(body)=>new Request("https://example.invalid/api/tahlil",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const file=Buffer.from("%PDF-1.7\nSynthetic fixture only").toString("base64");
  assert.equal((await POST(make({mime:"application/pdf",file,consent:false}))).status,400);
  assert.equal((await POST(make({mime:"image/png",file,consent:true}))).status,400);
  assert.equal(calls,0);
  const result=await POST(make({mime:"application/pdf",file,consent:true}));
  assert.equal(result.status,200);const data=await result.json();
  assert.equal(data.tests[0].name,"Sentetik A");assert.equal(data.tests[0].value,"12");assert.equal(calls,1);
 }finally{globalThis.fetch=originalFetch;if(oldKey===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=oldKey;}
});
test("voice endpoint: rejects invalid input and sends accepted audio as transcription",async()=>{
 const originalFetch=globalThis.fetch,oldKey=process.env.OPENAI_API_KEY;
 try{
  process.env.OPENAI_API_KEY="fake-local-test-key";
  let calls=0;globalThis.fetch=async(url,request)=>{
   calls++;assert.equal(url,"https://api.openai.com/v1/audio/transcriptions");
   assert.ok(request.body.get("file") instanceof Blob);assert.ok(request.body.get("model"));
   return Response.json({text:"Sentetik bir ses testi."});
  };
  const {POST}=await import("../src/app/api/ses+api.ts");
  const make=(consent,audio)=>{const form=new FormData();form.append("consent",consent);form.append("audio",audio,"test.wav");return new Request("https://example.invalid/api/ses",{method:"POST",body:form});};
  const wave=new Blob(["RIFF0000WAVE synthetic"],{type:"audio/wav"});
  assert.equal((await POST(make("false",wave))).status,400);
  assert.equal((await POST(make("true",new Blob(["not audio"],{type:"audio/wav"})))).status,400);
  assert.equal(calls,0);
  const result=await POST(make("true",wave));assert.equal(result.status,200);
  assert.equal((await result.json()).text,"Sentetik bir ses testi.");assert.equal(calls,1);
 }finally{globalThis.fetch=originalFetch;if(oldKey===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=oldKey;}
});
