import React,{useId} from 'react';
import Svg,{Defs,RadialGradient,Stop,Rect,Circle,Ellipse,Path} from 'react-native-svg';
import type {OpticalLensProps} from './OpticalLens.types';
export default function OpticalLensFallback({strength,opaque}:OpticalLensProps){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 return <Svg width="100%" height={210} viewBox="0 0 280 210"><Defs><RadialGradient id={id+'lens'} cx="26%" cy="20%" r="90%"><Stop offset="0" stopColor="#FFFFFF"/><Stop offset=".58" stopColor="#D9D8E8" stopOpacity={opaque?1:.48}/><Stop offset="1" stopColor="#A9A4BD" stopOpacity={opaque?1:.45}/></RadialGradient></Defs><Rect width="280" height="210" rx="20" fill="#E9E4EB"/><Circle cx="45" cy="68" r="47" fill="#CBD8E2"/><Circle cx="230" cy="150" r="48" fill="#D9C5CF"/><Ellipse cx="140" cy="183" rx="68" ry="8" fill="#A4A0B5" opacity=".16"/><Circle cx="140" cy="103" r="74" fill={'url(#'+id+'lens)'}/><Path d="M94 57Q140 20 186 57" stroke="#FFFFFF" strokeWidth={1+strength*2} strokeLinecap="round" fill="none"/></Svg>;
}
