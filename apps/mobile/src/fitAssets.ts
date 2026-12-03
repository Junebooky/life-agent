import type {ImageSourcePropType} from 'react-native';
export type FitSize='S'|'M'|'L'|'XL';
export type FitColor='sage'|'ivory'|'navy'|'rose';
export const fitSizes:Record<FitSize,readonly number[]>={S:[46,52,67,22],M:[48,55,70,23],L:[50,58,73,24],XL:[52,61,75,25]};
export const fitColors:readonly {key:FitColor;label:string;hex:string}[]=[{key:'sage',label:'Sage Green',hex:'#8D9A86'},{key:'ivory',label:'Soft Ivory',hex:'#DED5C4'},{key:'navy',label:'Midnight Navy',hex:'#414A59'},{key:'rose',label:'Dusty Rose',hex:'#B98B95'}];
export const fitAssets:Record<FitColor,Record<FitSize,ImageSourcePropType>>={
  sage:{S:require('../assets/fit/sage-S.webp'),M:require('../assets/fit/sage-M.webp'),L:require('../assets/fit/sage-L.webp'),XL:require('../assets/fit/sage-XL.webp')},
  ivory:{S:require('../assets/fit/ivory-S.webp'),M:require('../assets/fit/ivory-M.webp'),L:require('../assets/fit/ivory-L.webp'),XL:require('../assets/fit/ivory-XL.webp')},
  navy:{S:require('../assets/fit/navy-S.webp'),M:require('../assets/fit/navy-M.webp'),L:require('../assets/fit/navy-L.webp'),XL:require('../assets/fit/navy-XL.webp')},
  rose:{S:require('../assets/fit/rose-S.webp'),M:require('../assets/fit/rose-M.webp'),L:require('../assets/fit/rose-L.webp'),XL:require('../assets/fit/rose-XL.webp')}
};
export const measurementLabels=['어깨','가슴 단면','총장','소매 길이'] as const;
