export type FitCategory='tee'|'shirt'|'knit'|'outer'|'pants';
export type FitCandidate={label:string;measurements:number[]};
export type FitRank=FitCandidate & {delta:number[];exceeded:boolean[];within:boolean;distance:number;excess:number};
export const fitCategories:Record<FitCategory,{label:string;fields:readonly string[]}>;
export function normalizeFitValues(category:FitCategory,values:readonly string[],unit?:'cm'|'in'):number[];
export function parseSizeTable(category:FitCategory,text:string,unit?:'cm'|'in'):FitCandidate[];
export function fitRanking(category:FitCategory,reference:readonly number[],candidates:readonly FitCandidate[],weights:readonly number[],tolerances:readonly number[]):FitRank[];
