export type PurchaseInput={price:number;maintenance?:number;uses:number;budget?:number|null;similarCount?:number};
export type PurchaseValue={totalCost:number;costPerUse:number;remainingBudget:number|null;withinBudget:boolean|null;similarCount:number};
export function purchaseValue(input:PurchaseInput):PurchaseValue;
export function purchaseAmounts(fields:{price:string;budget:string;maintenance:string}):{price:number;budget:number|null;maintenance:number};
export function comparePurchases(a:PurchaseInput,b:PurchaseInput,commonUses?:number|null):{first:PurchaseValue;second:PurchaseValue;difference:number};
