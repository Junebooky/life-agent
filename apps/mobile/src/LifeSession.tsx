import React,{createContext,useContext,useState,type ReactNode} from 'react';
import type {LensRecord,LifeMemory} from './IntelligenceRecords';
import type {PurchaseRecord} from './PurchaseRecord';
import {useFitSession} from './FitSession';
export type ReferenceGarment={measurements:number[];name:string;custom:boolean};
export type Capture={id:number;kind:'link'|'note';content:string};
export type Note={id:number;text:string};
export type Decision={id:number;candidate:string;score:number;weights:number[];fitRule:boolean};
let sequence=0;
const next=()=>++sequence;
function useSessionState(){
 const fit=useFitSession();
 const [opaqueGlass,setOpaqueGlass]=useState(false);
 const [referenceGarment,setReferenceGarment]=useState<ReferenceGarment>({measurements:[48,55,69,23],name:'기준 티셔츠',custom:false});
 const [captures,setCaptures]=useState<Capture[]>([]);
 const [fitRule,setFitRule]=useState(false);
 const [notes,setNotes]=useState<Note[]>([]);
 const [lensRecords,setLensRecords]=useState<LensRecord[]>([]);
 const [memories,setMemories]=useState<LifeMemory[]>([]);
 const [purchases,setPurchases]=useState<PurchaseRecord[]>([]);
 const [decisions,setDecisions]=useState<Decision[]>([]);
 return {lensRecords,memories,
  saveLens:(record:Omit<LensRecord,'id'>)=>setLensRecords(old=>[{...record,id:next()},...old]),
  removeLens:(id:number)=>setLensRecords(old=>old.filter(r=>r.id!==id)),
  saveMemory:(record:Omit<LifeMemory,'id'>,id?:number)=>{const key=id??next();setMemories(old=>[{...record,id:key},...old.filter(r=>r.id!==key)]);},
  removeMemory:(id:number)=>setMemories(old=>old.filter(r=>r.id!==id)),
  purchases,savePurchase:(record:Omit<PurchaseRecord,'id'>)=>{
   const id=next();
   setPurchases(old=>[{...record,id},...old]);
   return id;
  },removePurchase:(id:number)=>setPurchases(old=>old.filter(r=>r.id!==id)),captures,fitRule,setFitRule,notes,decisions,referenceGarment,setReferenceGarment,fit,opaqueGlass,setOpaqueGlass,
  addCapture:(kind:Capture['kind'],content:string)=>{setCaptures(old=>[{id:next(),kind,content:content.trim()},...old]);},
  removeCapture:(id:number)=>setCaptures(old=>old.filter(x=>x.id!==id)),
  addNote:(text:string)=>{const v=text.trim();if(v)setNotes(old=>old.some(n=>n.text===v)?old:[{id:next(),text:v},...old]);},
  removeNote:(id:number)=>setNotes(old=>old.filter(x=>x.id!==id)),
  saveDecision:(candidate:string,score:number,weights:number[],fitRule:boolean)=>setDecisions(old=>[{id:next(),candidate,score,weights:[...weights],fitRule},...old]),
  removeDecision:(id:number)=>setDecisions(old=>old.filter(x=>x.id!==id)),
 };
}
const Context=createContext<ReturnType<typeof useSessionState>|null>(null);
export function LifeSessionProvider({children}:{children:ReactNode}){const data=useSessionState();return <Context.Provider value={data}>{children}</Context.Provider>}
export function useLifeSession(){const data=useContext(Context);if(!data)throw new Error('LifeSessionProvider is required');return data;}
