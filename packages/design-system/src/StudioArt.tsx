import React,{useId} from 'react';
import Svg,{Defs,LinearGradient,RadialGradient,Stop,Ellipse,Path,Rect,Circle,G} from 'react-native-svg';
export type ArtKind='color'|'fit'|'food'|'shop';
export function StudioArt({kind}:{kind:ArtKind}){
  const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const ref=(key:string)=>`url(#${id}${key})`;
  return <Svg width="100%" height={106} viewBox="0 0 160 112"><Defs>
    <LinearGradient id={id+'cloth'} x1="0" y1="0" x2="1" y2=".6"><Stop offset="0" stopColor="#F9F8F6"/><Stop offset=".46" stopColor="#E4E4E9"/><Stop offset="1" stopColor="#BFC2CD"/></LinearGradient>
    <LinearGradient id={id+'rim'} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFFFFF" stopOpacity=".75"/><Stop offset="1" stopColor="#FFFFFF" stopOpacity="0"/></LinearGradient>
    <LinearGradient id={id+'bowl'}><Stop offset="0" stopColor="#F5F5F5"/><Stop offset=".68" stopColor="#BFC5D0"/><Stop offset="1" stopColor="#E2E3E8"/></LinearGradient>
    <LinearGradient id={id+'bag'} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#F0E7DA"/><Stop offset="1" stopColor="#BEB2A5"/></LinearGradient>
    <RadialGradient id={id+'shadow'}><Stop offset="0" stopColor="#6B697D" stopOpacity=".22"/><Stop offset="1" stopColor="#6B697D" stopOpacity="0"/></RadialGradient>
  </Defs><Ellipse cx="80" cy="103" rx="60" ry="8" fill={ref('shadow')}/>
  {kind==='color'?['#B6C9DC','#A9B5A3','#C9A7AE','#DDCDB4','#EEECE6'].map((c,i)=><G key={c} rotation={(i-2)*25} origin="80,62"><Rect x="63" y="12" width="35" height="86" rx="8" fill="#77717B" opacity=".12" transform="translate(1 2)"/><Rect x="62" y="10" width="35" height="86" rx="8" fill={c}/><Rect x="63" y="11" width="33" height="84" rx="8" fill={ref('rim')}/><Circle cx="80" cy="85" r="3" fill="#F6F6F5"/></G>):
  kind==='fit'?<><Path d="M62 10 37 18 10 44 35 66 46 54V99H114V54L125 66 150 44 123 18 98 10Q80 31 62 10Z" fill={ref('cloth')}/><Path d="M62 10Q80 31 98 10M46 54V36m68 18V36M49 94h62" fill="none" stroke="#A8A9B3" strokeOpacity=".5" strokeWidth="1.2"/><Path d="M61 14Q80 34 99 14" stroke="#FFFFFF" strokeOpacity=".65" strokeWidth="2" fill="none"/></>:
  kind==='food'?<><Path d="M25 42Q30 100 80 100T135 42Z" fill={ref('bowl')}/><Ellipse cx="80" cy="42" rx="55" ry="20" fill="#D6D8E0"/><Ellipse cx="80" cy="42" rx="49" ry="16" fill="#FBFAF5"/><Path d="M49 43Q66 25 102 40T76 48" stroke="#E6E2D9" strokeWidth="3" fill="none" strokeLinecap="round"/>{[[65,35],[88,40],[77,48]].map(([x,y],i)=><G key={i}><Circle cx={x} cy={y} r="7" fill="#78839B"/><Circle cx={x-2} cy={y-2} r="2" fill="#CDD3E0"/></G>)}</>:
  <><Path d="M39 29H121L130 98H30Z" fill={ref('bag')}/><Path d="M121 29 130 98 115 92Z" fill="#B4A79A"/><Path d="M60 39V27a20 20 0 0 1 40 0v12" stroke="#A99D8D" strokeWidth="3.5" fill="none"/><Path d="m67 63 9 9 17-20" stroke="#8D9A86" strokeWidth="2.4" strokeLinecap="round" fill="none"/></>}
  </Svg>;
}
