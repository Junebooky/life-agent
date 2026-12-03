import React, { useId } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg,{Defs,RadialGradient,LinearGradient,Stop,Circle,Ellipse,Path} from 'react-native-svg';
import {useAmbientMotion} from '@life/motion';
import {tokens as t} from './tokens';
export type OrbState='idle'|'thinking'|'success'|'error';
const states={
 idle:{hue:'#B7BBD8',rim:'#D1BCD9',label:'대기',duration:2400},
 thinking:{hue:'#AAA9D7',rim:'#DABDE2',label:'분석 중',duration:950},
 success:{hue:'#ACC4B6',rim:'#D2E1CA',label:'완료',duration:2000},
 error:{hue:'#D3ACB4',rim:'#E4D0C8',label:'오류',duration:2400},
};
export function IntelligenceOrb({state='idle',active=true}:{state?:OrbState;active?:boolean}) {
  const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const p=states[state],motion=useAmbientMotion(p.duration,active && (state==='idle'||state==='thinking'));
  return <View accessible accessibilityRole="image" accessibilityLabel={'AI 상태: '+p.label} style={s.stage}><Animated.View style={motion}><Svg width={148} height={148} viewBox="0 0 148 148"><Defs>
    <RadialGradient id={id+'body'} cx="27%" cy="18%" r="88%"><Stop offset="0" stopColor="#FFFFFF"/><Stop offset=".22" stopColor="#F8F5FC"/><Stop offset=".53" stopColor={p.hue}/><Stop offset=".78" stopColor={p.rim}/><Stop offset=".94" stopColor="#ECE9F4"/><Stop offset="1" stopColor="#FFFFFF"/></RadialGradient>
    <RadialGradient id={id+'halo'}><Stop offset="0" stopColor={p.rim} stopOpacity=".35"/><Stop offset="1" stopColor={p.rim} stopOpacity="0"/></RadialGradient>
    <LinearGradient id={id+'light'} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFFFFF" stopOpacity=".8"/><Stop offset="1" stopColor="#FFFFFF" stopOpacity="0"/></LinearGradient>
  </Defs><Ellipse cx="74" cy="137" rx="42" ry="9" fill={`url(#${id}halo)`}/><Circle cx="74" cy="68" r="66" fill={`url(#${id}halo)`}/><Circle cx="74" cy="66" r="58" fill={`url(#${id}body)`}/><Ellipse cx="52" cy="34" rx="27" ry="15" fill={`url(#${id}light)`} transform="rotate(-28 52 34)"/><Path d="M34 91Q73 128 112 87" stroke="#FFFFFF" strokeOpacity=".54" strokeWidth="2" fill="none" strokeLinecap="round"/>{state==='success'&&<Path d="m59 67 10 10 21-23" stroke="#52695B" strokeWidth="2.2" fill="none" strokeLinecap="round"/>}{state==='error'&&<Path d="M74 49v20m0 9v2" stroke="#88535C" strokeWidth="2.5" fill="none" strokeLinecap="round"/>}</Svg></Animated.View></View>;
}
const s=StyleSheet.create({stage:{minHeight:166,alignItems:'center',justifyContent:'center',paddingVertical:t.space.xs}});
