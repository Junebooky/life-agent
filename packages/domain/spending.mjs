import {parseWon} from './lifeIntelligence.mjs';

// Keep malformed pastes intact for correction. Only an empty budget is optional.
export function purchaseAmounts({price, budget, maintenance}) {
  function amount(raw, allowZero) {
    try {
      return parseWon(raw, {allowZero});
    } catch {
      return NaN;
    }
  }
  return {
    price: amount(price, false),
    budget: budget.trim() ? amount(budget, true) : null,
    maintenance: amount(maintenance, true),
  };
}

export function purchaseValue({price,maintenance=0,uses,budget=null,similarCount=0}){
 if(!Number.isSafeInteger(price)||price<=0||price>1000000000)throw new RangeError('price');
 if(!Number.isSafeInteger(maintenance)||maintenance<0||maintenance>1000000000)throw new RangeError('maintenance');
 if(!Number.isSafeInteger(uses)||uses<1||uses>10000)throw new RangeError('uses');
 if(budget!==null&&(!Number.isSafeInteger(budget)||budget<0||budget>1000000000))throw new RangeError('budget');
 if(!Number.isSafeInteger(similarCount)||similarCount<0||similarCount>10000)throw new RangeError('similarCount');
 const totalCost=price+maintenance;
 return {totalCost,costPerUse:totalCost/uses,remainingBudget:budget===null?null:budget-price,withinBudget:budget===null?null:price<=budget,similarCount};
}

// Compare the original estimates or change just the denominator for both.
export function comparePurchases(a, b, commonUses = null) {
  const evaluate = input => purchaseValue(commonUses === null ? input : {...input, uses: commonUses});
  const first = evaluate(a);
  const second = evaluate(b);
  const difference = first.costPerUse - second.costPerUse;
  return {first, second, difference};
}
