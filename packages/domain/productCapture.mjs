import {fitCategories,parseSizeTable,fitRanking} from './fit.mjs';
const aliases={'사이즈':['사이즈','size','크기'],'어깨':['어깨','어깨너비','shoulder'],'가슴 단면':['가슴단면','chestwidth','chestflat'],'총장':['총장','length','총길이','옷길이'],'소매 길이':['소매','소매길이','sleevelength','sleeve'],'목둘레':['목둘레','neckcircumference'],'허리 단면':['허리단면','waistwidth','waistflat'],'허벅지 단면':['허벅지단면','thighwidth'],'밑위':['밑위','rise'],'밑단 단면':['밑단단면','hemwidth']};
export function importFitTable(category,text,unit='cm'){
 const fields=fitCategories[category]?.fields;
 if(!fields||typeof text!=='string'||text.length>5000)throw new RangeError('Invalid table');
 const lines=text.trim().split(/\r?\n/).filter(l=>l.trim());
 const split=l=>l.split(/[\t,]/).map(v=>v.trim());
 const header=split(lines[0]??'').map(v=>v.toLowerCase().replace(/\s/g,''));
 const hasHeader=header.some(v=>aliases['사이즈'].includes(v));
 if(!hasHeader)return parseSizeTable(category,text,unit);
 const indexes=['사이즈',...fields].map(f=>{const matches=header.map((v,i)=>aliases[f]?.includes(v)?i:-1).filter(i=>i>=0);if(matches.length!==1)throw new RangeError('Missing or ambiguous column: '+f);return matches[0];});
 const ordered=lines.slice(1).map(l=>{const cells=split(l);if(cells.length!==header.length)throw new RangeError('Incomplete row');return indexes.map(i=>cells[i]).join(',');}).join('\n');
 return parseSizeTable(category,ordered,unit);
}
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const str=(v,n)=>typeof v==='string'&&v.length<=n;
const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const cat=v=>typeof v==='string'&&Object.hasOwn(fitCategories,v);
const dims=(c,v)=>cat(c)&&Array.isArray(v)&&v.length===fitCategories[c].fields.length&&v.every(x=>num(x,.000001,200));
const id=v=>Number.isSafeInteger(v)&&v>=0;
export function validFitSnapshot(s){
 try{
 if(!obj(s)||s.version!==1||!obj(s.body)||!obj(s.products)||!obj(s.preferences)||!Array.isArray(s.references)||!Array.isArray(s.experiences)||s.references.length>500||s.experiences.length>500)return false;
 if(!Object.entries(s.body).every(([k,v])=>['chest','waist'].includes(k)&&num(v,.000001,300)))return false;
 if(!s.references.every(r=>obj(r)&&id(r.id)&&str(r.name,160)&&dims(r.category,r.measurements)&&['example','user','experience'].includes(r.source)))return false;
 if(!s.experiences.every(r=>obj(r)&&id(r.id)&&str(r.product,160)&&str(r.size,20)&&dims(r.category,r.measurements)&&Number.isInteger(r.rating)&&num(r.rating,1,5)&&str(r.note,500)))return false;
 if(s.selectedReferences!==undefined&&(!obj(s.selectedReferences)||!Object.entries(s.selectedReferences).every(([k,v])=>cat(k)&&id(v)&&s.references.some(r=>r.id===v&&r.category===k))))return false;
 const ids=[...s.references,...s.experiences].map(r=>r.id);if(new Set(ids).size!==ids.length)return false;
 for(const [k,p] of Object.entries(s.products)){
  if(!cat(k)||!obj(p)||!str(p.name,80)||!str(p.url,1000)||!['example','user'].includes(p.source)||!Array.isArray(p.rows)||p.rows.length<1||p.rows.length>20||!p.rows.every(r=>obj(r)&&str(r.label,20)&&r.label.trim()&&dims(k,r.measurements)))return false;
  if(p.url){const u=new URL(p.url);if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return false;}
  fitRanking(k,p.rows[0].measurements,p.rows,fitCategories[k].fields.map(()=>1),fitCategories[k].fields.map(()=>2));
 }
 for(const [k,p] of Object.entries(s.preferences)){if(!cat(k)||!obj(p))return false;const n=fitCategories[k].fields.length;if(!Array.isArray(p.weights)||p.weights.length!==n||!p.weights.every(v=>Number.isInteger(v)&&num(v,1,3))||!Array.isArray(p.tolerances)||p.tolerances.length!==n||!p.tolerances.every(v=>num(v,0,20)))return false;}
 return true;
 }catch{return false;}
}
