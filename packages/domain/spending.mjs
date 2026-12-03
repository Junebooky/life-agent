export function purchaseValue({price,maintenance=0,uses,budget=null,similarCount=0}){
 if(!Number.isSafeInteger(price)||price<=0||price>1000000000)throw new RangeError('price');
 if(!Number.isSafeInteger(maintenance)||maintenance<0||maintenance>1000000000)throw new RangeError('maintenance');
 if(!Number.isSafeInteger(uses)||uses<1||uses>10000)throw new RangeError('uses');
 if(budget!==null&&(!Number.isSafeInteger(budget)||budget<0||budget>1000000000))throw new RangeError('budget');
 if(!Number.isSafeInteger(similarCount)||similarCount<0||similarCount>10000)throw new RangeError('similarCount');
 const totalCost=price+maintenance;
 return {totalCost,costPerUse:totalCost/uses,remainingBudget:budget===null?null:budget-price,withinBudget:budget===null?null:price<=budget,similarCount};
}
