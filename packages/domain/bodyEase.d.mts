import type {FitCategory} from './fit.mjs';
export function parseBodyCircumference(value:string):number;
export function bodyEase(category:FitCategory,measurements:readonly number[],circumference:number):{body:number;garment:number;ease:number};
