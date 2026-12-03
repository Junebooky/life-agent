import React, { useRef, type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView, BlurTargetView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { tokens as t } from './tokens';

// No interactive children in Android's blur target: avoid capturing controls or gestures.
export function GlassMaterial({ children, opaque = false, floating = false }: { children?: ReactNode; opaque?: boolean; floating?: boolean }) {
  const target = useRef<View | null>(null);
  const androidBlur = !opaque && floating && Platform.OS === 'android' && Number(Platform.Version) >= 31;
  const backdropBlur = !opaque && (Platform.OS === 'web' || Platform.OS === 'ios');
  return <View style={[s.surface, opaque && s.opaque, !children && {flex:1}]}>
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
  rim:{position:'absolute',top:1,left:'12%',right:'12%',height:1,backgroundColor:t.glass.rim,borderRadius:t.radius.pill},
});
