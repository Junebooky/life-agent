import React,{useEffect} from 'react';
import {View,StyleSheet} from 'react-native';
import Animated,{useAnimatedStyle,ReduceMotion,useSharedValue,withTiming,Easing} from 'react-native-reanimated';
import { useSystemReducedMotion } from '@life/motion';
import {tokens as t} from './tokens';
export function FitDeltaBar({delta,tolerance,scale,label}:{delta:number;tolerance:number;scale:number;label:string}){
 const bound=Math.max(1,scale),target=Math.max(-1,Math.min(1,delta/bound));
 const progress=useSharedValue(target),reduced=useSystemReducedMotion();
 useEffect(()=>{progress.value=reduced?target:withTiming(target,{duration:t.motion.data,easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.Never});},[target,reduced,progress]);
 const motion=useAnimatedStyle(()=>({left:(50+Math.min(0,progress.value)*50)+'%' as `${number}%`,width:(Math.abs(progress.value)*50)+'%' as `${number}%`}));
 const range=Math.min(1,tolerance/bound)*50,within=Math.abs(delta)<=tolerance;
 return <View accessible accessibilityLabel={label+' '+(delta>0?'+':'')+delta+' cm, 허용 범위 ±'+tolerance+' cm'} style={s.track}>
  <View style={[s.range,{left:(50-range)+'%' as `${number}%`,width:(range*2)+'%' as `${number}%`}]}/>
  <Animated.View style={[s.fill,{backgroundColor:within?t.color.sage:t.color.aura},motion]}/>
  <View style={s.center}/>
  {delta===0&&<View style={s.zero}/>}
 </View>;
}
const s=StyleSheet.create({track:{height:16,borderRadius:8,backgroundColor:t.color.canvas,overflow:'hidden'},range:{position:'absolute',top:0,bottom:0,backgroundColor:t.color.selected},fill:{position:'absolute',top:4,bottom:4,borderRadius:4},center:{position:'absolute',left:'50%',height:16,width:1,backgroundColor:t.color.muted,opacity:.65},zero:{position:'absolute',left:'50%',top:4,width:8,height:8,borderRadius:4,marginLeft:-4,backgroundColor:t.color.sage}});
