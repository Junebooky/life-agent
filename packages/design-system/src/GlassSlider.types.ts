export type GlassSliderProps={label:string;value:number;min:number;max:number;step?:number;onChange:(value:number)=>void;disabled?:boolean;unit?:string};
export function sliderValue(value:number,min:number,max:number,step=1){
 if(!Number.isFinite(min)||!Number.isFinite(max)||max<=min||!Number.isFinite(step)||step<=0)return min;
 return Math.min(max,Math.max(min,Number((min+Math.round((value-min)/step)*step).toFixed(6))));
}
