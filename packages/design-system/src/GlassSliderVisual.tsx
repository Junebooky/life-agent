import React from 'react';
import {View,StyleSheet} from 'react-native';
import {GlassSurface} from './index';
import {tokens as t} from './tokens';
export function GlassSliderVisual({fraction,width,active,focused=false,disabled=false}:{fraction:number;width:number;active:boolean;focused?:boolean;disabled?:boolean}){
 const usable=Math.max(0,width-t.slider.thumbWidth),x=usable*Math.max(0,Math.min(1,fraction));
 return <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.visual,disabled&&s.disabled]}>
  <View style={s.track}><View style={[s.fill,{width:x}]}/></View>
  <View style={[s.thumb,{left:x},focused&&s.focus]}>
   <GlassSurface interactive pressed={active}><View style={s.glass}/></GlassSurface>
  </View>
 </View>;
}
const s=StyleSheet.create({
 visual:{position:'absolute',left:0,right:0,top:0,bottom:0,justifyContent:'center'},disabled:{opacity:.45},
 track:{position:'absolute',left:t.slider.thumbWidth/2,right:t.slider.thumbWidth/2,height:t.slider.trackHeight,borderRadius:t.radius.pill,backgroundColor:t.color.silver,overflow:'hidden'},
 fill:{height:'100%',backgroundColor:t.color.aura,borderRadius:t.radius.pill},
 thumb:{position:'absolute',width:t.slider.thumbWidth,height:t.slider.thumbHeight,top:(t.slider.hitHeight-t.slider.thumbHeight)/2,borderRadius:t.radius.pill},
 glass:{height:t.slider.thumbHeight,width:t.slider.thumbWidth},
 focus:{outlineWidth:2,outlineColor:t.color.ink,outlineStyle:'solid',outlineOffset:3}
});
