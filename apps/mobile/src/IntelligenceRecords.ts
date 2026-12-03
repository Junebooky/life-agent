import type {ConfirmedProduct,MemoryContent} from '@life/domain';
export type RecordSource={kind:'direct'|'capture'|'playbook';id?:number};
export type LensRecord=ConfirmedProduct & {id:number;source:RecordSource;confirmedAt:string};
export type LifeMemory=MemoryContent & {id:number;source:RecordSource;confirmedAt:string};
export const memoryLabels={fact:'내가 확인한 사실',preference:'나의 선호',experience:'직접 경험'} as const;
export const sourceLabel=(source:RecordSource)=>source.kind==='capture'?'Life Inbox':source.kind==='playbook'?'Playbook':'직접 입력';
export function memoryTitle(m:MemoryContent){return m.scope==='budget'?'구매 예산 기준 · '+(m.value??0).toLocaleString()+'원':m.scope==='uses'?'예상 사용 횟수 기준 · '+m.value+'회':m.text;}
