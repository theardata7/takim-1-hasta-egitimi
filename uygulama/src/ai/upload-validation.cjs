// Validate actual media headers before sending any data to the external provider.
// This rejects obvious format mismatches; it is not malware scanning or a complete parser.
const LIMIT=5*1024*1024;
function isLabUpload(mime,file){
 if(typeof file!=="string"||file.length<20||file.length%4!==0||! /^[A-Za-z0-9+/]+={0,2}$/.test(file))return false;
 const padding=file.endsWith("==")?2:file.endsWith("=")?1:0;
 if(file.length/4*3-padding>LIMIT)return false;
 let prefix;
 try{prefix=atob(file.slice(0,32));}catch{return false;}
 if(mime==="application/pdf")return prefix.startsWith("%PDF-");
 if(mime==="image/jpeg")return prefix.charCodeAt(0)===255&&prefix.charCodeAt(1)===216&&prefix.charCodeAt(2)===255;
 if(mime==="image/png")return prefix.startsWith("\x89PNG\r\n\x1a\n");
 if(mime==="image/webp")return prefix.startsWith("RIFF")&&prefix.slice(8,12)==="WEBP";
 return false;
}
async function audioFormat(audio){
 if(!(audio instanceof Blob)||audio.size<10||audio.size>4_500_000)return null;
 const bytes=new Uint8Array(await audio.slice(0,32).arrayBuffer());
 const first=String.fromCharCode(...bytes);
 if(bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3)return "webm";
 if(first.startsWith("RIFF")&&first.slice(8,12)==="WAVE")return "wav";
 if(first.slice(4,8)==="ftyp")return "m4a";
 if(first.startsWith("OggS"))return "ogg";
 return null;
}
module.exports={isLabUpload,audioFormat};
