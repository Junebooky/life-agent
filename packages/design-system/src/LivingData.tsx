import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, ReduceMotion, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import { useSystemReducedMotion } from '@life/motion';
import { tokens as t } from './tokens';
export function LivingNumber({value, unit='', decimals=0}: {value:number; unit?:string; decimals?:number}) {
  const reduced=useSystemReducedMotion();
  const [shown,setShown]=useState(value);
  const current=useRef(value);
  useEffect(()=>{
    if(reduced || !Number.isFinite(value)){current.current=value;setShown(value);return;}
    const from=current.current;
    let raf=0, start:number|undefined, last=-Infinity;
    function step(time:number) {
      start ??= time;
      const p=Math.min(1,(time-start!)/t.motion.data);
      if(time-last>=33 || p===1){current.current=from+(value-from)*(1-Math.pow(1-p,3));setShown(current.current);last=time;}
      if(p<1)raf=requestAnimationFrame(step);
    }
    raf=requestAnimationFrame(step);
    return ()=>cancelAnimationFrame(raf);
  },[value,reduced]);
  const digits=Math.max(0,Math.min(6,decimals));
  return <Text accessible accessibilityLabel={value.toFixed(digits)+' '+unit} style={s.number}>{Number.isFinite(shown)?shown.toFixed(digits):'—'} <Text style={s.unit}>{unit}</Text></Text>;
}
export function AnimatedBar({fraction,label}: {fraction:number;label:string}) {
  const target=Number.isFinite(fraction)?Math.min(1,Math.max(0,fraction)):0;
  const reduced=useSystemReducedMotion(),progress=useSharedValue(target);
  useEffect(()=>{progress.value=reduced?target:withTiming(target,{duration:t.motion.data,easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.Never});},[target,reduced,progress]);
  const style=useAnimatedStyle(()=>({width: (progress.value*100)+'%' as `${number}%`}));
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{min:0,max:100,now:Math.round(target*100)}} style={s.track}><Animated.View style={[s.fill,style]}/></View>;
}
const s=StyleSheet.create({
 number:{fontSize:t.type.display,fontWeight:t.weight.light,color:t.color.ink,letterSpacing:-1.5,fontVariant:['tabular-nums']},
 unit:{fontSize:t.type.caption,fontWeight:t.weight.regular,color:t.color.muted,letterSpacing:0},
 track:{height:8,backgroundColor:t.color.silver,borderRadius:t.radius.pill,overflow:'hidden'},
 fill:{height:8,backgroundColor:t.color.aura,borderRadius:t.radius.pill}
});
