// All dimensions represent garment measurements, never body circumference.
export const fitCategories={
 tee:{label:'티셔츠',fields:['어깨','가슴 단면','총장','소매 길이']},
 shirt:{label:'셔츠',fields:['어깨','가슴 단면','총장','소매 길이','목둘레']},
 knit:{label:'니트',fields:['어깨','가슴 단면','총장','소매 길이']},
 outer:{label:'아우터',fields:['어깨','가슴 단면','총장','소매 길이']},
 pants:{label:'바지',fields:['허리 단면','허벅지 단면','밑위','밑단 단면','총장']},
};
function fields(category){if(!Object.hasOwn(fitCategories,category))throw new RangeError('Unknown category');return fitCategories[category].fields;}
export function normalizeFitValues(category,values,unit='cm'){
 if(!['cm','in'].includes(unit)||!Array.isArray(values)||values.length!==fields(category).length)throw new RangeError('Invalid units or dimensions');
 return values.map(v=>{if(typeof v!=='string'||!/^\d+(?:\.\d{1,2})?$/.test(v.trim()))throw new RangeError('Missing or invalid measurement');const n=Number(v)*(unit==='in'?2.54:1);if(!Number.isFinite(n)||n<=0||n>200)throw new RangeError('Invalid measurement range');const rounded=Math.round(n*100)/100;if(rounded<=0)throw new RangeError('Measurement rounds to zero');return rounded;});
}
export function parseSizeTable(category,text,unit='cm'){
 if(typeof text!=='string'||text.length>5000)throw new RangeError('Invalid table');
 const lines=text.trim().split(/\r?\n/).filter(l=>l.trim());
 if(!lines.length||lines.length>20)throw new RangeError('Enter 1–20 size rows');
 const seen=new Set();
 return lines.map(line=>{const [label,...values]=line.split(/[\t,]/).map(x=>x.trim());if(!label||label.length>20||seen.has(label.toLowerCase()))throw new RangeError('Invalid or duplicate size');seen.add(label.toLowerCase());return {label,measurements:normalizeFitValues(category,values,unit)};});
}
export function fitRanking(category,reference,candidates,weights,tolerances){
 const n=fields(category).length;
 const valid=arr=>Array.isArray(arr)&&arr.length===n&&arr.every(v=>Number.isFinite(v)&&v>0&&v<=200);
 if(!valid(reference)||!Array.isArray(weights)||weights.length!==n||weights.some(w=>!Number.isInteger(w)||w<1||w>3)||!Array.isArray(tolerances)||tolerances.length!==n||tolerances.some(t=>!Number.isFinite(t)||t<0||t>20))throw new RangeError('Invalid reference or preferences');
 if(!Array.isArray(candidates)||candidates.length>20)throw new RangeError('Invalid candidates');
 const seen=new Set(),total=weights.reduce((a,b)=>a+b,0);
 return candidates.map(c=>{
  if(typeof c.label!=='string'||!c.label.trim()||seen.has(c.label.toLowerCase())||!valid(c.measurements))throw new RangeError('Invalid candidate');
  seen.add(c.label.toLowerCase());
  const delta=c.measurements.map((v,i)=>Math.round((v-reference[i])*100)/100);
  const exceeded=delta.map((d,i)=>Math.abs(d)>tolerances[i]);
  const distance=delta.reduce((s,d,i)=>s+Math.abs(d)*weights[i],0)/total;
  const excess=delta.reduce((s,d,i)=>s+Math.max(0,Math.abs(d)-tolerances[i])*weights[i],0)/total;
  return {...c,delta,exceeded,within:!exceeded.some(Boolean),distance,excess};
 }).sort((a,b)=>Number(b.within)-Number(a.within)||a.excess-b.excess||a.distance-b.distance||a.label.localeCompare(b.label));
}
