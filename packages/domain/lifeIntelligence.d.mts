export type MemoryKind='fact'|'preference'|'experience';
export type MemoryScope='general'|'budget'|'uses';
export type MemoryContent={kind:MemoryKind;scope:MemoryScope;text:string;value?:number};
export type ConfirmedProduct={name:string;price:number};
export function parseWon(value:string,options?:{allowZero?:boolean}):number;
export function extractProductText(text:string):{name:string;price:number|null;issues:('name'|'price')[];ignored:number};
export function confirmProduct(name:string,price:string):ConfirmedProduct;
export function confirmMemory(input:{kind:MemoryKind;scope:MemoryScope;text:string;value?:string}):MemoryContent;
