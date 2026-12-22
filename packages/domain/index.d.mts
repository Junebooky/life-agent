export function per100(amount: number, grams: number): number;
export function proteinPer1000Won(protein: number, won: number): number;
export function measurementDelta(reference: readonly number[], candidate: readonly number[]): number[];
export function rankCandidates(candidates: readonly {id:string; scores:readonly number[]}[], weights:readonly number[]): {id:string;score:number}[];
export function parseGarmentMeasurements(values: readonly string[]): number[];

export { fitCategories, normalizeFitValues, parseSizeTable, fitRanking } from './fit.mjs';
export type { FitCategory, FitCandidate, FitRank } from './fit.mjs';

export {garmentGeometry,fitGeometryBounds} from './fitGeometry.mjs';
export type {FitGeometry,FitBounds,FitGuide} from './fitGeometry.mjs';

export {bodyEase,parseBodyCircumference} from './bodyEase.mjs';

export {importFitTable,validFitSnapshot} from './productCapture.mjs';

export { nutritionFromLabel } from './nutrition.mjs';
export type { NutritionBasis, NutritionLabel, NutritionComparison } from './nutrition.mjs';

export {purchaseValue,purchaseAmounts,comparePurchases} from './spending.mjs';
export type {PurchaseInput,PurchaseValue} from './spending.mjs';

export {parseWon,extractProductText,confirmProduct,confirmMemory} from './lifeIntelligence.mjs';
export type {MemoryKind,MemoryScope,MemoryContent,ConfirmedProduct} from './lifeIntelligence.mjs';
