import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView, BlurTargetView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated,{useAnimatedStyle,useSharedValue,ReduceMotion,withTiming,Easing} from 'react-native-reanimated';
import { useSystemReducedMotion } from '@life/motion';
import { tokens as t } from './tokens';

// No interactive children in Android's blur target: avoid capturing controls or gestures.
export function GlassMaterial({ children, opaque = false, floating = false, pressed = false }: { children?: ReactNode; opaque?: boolean; floating?: boolean; pressed?: boolean }) {
  const target = useRef<View | null>(null);
  const [width,setWidth]=useState(0);
  const reduced=useSystemReducedMotion(),shine=useSharedValue(0);
  useEffect(()=>{
    shine.value=reduced||opaque?0:withTiming(pressed?1:0,{duration:pressed?220:420,easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.Never});
  },[pressed,opaque,reduced,shine]);
  const glint=useAnimatedStyle(()=>({opacity:shine.value,transform:[{translateX:(shine.value-.5)*width*.45},{rotate:'22deg'}]}));
  const androidBlur = !opaque && floating && Platform.OS === 'android' && Number(Platform.Version) >= 31;
  const backdropBlur = !opaque && (Platform.OS === 'web' || Platform.OS === 'ios');
  return <View onLayout={e=>setWidth(e.nativeEvent.layout.width)} style={[s.surface, opaque && s.opaque, !children && {flex:1}]}>
    {!opaque && <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {androidBlur && <BlurTargetView ref={target} style={StyleSheet.absoluteFill}>
        <LinearGradient colors={[t.glass.mist, t.glass.depth, t.glass.blush]} start={{x:0,y:0}} end={{x:1,y:1}} style={StyleSheet.absoluteFill}/>
        <View style={s.lightPool}/>
      </BlurTargetView>}
      {(androidBlur || backdropBlur) && <BlurView intensity={t.glass.blur} tint="light" blurTarget={androidBlur ? target : undefined} blurMethod={androidBlur ? 'dimezisBlurViewSdk31Plus' : 'none'} style={StyleSheet.absoluteFill}/>}
      <LinearGradient colors={t.glass.shell} locations={[0,.32,.68,1]} start={{x:0,y:0}} end={{x:.7,y:1}} style={StyleSheet.absoluteFill}/>
      <LinearGradient colors={t.glass.glaze} start={{x:.2,y:0}} end={{x:.7,y:1}} style={s.highlight}/>
      <LinearGradient colors={t.glass.shade} style={s.depth}/>
      <View style={s.rim}/>
      <Animated.View style={[s.glint,glint]}><LinearGradient colors={t.glass.specular} start={{x:0,y:0}} end={{x:1,y:0}} style={StyleSheet.absoluteFill}/></Animated.View>
    </View>}
    {children}
  </View>;
}
const s=StyleSheet.create({
  surface:{borderRadius:t.radius.pill,overflow:'hidden',backgroundColor:'transparent'},
  opaque:{backgroundColor:t.color.paper},
  lightPool:{position:'absolute',top:-20,left:'15%',width:'50%',height:55,borderRadius:t.radius.pill,backgroundColor:t.color.paper},
  highlight:{position:'absolute',top:1,left:'5%',right:'5%',height:'43%',borderRadius:t.radius.pill},
  depth:{position:'absolute',left:4,right:4,bottom:0,height:'32%',borderRadius:t.radius.pill},
  glint:{position:'absolute',left:'30%',width:'38%',top:-45,bottom:-45},
  rim:{position:'absolute',top:1,left:'12%',right:'12%',height:1,backgroundColor:t.glass.rim,borderRadius:t.radius.pill},
});
