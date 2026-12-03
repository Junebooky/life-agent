// Explicit labelled text only. No network requests, AI inference, or guessed units.
export function parseWon(value,{allowZero=false}={}){
 if(typeof value!=='string')throw new RangeError('Invalid won');
 const text=value.trim().replace(/원$/,'').trim();
 if(!/^(?:\d{1,10}|\d{1,3}(?:,\d{3}){1,3})$/.test(text))throw new RangeError('Invalid won');
 const n=Number(text.replace(/,/g,''));
 if(!Number.isSafeInteger(n)||n<(allowZero?0:1)||n>1000000000)throw new RangeError('Invalid won');
 return n;
}
export function extractProductText(text){
 if(typeof text!=='string'||text.length>6000)throw new RangeError('Invalid text');
 const groups={name:[],price:[]};let ignored=0;
 for(const line of text.split(/\r?\n/)){
  if(!line.trim())continue;
  const m=line.match(/^\s*(상품명|제품명|product name|가격|판매가|price)\s*[:：]\s*(.*?)\s*$/i);
  if(!m){ignored++;continue;}
  const key=/^(상품명|제품명|product name)$/i.test(m[1])?'name':'price';
  groups[key].push(m[2]);
 }
 const issues=[];let name='',price=null;
 if(groups.name.length===1&&groups.name[0].length>0&&groups.name[0].length<=80)name=groups.name[0];else issues.push('name');
 if(groups.price.length===1){try{price=parseWon(groups.price[0])}catch{issues.push('price')}}else issues.push('price');
 return {name,price,issues,ignored};
}
export function confirmProduct(name,price){
 if(typeof name!=='string'||!name.trim()||name.trim().length>80)throw new RangeError('Invalid product name');
 return {name:name.trim(),price:parseWon(price)};
}
export function confirmMemory({kind,scope,text,value}){
 if(!['fact','preference','experience'].includes(kind)||!['general','budget','uses'].includes(scope)||typeof text!=='string'||text.trim().length>500)throw new RangeError('Invalid memory');
 if(scope==='general'){if(!text.trim())throw new RangeError('Empty memory');return {kind,scope,text:text.trim()};}
 if(kind!=='preference')throw new RangeError('Only preference can set purchase defaults');
 if(scope==='budget')return {kind,scope,text:text.trim(),value:parseWon(value,{allowZero:true})};
 if(typeof value!=='string'||!/^\d{1,3}$/.test(value))throw new RangeError('Invalid uses');
 const n=Number(value);if(n<5||n>150||n%5!==0)throw new RangeError('Invalid uses');
 return {kind,scope,text:text.trim(),value:n};
}
