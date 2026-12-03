export type PurchaseInput={price:number;maintenance?:number;uses:number;budget?:number|null;similarCount?:number};
export type PurchaseValue={totalCost:number;costPerUse:number;remainingBudget:number|null;withinBudget:boolean|null;similarCount:number};
export function purchaseValue(input:PurchaseInput):PurchaseValue;
