import {useState} from 'react';
import {fitCategories,type FitCategory,type FitCandidate} from '@life/domain';
export type FitReference={id:number;name:string;category:FitCategory;measurements:number[];source:'example'|'user'|'experience'};
export type FitProduct={name:string;url:string;rows:FitCandidate[];source:'example'|'user'};
export type FitPreferences={weights:number[];tolerances:number[]};
export type FitExperienceRecord={id:number;category:FitCategory;product:string;size:string;measurements:number[];rating:number;note:string};
let id=0;
const example:FitProduct={name:'예시 면 티셔츠',url:'',source:'example',rows:[{label:'S',measurements:[46,52,67,22]},{label:'M',measurements:[48,55,70,23]},{label:'L',measurements:[50,58,73,24]},{label:'XL',measurements:[52,61,75,25]}]};
export function defaultFitPreferences(category:FitCategory):FitPreferences {const n=fitCategories[category].fields.length;return {weights:Array.from({length:n},(_,i)=>category==='tee'&&i===3?1:3),tolerances:Array(n).fill(2)};}
export function useFitSession(){
 const [body,setBody]=useState<Partial<Record<'chest'|'waist',number>>>({});
 const [references,setReferences]=useState<FitReference[]>([{id:0,name:'기준 티셔츠 (예시)',category:'tee',measurements:[48,55,69,23],source:'example'}]);
 const [products,setProducts]=useState<Partial<Record<FitCategory,FitProduct>>>({tee:example});
 const [preferences,setPreferences]=useState<Partial<Record<FitCategory,FitPreferences>>>({});
 const [experiences,setExperiences]=useState<FitExperienceRecord[]>([]);
 return {references,products,preferences,experiences,body,saveBody:(key:'chest'|'waist',value:number)=>setBody(old=>({...old,[key]:value})),clearBody:(key:'chest'|'waist')=>setBody(old=>{const next={...old};delete next[key];return next;}),
  saveReference:(r:Omit<FitReference,'id'>,existing?:number)=>{const key=existing??++id;setReferences(old=>[...old.filter(x=>x.id!==key),{...r,id:key}]);return key;},
  removeReference:(key:number)=>setReferences(old=>old.filter(x=>x.id!==key)),
  saveProduct:(category:FitCategory,p:FitProduct)=>setProducts(old=>({...old,[category]:p})),
  savePreferences:(category:FitCategory,p:FitPreferences)=>setPreferences(old=>({...old,[category]:p})),
  addExperience:(record:Omit<FitExperienceRecord,'id'>)=>setExperiences(old=>[{...record,id:++id},...old]),
  removeExperience:(key:number)=>setExperiences(old=>old.filter(x=>x.id!==key)),
 };
}
