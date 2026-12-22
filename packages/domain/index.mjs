export function per100(amount, grams) {
  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(grams) || grams <= 0) throw new RangeError('Invalid nutrition data');
  return amount / grams * 100;
}
export function proteinPer1000Won(protein, won) {
  if (!Number.isFinite(protein) || protein < 0 || !Number.isFinite(won) || won <= 0) throw new RangeError('Invalid price or protein');
  return protein / won * 1000;
}
export function measurementDelta(reference, candidate) {
  if (reference.length !== candidate.length || reference.some(x => !Number.isFinite(x) || x <= 0) || candidate.some(x => !Number.isFinite(x) || x <= 0)) throw new RangeError('Invalid measurements');
  return candidate.map((v,i) => Math.round((v-reference[i])*10)/10);
}

export function rankCandidates(candidates, weights) {
  if (!Array.isArray(weights) || !weights.length || weights.some(w => !Number.isFinite(w) || w < 0 || w > 100)) throw new RangeError('Invalid weights');
  const total=weights.reduce((a,b)=>a+b,0);
  const ids=new Set();
  for(const c of candidates) {
    if(typeof c.id!=='string'||ids.has(c.id)||c.scores.length!==weights.length||c.scores.some(s=>!Number.isFinite(s)||s<0||s>100)) throw new RangeError('Invalid candidate');
    ids.add(c.id);
  }
  if(total===0)return [];
  return candidates.map(c=>({id:c.id,score:c.scores.reduce((sum,s,i)=>sum+s*weights[i],0)/total})).sort((a,b)=>b.score-a.score || a.id.localeCompare(b.id));
}

export function parseGarmentMeasurements(values) {
  if (!Array.isArray(values) || values.length!==4 || values.some(v=>typeof v!=='string'||!/^\d+(?:\.\d{1,2})?$/.test(v.trim()))) throw new RangeError('Enter four valid centimetre measurements');
  const numbers=values.map(v=>Number(v.trim()));
  if(numbers.some(n=>!Number.isFinite(n)||n<=0||n>200))throw new RangeError('Measurement outside demo range');
  return numbers;
}

export { fitCategories, normalizeFitValues, parseSizeTable, fitRanking } from './fit.mjs';

export {garmentGeometry,fitGeometryBounds} from './fitGeometry.mjs';

export {bodyEase,parseBodyCircumference} from './bodyEase.mjs';

export {importFitTable,validFitSnapshot} from './productCapture.mjs';

export { nutritionFromLabel } from './nutrition.mjs';

export {purchaseValue,purchaseAmounts,comparePurchases} from './spending.mjs';

export {parseWon,extractProductText,confirmProduct,confirmMemory} from './lifeIntelligence.mjs';
