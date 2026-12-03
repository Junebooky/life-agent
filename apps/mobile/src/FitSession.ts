import {useEffect,useRef,useState} from 'react';
import {fitCategories,validFitSnapshot,type FitCategory,type FitCandidate} from '@life/domain';
import {fitStorage} from './fitStorage';
export type FitReference={id:number;name:string;category:FitCategory;measurements:number[];source:'example'|'user'|'experience'};
export type FitProduct={name:string;url:string;rows:FitCandidate[];source:'example'|'user'};
export type FitPreferences={weights:number[];tolerances:number[]};
export type FitExperienceRecord={id:number;category:FitCategory;product:string;size:string;measurements:number[];rating:number;note:string};
type FitData={version:1;selectedReferences?:Partial<Record<FitCategory,number>>;body:Partial<Record<'chest'|'waist',number>>;references:FitReference[];products:Partial<Record<FitCategory,FitProduct>>;preferences:Partial<Record<FitCategory,FitPreferences>>;experiences:FitExperienceRecord[]};
const example:FitProduct={name:'예시 면 티셔츠',url:'',source:'example',rows:[{label:'S',measurements:[46,52,67,22]},{label:'M',measurements:[48,55,70,23]},{label:'L',measurements:[50,58,73,24]},{label:'XL',measurements:[52,61,75,25]}]};
const initial=():FitData=>({version:1,selectedReferences:{},body:{},references:[{id:0,name:'기준 티셔츠 (예시)',category:'tee',measurements:[48,55,69,23],source:'example'}],products:{tee:example},preferences:{},experiences:[]});
export function defaultFitPreferences(category:FitCategory):FitPreferences {const n=fitCategories[category].fields.length;return {weights:Array.from({length:n},(_,i)=>category==='tee'&&i===3?1:3),tolerances:Array(n).fill(2)};}
export function useFitSession(){
 const [data,setData]=useState<FitData>(initial),[storageReady,setReady]=useState(false),[storageEnabled,setEnabled]=useState(false),[storageBusy,setBusy]=useState(false),[storageMessage,setMessage]=useState('저장 설정 확인 중');
 const next=useRef(0),queue=useRef<Promise<void>>(Promise.resolve()),generation=useRef(0);
 useEffect(()=>{let live=true;fitStorage.read().then(raw=>{if(!live)return;if(raw!==null){const v:unknown=JSON.parse(raw);if(!validFitSnapshot(v))throw Error('Invalid snapshot');const saved=v as FitData;next.current=Math.max(0,...saved.references.map(r=>r.id),...saved.experiences.map(r=>r.id));setData(saved);setEnabled(true);setMessage('이 기기의 저장 데이터를 불러왔습니다.');}else setMessage('세션 전용 · 기기 저장 꺼짐');}).catch(()=>{if(live)setMessage('저장 데이터를 불러오지 못했습니다. 기존 저장본을 지우기 전에는 다시 저장하지 마세요.');}).finally(()=>{if(live)setReady(true)});return()=>{live=false};},[]);
 useEffect(()=>{if(!storageReady||!storageEnabled)return;const version=++generation.current;setMessage('기기에 저장 중…');queue.current=queue.current.catch(()=>{}).then(async()=>{if(version!==generation.current)return;if(!validFitSnapshot(data))throw Error('Invalid data');await fitStorage.write(JSON.stringify(data));}).then(()=>{if(version===generation.current)setMessage('이 기기에 저장됨')}).catch(()=>{if(version===generation.current)setMessage('기기 저장 실패 · 현재 세션에만 유지될 수 있습니다.')});},[data,storageReady,storageEnabled]);
 function enableStorage(){if(!storageReady||storageBusy)return;setEnabled(true);}
 function clearStorage(){if(!storageReady||storageBusy)return;setEnabled(false);setBusy(true);const version=++generation.current;queue.current=queue.current.catch(()=>{}).then(()=>fitStorage.remove()).then(()=>{if(version!==generation.current)return;setData(initial());next.current=0;setMessage('저장한 Fit 기록을 삭제했습니다. 예시 데이터로 초기화되었습니다.');}).catch(()=>setMessage('저장본 삭제 실패 · 다시 시도하세요.')).finally(()=>setBusy(false));}
 return {...data,selectedReferences:data.selectedReferences??{},selectReference:(category:FitCategory,id:number)=>setData(old=>({...old,selectedReferences:{...old.selectedReferences,[category]:id}})),storageReady,storageEnabled,storageBusy,storageMessage,enableStorage,clearStorage,
 saveBody:(key:'chest'|'waist',value:number)=>setData(old=>({...old,body:{...old.body,[key]:value}})),
 clearBody:(key:'chest'|'waist')=>setData(old=>{const body={...old.body};delete body[key];return {...old,body};}),
 saveReference:(r:Omit<FitReference,'id'>,existing?:number)=>{const key=existing??++next.current;setData(old=>({...old,references:[...old.references.filter(x=>x.id!==key),{...r,id:key}]}));return key;},
 removeReference:(key:number)=>setData(old=>{const selectedReferences={...old.selectedReferences};for(const c of Object.keys(selectedReferences) as FitCategory[])if(selectedReferences[c]===key)delete selectedReferences[c];return {...old,selectedReferences,references:old.references.filter(x=>x.id!==key)};}),
 saveProduct:(category:FitCategory,p:FitProduct)=>setData(old=>({...old,products:{...old.products,[category]:p}})),
 savePreferences:(category:FitCategory,p:FitPreferences)=>setData(old=>({...old,preferences:{...old.preferences,[category]:p}})),
 addExperience:(record:Omit<FitExperienceRecord,'id'>)=>{const id=++next.current;setData(old=>({...old,experiences:[{...record,id},...old.experiences]}));},
 removeExperience:(key:number)=>setData(old=>({...old,experiences:old.experiences.filter(x=>x.id!==key)})),
 };
}
