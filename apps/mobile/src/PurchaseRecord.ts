import type {PurchaseInput,PurchaseValue,FitCategory} from '@life/domain';
export type PurchaseIntent='consider'|'wait'|'skip';
export const purchaseIntents:readonly {value:PurchaseIntent;label:string}[]=[{value:'consider',label:'구매 검토'},{value:'wait',label:'보류'},{value:'skip',label:'구매하지 않기'}];
export type PurchaseFitEvidence={category:FitCategory;reference:string;product:string;size:string;delta:number[];within:boolean};
export type PurchaseRecord={id:number;name:string;sourceUrl:string;input:PurchaseInput;result:PurchaseValue;intent:PurchaseIntent;fit?:PurchaseFitEvidence;createdAt:string};
