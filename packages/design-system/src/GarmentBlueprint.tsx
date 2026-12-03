import React,{useEffect,useState} from 'react';
import {View,StyleSheet} from 'react-native';
import Svg,{Path,Line,Text as SvgText,Defs,LinearGradient,Stop} from 'react-native-svg';
import Animated,{useAnimatedProps,ReduceMotion,useSharedValue,withTiming,Easing} from 'react-native-reanimated';
import { useSystemReducedMotion } from '@life/motion';
import {tokens as t} from './tokens';
import type {FitGeometry,FitBounds} from '@life/domain';
import {AppText,SegmentedControl} from './index';
const AnimatedPath=Animated.createAnimatedComponent(Path);
function path(points:readonly number[]){'worklet';let d='';for(let i=0;i<points.length;i+=2)d+=(i===0?'M':'L')+points[i]+' '+points[i+1]+' ';return d+'Z';}
function Outline({geometry,color,animated=false,fill,strokeWidth,dashed=false}:{geometry:FitGeometry;color:string;animated?:boolean;fill:string;strokeWidth:number;dashed?:boolean}){
 const points=useSharedValue(geometry.points),reduced=useSystemReducedMotion();
 useEffect(()=>{points.value=animated&&!reduced?withTiming(geometry.points,{duration:t.motion.transition,easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.Never}):geometry.points;},[geometry.points,animated,reduced,points]);
 const props=useAnimatedProps(()=>({d:path(points.value)}));
 return <AnimatedPath animatedProps={props} d={path(geometry.points)} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeDasharray={dashed?[strokeWidth*3,strokeWidth*2]:undefined} fill={fill} fillOpacity={dashed?.07:.28}/>;
}
function Plot({reference,candidate,bounds,showGuides,overlay=false}:{reference?:FitGeometry;candidate?:FitGeometry;bounds:FitBounds;showGuides:boolean;overlay?:boolean}){
 const u=bounds.width/300,guideColor='#6F687D',g=candidate??reference;
 const labels=g?.guides??[];
 return <Svg width="100%" height={overlay?285:210} viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`} preserveAspectRatio="xMidYMid meet">
  {[-.5,0,.5].map(f=><Line key={f} x1={bounds.width*f*.7} x2={bounds.width*f*.7} y1={bounds.y+2} y2={bounds.y+bounds.height-2} stroke={t.color.silver} strokeWidth={u*.5} strokeDasharray={[u*2,u*4]}/>)}
  {reference&&<Outline geometry={reference} color="#777783" fill="#BFC0CB" strokeWidth={u*1.3} dashed={overlay}/>}
  {candidate&&<Outline geometry={candidate} color="#8E7DA8" fill="#C2B7D2" strokeWidth={u*1.6} animated/>}
  {showGuides&&labels.map((l,i)=>{const dx=l.x2-l.x1,dy=l.y2-l.y1,len=Math.hypot(dx,dy)||1,nx=-dy/len*u*3,ny=dx/len*u*3;return <React.Fragment key={l.label}><Line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={guideColor} strokeWidth={u*.9}/><Line x1={l.x1-nx} y1={l.y1-ny} x2={l.x1+nx} y2={l.y1+ny} stroke={guideColor} strokeWidth={u*.9}/><Line x1={l.x2-nx} y1={l.y2-ny} x2={l.x2+nx} y2={l.y2+ny} stroke={guideColor} strokeWidth={u*.9}/><SvgText x={(l.x1+l.x2)/2+nx*2} y={(l.y1+l.y2)/2-ny*2-u*2} fontSize={u*10} fill={guideColor} textAnchor="middle">{String(i+1)}</SvgText></React.Fragment>;})}
 </Svg>;
}
export function GarmentBlueprint({reference,candidate,bounds,labels,values,size}:{reference:FitGeometry;candidate:FitGeometry;bounds:FitBounds;labels:readonly string[];values:readonly number[];size:string}){
 const [mode,setMode]=useState('overlay'),[guides,setGuides]=useState('on');
 return <View style={s.group}>
  <SegmentedControl items={[{label:'겹쳐 보기',value:'overlay'},{label:'나란히 보기',value:'side'}]} value={mode} onChange={setMode}/>
  <View style={s.stage}>{mode==='overlay'?<Plot reference={reference} candidate={candidate} bounds={bounds} showGuides={guides==='on'} overlay/>:<View style={s.columns}><View style={s.half}><Plot reference={reference} bounds={bounds} showGuides={false}/><AppText variant="caption" center>기준 의류</AppText></View><View style={s.half}><Plot candidate={candidate} bounds={bounds} showGuides={guides==='on'}/><AppText variant="caption" center>후보 {size}</AppText></View></View>}</View>
  <View style={s.columns}><View style={s.legend}><View style={[s.swatch,{backgroundColor:'#777783'}]}/><AppText variant="caption">기준 의류</AppText></View><View style={s.legend}><View style={[s.swatch,{backgroundColor:'#8E7DA8'}]}/><AppText variant="caption">후보 {size}</AppText></View></View>
  <SegmentedControl items={[{label:'측정선 표시',value:'on'},{label:'형태만 보기',value:'off'}]} value={guides} onChange={setGuides}/>
  {guides==='on'&&<View style={s.legendGrid}>{labels.map((l,i)=><View key={l} style={s.legendItem}><AppText variant="caption" muted>{i+1}. {l}</AppText><AppText variant="title">{values[i]} cm</AppText></View>)}</View>}
  <AppText variant="caption" muted>동일 축척 · 평면 실측 도식. 입력하지 않은 패턴, 목선, 소매 각도는 설명용입니다. 목둘레는 수치로만 표시합니다. 실제 착용 모습이 아닙니다.</AppText>
 </View>;
}
const s=StyleSheet.create({group:{gap:t.space.md},stage:{backgroundColor:t.color.canvas,borderRadius:t.radius.lg,padding:t.space.sm},columns:{flexDirection:'row',gap:t.space.md,justifyContent:'center'},half:{flex:1,minWidth:0},legend:{flexDirection:'row',alignItems:'center',gap:t.space.xs},swatch:{width:16,height:4,borderRadius:2},legendGrid:{flexDirection:'row',flexWrap:'wrap',gap:t.space.md},legendItem:{flexBasis:'44%',flexGrow:1,gap:t.space.xs}});
