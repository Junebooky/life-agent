// Flat width doubled is an approximate garment circumference, not a body measurement.
export function parseBodyCircumference(value){
 if(typeof value!=='string'||!/^\d+(?:\.\d{1,2})?$/.test(value.trim()))throw new RangeError('Enter circumference in cm');
 const n=Number(value);if(!Number.isFinite(n)||n<=0||n>300)throw new RangeError('Invalid circumference');return n;
}
export function bodyEase(category,measurements,circumference){
 if(!['tee','shirt','knit','outer','pants'].includes(category)||!Number.isFinite(circumference)||circumference<=0||circumference>300)throw new RangeError('Invalid body reference');
 const width=measurements[category==='pants'?0:1];
 if(!Number.isFinite(width)||width<=0||width>200)throw new RangeError('Invalid garment width');
 const garment=Math.round(width*200)/100;
 return {body:circumference,garment,ease:Math.round((garment-circumference)*100)/100};
}
