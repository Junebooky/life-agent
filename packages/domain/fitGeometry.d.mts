import type {FitCategory} from './fit.mjs';
export type FitGuide={label:string;value:number;x1:number;y1:number;x2:number;y2:number};
export type FitGeometry={points:number[];guides:FitGuide[]};
export type FitBounds={x:number;y:number;width:number;height:number};
export function garmentGeometry(category:FitCategory,values:readonly number[]):FitGeometry|null;
export function fitGeometryBounds(geometries:readonly (FitGeometry|null)[]):FitBounds;
