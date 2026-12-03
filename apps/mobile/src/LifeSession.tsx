import React,{createContext,useContext,useState,type ReactNode} from 'react';
import {useFitSession} from './FitSession';
export type ReferenceGarment={measurements:number[];name:string;custom:boolean};
export type Capture={id:number;kind:'link'|'note';content:string};
export type Rule={id:string;title:string;detail:string;enabled:boolean};
export type Note={id:number;text:string};
export type Decision={id:number;candidate:string;score:number;weights:number[];fitRule:boolean};
let sequence=0;
const next=()=>++sequence;
const initialRules:Rule[]=[
 {id:'fit',title:'착용감 80점 미만 후보 제외',detail:'Decision Studio의 가상 운동화 평가에 적용',enabled:false},
 {id:'measure',title:'의류는 실측을 우선한다.',detail:'등록된 규칙 · 자동 적용 엔진 연결 예정',enabled:true},
 {id:'nutrition',title:'영양성분은 100g 기준으로 비교한다.',detail:'등록된 규칙 · 자동 적용 엔진 연결 예정',enabled:true},
];
function useSessionState(){
 const fit=useFitSession();
 const [opaqueGlass,setOpaqueGlass]=useState(false);
 const [referenceGarment,setReferenceGarment]=useState<ReferenceGarment>({measurements:[48,55,69,23],name:'기준 티셔츠',custom:false});
 const [captures,setCaptures]=useState<Capture[]>([]);
 const [rules,setRules]=useState<Rule[]>(initialRules);
 const [notes,setNotes]=useState<Note[]>(()=>['사이즈보다 실측을 비교한다.','영양성분은 100g 기준으로 비교한다.','가격보다 실제 사용 가치를 고려한다.'].map(text=>({id:next(),text})));
 const [decisions,setDecisions]=useState<Decision[]>([]);
 return {captures,rules,notes,decisions,referenceGarment,setReferenceGarment,fit,opaqueGlass,setOpaqueGlass,
  addCapture:(kind:Capture['kind'],content:string)=>{setCaptures(old=>[{id:next(),kind,content:content.trim()},...old]);},
  removeCapture:(id:number)=>setCaptures(old=>old.filter(x=>x.id!==id)),
  toggleRule:(id:string)=>setRules(old=>old.map(x=>x.id===id?{...x,enabled:!x.enabled}:x)),
  addNote:(text:string)=>{const v=text.trim();if(v)setNotes(old=>old.some(n=>n.text===v)?old:[{id:next(),text:v},...old]);},
  removeNote:(id:number)=>setNotes(old=>old.filter(x=>x.id!==id)),
  saveDecision:(candidate:string,score:number,weights:number[],fitRule:boolean)=>setDecisions(old=>[{id:next(),candidate,score,weights:[...weights],fitRule},...old]),
  removeDecision:(id:number)=>setDecisions(old=>old.filter(x=>x.id!==id)),
 };
}
const Context=createContext<ReturnType<typeof useSessionState>|null>(null);
export function LifeSessionProvider({children}:{children:ReactNode}){const data=useSessionState();return <Context.Provider value={data}>{children}</Context.Provider>}
export function useLifeSession(){const data=useContext(Context);if(!data)throw new Error('LifeSessionProvider is required');return data;}
