// Only compare exact numeric values with the document's own explicit numeric range.
function number(value) {
 const text=String(value??"").trim().replace(",",".");
 return /^-?\d+(?:\.\d+)?$/.test(text)?Number(text):null;
}
function status(value,reference) {
 const n=number(value);
 const m=String(reference??"").trim().match(/^(-?\d+(?:[.,]\d+)?)\s*(?:-|–|—|ile)\s*(-?\d+(?:[.,]\d+)?)$/i);
 if(n===null)return "unknown";
 if(!m){
  const single=String(reference??"").trim().match(/^([<>≤≥]|<=|>=)\s*(-?\d+(?:[.,]\d+)?)$/);
  if(!single)return "unknown";
  const bound=number(single[2]);if(bound===null)return "unknown";
  const op=single[1];
  if(op==="<")return n<bound?"within":"high";
  if(op==="<="||op==="≤")return n<=bound?"within":"high";
  if(op===">")return n>bound?"within":"low";
  return n>=bound?"within":"low";
 }
 const lo=number(m[1]),hi=number(m[2]);
 if(lo===null||hi===null||lo>hi)return "unknown";
 return n<lo?"low":n>hi?"high":"within";
}
module.exports={status};
